# Meegeleverde bibliotheken

Alles wat de app vroeger van een CDN haalde, staat nu hier, zodat de app zonder verbinding opent en niets aan derden doorgeeft. Niets aan deze bestanden veranderen; een nieuwe versie zet je er in zijn geheel overheen.

| Map | Wat | Versie | Licentie | Bron |
| --- | --- | --- | --- | --- |
| `three/` | three.js, plus de addons die de app gebruikt (GLTFLoader, SkeletonUtils, postprocessing) en wat die zelf importeren | 0.170.0 | MIT (`three/LICENSE`) | npm `three` (`build/three.module.js`, `examples/jsm/`) |
| `firebase/` | Firebase app, auth en firestore (ES-modules zoals op gstatic) | 12.19.0 | Apache-2.0 | npm `firebase` (`firebase-*.js` in de hoofdmap); de import van `firebase-app.js` wijst naar `./firebase-app.js` |
| `maplibre/` | MapLibre GL JS, voor het kaartje tijdens de rit | 4.7.1 | BSD-3-Clause (`maplibre/LICENSE.txt`) | npm `maplibre-gl` (`dist/`) |
| `fonts/` | Barlow 400/500/600/700 en Barlow Condensed 500/600/700, latin en latin-ext | Fontsource 5.3.1 (Barlow), 5.3.0 (Barlow Condensed) | SIL Open Font License 1.1 | npm `@fontsource/barlow`, `@fontsource/barlow-condensed` |

Bijwerken: download het pakket met `npm pack <naam>@<versie>`, pak het uit en kopieer dezelfde bestanden. Bij Firebase daarna in `firebase-auth.js` en `firebase-firestore.js` het adres `https://www.gstatic.com/firebasejs/<versie>/firebase-app.js` vervangen door `./firebase-app.js`. Verhoog daarna `?v=` in `index.html` en test inloggen, sync, de 3D-rit en het kaartje.
