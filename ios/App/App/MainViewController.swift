import UIKit
import Capacitor

/* De app-eigen plugins (die niet uit npm komen) worden hier aangemeld. Main.storyboard gebruikt deze klasse. */
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GezondheidPlugin())
    }
}
