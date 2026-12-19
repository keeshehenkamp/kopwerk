# Kopwerk: werkafspraken

Fietstrainingsapp zonder build-stap; zie `README.md` voor de opbouw. Taal in de app: Nederlands, kort en nuchter.

## Ontwerpregels

Elk scherm moet in één blik te lezen zijn. Loop deze lijst na vóór je een scherm oplevert, ook als het alleen om een klein scherm gaat.

1. **Rangorde.** Niet alles op dezelfde manier: één ding het grootst, daarna hooguit twee of drie cijfers, de rest klein op één regel. Vraag per scherm: wat wil ik hier in één seconde weten, en wat moet ik doen?
2. **Cijfers voorop, weinig tekst.** Geen uitlegzinnen als het cijfer of de kop genoeg zegt. Koppen zijn kort ("Wisselen", niet "Andere training, zelfde idee").
3. **Geen vakken om cijfers.** Geen kaders, tegels of gekleurde zijbalkjes. Scheiden doe je met ruimte. Een kaart alleen waar hij echt iets bij elkaar houdt.
4. **Eén geheel.** Bij elkaar horende getallen staan dicht bij elkaar op één lijn, de uitleg direct onder het cijfer ("watt · doel 155"). Geen losse labels ver boven het getal.
5. **Veel contrast, kleur klein.** Cijfers en koppen zijn zwart (in donker wit). Kleur staat alleen in kleine accenten: een blokje bij het label, een stip, lijnen en balken in grafieken. Gebruik de tinten van het logo en de zones (`--z*`, `--acc`), geen eigen gemengde tinten. Vast per onderdeel: FTP en records oranjerood, fitheid blauw, vermoeidheid paars, goed en gereden groen. Op het rijscherm blijft groen, oranje of rood voor "zit ik goed", samen met een pijl de kant op die je moet.
6. **Bijzaken klein.** Hartslag, snelheid en afstand zijn leuk om te zien, niet belangrijk. Gebruik een icoontje waar dat een woord kan vervangen (`I`, Lucide). Uitleg alleen achter uitklappen, en dan alleen als het echt iets toevoegt.
7. **Een hoofdknop per scherm.** Andere acties zijn rustig of klein.
8. **Scrollen in plaats van tikken.** Geen pijltjes voor weken of maanden als een doorlopende lijst ook kan.
9. **Geen gegenereerde look.** Geen standaard kaartjes-met-randje-en-grijze-zin, geen standaardkleuren van Tailwind of shadcn (zinkgrijs, green-700 en zo), geen Inter, geen rijen van gelijke omlijnde knoppen, geen icoon voor een kop, geen smileys. Huisstijl Koers: Barlow Condensed voor koppen en cijfers, Barlow voor tekst, fel koersoranje (`--acc-fill`) met zwarte tekst erop (`--on-acc`) als accent. Vlakken scheiden zich door hun tint, niet door een rand; knoppen zijn gevuld, niet omlijnd. Kies kleuren uit de tokens bovenin `css/kopwerk.css`, nooit een eigen grijs.
10. **Alles op één plek.** Elk ding staat in één menu, niet ook nog ergens anders. Home: alleen vandaag (gevoel, wat er nog in te vullen is, de training, één regel van de coach als er iets verandert; geen status als alles goed is). Kalender: de week in het kort, deze en volgende week, eigen ritten, geweest. Trainingen: de bibliotheek. Voortgang: één doorlopende lijst zonder tabbladen (FTP en doel, fitheid en vorm, belasting per week, records en per maand). Profiel: instellingen (ook licht of donker), zonder uitlegzinnen die elders al staan.

## Coach en planning

