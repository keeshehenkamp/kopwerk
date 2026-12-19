# Kopwerk naar de App Store

Stand: 18 december 2026. Dit is het werkplan om Kopwerk van een persoonlijke webapp naar een betaalde app in de App Store te brengen, en het bedrijfje eromheen op te zetten. Elke taak staat bij één van vier sporen en is gemarkeerd:

- **[Claude]**: kan Claude in een thread doen (code, teksten, ontwerp, onderzoek).
- **[Kees]**: moet Kees zelf doen (accounts, betalen, ondertekenen, inschrijven, beslissen).
- **[samen]**: Claude bereidt voor, Kees beslist of rondt af.

## Waar de app nu staat

Kopwerk is een webapp zonder build-stap (gewone html, css en js, ongeveer 780 kB code), live via GitHub Pages. Er is een sterke kern: een coach die het schema maakt (`planner.js`, met eigen controles in `tools/planner-test/`), een player die een smart trainer via Web Bluetooth (FTMS/ERG) aanstuurt, analyse na de rit, import en export, sync via Firebase met Google-login, Strava-koppeling via een Cloudflare Worker, groepsritten, en een 3D-wereld (three.js) met de Mont Ventoux en de Ronde Hoep.

Wat een App Store-lancering bij de start (17-11-2026) tegenhield; de stand per punt staat erachter:

