import Foundation
import Capacitor
import AuthenticationServices
import CryptoKit

/*
 Inloggen met Apple en Google via iOS zelf. In de app werken de pop-ups van Firebase niet; daarom haalt deze plugin
 alleen een bewijs op (een ID-token) en logt js/account.js daarmee in bij Firebase (signInWithCredential).
 Zo blijft Firebase in JavaScript, net als op het web, en komt er geen Firebase-SDK in de app.

 In JavaScript: Capacitor.registerPlugin('KopwerkInloggen') (zie js/account.js).
   available()               -> { apple: Bool }   Apple alleen als de app het mag (KopwerkAppleLogin in Info.plist, zie hieronder)
   apple()                   -> { idToken, rawNonce, code }
   google({ clientId })      -> { idToken }
 Afbreken door de gebruiker: reject met code "cancel".

 Inloggen met Apple kan alleen met een betaald Apple Developer-account. Daarom staat het alleen aan in de Release-build
 (TestFlight en App Store): de build-instelling KOPWERK_APPLE_LOGIN is YES in Release en NO in Debug, en alleen
 App-Release.entitlements vraagt de bevoegdheid. Een Debug-build met een gratis Apple ID bouwt en draait dus gewoon.
 Geregistreerd in MainViewController.swift.
 */
@objc(InloggenPlugin)
public class InloggenPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "InloggenPlugin"
    public let jsName = "KopwerkInloggen"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "apple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "google", returnType: CAPPluginReturnPromise)
    ]

    private var appleCall: CAPPluginCall?
    private var appleNonce = ""
    private var webSession: ASWebAuthenticationSession?

    private var appleOn: Bool {
        let v = Bundle.main.object(forInfoDictionaryKey: "KopwerkAppleLogin") as? String ?? ""
        return v.uppercased() == "YES"
    }

    @objc func available(_ call: CAPPluginCall) {
        call.resolve(["apple": appleOn])
    }

    /* ---------- Apple ---------- */

    @objc func apple(_ call: CAPPluginCall) {
        guard appleOn else { call.reject("Inloggen met Apple staat uit in deze build", "unavailable"); return }
        let nonce = randomString(32)
        appleNonce = nonce
        appleCall = call
        DispatchQueue.main.async {
            let req = ASAuthorizationAppleIDProvider().createRequest()
            req.requestedScopes = [.email]
            req.nonce = self.sha256(nonce)
            let c = ASAuthorizationController(authorizationRequests: [req])
            c.delegate = self
            c.presentationContextProvider = self
            c.performRequests()
        }
    }

    /* ---------- Google (OAuth met PKCE, zoals Google het voor iOS-apps voorschrijft) ---------- */

    @objc func google(_ call: CAPPluginCall) {
        guard let clientId = call.getString("clientId"), clientId.hasSuffix(".apps.googleusercontent.com") else {
            call.reject("Geen Google-client voor iOS ingesteld", "unavailable"); return
        }
        /* het omgekeerde client-ID is het adres waarmee Google terugkeert naar de app */
        let scheme = "com.googleusercontent.apps." + clientId.replacingOccurrences(of: ".apps.googleusercontent.com", with: "")
        let redirect = scheme + ":/oauth2redirect"
        let verifier = randomString(64)
        let challenge = base64url(Data(SHA256.hash(data: Data(verifier.utf8))))
        let state = randomString(16)
        var q = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        q.queryItems = [
            URLQueryItem(name: "client_id", value: clientId),
            URLQueryItem(name: "redirect_uri", value: redirect),
            URLQueryItem(name: "response_type", value: "code"),
            URLQueryItem(name: "scope", value: "openid email profile"),
            URLQueryItem(name: "code_challenge", value: challenge),
            URLQueryItem(name: "code_challenge_method", value: "S256"),
            URLQueryItem(name: "state", value: state),
            URLQueryItem(name: "prompt", value: "select_account")
        ]
        DispatchQueue.main.async {
            let s = ASWebAuthenticationSession(url: q.url!, callbackURLScheme: scheme) { url, error in
                self.webSession = nil
                if let e = error as? ASWebAuthenticationSessionError, e.code == .canceledLogin { call.reject("Afgebroken", "cancel"); return }
                if let error = error { call.reject(error.localizedDescription); return }
                let items = URLComponents(url: url!, resolvingAgainstBaseURL: false)?.queryItems ?? []
                let get = { (n: String) in items.first(where: { $0.name == n })?.value }
                guard get("state") == state, let code = get("code") else { call.reject(get("error") ?? "Geen code van Google"); return }
                self.googleToken(code: code, clientId: clientId, redirect: redirect, verifier: verifier, call: call)
            }
            s.presentationContextProvider = self
            s.prefersEphemeralWebBrowserSession = false
            self.webSession = s
            if !s.start() { self.webSession = nil; call.reject("Inloggen met Google kon niet starten") }
        }
    }

    private func googleToken(code: String, clientId: String, redirect: String, verifier: String, call: CAPPluginCall) {
        var req = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        req.httpMethod = "POST"
        req.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        var body = URLComponents()
        body.queryItems = [
            URLQueryItem(name: "code", value: code),
            URLQueryItem(name: "client_id", value: clientId),
            URLQueryItem(name: "redirect_uri", value: redirect),
            URLQueryItem(name: "code_verifier", value: verifier),
            URLQueryItem(name: "grant_type", value: "authorization_code")
        ]
        req.httpBody = body.percentEncodedQuery?.data(using: .utf8)
        URLSession.shared.dataTask(with: req) { data, _, error in
            if let error = error { call.reject(error.localizedDescription, "network"); return }
            guard let data = data,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let idToken = json["id_token"] as? String else { call.reject("Google gaf geen token"); return }
            call.resolve(["idToken": idToken])
        }.resume()
    }

    /* ---------- hulp ---------- */

    private func randomString(_ n: Int) -> String {
        let chars = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-._")
        var out = ""
        var bytes = [UInt8](repeating: 0, count: n)
        _ = SecRandomCopyBytes(kSecRandomDefault, n, &bytes)
        for b in bytes { out.append(chars[Int(b) % chars.count]) }
        return out
    }

    private func sha256(_ s: String) -> String {
        SHA256.hash(data: Data(s.utf8)).map { String(format: "%02x", $0) }.joined()
    }

    private func base64url(_ d: Data) -> String {
        d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    private func anchor() -> ASPresentationAnchor {
        bridge?.webView?.window ?? ASPresentationAnchor()
    }
}

extension InloggenPlugin: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { anchor() }
    public func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { anchor() }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let call = appleCall else { return }
        appleCall = nil
        guard let c = authorization.credential as? ASAuthorizationAppleIDCredential,
              let t = c.identityToken, let idToken = String(data: t, encoding: .utf8) else { call.reject("Apple gaf geen token"); return }
        let code = c.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        call.resolve(["idToken": idToken, "rawNonce": appleNonce, "code": code])
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        guard let call = appleCall else { return }
        appleCall = nil
        if (error as? ASAuthorizationError)?.code == .canceled { call.reject("Afgebroken", "cancel"); return }
        call.reject(error.localizedDescription)
    }
}