- De planner haalt het meeste uit de tijd die je hebt. Meer tijd alleen adviseren als dat echt nodig is, in één korte zin zonder uitleg.
- Vrije tijd later in de week blijft niet leeg omdat er eerder een training gemist is: een gemiste dag telt niet als gebruikte trainingsdag of tijd.
- De planning verandert elke week: niet verder vooruit tonen dan deze en volgende week.
- Op zondag vraagt de app de tijd voor volgende week.
- Het doel of evenement bepaalt de trainingen. De planner verandert het schema uit zichzelf en zegt dat erbij: fase uit wat je echt reed, rustig terug na een gat, kiezen wat te weinig gedaan is, accent verschuiven als FTP-tests niet stijgen, vandaag aanpassen op gevoel en vorm.
- Alleen piek en afbouw hangen aan de datum van het evenement. Daarvoor telt wat je echt reed: een herstelweek is verdiend, en een week met bijna niets begint de opbouw opnieuw.
- Gevoel en hartslag beslissen samen. Een hoge hartslag alleen maakt niets lichter; dat doet pas zwaar gevoel. Een korte duurrit blijft staan: geen rit laten vervallen omdat hij onder vijf kwartier is. Eén rit verandert alleen de volgende zware training, twee of drie ritten de week, een trend de fase. Lichter en zwaarder doet de planner zelf; om meer tijd dan je opgaf vraagt hij.
- Zonder evenement werk je in doelblokken van twaalf weken. De coach kiest het doel zelf (de gebruiker hoeft niets te bedenken), de laatste week is een testweek, daarna begint het volgende blok.
- Een langere rit is geen korte rit met zone 2 erachter: meer werk, blokken uit elkaar, een eigen tweede soort werk per training, geen lange vlakke stukken.
- Rustig rijden tussen het werk is één stuk per kwartier, om en om iets lichter en iets steviger (`easyRun`). Geen blokjes van een paar minuten: dat maakt een training druk en zwaar om te zien.
- Realistisch blijven: een duurrit is minimaal ongeveer anderhalf uur in zone 2, een lange rit hoeft niet langer dan drie en een half uur. Meer tijd adviseren alleen als er echt te weinig is, en niet elke week.
- Tijd invullen: deze en volgende week via de klok in Kalender (en de vraag op zondag). De week in het kort (voortgang, fase, waarom) staat bovenaan Deze week in Kalender, niet op Home. Geen extra knoppen die hetzelfde doen.
- Een training afronden gaat altijd via dezelfde stappen: in de app gereden (gaat vanzelf), of via `logModal`: wat je deed (rit importeren, gefietst maar niet opgenomen met tijd en km, hardlopen, kracht, iets anders), de gegevens, hoe zwaar het was. Daarna toont het ritscherm de analyse en wat er in het schema verandert (`planDiff`). Geen andere ingangen of vensters die hetzelfde doen. Een fietsrit wordt vergeleken met de training van die dag: met vermogen op de blokken (`matchPlan`), zonder vermogen op tijd en gevoel (`matchFeel`, de ladder beweegt dan niet). De belasting van een buitenrit zonder vermogen komt uit duur maal gevoel, op je eigen lijn uit je trainerritten (`feelLine`); snelheid telt niet mee.
- Hardlopen telt mee in vermoeidheid en fitheid en in hoe zwaar de dag erna mag zijn, niet in je FTP. De belasting komt uit snelheid en gevoel (`runLoad`).
- Een slimme planner betekent niet veel informatie. Wisselen is één knop op dezelfde plek, zonder lijst of extra uitleg (`PACKS`: pakketten van minstens vier trainingen met hetzelfde doel). De dag blijft even lang en even zwaar bedoeld.
- Eigen ritten (een weekendje fietsen, een toertocht) plan je vooruit in Kalender met Plannen: datum, duur en zwaarte, zo ver vooruit als je wilt. Het schema eromheen toont de app alleen voor deze en volgende week. Een eigen rit staat vast en telt als lange rit of zware dag: geen zware training de dag ervoor, de dag erna kort, geen tweede lange rit en niet meer zware dagen dan anders (`ownWo`).
- Te weinig gereden (`shortfall`): de laatste twee gewone weken elk onder 60% van de geplande minuten (vuistregel). De planner bouwt dan vanzelf rustiger op, en de coach zegt in één regel dat meer nodig is en waarvoor (je evenement, of sterker worden). Niet na een herstelweek alleen, niet als je ziek was.
- Vandaag staat op Home en niet ook nog in Kalender.
- Onder Geweest in Kalender alleen wat je echt deed (geen gemiste trainingen), per week ingeklapt. Nog in te vullen trainingen staan op Home.
- De coach zegt op Home één ding tegelijk, in één regel: wat hij zag en wat er daardoor verandert.
- Onderbouwing: `docs/onderbouwing.md` geeft per regel het oordeel onderbouwd, deels of vuistregel, met bron en wat er echt gelezen is. Elke keuze in de planner gaat uit van die verzameling: zoek eerst daar, gebruik de getallen uit de bronnen en verzin geen eigen grenzen als er een bron is. Een nieuwe of gewijzigde regel krijgt daar een bron of het label vuistregel, en in de code een verwijzing. Staat er niets over, zeg dat eerlijk tegen Kees. Noem een vuistregel nooit bewezen.
- Een FTP is een schatting met marge (`ftpMargin`). Een verschil onder 5 W gaat niet vanzelf (`ftpAdopt`). Je kiest in Profiel je vaste test (`ftpTestOf`): ramptest, of 20 minuten (dan telt de rit als test via `r.std` en is geen verhouding nodig). Bij de ramptest geeft eenmalig een 20-minutentest ernaast je eigen verhouding (`calibrate`). Een test staat maar in één week tegelijk. De FTP-grafiek op Voortgang toont in een doelblok je waarschijnlijke FTP (schema maal het deel van de geplande belasting dat je reed, vanaf blokstart of je laatste test). Dat is alleen weergave: trainingen rekenen met je ingestelde FTP. Uit ritten gaat 20 minuten voor.
- Niet testen als het zwaar voelt: drie ritten zwaar, of twee zwaar met een lage hartslag, geeft eerst vier lichtere dagen (`easeWalk`). Pas als het binnen drie weken terugkomt een herstelweek.
- Belastingsratio en vorm zijn informatie: de ratio telt alleen buiten je schema en als het ook zwaar voelt, een lage vorm maakt nooit in zijn eentje iets lichter. Een rit veel langer dan je langste van 30 dagen is alleen een melding (`longJump`).
- Terug na een gat (`comeback`): 7-13 dagen een paar rustige dagen, 14-28 een stap terug en een lichtere week, langer twee stappen en een FTP-test. Een drukke week is geen waarschuwing.
- Blokken van 8 minuten hebben een vaste plek bij de doelen FTP en Gewoon beter worden (`vast`). Sweet spot is een gebied op gevoel, duurritten zitten onder in zone 2.
- Het doel van een blok gaat pas omhoog als een tussentest minstens 10 W boven het schema ligt (kleiner is meetruis). Het doel van een blok heeft een marge (`blockBand`) en een eindtest daarbinnen telt als gehaald (`blockHit`). De afbouw houdt een korte, harde prikkel en ongeveer evenveel ritten.
- Wie het schema volgt, krijgt de week die hij maandag zag. Wat al gereden is zoals het stond (en een rustdag die een rustdag bleef) houdt bij het indelen zijn plek (`d.role`); alleen wat anders liep, verandert de rest van de week. De controle 'vaste week' rekent dit door met vaste en willekeurige renners: nul veranderingen.
- Varianten van dezelfde prikkel delen hun opbouw (`progOf`, `famOf`): een nieuwe variant begint niet onderaan, en na een te zware training gaat de hele familie een stap terug. De treden en de uren van een week liggen op maandag vast; een rit of een FTP-test van deze week telt vanaf de week erna.
- De lange rit is de langste rit van de week en staat op de dag met de meeste tijd. Hij groeit vanaf je langste rit van de afgelopen zes weken (`longBefore`), per week hooguit tien minuten of een achtste. De dag erna is hooguit een uur rustig (tot negen uur per week).
- Een FTP-test rijd je fris: in een herstelweek of testweek vanaf donderdag, of in de eerste week na het herstel. Niet in de derde opbouwweek. De coach kondigt hem aan. Nooit kort na een zware rit (`testRest`): de dag na een zware rit of training niet (Stanley 2013), en drie dagen niet na een zeer zware (gevoel 8 of meer, zwaarder dan verwacht, of een test; Hammes 2016). Dat geldt ook voor buitenritten, hardlopen en zware trainingen die nog vóór de test gepland staan.
- Afbouw en evenementweek: geen nieuwe trainingen, maar die van je laatste weken (`familiar`); in de evenementweek op ongeveer de halve dosis. De week na je evenement is een herstelweek zonder test.
- Het doel is beter worden: wat de app meet, moet de planning veranderen en niet alleen tekst opleveren. Een training die voelt zoals verwacht wordt langzaam zwaarder; zwaarte is altijd relatief aan het verwachte gevoel van die soort. Herstel- en duurritten worden niet zwaarder.

