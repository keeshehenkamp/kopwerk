# Inloggen met Apple en Google in de iOS-app

In de iOS-app werken de pop-ups van Firebase niet. Daarom vraagt de app het inloggen aan iOS zelf
(`ios/App/App/InloggenPlugin.swift`), en logt Firebase in JavaScript daarna in met het bewijs dat iOS teruggeeft (`js/account.js`).
De webversie verandert niet.

Zolang een stap hieronder niet gedaan is, toont de app die knop gewoon niet. E-mail met wachtwoord werkt altijd.

## Google (kan met een gratis Apple ID)

Dit doe je één keer, in de Firebase-console van project `kopwerk-c5fb8`:

1. Ga naar [console.firebase.google.com](https://console.firebase.google.com), kies Kopwerk, en klik op het tandwiel, **Projectinstellingen**.
2. Onder **Je apps**: **App toevoegen**, kies **iOS**. Bundle-ID: `nl.kopwerk.app`. De rest mag leeg blijven. Klik door tot het einde.
3. Download **GoogleService-Info.plist**. Je hoeft dat bestand niet in de app te zetten. Open het (met Teksteditor) en zoek `CLIENT_ID`. Dat ziet eruit als `958425598544-abc123.apps.googleusercontent.com`.
4. Geef dat CLIENT_ID aan Claude, of zet het zelf in `js/config.js` bij `googleIos`. Het is geen geheim.

Daarna staat **Doorgaan met Google** ook in de app.

## Apple (pas met het betaalde Apple Developer-account)

Inloggen met Apple kan Apple alleen geven aan apps van een betaald ontwikkelaarsaccount (99 euro per jaar).
Daarom staat het alleen aan in de Release-build, die je maakt voor TestFlight en de App Store.
Met een gratis Apple ID bouw je de Debug-versie: die bouwt en draait gewoon, zonder de Apple-knop.

Als je het betaalde account hebt:

1. In Xcode, **App**, **Signing & Capabilities**, kies je betaalde team. Kies bovenaan **Release** en controleer dat **Sign in with Apple** in de lijst staat (komt uit `App-Release.entitlements`).
2. In de Firebase-console, **Authentication**, **Sign-in method**, **Apple**: staat al aan voor de website. Voor de app is niets extra nodig zolang de iOS-app uit stap 2 hierboven in Firebase staat.
3. Wil je de Apple-knop ook in een Debug-build zien: zet in Xcode bij **Build Settings** `KOPWERK_APPLE_LOGIN` op `YES` en `CODE_SIGN_ENTITLEMENTS` op `App/App-Release.entitlements` voor Debug.

Apple eist ook dat het verwijderen van een account de koppeling bij Apple intrekt. Dat doet de app vanzelf bij **Account verwijderen** (met de code die iOS bij het bevestigen geeft).

## Nog niet getest

Deze code is geschreven zonder Mac. Test op de iPhone:

- Doorgaan met Google: kiezen van je Google-account, terug in de app, ingelogd.
- Account verwijderen met een Google-account: opnieuw bevestigen gaat via hetzelfde venster.
- Later met het betaalde account: Doorgaan met Apple, en Account verwijderen met een Apple-account.
