import UIKit
import Capacitor

/* De app-eigen plugins (die niet uit npm komen) worden hier aangemeld. CapacitorView.swift maakt deze klasse.
   Tekstgrootte: een webview volgt de tekstgrootte van iOS niet vanzelf. Daarom zoomt de hele pagina mee met
   Instellingen > Weergave > Tekstgrootte (en de grotere toegankelijkheidsmaten), zodat de opmaak heel blijft.
   Begrensd op 120%, want daarboven passen de cijfers van het rijscherm niet meer naast elkaar op een iPhone. */
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GezondheidPlugin())
        bridge?.registerPluginInstance(InloggenPlugin())
        applyTextSize()
        NotificationCenter.default.addObserver(self, selector: #selector(textSizeChanged),
                                               name: UIContentSizeCategory.didChangeNotification, object: nil)
    }

    @objc private func textSizeChanged() { applyTextSize() }

    private func applyTextSize() {
        let zoom: [UIContentSizeCategory: CGFloat] = [
            .extraSmall: 0.88, .small: 0.94, .medium: 0.97, .large: 1.0,
            .extraLarge: 1.06, .extraExtraLarge: 1.12, .extraExtraExtraLarge: 1.18,
            .accessibilityMedium: 1.2, .accessibilityLarge: 1.2, .accessibilityExtraLarge: 1.2,
            .accessibilityExtraExtraLarge: 1.2, .accessibilityExtraExtraExtraLarge: 1.2
        ]
        webView?.pageZoom = zoom[traitCollection.preferredContentSizeCategory] ?? 1.0
    }
}
