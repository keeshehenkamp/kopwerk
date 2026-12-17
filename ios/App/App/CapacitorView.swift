import SwiftUI
import Capacitor

/* MainViewController en niet de gewone CAPBridgeViewController: daar worden de eigen plugins (Gezondheid, Inloggen) aangemeld. */
public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        MainViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
