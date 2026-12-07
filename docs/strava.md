# Strava-koppeling aanzetten

De koppeling zit in de app (Profiel, Koppelingen, knop "Koppel Strava"). Hij staat uit tot `CONFIG.strava` in `js/config.js` is ingevuld. Daarvoor zijn twee dingen nodig die alleen Kees kan maken: een Strava-app en een klein stukje server bij Cloudflare.

## Hoe het werkt

1. Je tikt op "Koppel Strava". Strava vraagt of Kopwerk je activiteiten mag lezen en ritten mag toevoegen.
2. Strava stuurt je terug naar de Worker bij Cloudflare. Die stuurt je door naar de website of naar de iPhone-app (`nl.kopwerk.app://strava`). Zo is er bij Strava maar één callback-domein nodig: dat van de Worker.
3. De Worker ruilt de code om voor een sleutel. Het Strava-geheim staat alleen in de Worker, nooit in de app.
4. Kopwerk haalt je fietsritten op (de eerste keer van de laatste twee maanden), daarna elk uur. Elke rit wordt naast de training van die dag gelegd.
5. Een rit die je in Kopwerk reed, gaat vanzelf naar Strava als binnenrit (.tcx met vermogen, hartslag en cadans; `stravaPush`, Worker `/upload`). Daarna staat er "View on Strava" bij. Ritten van buiten of uit een bestand gaan niet terug. Wie bij het koppelen alleen lezen toestond, ziet "ook versturen".
6. Ontkoppelen trekt de toegang ook bij Strava in (`/revoke`).

## Stappen voor Kees

1. **Cloudflare-account** maken op dash.cloudflare.com (gratis).
2. **Worker maken**: Workers & Pages, Create, Worker, naam `kopwerk-strava`, Deploy. Daarna Edit code, de inhoud van `worker/strava-worker.js` erin plakken, Deploy. Noteer het adres, bijvoorbeeld `https://kopwerk-strava.<jouwnaam>.workers.dev`.
3. **Strava-app maken** op strava.com/settings/api:
   - Application Name: Kopwerk. Category: Training. Website: het adres van de webversie.
   - Authorization Callback Domain: alleen het domein van de Worker, zonder `https://`, bijvoorbeeld `kopwerk-strava.<jouwnaam>.workers.dev`.
   - Een icoon uploaden (het Kopwerk-logo).
   - Noteer de Client ID en het Client Secret.
4. **Worker instellen**: in de Worker, Settings, Variables and Secrets:
   - `STRAVA_CLIENT_ID` als tekst: de Client ID.
   - `STRAVA_CLIENT_SECRET` als Secret: het Client Secret.
5. **Client ID en Worker-adres aan Claude geven.** Die komen in `js/config.js` (dat zijn openbare gegevens, geen geheim).

## Zonder koppeling

Onder elke rit uit Kopwerk staat "Bestand voor Strava": een .tcx met vermogen, hartslag en cadans (`rideFile`). Op de telefoon gaat het via delen, op de laptop als download. Daarna zet je hem zelf op Strava via strava.com/upload. Dat werkt voor iedereen, zonder Strava-app of goedkeuring.

## Voor andere gebruikers

Een nieuwe Strava-app werkt eerst alleen voor jezelf (1 sporter). Daarna:

1. **Tot 10 sporters**: zelf ophogen in de Strava API-instellingen, zonder beoordeling (Strava, 1 juni 2026).
2. **Meer dan 10**: de app ter beoordeling insturen via het Developer Program-formulier (link op developers.strava.com/docs/rate-limits). Strava vraagt schermafbeeldingen van de knop "Connect with Strava" en van elke plek waar Strava-gegevens staan. Strava belooft geen termijn en geen goedkeuring (API Policy 3.6).

Wat Strava daarvoor eist:

- Een privacybeleid dat online staat (API Policy 7.3). Het concept staat in `bedrijf/3-juridisch-appstore/privacybeleid.md` en is nog niet online.
- Een betaald Strava-abonnement van de ontwikkelaar voor een gewone app (API Policy 3.3).
- De officiële knop "Connect with Strava" (oranje of wit, 48 px hoog), ongewijzigd, die naar Strava's inlogpagina leidt. Download: developers.strava.com/downloads/1.1-Connect-with-Strava-Buttons.zip.
- Wie naar de rit op Strava linkt, gebruikt de tekst "View on Strava" (vet, onderstreept of #FC5200). Dat staat in de app bij ritten van Strava.
- Wie Strava noemt, zegt "Powered by Strava" of "Compatible with Strava", met het officiële logo los van het Kopwerk-logo. Download: developers.strava.com/downloads/1.2-Strava-API-Logos.zip.
- Strava-gegevens alleen aan die gebruiker tonen (API Policy 2.3), niet voor AI gebruiken (5.3), en op verzoek binnen 48 uur verwijderen (2.5, 6.3).

## Open punt: bewaren

Het Strava API Policy staat maar zeven dagen bewaren toe (art. 6.2: "You may not retain Strava Data in your cache for longer than seven (7) days") en verbiedt AI-gebruik van de gegevens (art. 5.3). Kopwerk bewaart een opgehaalde rit nu blijvend. Voor jezelf is dat geen probleem, maar voor de beoordeling door Strava wel. Opties: navragen bij developers@strava.com, ritten van Strava na zeven dagen weghalen, of andere gebruikers hun ritten laten binnenkomen via Apple Gezondheid (daar komen ritten van Strava, Garmin en Wahoo ook terecht).

## iPhone-app

In de app opent het inloggen bij Strava in een browservenster boven de app (`@capacitor/browser`); Strava stuurt terug naar `nl.kopwerk.app://strava`, dat de app opvangt (`@capacitor/app`, `appUrlOpen`). Daarvoor moet het iOS-project de URL-scheme `nl.kopwerk.app` registreren (Info.plist, `CFBundleURLTypes`) en beide plugins hebben.