1. **Rijden werkt niet op iPhone of iPad.** Safari en elke app-webview op iOS hebben geen Web Bluetooth. Op iOS toont Kopwerk nu geen startknoppen. Juist het rijden is de kern, dus de iOS-app heeft een native Bluetooth-laag nodig. *Opgelost in de iOS-app (PR #6); nog te testen met de echte trainer.*
2. **Er is geen iOS-project.** Geen Xcode-project, geen Capacitor, geen ondertekening. Een app die alleen een website toont, wijst Apple af (richtlijn 4.2); met native Bluetooth, trainerbesturing en offline gebruik is dat geen probleem. *Opgelost: Capacitor 9 (deel 3, PR #20), Xcode-project in `ios/`.*
3. **De app is nu van één persoon.** `firestore.rules` laat alleen twee e-mailadressen van Kees toe. Een andere gebruiker kan niet synchroniseren. *Opgelost: ieder account leest en schrijft alleen zijn eigen gegevens.*
4. **Inloggen en privacy voldoen nog niet aan Apple.** Wie Google-login aanbiedt, moet ook Inloggen met Apple (of gelijkwaardig) aanbieden (4.8). Een account moet in de app te verwijderen zijn (5.1.1). Hartslag is een gezondheidsgegeven: daar is uitdrukkelijke toestemming en een privacybeleid voor nodig. *Deels: account verwijderen en inloggen met Apple en Google zijn er, op het web en in de iOS-app (PR #20; in de app nog in te stellen en te testen, zie `docs/ios-inloggen.md`); privacymanifest is er; privacybeleid en toestemming volgen.*
5. **Niet offline.** three.js komt van een CDN, de lettertypes van Google Fonts, en er is geen service worker. In een app moet alles meegeleverd worden (ook netter voor de AVG). *Grotendeels opgelost (04-12-2026): three.js, Firebase, MapLibre en de lettertypes staan in `lib/`. Alleen de kaarttegels van OpenFreeMap komen nog van internet. Een service worker voor de webversie volgt.*
6. **Geen verdienmodel in de code.** Geen abonnement, geen proefperiode, geen betaalscherm.
7. **Kleine losse eindjes.** Strava staat uit (`CONFIG.strava: null`), en dan geldt Strava's API-limiet (nieuwe apps eerst één atleet, daarna aanvragen). `docs/onderbouwing.md` staat nu in de repo. De app is in het Nederlands, Engels en Spaans (zie spoor 1).

## Besloten

- 04-12-2026: de voorstellen 2, 5 en 6 uit de onderbouwing worden doorgevoerd (FTP-doel bij 10 W, korte duurrit blijft, hartslag alleen verlicht niet).

- 17-11-2026: Kees heeft een Mac; de iOS-app wordt daar gebouwd.
- 17-11-2026: inloggen kan met Apple, Google of een eigen account.
- 17-11-2026: op de telefoon rijd je alleen in cijfers, zonder 3D-wereld.
- 02-12-2026: zolang Strava maar één gebruiker toelaat, laadt de iPhone-app ritten uit Apple Gezondheid (alleen lezen). Strava, Garmin en Wahoo zetten ritten daar vaak al vanzelf in. Kees zet in de Strava-app Gezondheid aan (Instellingen, Koppelingen of Apps, Gezondheid).
- 17-11-2026: er komt ook een versie voor de laptop (Mac en Windows). Voorstel: de repo wordt privé, de webversie verhuist naar Cloudflare Pages (gratis) en de iPad-app staat ook in de Mac App Store voor Macs met een Apple-chip. Een abonnement moet dan ook op het web te kopen zijn (bijvoorbeeld Stripe, samen met de App Store via RevenueCat).

## Spoor 1: Product en code

**Fase A: iOS-app die rijdt** (eerst, want dit is het grootste risico)

- [Claude] ✓ iOS-app (PR #6) samengevoegd op 02-12-2026; de webversie blijft zonder build-stap.
- [Claude] ✓ Capacitor toevoegen: de bestaande webapp gaat ongewijzigd in een native iOS-schil. Webversie blijft gewoon werken. (17-11-2026, Capacitor 8, bundle-ID voorlopig `nl.kopwerk.app`)
- [Claude] ✓ Bluetooth-laag die op het web Web Bluetooth gebruikt en in de app de native plugin (`@capacitor-community/bluetooth-le`, via `js/native.js`): FTMS-trainer, ERG, hartslagmeter. Getest met een nagebootste trainer; nog te testen met de echte trainer.
- [Claude] ✓ Alles meeleveren in de app: three.js, Firebase, MapLibre en lettertypes in `lib/` (04-12-2026, grondige update deel 2). Nog te doen: een service worker voor de webversie, en de grote versiesprongen (three.js 0.187, Firebase 13, MapLibre 6) elk apart.
- [Claude] Scherm aan houden en geluid tijdens een rit met native plugins; app op de achtergrond mag de rit niet breken. Scherm aan ✓ (KeepAwake), Bluetooth blijft verbonden op de achtergrond ✓; geluid nog na te lopen op de iPhone.
- [Claude] ✓ Op de telefoon rijd je alleen in cijfers (besloten 17-11-2026): het rijscherm zonder 3D-wereld. De 3D-wereld wordt op de telefoon niet geladen. Op iPad en laptop blijft hij; prestaties op iPad meten en zo nodig een lichtere stand maken (het fietsermodel is 1,7 MB, de Ventoux-hoogtekaart 0,5 MB).
- [Kees] Xcode 27 installeren op je Mac en daar bouwen en ondertekenen (Kees heeft een Mac, dus geen bouwdienst nodig). Controleer eerst: Apple-menu, Over deze Mac, er moet een Apple-chip (M1 of nieuwer) staan. Met een gratis Apple ID kan het al op je eigen iPhone (Debug-versie, 7 dagen geldig, zonder Inloggen met Apple).
- [Kees] Testen met de eigen trainer en hartslagmeter via TestFlight.
- [Claude] ✓ Inloggen met Apple en Google in de iOS-app via iOS zelf (PR #20). Apple alleen in de Release-build, omdat het een betaald account vraagt.
- [Kees] Google in de app aanzetten: iOS-app toevoegen in Firebase en het CLIENT_ID doorgeven (5 minuten, stappen in `docs/ios-inloggen.md`).
- [Kees] Op de iPhone testen: inloggen met Google, account verwijderen, tekstgrootte (Instellingen, Weergave, Tekstgrootte) en VoiceOver op Home en het rijscherm.

**Grondige update (04-12-2026)**: eerst de webversie in Chrome helemaal laten werken, daarna pas iets aan de iOS-app. Deel 1 (alles nalopen in Chrome, controles bij elke PR) en deel 2 (meeleveren, fouten opvangen) in één PR, ✓ samengevoegd 17-12-2026 (PR #16). Deel 3 (PR #20, ✓ samengevoegd 18-12-2026): Capacitor 9 (iOS 16 of nieuwer, start via SwiftUI, Capacitor wordt uit `node_modules` meegebouwd), privacymanifest (`PrivacyInfo.xcprivacy`), inloggen met Apple en Google in de app, en toegankelijkheid (contrast van de oranje knoppen in donker, namen voor VoiceOver met een vaste controle in `tools/app-test`, de app zoomt mee met de tekstgrootte van iOS tot 120%). Ook opgelost: de eigen plugins (Gezondheid) werden in de app niet aangemeld, omdat de app niet via `MainViewController` startte. Let op: Capacitor 9 vraagt Xcode 27, en dat draait alleen op een Mac met Apple-chip (M1 of nieuwer) met macOS 26.6 of nieuwer. Vanaf april 2027 eist Apple dat ook voor elke upload naar de App Store.

**Fase B: klaar voor vreemden**

- [Claude] ✓ Firestore-regels voor iedere gebruiker (alleen je eigen gegevens) in plaats van de twee vaste adressen. Groepsritten blijven zoals ze zijn.
- [Claude] ✓ Inloggen met Apple, Google of een eigen account met e-mail en wachtwoord (besloten 17-11-2026); account en alle gegevens verwijderen vanuit Profiel. In de iOS-app nog alleen e-mail (zie Fase A).
- [Claude] Toestemmingsvraag voor hartslag en gezondheidsgegevens bij de eerste keer.
- [Claude] Eerste keer openen voor een onbekende gebruiker: kort en zonder uitleg, binnen de ontwerpregels (niveau, tijd, doel, trainer koppelen).
- [Claude] Kwaliteitsronde tekst en ruwe randjes. Deel 1 (Home, Profiel, Voortgang, training bekijken) ✓ samengevoegd 02-12-2026 (PR #11). Deel 2 (rijscherm: dubbele demo- en blokregels, punten in 3D, sterren in cijfers, bovenbalk klein en zwart) ✓ samengevoegd (PR #15).
- [Claude] ✓ Rijscherm rustiger: vaste cadansblok, minder tekst, helling van nu, klim als geheel (PR #9, samengevoegd 02-12-2026).
- [Claude] Scherm met licenties en bronnen (OpenStreetMap, OpenFreeMap, Terrain Tiles, Kenney, three.js, lettertypes).
- [Claude] ✓ Foutmeldingen opvangen zonder extra dienst en zonder tracking (`js/fouten.js`, 04-12-2026): de laatste 20 op het apparaat en, met een account, in `users/{uid}/fouten` in Firestore. Kees leest ze in de Firebase-console. Account verwijderen wist ze mee. Moet in het privacybeleid.
- [Claude] ✓ `tools/planner-test/` en de nieuwe `tools/app-test/` (alle functies in Chrome, telefoon en laptop, licht en donker, zonder inloggen via `?test`) draaien bij elke pull request en push naar `main` (`.github/workflows/controle.yml`, 04-12-2026).
- [samen] ✓ `docs/onderbouwing.md` in de repo zetten.
- [samen] ✓ Voorstellen 2, 5 en 6 uit `docs/onderbouwing.md` doorgevoerd op 04-12-2026 (besluit Kees): het FTP-doel stijgt pas bij 10 W voorsprong, een korte duurrit blijft staan, en een hoge hartslag alleen maakt niets lichter (de melding bij de rit blijft). Elk met een controle in `tools/planner-test/checks.js`.
- [Claude] ✓ Hartslag: de lijn komt alleen uit trainerritten, contactloze waarden en geschat Strava-vermogen tellen niet mee (PR #18, samengevoegd 17-12-2026).
- [Claude] ✓ De app-test zocht Vrij rijden op Vandaag, waar die knop alleen op een rustdag staat; hij zoekt nu in Trainingen (PR #19).
- [Claude] ✓ Meerdere talen: Nederlands, Engels en Spaans (besluit Kees, 17-12-2026). De app volgt de taal van het apparaat (onbekende taal: Engels), en in Profiel kies je zelf. iOS kent de drie talen, ook de toestemmingsvragen, zodat de App Store ze toont. ✓ Samengevoegd 18-12-2026 (PR #21), samen met PR #20; ook de nieuwe teksten voor inloggen in de iOS-app zijn vertaald. Een volgende taal is een woordenboek erbij.
- [Kees] De Engelse en Spaanse teksten (door Claude vertaald) laten nalezen door iemand die de taal als moedertaal spreekt, vóór de lancering.
- [Claude] App Store-listing, screenshots, privacybeleid en voorwaarden ook in het Engels en Spaans.
- [Claude] Uitstraling: de app oogde als een AI-gebouwde app (onderzoek 19-12-2026). Besluit Kees: eerst de basis vervangen, dan een eigen handtekening. Stap 1 (PR #22, open): eigen kleuren in plaats van Tailwind, fel koersoranje met zwarte tekst, Barlow in plaats van Inter, gevulde knoppen zonder randen, geen icoon voor koppen en geen smileys. Stap 2 volgt: de getekende wereld naar Home en een nieuw app-icoon.

- [Claude] ✓ Eigen trainingen maken, bewaren, aanpassen en rijden in Trainingen (PR #10, samengevoegd 02-12-2026). Later te overwegen: een eigen training op een dag in het schema zetten.

**Fase C: abonnement**

- [Claude] Abonnement via Apple (StoreKit), met een proefperiode, betaalscherm, herstellen van aankopen. Een dienst als RevenueCat maakt dit en Android later veel eenvoudiger.
- [Claude] Bepalen wat gratis blijft en wat betaald is (zie spoor 3).

**Later (na de lancering)**

- [Claude] Android in de Play Store (op Android werkt Web Bluetooth al; met Capacitor is het vooral inpakken).
- [Claude] Ritten naar Apple Gezondheid schrijven (lezen kan al); Apple Watch als hartslagmeter.
- [Claude] ✓ Strava-koppeling twee kanten op, voor website en iPhone-app (PR #12, samengevoegd 02-12-2026). Staat pas aan na de stap hieronder.
- [Claude] ✓ Bestand voor Strava onder elke rit uit Kopwerk, om zelf te uploaden (PR #17, samengevoegd 17-12-2026).
- [Kees] Strava aanzetten: Cloudflare-account, Worker en Strava-app maken (stappen in `docs/strava.md`).
- [Kees] Strava-API-capaciteit aanvragen zodra er gebruikers zijn (eerst zelf naar 10, daarna beoordeling).
- [samen] Strava bewaart-regel (7 dagen, API Policy 6.2): kiezen tussen navragen bij Strava, Strava-ritten na 7 dagen weghalen, of Apple Gezondheid voor andere gebruikers.

## Spoor 2: App Store en regels

- [Kees] Apple Developer Program: € 99 per jaar. Als eenmanszaak schrijf je je in als **individu** (Apple accepteert alleen rechtspersonen als organisatie, met een D-U-N-S-nummer). De verkopersnaam in de Store is dan je eigen naam.
- [Kees] Handelaarsstatus (EU, DSA): wie geld verdient, moet in de EU-Store een adres, telefoonnummer en e-mail tonen. Overweeg een zakelijk postadres en een apart nummer als je je huisadres niet openbaar wilt hebben.
- [Kees] In App Store Connect: belasting- en bankgegevens, het betaalde-apps-contract, en aanmelden voor het Small Business Program (15% in plaats van 30% commissie).
- [Claude] Privacybeleid en gebruiksvoorwaarden (Nederlands en Engels), met een medische disclaimer: trainingsadvies, geen medisch advies.
- [Claude] Het privacylabel van Apple invullen (welke gegevens, waarvoor, gekoppeld aan de gebruiker): e-mail, gezondheid (hartslag), fitness (ritten), geen tracking. Het privacymanifest in de app (`ios/App/App/PrivacyInfo.xcprivacy`, PR #20) noemt al: e-mail, voornaam (groepsrit), account-id, gezondheid, fitness, foutmeldingen en eigen inhoud, alles voor de werking van de app; het label moet daarmee overeenkomen.
- [Claude] Toegankelijkheidslabels in App Store Connect (VoiceOver, grotere tekst, voldoende contrast, minder beweging): pas invullen na een test op de iPhone.
- [samen] Verwerkersovereenkomsten nalopen voor Firebase (Google), Cloudflare en eventueel RevenueCat; Firebase-gegevens bij voorkeur in de EU.
- [Claude] Exportverklaring (alleen https, dus vrijgesteld), leeftijdsclassificatie, categorie Gezondheid en fitness.
- [Claude] Strava-merkregels volgen (officiële knop "Connect with Strava", "Powered by Strava"); de officiële afbeeldingen komen van developers.strava.com/guidelines.
- [Claude] Merknaam "Kopwerk" nakijken in de registers van BOIP en EUIPO en welke domeinnamen vrij zijn.
- [Kees] Eventueel merk registreren bij het BOIP (Benelux, vanaf ongeveer € 270) als de naam vrij is.

## Spoor 3: Bedrijf en geld

- [Kees] Inschrijven bij de KvK als eenmanszaak (eenmalig ongeveer € 80). Daarmee krijg je een btw-nummer.
- [samen] Btw: Apple verkoopt de app aan de klant en draagt de btw daarover af. Jij factureert in feite aan Apple. Met de kleineondernemersregeling (KOR, tot € 20.000 omzet per jaar) heb je vrijwel geen btw-administratie. Claude zet de keuze op een rij; laat het bij twijfel nakijken door een boekhouder.
- [samen] Inkomstenbelasting: winst uit onderneming of resultaat uit overige werkzaamheden, afhankelijk van uren en omvang. Ondernemersaftrek vraagt 1.225 uur per jaar; dat haal je naast ander werk meestal niet.
- [Kees] Zakelijke bankrekening (mag ook een tweede privérekening, maar een aparte rekening houdt het overzichtelijk).
- [Claude] Eenvoudige boekhouding opzetten: kosten (Apple € 99, domein, Firebase, Cloudflare, eventuele bouwdienst) en inkomsten per maand, in een sheet of boekhoudpakket.
- [samen] Prijs en verdienmodel kiezen. Ter vergelijking (prijzen kort na te checken): Zwift en TrainerRoad rond € 20 per maand, Rouvy en Wahoo SYSTM rond € 15, MyWhoosh gratis. Voorstel om over te beslissen: twee weken of een maand gratis, daarna rond € 7 per maand of € 60 per jaar, met plannen en terugkijken gratis en rijden met de coach betaald.
- [Claude] Begroting: vaste kosten per jaar en hoeveel betalende gebruikers nodig zijn om quitte te spelen.

## Spoor 4: Merk, website en marketing

- [Claude] Merkgids op één pagina: logo, kleuren (`--acc`, zones), lettertypes (Barlow Condensed, Inter), toon (kort en nuchter).
- [Kees] Domeinnaam kopen (bijvoorbeeld kopwerk.app of kopwerk.nl, wat vrij is) en een e-mailadres op dat domein voor support.
- [Claude] Website: een landingspagina met wat Kopwerk is, beelden uit de app, een wachtlijst of TestFlight-aanmelding, plus de pagina's voor privacy, voorwaarden en support (die heeft Apple nodig). De webapp zelf kan op een subdomein blijven.
- [Claude] App Store-pagina: naam, ondertitel, trefwoorden, beschrijving, en screenshots voor iPhone (6,9 inch) en iPad (13 inch), plus eventueel een korte video met de 3D-rit.
- [Kees] Social-media-accounts aanmaken (Instagram, eventueel TikTok of YouTube, een Strava-club) en zelf posten of goedkeuren.
- [Claude] Contentplan voor de eerste drie maanden: korte clips van de Ventoux en de Ronde Hoep, hoe de coach een week bijstuurt, bouwverhalen van een nieuwe route.
- [samen] Bètatesters werven via TestFlight (wielerclubs, vrienden, Nederlandse fietsforums en groepen). Claude schrijft de oproep, Kees plaatst hem.
- [Claude] Persbericht en lijst met Nederlandse fietsmedia en podcasts voor de lancering.

## Mijlpalen

1. **Fundament**: accounts en beslissingen van Kees rond (Apple, KvK, domein, prijs).
2. **TestFlight-bèta**: iOS-app die rijdt, open voor andere gebruikers, privacybeleid online.
3. **Indienen**: abonnement, Store-pagina, screenshots, website live.
4. **Lancering**: publiek in de App Store, aankondiging, eerste maand bijsturen op wat testers en gebruikers zeggen.

## Voorgestelde volgende threads

In deze volgorde, waarbij 1 en 2 tegelijk kunnen lopen:

1. **Bedrijf en accounts opzetten**: een stappenlijst voor Kees (Apple Developer, KvK, domein, bank, handelaarsstatus), plus de beslissingen over prijs en talen.
2. **iOS-app die rijdt**: Capacitor en native Bluetooth, rijden in cijfers op de telefoon, alles offline meegeleverd, eerste build op TestFlight vanaf je Mac.
3. **Klaar voor andere gebruikers**: Firestore-regels per gebruiker, Inloggen met Apple, account verwijderen, toestemming voor hartslag, eerste keer openen, licentiescherm.
4. **Privacy, voorwaarden en merknaam**: privacybeleid, gebruiksvoorwaarden met disclaimer, Apple-privacylabel, merknaamcheck.
5. **Abonnement en prijs**: verdienmodel kiezen, StoreKit of RevenueCat inbouwen, betaalscherm.
6. **Website, Store-pagina en social media**: landingspagina, screenshots en teksten, contentplan, bèta-oproep.

## Tekst voor de projectinstructies

Kopieer dit naar de instructies van het project:

> Dit project runt Kopwerk als klein bedrijf: de app perfectioneren, in de App Store krijgen en alles eromheen (geld, juridisch, merk, website, social media). Het werkplan staat in `docs/ROADMAP.md` in de repo keeshehenkamp/kopwerk; houd daar bij wat af is en wat er besloten is.
>
> - Schrijf in het Nederlands, kort en nuchter. Begin met wat ik moet weten of doen.
> - Voor code gelden `CLAUDE.md` en `README.md` in de repo. Werk op een eigen branch met een pull request; alleen een merge naar `main` zet iets live, en dat doe ik zelf.
> - Eén thread per onderwerp uit de roadmap. Zet bij elke taak of jij het kunt doen of dat ik het moet doen.
> - Doe zelf wat kan. Vraag mij alleen bij geld uitgeven, accounts aanmaken of ondertekenen, iets publiceren of versturen naar buiten, en keuzes die het product of de prijs veranderen. Geef dan één aanbeveling.
> - Bij belasting, juridische en privacyzaken: geef de stand van de regels met bron, en zeg erbij wanneer een boekhouder of jurist het moet nakijken.
> - Teksten voor buiten (Store, website, social) leg je mij eerst voor.
