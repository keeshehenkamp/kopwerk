import Foundation
import Capacitor
import HealthKit

/*
 Fietsritten lezen uit Apple Gezondheid (HealthKit). Alleen lezen, nooit schrijven.
 Strava, Garmin Connect, Wahoo en de Apple Watch zetten ritten vaak al vanzelf in Gezondheid;
 zo kan Kopwerk ze importeren zonder eigen koppeling met elk van die diensten.

 In JavaScript: Capacitor.registerPlugin('KopwerkGezondheid') (zie js/gezondheid.js).
   available()                -> { value: Bool }
   authorize()                -> { asked: true }   iOS zegt niet of je leesrechten gaf; een lege lijst kan ook "nee" zijn.
   rides({ from, to })        -> { rides: [ { id, start, end, dur, dist, elev, indoor, source, bundle, pauses } ] }  (tijden in ms)
   samples({ id })            -> { hr: [[t, bpm]], p: [[t, W]], cad: [[t, rpm]], dist: [[t0, t1, m]] }
 Geregistreerd in MainViewController.swift.
 */
@objc(GezondheidPlugin)
public class GezondheidPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GezondheidPlugin"
    public let jsName = "KopwerkGezondheid"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "rides", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "samples", returnType: CAPPluginReturnPromise)
    ]

    private let store = HKHealthStore()
    private let perMinute = HKUnit.count().unitDivided(by: HKUnit.minute())

    private func readTypes() -> Set<HKObjectType> {
        var t: Set<HKObjectType> = [HKObjectType.workoutType()]
        if let x = HKObjectType.quantityType(forIdentifier: .heartRate) { t.insert(x) }
        if let x = HKObjectType.quantityType(forIdentifier: .distanceCycling) { t.insert(x) }
        if #available(iOS 17.0, *) {
            if let x = HKObjectType.quantityType(forIdentifier: .cyclingPower) { t.insert(x) }
            if let x = HKObjectType.quantityType(forIdentifier: .cyclingCadence) { t.insert(x) }
        }
        return t
    }

    private func ms(_ d: Date) -> Double { (d.timeIntervalSince1970 * 1000).rounded() }

    @objc func available(_ call: CAPPluginCall) {
        call.resolve(["value": HKHealthStore.isHealthDataAvailable()])
    }

    @objc func authorize(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("Gezondheid is niet beschikbaar"); return }
        store.requestAuthorization(toShare: nil, read: readTypes()) { _, error in
            if let error = error { call.reject(error.localizedDescription); return }
            call.resolve(["asked": true])
        }
    }

    /* fietsritten tussen from en to (ms), nieuwste eerst */
    @objc func rides(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.resolve(["rides": []]); return }
        let to = Date(timeIntervalSince1970: (call.getDouble("to") ?? Date().timeIntervalSince1970 * 1000) / 1000)
        let from = Date(timeIntervalSince1970: (call.getDouble("from") ?? (to.timeIntervalSince1970 - 30 * 86400) * 1000) / 1000)
        let pred = NSCompoundPredicate(andPredicateWithSubpredicates: [
            HKQuery.predicateForWorkouts(with: .cycling),
            HKQuery.predicateForSamples(withStart: from, end: to, options: [])
        ])
        let sort = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: false)
        let q = HKSampleQuery(sampleType: HKObjectType.workoutType(), predicate: pred, limit: 60, sortDescriptors: [sort]) { [weak self] _, samples, error in
            guard let self = self else { return }
            if let error = error {
                /* zonder toestemming of met een vergrendelde telefoon: gewoon niets */
                if let e = error as? HKError, e.code == .errorAuthorizationNotDetermined || e.code == .errorAuthorizationDenied || e.code == .errorDatabaseInaccessible {
                    call.resolve(["rides": []]); return
                }
                call.reject(error.localizedDescription); return
            }
            let out: [[String: Any]] = (samples as? [HKWorkout] ?? []).map { self.describe($0) }
            call.resolve(["rides": out])
        }
        store.execute(q)
    }

    private func describe(_ w: HKWorkout) -> [String: Any] {
        var d: [String: Any] = [
            "id": w.uuid.uuidString,
            "start": ms(w.startDate),
            "end": ms(w.endDate),
            "dur": w.duration,
            "source": w.sourceRevision.source.name,
            "bundle": w.sourceRevision.source.bundleIdentifier
        ]
        if let m = w.totalDistance?.doubleValue(for: .meter()) { d["dist"] = m }
        if let e = w.metadata?[HKMetadataKeyElevationAscended] as? HKQuantity { d["elev"] = e.doubleValue(for: .meter()) }
        if let i = w.metadata?[HKMetadataKeyIndoorWorkout] as? Bool { d["indoor"] = i }
        /* pauzes, zodat stilstaan niet als rijden telt */
        var pauses: [[Double]] = []
        var open: Date? = nil
        for ev in w.workoutEvents ?? [] {
            switch ev.type {
            case .pause, .motionPaused: if open == nil { open = ev.dateInterval.start }
            case .resume, .motionResumed: if let o = open { pauses.append([ms(o), ms(ev.dateInterval.start)]); open = nil }
            default: break
            }
        }
        if let o = open { pauses.append([ms(o), ms(w.endDate)]) }
        d["pauses"] = pauses
        return d
    }

    /* de meetpunten van één rit: hartslag, vermogen, cadans en afstand */
    @objc func samples(_ call: CAPPluginCall) {
        guard let s = call.getString("id"), let uuid = UUID(uuidString: s) else { call.reject("Geen rit"); return }
        let q = HKSampleQuery(sampleType: HKObjectType.workoutType(), predicate: HKQuery.predicateForObject(with: uuid), limit: 1, sortDescriptors: nil) { [weak self] _, found, error in
            guard let self = self else { return }
            guard let w = (found as? [HKWorkout])?.first else { call.reject(error?.localizedDescription ?? "Rit niet gevonden"); return }
            self.collect(w, call)
        }
        store.execute(q)
    }

    private func collect(_ w: HKWorkout, _ call: CAPPluginCall) {
        var series: [(String, HKQuantityTypeIdentifier, HKUnit)] = [
            ("hr", .heartRate, perMinute),
            ("dist", .distanceCycling, .meter())
        ]
        if #available(iOS 17.0, *) {
            series.append(("p", .cyclingPower, .watt()))
            series.append(("cad", .cyclingCadence, perMinute))
        }
        let pred = HKQuery.predicateForSamples(withStart: w.startDate, end: w.endDate, options: [])
        let sort = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)
        let group = DispatchGroup()
        let lock = NSLock()
        var out: [String: Any] = ["hr": [], "p": [], "cad": [], "dist": []]
        for (key, id, unit) in series {
            guard let type = HKObjectType.quantityType(forIdentifier: id) else { continue }
            group.enter()
            let q = HKSampleQuery(sampleType: type, predicate: pred, limit: HKObjectQueryNoLimit, sortDescriptors: [sort]) { [weak self] _, samples, _ in
                guard let self = self else { group.leave(); return }
                let list = (samples as? [HKQuantitySample]) ?? []
                let rows: [[Double]] = list.map { x in
                    let v = x.quantity.doubleValue(for: unit)
                    return key == "dist" ? [self.ms(x.startDate), self.ms(x.endDate), v] : [self.ms(x.startDate), v]
                }
                lock.lock(); out[key] = rows; lock.unlock()
                group.leave()
            }
            store.execute(q)
        }
        group.notify(queue: .global()) { call.resolve(out) }
    }
}
