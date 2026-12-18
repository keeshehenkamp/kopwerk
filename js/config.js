'use strict';
/* Openbare instellingen voor de koppelingen. Hier staan geen geheimen in:
   de Firebase-gegevens zijn bedoeld voor in de browser, het Strava-geheim staat alleen in de Cloudflare Worker. */
const CONFIG={
  firebase:{apiKey:'AIzaSyCTvTYYmIJQaH0Lz7eHgaybxNPysnwMwWg',authDomain:'kopwerk-c5fb8.firebaseapp.com',projectId:'kopwerk-c5fb8',
    storageBucket:'kopwerk-c5fb8.firebasestorage.app',messagingSenderId:'958425598544',appId:'1:958425598544:web:1a18e9c7bec35c67489f55'},
  /* Inloggen met Google in de iOS-app: het iOS-client-ID uit GoogleService-Info.plist (CLIENT_ID), zie docs/ios-inloggen.md */
  googleIos:null, // '958425598544-xxxx.apps.googleusercontent.com'
  strava:null     // {clientId:'12345',worker:'https://kopwerk-strava.<naam>.workers.dev'}
};
/* Testmodus, alleen op je eigen computer (localhost of een los bestand) met ?test in het adres:
   geen inloggen en geen synchronisatie, zodat een controle (tools/app-test) alle schermen kan doorlopen.
   Gegevens blijven in deze browser. Online (GitHub Pages) en in de iOS-app doet ?test niets. */
const TESTMODE=/[?&]test(=|&|$)/.test(location.search)&&/^(localhost|127\.0\.0\.1|)$/.test(location.hostname)&&location.protocol!=='capacitor:';
if(TESTMODE)CONFIG.firebase=null;