## Niet doen

- Tredes (de ladder per soort training) zijn voor de planner: niet tonen in de app.
- Meldingen op de telefoon en een wekelijkse terugblik zijn afgewezen. Ook geen vaste teksten die je vragen je tijd na te kijken ("Klopt je tijd nog?").
- Groepsrit: alleen echte rijders, geen groepje of fietsers langs de weg.
- 3D-model van de fietser: voorlopig laten zoals het is. De wereld wordt sinds november 2026 route voor route opnieuw gebouwd (eerst de Mont Ventoux); de stijl is getekend en uit één stuk, geen realisme en geen korrelige texturen.

## Werkwijze

- Voor elke push die de planner of de trainingen raakt: open `tools/planner-test/` via een lokale webserver. Bovenaan moet ALLES GOED staan. Is dat niet zo, dan gaat er niets online.
- Elke klacht over een training of de planner wordt eerst een regel in `tools/planner-test/checks.js` die de fout vindt, en wordt daarna pas opgelost. Zo komt dezelfde fout niet terug.
- Bouw je nieuwe trainingen, kijk dan ook naar de inhoud op meerdere duren (1 uur, 2 uur), niet alleen of ze foutloos laden en de juiste lengte hebben.
- Controleer een wijziging in de browser op telefoon- en laptopformaat, licht en donker, met de demomodus voor het rijscherm.
- Verhoog het versienummer (`?v=`) in `index.html` bij elke wijziging aan css of js.
- Elke tekst die je in de app ziet staat in `$t('...')` (zie `js/taal.js`) en krijgt een Engelse en Spaanse vertaling in `js/taal/`. `node tools/taal/check.js` moet ALLES GOED geven.
- Committen en pushen alleen als Kees daarom vraagt; pushen zet het meteen live.
