'use strict';
/* ================= planner ================= */
const GOALS={
  ftp:{name:$t('FTP verhogen'),long:'duur',
    plan:$t('Elke week blokken van acht minuten, daarnaast drempel en sweet spot op gevoel. In de derde opbouwweek komt VO2max erbij.'),
    slots:[['sweetspot','drempel','vo2'],['drempel','sweetspot','vo2'],['drempel','vo2','sweetspot']],
    why:{sweetspot:$t('Veel minuten vlak onder je FTP: stevig, maar vol te houden.'),drempel:$t('Rijden op je FTP zelf maakt precies dat vermogen houdbaarder en uiteindelijk hoger.'),vo2:$t('Je FTP kan niet hoger dan je maximale zuurstofopname toelaat. Deze training tilt dat plafond op.'),duur:$t('Rustige uren vergroten je aerobe basis, waardoor je meer drempelwerk aankunt.')}},
  klimmen:{name:$t('Beter klimmen'),long:'duurklim',
    plan:$t('Klimkracht op lage cadans en drempelwerk, met VO2max voor de steile stukken en een lange rit met klimblokken.'),
    slots:[['kracht','sweetspot','vo2'],['klim','drempel','vo2'],['drempel','klim','vo2']],
    why:{kracht:$t('Lage cadans met veel weerstand bouwt de kracht op waarmee je een lange klim zittend omhoog duwt.'),klim:$t('Lange blokken op lage cadans bootsen een klim na en trainen de kracht waarmee je zittend omhoog rijdt.'),sweetspot:$t('Een lange klim rijd je net onder je drempel. Hier bouw je de minuten op dat vermogen op.'),drempel:$t('Hoe hoger je drempelvermogen per kilo, hoe sneller je boven bent.'),vo2:$t('Steile stroken en versnellingen bergop vragen vermogen boven je drempel.'),duurklim:$t('Klimmen met vermoeide benen: tempoblokken op lage cadans midden in een lange rit.')}},
  duur:{name:$t('Lange tocht uitrijden'),long:'duurtempo',
    plan:$t('Tempo en sweet spot, plus een lange rit die eindigt op tempo.'),
    slots:[['tempo','sweetspot','tempo'],['sweetspot','tempo','tempo'],['tempo','sweetspot','drempel']],
    why:{tempo:$t('Dit is het tempo dat je tijdens een lange tocht urenlang wilt kunnen rijden.'),sweetspot:$t('Verhoogt het vermogen waarop je lang comfortabel blijft, zodat hetzelfde tempo minder kost.'),drempel:$t('Een hogere drempel geeft reserve op heuvels en bij tegenwind.'),duurtempo:$t('De belangrijkste rit voor dit doel: veel uren, met aan het eind nog een blok op tempo.'),duur:$t('Uren maken is voor dit doel de kern. Blijf rustig, dan houd je het vol.')}},
  koers:{name:$t('Wedstrijden en groepsritten'),long:'duur',
    plan:$t('Korte, harde inspanningen die steeds terugkomen: VO2max, 30/30 en sprints, met drempelwerk om te herstellen.'),
    slots:[['vo2','anaeroob','sprint'],['vo2','drempel','anaeroob'],['anaeroob','vo2','sprint']],
    why:{vo2:$t('Aanvallen pareren en gaten dichten duurt een paar minuten ver boven je drempel. Dat train je hier.'),anaeroob:$t('Steeds opnieuw versnellen uit bochten en na demarrages, met weinig rust ertussen.'),sprint:$t('Explosiviteit voor de sprint en om een wiel te pakken.'),drempel:$t('Een hoge drempel betekent dat je tussen de versnellingen door herstelt in plaats van verder leegloopt.'),duur:$t('De aerobe basis bepaalt hoe fris je de finale haalt.')}},
  sprint:{name:$t('Beter sprinten'),long:'duur',
    plan:$t('Sprints en kracht, met korte harde intervallen zodat je na een zware finale nog kunt aanzetten.'),
    slots:[['sprint','anaeroob','drempel'],['kracht','sprint','vo2'],['sprint','vo2','anaeroob']],
    why:{sprint:$t('Maximaal vermogen in seconden: de kern van dit doel.'),kracht:$t('Lage cadans met veel weerstand geeft de kracht die je in een sprint uit een lage snelheid nodig hebt.'),anaeroob:$t('Herhaald aanzetten met weinig rust, zodat je na een zware finale nog kunt sprinten.'),vo2:$t('Een grotere motor betekent dat je frisser aan de sprint begint.'),drempel:$t('Een hoge drempel zorgt dat je de sprint haalt zonder al leeg te zijn.'),duur:$t('Rustige uren zorgen dat je de zware trainingen goed verwerkt.')}},
  fit:{name:$t('Gewoon beter worden'),long:'duur',
    plan:$t('Een brede mix: elke week blokken van acht minuten en daarnaast een andere prikkel.'),
    slots:[['sweetspot','vo2','sprint'],['drempel','anaeroob','tempo'],['vo2','sweetspot','sprint']],
    why:{sweetspot:$t('Stevig rijden dat je lang volhoudt, goed voor je uithoudingsvermogen.'),vo2:$t('Korte harde intervallen verbeteren je conditie het snelst per geïnvesteerde minuut.'),drempel:$t('Leert je lang een stevig tempo vast te houden.'),anaeroob:$t('Maakt je beter in herhaald versnellen en snel herstellen.'),sprint:$t('Houdt snelheid en explosiviteit erin.'),tempo:$t('Stevig doorrijden zonder dat het echt zwaar wordt.')}}
};
const WHY={vier8:$t('Zwaar maar vol te houden: deze vorm gaf in de enige studie bij recreatieve wielrenners de meeste winst.'),test20:$t('Eén keer naast de ramptest: zo rekent de app voortaan met jouw eigen verhouding in plaats van 75%.'),souplesse:$t('Hoge cadans maakt je trapbeweging soepeler, zodat hetzelfde vermogen minder kracht per trap kost.'),herstel:$t('Herstel hoort bij het plan: hier zet je lichaam het werk van de zware dagen om in vooruitgang.'),duur:$t('Rustige uren vormen de basis waarop de zware trainingen hun effect hebben.'),openers:$t('In een herstelweek houden korte prikkels de benen scherp zonder nieuwe vermoeidheid.'),ramptest:$t('Met een actuele FTP kloppen alle doelvermogens in je schema.')};
Object.assign(WHY,{
  overunder:$t('Wisselen rond je drempel leert je lichaam verzuring kwijt te raken terwijl je doorrijdt, zoals wanneer het tempo even omhoog gaat.'),
  drempelramp:$t('Tijd rond je FTP, met een sterk einde: zo rijd je ook een klim die steeds steiler wordt.'),
  ssaanzet:$t('Veel minuten onder je drempel, met korte versnellingen zoals bij het begin van een helling.'),
  oplopend:$t('Lang werk op tempo en sweet spot zonder dat het zwaar begint: je bouwt het rustig op.'),
  tempocad:$t('Tempo op hoge cadans spaart je benen, zodat je in een lange, vlakke tocht langer doorrijdt.'),
  i3015:$t('Korte intervallen met nog kortere rust houden je lang dicht bij je maximale zuurstofopname.'),
  i4020:$t('Herhaald aanzetten met weinig herstel, zoals op hellingen die snel na elkaar komen.'),
  piramide:$t('Afwisselend lang en kort boven je drempel: een brede prikkel voor je maximale zuurstofopname.'),
  microbursts:$t('Snelle versnellingen en herstel binnen seconden, zoals in een koers of snelle groep.'),
  groepsrit:$t('Tempo met korte versnellingen: precies wat een snelle groepsrit vraagt.'),
  fartlek:$t('Een mix van korte en langere inspanningen houdt je breed fit en is een prettige afwisseling.'),
  colsim:$t('Eén lang blok op lage cadans, zoals een col: gelijkmatig rijden en niet te hard beginnen.'),
  staand:$t('Op een steile klim wissel je tussen zitten en staan. Hier oefen je dat zonder je ritme te verliezen.'),
  topsprint:$t('Over de top doorrijden als het zwaar is: daar maak je in een heuveltocht het verschil.'),
  muurtjes:$t('Korte, steile hellingen vol aanzetten en daarna op tempo doorrijden, zonder echte rust.'),
  kasseien:$t('Minutenlang vermogen rond je drempel op lage cadans, zoals op een kasseistrook.'),
  krachtsprint:$t('Kracht en explosiviteit uit een lage cadans, met weinig vermoeidheid.'),
  duurkracht:$t('Rustig rijden op lage cadans laat je spieren wennen aan veel kracht per trap, zoals op een lange klim.'),
  cadansladder:$t('Een hogere cadans maakt je trapbeweging soepeler en ronder.'),
  herstelcad:$t('Doorbloeding zonder belasting: daar herstel je van.'),herstelgolf:$t('Doorbloeding zonder belasting: daar herstel je van.'),herstelspin:$t('Doorbloeding zonder belasting, met wat aandacht voor je trapbeweging.'),
  duurgolf:$t('Rustige uren vormen de basis waarop de zware trainingen hun effect hebben.'),duuropbouw:$t('Rustige uren vormen de basis; het einde went je aan doortrappen als je al even onderweg bent.'),
  duursprint:$t('Sprints in een lange rit houden je benen wakker op rustige uren.'),duurss:$t('Veel uren met stevige blokken: zo blijf je vermogen leveren als je al even onderweg bent.'),
  spinups:$t('Een hogere cadans maakt je trapbeweging soepeler.'),cadansgolf:$t('Wisselen van cadans maakt je trapbeweging breder inzetbaar.'),
  openers30:$t('Korte prikkels houden de benen scherp zonder nieuwe vermoeidheid.'),scherp:$t('Korte blokken op je drempel houden het gevoel vast zonder nieuwe vermoeidheid.'),prikkels:$t('Korte prikkels houden de benen scherp zonder nieuwe vermoeidheid.'),
  sslang:$t('Veel minuten onder je drempel in één stuk: het lijkt op lang klimmen of hard doorrijden.'),ssgolf:$t('Wisselen rond sweet spot houdt je lang bezig zonder dat het voelt als één lang blok.'),
  drempelkort:$t('Veel tijd op je FTP, verdeeld over korte blokken.'),tijdrit:$t('Eén gelijkmatig blok traint precies het vermogen dat je lang volhoudt.'),
  tempolang:$t('Lang hetzelfde vermogen vasthouden: dat wil je in elke lange rit kunnen.'),tempogolf:$t('Tempo met korte versnellingen, zoals in een groep of op golvende wegen.'),
  vo2oplopend:$t('Eindigen boven het punt waar het zwaar wordt, vergroot je maximale zuurstofopname.'),minuut:$t('Veel korte harde stukken: dicht bij je maximale zuurstofopname met telkens wat rust.'),tabata:$t('Zeer kort en voluit: traint herhaald aanzetten met bijna geen herstel.'),
  heuveltrein:$t('Klimmetjes die snel op elkaar volgen: je leert herstellen terwijl je doorrijdt.'),klimtrappen:$t('Rustig beginnen en sterk eindigen: zo rijd je een klim die steeds steiler wordt.'),tweecols:$t('Na een lange klim nog een lange klim: dat vraagt goed indelen.'),
  heuvelstart:$t('Kracht vanuit een lage cadans, zoals op een steile helling.'),zwaarlicht:$t('Afwisselend kracht en souplesse op hetzelfde vermogen.'),langesprint:$t('Een sprint volhouden tot de streep vraagt meer dan een korte explosie.'),sprintblok:$t('Sprinten op vermoeide benen, zoals in een finale.'),
  kasseitempo:$t('Kracht blijven zetten op lage cadans, ook als het zwaar wordt.'),koersdag:$t('Wisselend tempo met korte versnellingen, zoals in een wedstrijd.'),demarrage:$t('Na een aanval moet je kunnen doorrijden: daar traint dit op.')
});
const NEED={vier8:2,tempo:3,klim:3,kracht:3,sweetspot:3,drempel:2,heuvels:2,vo2:1,anaeroob:1,sprint:1,
  sslang:3,ssgolf:3,drempelkort:2,tijdrit:2,tempolang:3,tempogolf:3,vo2oplopend:1,minuut:1,tabata:1,heuveltrein:2,klimtrappen:3,tweecols:3,heuvelstart:1,zwaarlicht:3,langesprint:1,sprintblok:2,kasseitempo:2,koersdag:2,demarrage:2,
  overunder:2,drempelramp:2,ssaanzet:3,oplopend:3,tempocad:3,i3015:1,i4020:1,piramide:1,microbursts:1,groepsrit:2,fartlek:2,colsim:3,staand:2,topsprint:2,muurtjes:2,kasseien:2,krachtsprint:1};
/* Je niveau bij de start: hoeveel uur per week past en hoe lang je langste rit nu is. Na de eerste FTP-test
   en een paar weken ritten weegt wat je echt doet mee. */
const NIVEAU={
  beginner:{name:$t('Beginner'),desc:$t('Je fietst sinds kort of af en toe; ritten tot ongeveer een uur.'),base:3.5,long:60},
  recreant:{name:$t('Recreant'),desc:$t('Je fietst regelmatig; ritten van één tot twee uur.'),base:5.5,long:105},
  gevorderd:{name:$t('Gevorderd'),desc:$t('Je fietst een paar keer per week en rijdt tochten van 100 km of meer.'),base:8,long:180},
  ervaren:{name:$t('Ervaren'),desc:$t('Je traint gestructureerd en rijdt lange of zware tochten.'),base:10.5,long:270}
};
const NIV_KEYS=Object.keys(NIVEAU);
const nivIdx=st=>{const i=NIV_KEYS.indexOf(st.profile.niveau);return i<0?2:i};
/* Varianten per soort prikkel: zo krijg je niet elke week dezelfde training. De eerste is de meest specifieke;
   in de piekweken voor je evenement kiest de coach die. */
const FAM={sweetspot:['sweetspot','ssaanzet','oplopend','sslang','ssgolf'],drempel:['drempel','overunder','drempelramp','drempelkort','tijdrit'],tempo:['tempo','tempocad','oplopend','tempolang','tempogolf'],
  vo2:['vo2','i3015','piramide','i4020','vo2oplopend'],anaeroob:['anaeroob','microbursts','i4020','minuut','tabata'],heuvels:['heuvels','topsprint','muurtjes','heuveltrein'],
  klim:['klim','staand','colsim','klimtrappen','tweecols'],kracht:['kracht','krachtsprint','heuvelstart','zwaarlicht'],sprint:['sprint','krachtsprint','langesprint','sprintblok'],kasseien:['kasseien','muurtjes','kasseitempo']};
/* het pakket van een training: waar je met één knop tussen wisselt, alleen wat bij je niveau past */
const packOf=(t,st)=>{const p=PACKS.find(x=>x.includes(t))||[t],nv=nivIdx(st);return p.filter(k=>TYPES[k]&&(TYPES[k].min||0)<=nv)};
function pickType(st,prof,base,monday,k,used,peak){
  const rough=prof===EVENTS.heuvels&&st.event&&evRough(st.event);
  const fam=(rough&&base==='heuvels'?['muurtjes','kasseien','heuvels']:null)||(prof.fam&&prof.fam[base])||FAM[base]||[base];
  const nv=nivIdx(st),list=fam.filter(t=>TYPES[t]&&(TYPES[t].min||0)<=nv);
  if(!list.length)return base;
  const wi=Math.floor(dayDiff(parseISO('2024-01-01'),monday)/7),off=peak?0:wi+k;
  /* binnen de familie: wat je het langst niet deed, bij gelijke stand op volgorde. In de piekweken vast de eerste: die lijkt het meest op je evenement */
  /* alleen ritten van voor deze week: wat je deze week al reed, verandert de rest van de week niet */
  const mk=iso(monday),lastOf=t=>(st.rides||[]).reduce((a,r)=>!r.sim&&r.type===t&&r.date<mk&&r.date>a?r.date:a,'');
  const order=list.map((_,j)=>list[(off+j)%list.length]);
  if(!peak)order.sort((a,b)=>lastOf(a)<lastOf(b)?-1:lastOf(a)>lastOf(b)?1:0);
  for(const t of order)if(!used.has(t))return t;
  return order[0];
}
/* welke zware trainingen deze week: de volgorde van je doel, maar wat je de afgelopen drie weken vaak deed zakt, zodat niets blijft liggen */
const baseOf=t=>Object.keys(FAM).find(b=>FAM[b].includes(t))||t;
function pickSlots(st,src,monday,n,stalled){
  /* werkt het niet (FTP-test zonder groei): verder terugkijken en zwaarder laten wegen, zodat je iets doet wat je weinig deed */
  const from=iso(addDays(monday,stalled?-42:-21)),to=iso(monday),cnt={},wt=stalled?1.5:.75;
  for(const r of st.rides||[]){const t=TYPES[r.type]?r.type:r.as;if(!r.sim&&r.date>=from&&r.date<to&&TYPES[t]){const b=baseOf(t);cnt[b]=(cnt[b]||0)+1}}
  return src.map((b,i)=>({b,i,s:i+(cnt[b]||0)*wt})).sort((x,y)=>x.s-y.s||x.i-y.i).slice(0,n).sort((x,y)=>x.i-y.i).map(x=>x.b);
}
/* Afbouw en evenementweek: geen nieuwe trainingen. De zware trainingen van je laatste vier weken, de korte harde eerst. */
function familiar(st,monday,n,used){
  const a=iso(addDays(monday,-28)),b=iso(monday),seen=[];
  for(const r of(st.rides||[]).filter(r=>!r.sim&&r.date>=a&&r.date<b).sort((x,y)=>y.ts-x.ts)){const t=TYPES[r.type]?r.type:r.as;if(t&&TYPES[t]&&TYPES[t].hard&&!isFtpTest(t)&&!seen.includes(t)&&!(used&&used.has(t)))seen.push(t)}
  return seen.sort((x,y)=>isSharp(y)-isSharp(x)).slice(0,n);
}
/* de korte prikkels van een herstelweek, en de rustige ritten met cadanswerk: één keer per week */
const PRIK=PACKS.find(p=>p.includes('openers')),SOUP=['souplesse','cadansladder','duurkracht','spinups','cadansgolf'];
/* je langste fietsrit van de zes weken voor deze week, in minuten; met minder dan drie ritten: wat bij je niveau past */
function longBefore(st,monday){
  const a=iso(addDays(monday,-42)),b=iso(monday),nv=NIVEAU[st.profile.niveau];let top=0,n=0;
  for(const r of st.rides||[])if(!r.sim&&r.date>=a&&r.date<b&&!['hardlopen','fitness','anders'].includes(r.type)){top=Math.max(top,(r.dur||0)/60);n++}
  return n>=3?Math.max(top,60):Math.max(top,nv?nv.long:90);
}
/* werkt het? De laatste twee FTP-tests, minstens vier weken uit elkaar. Bijna geen groei: het accent verschuift. */
function ftpTrend(st){
  const t=(st.rides||[]).filter(r=>isTestRide(r)&&ftpEstimate(r)).sort((a,b)=>a.date<b.date?-1:1);
  if(t.length<2)return null;
  const a=t[t.length-2],b=t[t.length-1];if(dayDiff(parseISO(a.date),parseISO(b.date))<28)return null;
  const from=ftpEstimate(a),to=ftpEstimate(b);return {from,to,stall:to<=from*1.01};
}

/* Het soort evenement bepaalt waar de trainingen op gericht zijn, zodra er een evenement gepland staat. */
const EVENTS={
  vlak:{name:$t('Vlakke tocht'),kmh:27,long:'duurtempo',
    plan:$t('Tempo en sweet spot, plus een lange rit die eindigt op tempo. Zo leer je urenlang gelijkmatig rijden.'),
    slots:[['tempo','sweetspot','drempel'],['sweetspot','tempo','drempel'],['sweetspot','drempel','tempo']],
    why:{tempo:$t('Dit is het tempo dat je in een vlakke tocht urenlang wilt kunnen rijden.'),sweetspot:$t('Verhoogt het vermogen waarop je lang comfortabel blijft, zodat hetzelfde tempo minder kost.'),drempel:$t('Een hogere drempel geeft reserve bij tegenwind en als het tempo omhoog gaat.'),duurtempo:$t('De belangrijkste rit voor dit evenement: lang onderweg, met aan het eind nog een blok op tempo.'),duur:$t('Uren maken is de basis voor een lange tocht. Blijf rustig, dan houd je het vol.')}},
  heuvels:{name:$t('Heuvelachtige tocht'),kmh:23,long:'duurheuvels',
    plan:$t('Korte, harde inspanningen boven je FTP en het herstel ertussen, plus een lange rit vol korte klimmen.'),
    slots:[['heuvels','sweetspot','vo2'],['vo2','heuvels','drempel'],['heuvels','anaeroob','vo2']],
    why:{heuvels:$t('Precies wat een heuveltocht vraagt: steeds opnieuw een korte, steile helling op en daarna snel herstellen.'),vo2:$t('Op een steile helling rijd je een paar minuten ver boven je drempel. Deze training vergroot dat vermogen.'),anaeroob:$t('Herhaald aanzetten met weinig rust ertussen, zoals op hellingen die elkaar snel opvolgen.'),sweetspot:$t('Een hoge basis onder je drempel zorgt dat je tussen de hellingen door herstelt.'),drempel:$t('Hoe hoger je drempel, hoe minder elke helling je kost.'),duurheuvels:$t('Lang onderweg en toch steeds hellingen aanzetten: zo voelt de tweede helft van een heuveltocht.'),duur:$t('Uren in de benen zijn nodig om de hele tocht fris te blijven.')}},
  bergen:{name:$t('Bergtocht'),kmh:19,long:'duurklim',
    plan:$t('Klimkracht en drempel, met VO2max voor de steile stukken en een lange rit met klimblokken.'),
    slots:[['kracht','klim','vo2'],['klim','drempel','vo2'],['drempel','klim','vo2']],
    fam:{klim:['colsim','klim','staand']},
    why:{kracht:$t('Lage cadans met veel weerstand bouwt de kracht op voor cols waar je lang op een zware versnelling zit.'),klim:$t('Lange blokken op lage cadans bootsen een col na en trainen de kracht waarmee je zittend omhoog rijdt.'),colsim:$t('Een col duurt voor jou ruim een half uur of langer. Hier oefen je één lang blok op een gelijkmatig vermogen.'),sweetspot:$t('Een lange klim rijd je net onder je drempel. Hier bouw je de minuten op dat vermogen op.'),drempel:$t('Hoe hoger je drempelvermogen per kilo, hoe sneller en makkelijker je boven bent.'),vo2:$t('Steile stroken en haarspeldbochten vragen vermogen boven je drempel.'),duurklim:$t('Klimmen met vermoeide benen: blokken zo lang als de klimmen van je evenement, midden in een lange rit.'),duur:$t('Een bergtocht duurt lang. Rustige uren zorgen dat je de laatste col nog haalt.')}},
  middel:{name:$t('Tocht met middellange klimmen'),kmh:21,long:'duurklim',
    plan:$t('Sweet spot en drempel, met klimblokken op lage cadans en VO2max voor de steile stukken.'),
    slots:[['klim','sweetspot','vo2'],['drempel','klim','vo2'],['sweetspot','drempel','vo2']],
    why:{klim:$t('Blokken op lage cadans van tien tot twintig minuten, zo lang als de klimmen van je tocht.'),sweetspot:$t('Een klim van een kwartier rijd je net onder je drempel. Hier bouw je die minuten op.'),drempel:$t('Hoe hoger je drempel, hoe minder elke klim je kost.'),vo2:$t('Steile stukken en het tempo bij het begin van een klim vragen vermogen boven je drempel.'),duurklim:$t('Klimblokken zo lang als de klimmen van je evenement, midden in een lange rit.'),duur:$t('Rustige uren zorgen dat je ook de laatste klimmen nog goed rijdt.')}},
  kassei:{name:$t('Tocht over kasseien'),kmh:26,long:'duurtempo',
    plan:$t('Kasseiblokken, kracht en sweet spot, plus een lange rit die eindigt op tempo.'),
    slots:[['kasseien','sweetspot','kracht'],['kasseien','drempel','anaeroob'],['kasseien','drempel','sweetspot']],
    why:{kasseien:$t('Precies wat een kasseistrook vraagt: minutenlang vermogen rond je drempel op een lage cadans.'),muurtjes:$t('Na een strook of bocht moet je steeds opnieuw vol aanzetten.'),kracht:$t('Op kasseien duw je een zware versnelling rond. Lage cadans met veel weerstand bouwt die kracht op.'),sweetspot:$t('Een hoge basis onder je drempel zorgt dat je tussen de stroken door herstelt.'),drempel:$t('Hoe hoger je drempel, hoe minder elke strook je kost.'),anaeroob:$t('Uit een bocht of na een strook moet je steeds opnieuw versnellen.'),duurtempo:$t('Lang onderweg en aan het eind nog op tempo: zo voelt de finale van een kasseitocht.'),duur:$t('Uren in de benen zijn de basis voor een lange tocht.')}},
  koers:Object.assign({},GOALS.koers,{kmh:34,fam:{anaeroob:['anaeroob','microbursts','groepsrit'],sprint:['sprint','krachtsprint','groepsrit']}})
};
GOALS.koers.fam=EVENTS.koers.fam;
GOALS.fit.fam={tempo:['tempo','fartlek','oplopend'],sprint:['sprint','krachtsprint','fartlek']};
GOALS.klimmen.fam={klim:['klim','colsim','staand']};
/* een vaste plek in de opbouwweken: deze training staat er elke week in */
GOALS.ftp.vast=GOALS.fit.vast='vier8';
const EVENT_KINDS=[['',$t('Weet ik niet')],['vlak',$t('Vlak, lange afstand')],['kassei',$t('Vlak met kasseien')],['heuvels',$t('Korte, steile hellingen (tot 5 min)')],['middel',$t('Klimmen van 10 tot 30 min')],['bergen',$t('Lange cols (30 min of langer)')],['koers',$t('Wedstrijd of snelle groepsrit')]];
const EVENT_KM={vlak:150,kassei:150,heuvels:150,middel:130,bergen:120,koers:100};
/* Met een evenement in het vooruitzicht volgt het schema het evenement, anders je doel.
   Bij een evenement uit de lijst bepalen de klimmen (hoe lang ze voor jou duren) het soort schema. */
const evKind=st=>st.event?evStyle(st.event,st.profile.ftp,st.profile.weight||75):'';
const coachFor=(st,ctx)=>{const k=evKind(st);return ctx&&ctx.toGo!=null&&EVENTS[k]?EVENTS[k]:(GOALS[st.profile.goal]||GOALS.ftp)};
const whyFor=(prof,type)=>type==='test20'&&ftpTestOf(state)==='test20'?$t('Je vaste test. Steeds dezelfde test, zodat je uitslagen te vergelijken zijn.'):((prof&&prof.why)||{})[type]||WHY[type]||'';
const whyOn=(date,type)=>whyFor(coachFor(state,weekCtx(state,mondayOf(date))),type);

const CYCLE=ph=>ph===3?{label:$t('Herstelweek'),kind:'rec',rec:true,ph,L:0,sp:0,vol:.7,cap:1}:{label:$t('Opbouwweek {n}',{n:ph+1}),kind:'build',rec:false,ph,L:ph,sp:ph,vol:1,cap:3};
/* Hoeveel opbouw je echt deed. Een week telt voor het deel dat je reed, vergeleken met wat je de weken ervoor gewend was;
   een week met bijna niets is zelf rust en begint de opbouw opnieuw. Komende weken tellen als gereden.
   Na drie weken opbouw is een herstelweek verdiend: al na twee als gevoel en hartslag erom vragen, een week later als je juist goed herstelt. */
const WEEK_MIN_TSS=70;
function buildState(st,monday){
  const real=(st.rides||[]).filter(r=>!r.sim),now=iso(mondayOf(new Date())),by={};let first=now;
  for(const r of real){const m=iso(mondayOf(parseISO(r.date)));by[m]=(by[m]||0)+(r.tss||0);if(m<first)first=m}
  const end=iso(monday),hist=[];let acc=0,rec=false;
  for(let d=parseISO(first);;d=addDays(d,7)){
    const k=iso(d),read=acc>=2?coachRead(st,k):null;
    rec=!!read&&(read.rest||(acc>=3&&!(read.fresh&&acc<4)));
    if(k>=end)break;
    if(rec){acc=0;continue}
    if(k>=now){acc++;continue}
    const t=by[k]||0,ref=hist.length?avg(hist.slice(-4)):0;
    if(t<Math.max(WEEK_MIN_TSS,ref*.35))acc=0;else acc+=Math.min(1,t/Math.max(WEEK_MIN_TSS,ref*.7));
    if(t)hist.push(t);
  }
  return {acc,rec,ph:clamp(Math.floor(acc),0,2)};
}
/* ---------- doelblok ----------
   Zonder evenement werk je in blokken van twaalf weken naar een doel dat de coach zelf kiest. De laatste week is lichter,
   met een test: zo zie je wat het blok opleverde, en daarna begint het volgende blok vanaf waar je dan staat.
   Wat haalbaar is in twaalf weken (richtwaarden van coaches, geen harde wetenschap): wie begint of terugkomt 8-15%,
   gevorderd 3-8%, wie al jaren gestructureerd traint 1-5%. Sprintvermogen 4-7% in studies van 4-12 weken.
   Het doel zit aan de ambitieuze kant van die marges; minder tijd dan bij je niveau past haalt er een vijfde af, onder de twee uur per week meer.
   Hoeveel iemand wint, verschilt sterk (+8,4 ± 9,0% in Almquist 2022): daarom een marge om het doel. De grenzen zijn eigen rekenwerk.
   Laat een test halverwege zien dat je voor ligt, dan schuift het doel mee omhoog (nooit omlaag). */
const BLOCK_WEEKS=12;
const blockKind=g=>g==='sprint'?'sprint':g==='klimmen'?'wkg':'ftp';
/* verwachte winst naar watt per kilo: vloeiend tussen de punten, zonder sprongen tussen niveaus */
const GAIN=[[2.35,.12],[2.85,.08],[3.6,.05],[4.4,.03]];
function gainFor(wkg){
  if(wkg<=GAIN[0][0])return GAIN[0][1];
  for(let i=1;i<GAIN.length;i++)if(wkg<=GAIN[i][0]){const [a,x]=GAIN[i-1],[b,y]=GAIN[i];return x+(y-x)*(wkg-a)/(b-a)}
  return GAIN[GAIN.length-1][1];
}
/* de marge om het doel: FTP 8 tot 10 W, zo groot als de meetfout van een test; sprint van 3% tot het doel, en 0-2% als er geen sprintwerk in zit */
function blockBand(b){
  if(blockKind(b.goal)==='sprint'){const lo=r5(b.from*(b.noSprint?1:1.03));return {lo,hi:b.target,m:b.target-lo}}
  const m=clamp(Math.round(b.from*.05),8,10);return {lo:b.target-m,hi:b.target+m,m};
}
const blockHit=(b,v)=>v>=blockBand(b).lo;
function blockMetric(st,goal,today){
  if(blockKind(goal)!=='sprint')return st.profile.ftp||0;
  const r=records((st.rides||[]).filter(x=>!x.sim&&x.date>=iso(addDays(today,-42))&&x.date<=iso(today)))[15];return r?r.w:0;
}
function blockTarget(st,goal,from){
  if(!from)return 0;
  const wkg=st.profile.ftp/clamp(st.profile.weight||75,35,200),g=blockKind(goal)==='sprint'?.06:gainFor(wkg);
  const nv=NIVEAU[st.profile.niveau],avail=(st.avail||[]).reduce((a,m)=>a+m,0)/60;
  /* onder de twee uur per week zakt de winst sterk: bij een uur per week reageerde 69% niet (Montero en Lundby 2017) */
  let tf=nv?clamp(avail/nv.base,.8,1):1;if(avail<2)tf=Math.min(tf,.8*Math.max(avail,.5)/2);
  return r5(from*(1+g*tf));
}
/* zorgt dat er een blok loopt; true als er iets veranderde (dan opslaan) */
function ensureBlock(st,today){
  if(!st.setup||(st.event&&st.event.date&&st.event.date>=iso(today)))return false;
  const b=st.block,tk=iso(today),goal=st.profile.goal||'fit';
  if(b&&b.goal===goal&&tk<=b.end){
    /* sprint zonder meting bij de start: het doel volgt uit je eerste sprints */
    if(!b.from){const m=blockMetric(st,goal,today);if(m){b.from=m;b.target=blockTarget(st,goal,m);b.v=2;return true}}
    /* een blok van voor de nieuwe doelen: opnieuw uitrekenen vanaf hetzelfde begin */
    if(!b.v){b.target=Math.max(b.target,blockTarget(st,goal,b.from));b.v=2;return true}
    /* sprintwinst alleen met sprint- of krachtwerk: na vier weken zonder telt het doel van 0-2% */
    if(blockKind(goal)==='sprint'&&b.from&&!b.noSprint){const w=dayDiff(parseISO(b.start),today)/7,n=(st.rides||[]).filter(r=>!r.sim&&r.date>=b.start&&r.date<=tk&&CAT_OF[r.type]==='kracht').length;if(w>=4&&n<w*.5){b.noSprint=true;b.target=r5(b.from*1.02);return true}}
    /* een FTP-test in dit blok boven het schema: het verschil komt bij het doel */
    if(blockKind(goal)!=='sprint'){
      const t=(st.rides||[]).filter(r=>isTestRide(r)&&r.date>=b.start&&r.date<=tk&&r.date!==b.tested&&ftpEstimate(r)).sort((x,y)=>x.date<y.date?1:-1)[0];
      /* pas bij 10 W voorsprong: kleinere verschillen zijn meetruis (kleinste echte verandering 9 W, Lillo-Beviá 2022; docs/onderbouwing.md voorstel 2) */
      if(t){b.tested=t.date;const lead=ftpEstimate(t)-blockPath(b,parseISO(t.date));if(lead>=10&&t.date<iso(addDays(parseISO(b.end),-6))){b.raised={date:t.date,old:b.target};b.target=r5(b.target+lead)}return true}
    }
    return false;
  }
  if(b&&b.goal===goal&&tk>b.end)(st.blockLog=st.blockLog||[]).push(Object.assign({},b,{result:blockMetric(st,goal,parseISO(b.end))}));
  const start=iso(mondayOf(today)),from=blockMetric(st,goal,today);
  st.block={goal,start,end:iso(addDays(parseISO(start),BLOCK_WEEKS*7-1)),from,target:blockTarget(st,goal,from),v:2};
  return true;
}
/* het pad van het blok: vooraan gaat het snelst, naar het eind toe vlakt het af */
const blockPath=(b,day)=>{const K=BLOCK_WEEKS*7,j=clamp(dayDiff(parseISO(b.start),day),0,K);return Math.round(b.from+(b.target-b.from)*(1-Math.pow(1-j/K,1.5)))};
function weekCtx(st,monday){
  const ev=st.event&&st.event.date?parseISO(st.event.date):null,B=buildState(st,monday);
  if(ev&&!isNaN(ev)){
    const w=Math.round(dayDiff(monday,mondayOf(ev))/7);
    if(w>=0){
      const c=(()=>{
        if(w===0)return {label:$t('Week van je evenement'),kind:'event',rec:false,L:0,sp:2,vol:.6,cap:1};
        if(w===1)return {label:$t('Afbouwweek'),kind:'taper',rec:false,L:1,sp:2,vol:.75,cap:2};
        if(w<=3)return {label:$t('Piekweek {n}',{n:4-w}),kind:'peak',rec:false,L:2,sp:2,vol:1,cap:3};
        /* alleen piek en afbouw hangen aan de datum; daarvoor telt wat je echt reed. Vlak voor de piek nog herstel als je daar genoeg voor opbouwde */
        if(B.rec||(w===4&&B.acc>=2))return CYCLE(3);
        if(w>=16)return {label:$t('Basisweek {n}',{n:B.ph+1}),kind:'base',rec:false,L:B.ph,sp:B.ph,vol:1,cap:2};
        return CYCLE(B.ph);
      })();
      c.toGo=w;c.evIso=st.event.date;return c;
    }
    /* de week na je evenement: herstellen, zonder test en zonder zware training */
    if(w===-1)return Object.assign(CYCLE(3),{after:true});
  }
  /* laatste week van het doelblok: lichter, met een test */
  const bl=st.block;if(bl&&bl.end&&iso(monday)<=bl.end&&iso(addDays(monday,6))>=bl.end)return {label:$t('Testweek'),kind:'test',rec:false,L:1,sp:2,vol:.75,cap:2};
  return CYCLE(B.rec?3:B.ph);
}
/* Belasting van de laatste 7 dagen tegenover het weekgemiddelde van de 4 weken ervoor. Deze ratio is informatie: hij verandert de week
   alleen als je buiten je schema reed en het ook zwaar voelt (een rit zwaarder dan verwacht of een ochtend moe). Een RCT vond geen effect van sturen op de ratio. */
function fatigue(st,today){
  const real=(st.rides||[]).filter(r=>!r.sim);
  if(!real.length)return {level:0};
  const first=real.reduce((a,r)=>r.date<a?r.date:a,real[0].date);
  if(dayDiff(parseISO(first),today)<21)return {level:0};
  const sum=(a,b)=>real.reduce((x,r)=>{const n=dayDiff(parseISO(r.date),today);return n>=a&&n<b?x+r.tss:x},0);
  const acute=sum(0,7),chronic=sum(7,35)/4;
  if(chronic<80)return {level:0};
  const ratio=acute/chronic,from=iso(addDays(today,-6)),log=st.plog||{};
  const planM=Object.keys(log).filter(k=>k>=from&&k<=iso(today)).reduce((a,k)=>a+(log[k].m||0),0),doneM=real.filter(r=>r.date>=from).reduce((a,r)=>a+r.dur/60,0),asPlan=planM>0&&doneM<=planM*1.1;
  const heavy=real.some(r=>r.date>=from&&r.date<=iso(today)&&(rideSignal(r).f>0||(rpeExp(r.type)==null&&r.rpe>=8)))||Object.entries(st.feel||{}).some(([k,v])=>k>=from&&k<=iso(today)&&(v==='moe'||v==='slecht'));
  return {level:asPlan||!heavy?0:ratio>=1.5?2:ratio>=1.3?1:0,pct:Math.round((ratio-1)*100),plan:asPlan};
}
/* Wat een gereden rit voor je lijf betekende: zwaar (telt als zware training), lang (telt als lange rit) of rustig.
   Je gevoel beslist als je het invulde (7 of meer is zwaar, 4 of minder rustig); anders de intensiteit (IF),
   de tijd boven je drempel en de belasting. Een buitenrit zonder vermogensmeter krijgt zijn IF uit hoe zwaar je hem opgaf. */
function rideLoad(r,C){
  const min=(r.dur||0)/60,z=r.zones||[],above=(z[3]||0)+(z[4]||0)+(z[5]||0)+(z[6]||0),IF=r.IF||0,long=min>=Math.max(100,C.longT*.8);
  /* een lange rit heeft vanzelf een hoge belasting: daar telt de belasting alleen niet als 'zwaar' */
  let hard=isFtpTest(r.type)||IF>=((r.manual||r.noPower)?.8:.85)||above>=12*60||(!long&&(r.tss||0)>=Math.max(100,C.level*12));
  if(r.rpe!=null&&!isFtpTest(r.type)){if(r.rpe>=7)hard=true;else if(r.rpe<=4)hard=false}
  return {min,hard,long};
}
/* ================= coach ================= */
const r5=x=>Math.round(x/5)*5;
const LONG_TYPES=['duurklim','duurtempo','duurheuvels','duursprint','duurss'];
const INTENSE=['vo2','anaeroob','sprint','heuvels','vier8'];
/* een korte, harde prikkel: die blijft in de afbouw */
const isSharp=t=>CAT_OF[t]==='vo2'||INTENSE.includes(baseOf(t));
/* op hoeveel dagen per week je de afgelopen vier weken reed */
const usualDays=(st,monday)=>{const a=iso(addDays(monday,-28)),b=iso(monday);return new Set((st.rides||[]).filter(r=>!r.sim&&r.date>=a&&r.date<b).map(r=>r.date)).size/4};
/* hoeveel er per week bij mag als je onder je ideaal zit: een percentage dat daalt naarmate je meer rijdt. Niet getest, geen bron */
const buildPct=h=>clamp(.22-.009*h,.1,.22);
function combos(arr,k){
  const out=[];if(k<=0)return [[]];
  const go=(s,cur)=>{if(cur.length===k){out.push(cur.slice());return}for(let i=s;i<arr.length;i++){cur.push(arr[i]);go(i+1,cur);cur.pop()}};
  go(0,[]);return out;
}
/* Gemiddelde uren per week in de vier weken voor deze week; null zolang er minder dan drie weken aan ritten is. */
function recentHours(st,monday){
  const real=(st.rides||[]).filter(r=>!r.sim);
  if(!real.length)return null;
  const first=real.reduce((a,r)=>r.date<a?r.date:a,real[0].date);
  if(dayDiff(parseISO(first),monday)<21)return null;
  let s=0;for(const r of real){const n=dayDiff(parseISO(r.date),monday);if(n>=1&&n<=28)s+=r.dur}
  return s/3600/4;
}
/* Hoeveel en hoe lang: een weekvolume dat past bij je niveau, je doel, je evenement en de fase. */
function coachTargets(st,monday,ctx,fat){
  const p=st.profile,kg=clamp(p.weight||75,35,200);
  /* Je uren voor een week liggen op maandag vast: een FTP-test in die week telt pas vanaf de week erna mee in je uren (de wattages kloppen wel meteen) */
  const a0=iso(monday),a1=iso(addDays(monday,6)),tw=(st.rides||[]).filter(r=>isTestRide(r)&&r.ftp&&r.date>=a0&&r.date<=a1).sort((x,y)=>x.ts-y.ts)[0],wkg=(tw?tw.ftp:p.ftp)/kg;
  /* niveau: wat je zelf opgaf, en zodra je FTP bekend is ook je watt per kilo */
  const nv=NIVEAU[p.niveau],wl=clamp(3+(wkg-1.5)*3,4,12);
  const known=!!st.ftpGiven||(st.rides||[]).some(isTestRide);
  const level=nv?(known?clamp((nv.base*2+wl)/3,3,12):nv.base):wl;
  let ideal=level*(p.goal==='duur'?1.1:p.goal==='fit'?.9:1);
  const ev=ctx.toGo!=null&&st.event?st.event:null,ek=ev?evKind(st):'';
  const pf=ev?evProfile(ev):null;
  const km=ev?(pf&&pf.afstand_km||ev.km||EVENT_KM[ek]||0):0,hm=pf&&pf.hoogtemeters>0?pf.hoogtemeters:0;
  const evH=evHours(km,hm,wkg,ek);
  if(evH)ideal=Math.max(ideal,Math.min(level*1.4,evH*1.5));
  const now=mondayOf(new Date()),hist=recentHours(st,monday<now?monday:now);
  /* weinig gereden: geleidelijk omhoog, maar nooit zo laag dat er weinig overblijft om op te bouwen */
  const base=hist==null?ideal*.85:hist<ideal?Math.min(ideal,Math.max(ideal*.45,hist*(1+buildPct(hist)))):Math.min(hist,ideal*1.25);
  const phase=k=>({build:[.92,1,1.08][ctx.L],base:[.95,1,1.05][ctx.L],peak:1.05,rec:.6,taper:.65,test:.75,event:.4}[k]||1);
  const weekH=base*phase(ctx.kind)*(fat.level===2?.8:fat.level?.9:fat.more?1.08:1);
  /* de lange rit: ongeveer 40% van de uren die bij je passen (vuistregel), naar een tocht toe de helft van de tochtduur */
  let longT=clamp(level*60*.4,nv&&nivIdx(st)===0?60:90,210)*(p.goal==='duur'?1.15:1);
  if(evH){const evLong=evLongH(evH)*60;if(evLong>longT)longT+=(evLong-longT)*clamp((14-ctx.toGo)/10,0,1)}
  longT*={build:[.9,1,1.1][ctx.L],base:[.9,1,1.05][ctx.L],peak:1.1,rec:.55,taper:.5,test:.55}[ctx.kind]||1;
  /* een duurrit levert pas echt iets op vanaf ongeveer anderhalf uur; alleen in een lichte week mag hij korter */
  const light=['rec','taper','test','event'].includes(ctx.kind)||fat.level===2;
  /* hij groeit vanaf wat je de afgelopen zes weken echt reed: per week hooguit tien minuten of een achtste erbij (vuistregel) */
  if(!light){const was=longBefore(st,monday<now?monday:now);longT=Math.min(longT,Math.max(was+10,was*1.12))}
  longT=r5(Math.max(light?60:90,Math.min(longT,weekH*60*.45)));
  if(ctx.after)longT=Math.min(longT,75);
  return {wkg,level,ideal,hist,evH,weekH,longT,known,
    keyT:r5(clamp(level*8+15,60,level>=10?105:90)),keyTi:r5(clamp(level*8+15,60,75)),easyCap:level>=9||p.goal==='duur'?150:120};
}
/* Trede per soort training: je eigen voortgang, met kleine stappen per fase en terug bij vermoeidheid. */
function lvlFor(st,t,C,ctx,fat,monday){
  if(!LADDER[t])return null;
  /* met een week erbij: de stand van voor die week, zodat de treden van een week op maandag vastliggen */
  const n=LADDER[t].steps.length,p=progOf(st,t,monday?iso(monday):null);
  const start=Math.max(1,Math.round(n*(C.level<6?.2:C.level<8?.3:C.level<10?.4:.5)));
  const bump={build:[-.5,0,.5][ctx.L],peak:1,taper:-1,test:-1,rec:-1,event:-1}[ctx.kind]||0;
  return clamp(Math.round((p!=null?p:start)+bump-(fat.steps||(fat.level?1:0))+(st.levelAdj||0)),1,n);
}
/* De tijd per dag: de week zelf als je die hebt ingevuld, anders de laatst ingevulde week ervoor (bij de start: wat je toen opgaf). */
function weekAvail(st,monday){
  const k=iso(monday),w=st.weeks||{};if(w[k])return w[k];
  let best=null;for(const m of Object.keys(w))if(m<k&&(!best||m>best))best=m;
  return best?w[best]:st.avail;
}
/* ---------- ziek of geblesseerd ----------
   Verkouden zonder koorts (klachten boven de nek): alleen kort en rustig. Koorts, griep of klachten onder de nek: niet trainen.
   Blessure: rustig fietsen als dat gaat, anders niets. Na 'weer beter' bouwt de coach op naar hoe lang je eruit was. */
const HEALTH={ziekL:{label:$t('Verkouden, geen koorts'),cap:45},ziekZ:{label:$t('Koorts of griep'),cap:0},blesL:{label:$t('Blessure, rustig fietsen gaat'),cap:60},blesZ:{label:$t('Blessure, fietsen gaat niet'),cap:0}};
const healthWord=h=>h&&/^bles/.test(h.kind)?'geblesseerd':'ziek';
/* wat je gezondheid op dag k toestaat: cap = hooguit zoveel minuten rustig, light = minder zware trainingen; null = gewoon */
function healthOn(st,k){
  let res=null;
  for(const h of(st.healthLog||[]).concat(st.health?[st.health]:[])){
    if(k<h.from)continue;
    const H=HEALTH[h.kind]||HEALTH.ziekZ;
    if(!h.to||k<=h.to)return {cap:H.cap,during:true,h};
    /* terugkeer: na een paar dagen kort rustig, na een week of twee een lichtere week, daarna langer opbouwen */
    const n=dayDiff(parseISO(h.from),parseISO(h.to))+1,after=dayDiff(parseISO(h.to),parseISO(k));
    const easy=n<=3?(H.cap?1:2):n<=14?3:7,light=n<=3?0:n<=14?7:14;
    if(after<=easy)res={cap:60,ret:true,h};else if(after<=easy+light&&!res)res={light:true,ret:true,h};
  }
  return res;
}
/* Terug na een gat zonder ritten. 7-13 dagen: eerst een paar rustige dagen, geen stap terug. 14-28 dagen: een stap terug en een lichtere week.
   Langer: twee stappen terug, twee lichtere weken en een nieuwe FTP-test. Het verlies is literatuur (Houmard 1992, Coyle 1984), de indeling eigen afleiding.
   Een gat dat je als ziekte of blessure meldde, loopt via healthOn. Precies een week tussen twee ritten zonder gemiste training is gewoon je ritme. */
function comeback(st,today){
  const tk=iso(today),ds=[...new Set((st.rides||[]).filter(r=>!r.sim&&r.date<=tk).map(r=>r.date))].sort();
  if(!ds.length||dayDiff(parseISO(ds[0]),today)<21)return null;
  let prev=ds[ds.length-1],back=tk,gap=dayDiff(parseISO(prev),today);
  if(gap<7){
    gap=0;
    for(let i=ds.length-1;i>0&&dayDiff(parseISO(ds[i]),today)<14;i--){const g=dayDiff(parseISO(ds[i-1]),parseISO(ds[i]));if(g>=7){gap=g;back=ds[i];prev=ds[i-1];break}}
    if(!gap)return null;
  }
  if(gap===7&&!Object.keys(st.plog||{}).some(k=>k>prev&&k<back&&st.plog[k].t))return null;
  if((st.healthLog||[]).concat(st.health?[st.health]:[]).some(h=>h.from<=back&&(!h.to||h.to>=prev)))return null;
  const stage=gap>28?3:gap>=14?2:1,age=dayDiff(parseISO(back),today),span=[3,7,14][stage-1];
  return age<span?{gap,back,stage,age,until:iso(addDays(parseISO(back),span-1))}:null;
}
/* Een eigen rit die je vooruit inplant (een weekendje fietsen): hoe lang en hoe zwaar. Hij staat vast in het schema
   en telt als lange rit (vanaf 100 minuten of vier vijfde van je lange rit) of als zware dag (zwaar of zeer zwaar).
   De belasting komt uit duur maal zwaarte, zoals bij een buitenrit zonder vermogen. */
const OWN_MAX=480;
function ownWo(o){
  const e=clamp(o.e|0,0,3),m=clamp(Math.round(o.m||0),30,OWN_MAX),IF=EFFORT[e][0],sec=m*60;
  return {id:`eigen-${m}-${e}`,type:'duur',own:true,e,L:0,lvl:null,name:$t('Eigen rit'),desc:EFFORT[e][1]+'.',segs:[S(sec,IF,IF,$t('Eigen rit'),'steady')],sec,minutes:m,IF,tss:Math.round(m/60*IF*IF*100)};
}
const ownLong=(o,C)=>o.m>=Math.max(100,C.longT*.8),ownHard=o=>(o.e|0)>=2;
/* Te weinig gereden: de laatste twee hele weken voor deze week elk onder 60% van de geplande minuten (vuistregel). Niet in een herstel-,
   afbouw- of evenementweek, niet als je ziek of geblesseerd was en niet voor je begon. De planner bouwt dan al vanzelf rustiger op
   (je uren volgen wat je echt reed); de coach zegt het erbij, zodat je weet dat meer rijden nodig is. */
const SHORT_PCT=.6;
function shortfall(st,today){
  const mon=mondayOf(today),log=st.plog||{},real=(st.rides||[]).filter(r=>!r.sim),pcts=[];
  /* de laatste twee gewone weken; een herstelweek ertussen telt niet mee en wordt overgeslagen */
  for(let w=1;w<=3&&pcts.length<2;w++){
    const a=addDays(mon,-7*w),ka=iso(a),kb=iso(addDays(a,6));
    if(st.started&&ka<st.started)return null;
    if(['rec','taper','event'].includes(weekCtx(st,a).kind))continue;
    if((st.healthLog||[]).concat(st.health?[st.health]:[]).some(h=>h.from<=kb&&(!h.to||h.to>=ka)))return null;
    const plan=Object.keys(log).filter(k=>k>=ka&&k<=kb).reduce((x,k)=>x+(log[k].m||0),0);
    if(plan<120)return null;
    const done=real.filter(r=>r.date>=ka&&r.date<=kb).reduce((x,r)=>x+(r.dur||0)/60,0);
    if(done>=plan*SHORT_PCT)return null;
    pcts.push(done/plan);
  }
  return pcts.length===2?{pct:Math.round(avg(pcts)*100)}:null;
}
/* Hoeveel dagen na deze rit er geen FTP-test mag komen. Een test rijd je uitgerust: in vermoeide toestand valt hij te laag uit
   (Halson 2002) en rekent het hele schema met een te lage FTP.
   - Een zware training (gevoel 7, of zonder gevoel een hoge intensiteit): de dag erna niet. Het hart herstelt in 24-48 uur na drempelwerk
     en in 48 uur of meer na hoge intensiteit (Stanley 2013), dus de test komt op zijn vroegst twee dagen later.
   - Zeer zwaar (gevoel 8 of meer, een belasting van 150 of meer, of zwaarder dan verwacht voor die soort): drie dagen niet. Opgestapelde
     vermoeidheid was in drie dagen herstel weer weg (Hammes 2016).
   Ook voor buitenritten en hardlopen, waarvan de app geen verwachte zwaarte heeft. De grenzen 7 en 8 op de gevoelsschaal en 150 zijn
   vuistregels; zie docs/onderbouwing.md. 0 = geen bezwaar. */
function testRest(r){
  const tss=r.tss||0,IF=r.IF||0;
  if(isFtpTest(r.type)||(r.rpe!=null&&r.rpe>=8)||tss>=150||rideSignal(r).f>0)return 3;
  if(r.rpe!=null?r.rpe>=7:IF>=.8||(tss>=100&&IF>=.75))return 1;
  return 0;
}
function planWeek(st,monday,today){
  const ctx=weekCtx(st,monday),rec=ctx.rec;
  const prof=coachFor(st,ctx);
  const rides=st.rides||[];
  const thisWeek=today?dayDiff(mondayOf(today),monday):-1;
  let fat=today&&(thisWeek===0||thisWeek===7)&&!rec&&ctx.kind!=='event'?fatigue(st,today):{level:0};
  /* na ziekte of blessure, of als je net te moe was voor een training: deze week lichter */
  const hw=[0,1,2,3,4,5,6].map(i=>healthOn(st,iso(addDays(monday,i))));
  if(hw.some(h=>h&&h.light)&&fat.level<2)fat={level:2,pct:0,health:true};
  /* gevoel en hartslag samen, over meerdere ritten: dat verandert de week. Eén rit verandert alleen de volgende zware training (onderaan) */
  const read=today&&thisWeek===0&&!rec&&ctx.kind!=='event'?coachRead(st,iso(addDays(today,1))):null;
  if(read&&fat.level<2&&read.rest)fat={level:2,pct:0,read:true};
  else if(read&&!fat.level&&read.lighter)fat={level:1,pct:0,read:true};
  else if(read&&!fat.level&&read.more&&['build','base','peak'].includes(ctx.kind))fat=Object.assign({},fat,{more:true});
  if(today&&thisWeek===0&&fat.level<2&&Object.entries(st.missed||{}).some(([k,v])=>v.why==='moe'&&k<=iso(today)&&k>=iso(addDays(today,-2))))fat={level:2,pct:0,tired:true};
  /* terug na een gat zonder ritten, ook zonder melding */
  const cb=today&&thisWeek>=0&&thisWeek<=7&&!fat.health?comeback(st,today):null,back=cb&&iso(monday)<=cb.until?cb:null;
  if(back&&back.stage>1)fat={level:2,pct:0,back:back.gap,stage:back.stage,steps:back.stage===3?2:1};
  else if(back)fat=Object.assign({},fat,{restart:back.gap});
  /* een paar lichtere dagen: bij zwaar gevoel dat zich herhaalt (easeWalk) en na een kort gat. Zware trainingen schuiven naar erna */
  const ez=today&&ctx.kind!=='event'?easeWalk(st,iso(addDays(today,1))):null,easeEnd=ctx.kind==='event'?'':[ez?ez.until:'',back&&back.stage===1?back.until:''].sort().pop();
  const L=rec?0:clamp(ctx.L+(st.levelAdj||0)-(fat.steps||(fat.level?1:0)),0,2);
  const days=[],wk=(st.weeks||{})[iso(monday)],av=weekAvail(st,monday);
  for(let i=0;i<7;i++){
    const d=addDays(monday,i),k=iso(d),o=st.overrides[k]||{},base=av[i];
    /* dagen voordat je met Kopwerk begon krijgen geen training */
    days.push({i,date:d,iso:k,o,base,minutes:o.skip||(st.started&&k<st.started)?0:(o.minutes!=null?o.minutes:base),wo:null});
    /* ziek of geblesseerd: niets, of hooguit kort en rustig */
    const hs=hw[i],dd=days[i];if(o.own&&o.own.m>0&&!(st.started&&k<st.started)){dd.own=o.own;dd.minutes=o.own.m}if(hs){dd.health=hs;if(hs.cap!=null){dd.minutes=Math.min(dd.minutes,hs.cap);dd.easyOnly=true}}
    if(today&&k>=iso(today)&&k<=easeEnd&&!dd.easyOnly&&!dd.o.type&&!dd.own&&!rides.some(r=>!r.sim&&r.date===k)){dd.easyOnly=true;dd.ease=true}
  }
  const evDay=ctx.kind==='event'?days.find(d=>d.iso===ctx.evIso):null;
  if(evDay){evDay.event=st.event.name||'Evenement';evDay.minutes=0}
  /* dagen die voorbij zijn houden wat er toen gepland stond */
  const tk=today?iso(today):null,plog=st.plog||{},ridden=k=>rides.some(r=>!r.sim&&r.date===k);
  /* vandaag al gereden: dan ligt vandaag ook vast */
  for(const d of days)if(tk&&(d.iso<tk||(d.iso===tk&&((st.missed||{})[tk]||ridden(tk))))&&plog[d.iso]&&!d.event&&!(st.started&&d.iso<st.started))d.logged=plog[d.iso];
  const C=coachTargets(st,monday,ctx,fat);
  const lv=t=>lvlFor(st,t,C,ctx,fat,monday);
  /* blokduur in de lange rit: zo lang als de klimmen van je evenement */
  const evMin=ctx.toGo!=null&&st.event?evClimbMin(st.event,st.profile.ftp,st.profile.weight||75):0;
  /* korte klimmen in de lange rit iets korter dan de gemiddelde helling: de meeste hellingen in zo'n tocht zijn kort */
  const blkFor=t=>!evMin?0:t==='duurklim'?evMin:t==='duurheuvels'?clamp(evMin*.6,1,4):0;
  const used=new Set(),peak=ctx.kind==='peak',trend=ftpTrend(st);let stalled=false;
  const keyLen=t=>t==='test20'?55:t==='openers'||t==='ramptest'?45:LADDER[t]?Math.max(45,r5(ladderNeed(t,lv(t)))):INTENSE.includes(t)?C.keyTi:C.keyT;
  const lenFor=t=>LONG_TYPES.includes(t)?C.longT:t==='duur'?Math.min(C.easyCap,90):t==='herstel'?60:keyLen(t);
  /* zelf gekozen trainingen staan vast; de beschikbare tijd blijft een maximum */
  for(const d of days)if(d.logged&&d.logged.t&&TYPES[d.logged.t]){
    d.wo=d.own?ownWo(d.own):buildWorkout(d.logged.t,d.logged.m,d.logged.L||0,d.logged.v,{b:d.logged.b,kaal:ctx.kind==='event'&&!!d.logged.k});d.T=d.wo.minutes;d.key=!!d.logged.k;d.long=!!d.logged.l;d.extra=!!d.logged.x;
  }
  /* wat je deze week echt reed, gepland of niet: een zware of lange rit telt als zware dag (de dag erna wordt niet zwaar
     en er gaat een zware training af), een rustige rit op een zware dag telt niet als die training (die komt later in de week terug),
     en de gereden minuten gaan af van de rustige ritten */
  for(const d of days){
    if(!tk||d.iso>tk||d.event||(st.started&&d.iso<st.started))continue;
    const rs=rides.filter(r=>!r.sim&&r.date===d.iso);if(!rs.length)continue;
    const ls=rs.map(r=>rideLoad(r,C)),min=ls.reduce((a,x)=>a+x.min,0);
    /* een zware training uit de app (de geplande of een andere) telt als zware dag, ook als je gevoel hem lichter vond */
    const asPlan=rs.some(r=>d.logged&&r.type===d.logged.t),appHard=rs.some(r=>TYPES[r.type]&&TYPES[r.type].hard);
    /* reed je de geplande rit ongeveer zo lang als hij stond, dan is hij wat hij was: een rustige rit van twee uur is niet opeens je lange rit */
    const asLen=asPlan&&min<=(d.logged.m||0)+20;
    d.done={min,hard:ls.some(x=>x.hard)||appHard||(asPlan&&d.key),long:asLen?!!d.long:ls.some(x=>x.long)||min>=Math.max(100,C.longT*.8)||(asPlan&&d.long)};
    const g=d.logged;
    d.logged=d.logged||{t:''};d.planKey=!!d.key;d.planLong=!!d.long;d.key=d.done.hard;d.long=d.done.long;
    d.unplanned=d.done.hard&&!d.planKey||d.done.long&&!d.planLong;d.easier=d.planKey&&!d.done.hard;
    /* gereden zoals het stond: de dag houdt bij het indelen zijn eigen plek (zware dag, lange rit, rustige rit of test op een rustige dag) */
    if(!evDay&&g&&g.t&&asPlan&&!d.o.type&&Math.abs(min-(g.m||0))<=10&&d.done.hard===!!g.k&&d.done.long===!!g.l)d.role=g.x?'x':g.k||(rec&&PRIK.includes(g.t))?'k':g.l?'l':'e';
  }
  /* Wat deze week al volgens plan ging, doet bij het indelen mee alsof het nog moet komen: een dag die je reed zoals hij stond, en een rustdag
     die een rustdag bleef. De rest van de week wordt dan op dezelfde manier gekozen als op maandag en blijft dus wat hij was.
     Alleen wat anders liep (gemist, zwaarder, langer, iets anders gereden) verandert de week. */
  if(!evDay&&tk)for(const d of days)if(d.iso<tk&&d.logged&&d.logged.t===''&&!d.done&&!d.o.type)d.role='r';
  /* een geplande training die voorbij is en niet gereden (of afgemeld) kost geen tijd en geen trainingsdag meer:
     anders denkt de planner dat je week al vol zit en blijft je vrije tijd later in de week leeg */
  const gone=d=>!!tk&&!d.done&&(d.iso<tk||!!(st.missed||{})[d.iso]);
  /* gereden zoals het stond: de geplande minuten, zodat een halve minuut verschil de rest van de week niet verschuift */
  const mins=d=>d.role&&d.role!=='r'?d.logged.m||0:d.done?d.done.min:gone(d)?0:d.wo?d.wo.minutes:0;
  const forced=days.filter(d=>d.o.type&&!d.own&&!d.event&&!d.logged&&TYPES[d.o.type]);
  for(const d of forced){
    const t=d.o.type;d.T=d.minutes>=20?Math.min(d.minutes,lenFor(t)):lenFor(t);
    d.key=TYPES[t].hard&&!isFtpTest(t);d.long=LONG_TYPES.includes(t);
    d.wo=buildWorkout(t,d.T,isFtpTest(t)?0:L,lv(t),{b:blkFor(t)});
  }
  /* eigen ritten staan vast: als lange rit of zware dag, zodat de rest van de week eromheen wordt gezet */
  for(const d of days)if(d.own&&!d.logged&&!d.event){d.wo=ownWo(d.own);d.T=d.wo.minutes;d.key=ownHard(d.own);d.long=ownLong(d.own,C);forced.push(d)}
  forced.push(...days.filter(d=>d.logged&&!d.role&&(d.wo||d.done)&&!forced.includes(d)));
  const free=days.filter(d=>!d.event&&!d.o.type&&!d.own&&(!d.logged||d.role)&&d.minutes>=20);
  if(evDay){
    /* week van het evenement: één korte prikkel vroeg in de week, activatie de dag ervoor, verder rustig */
    const r=d=>evDay.i-d.i,pref=[5,4,6,3];
    const opts=free.filter(d=>pref.includes(r(d))&&d.minutes>=45&&!d.easyOnly).sort((a,b)=>pref.indexOf(r(a))-pref.indexOf(r(b)));
    const key=forced.some(d=>d.key)?null:opts[0];
    /* een training die je kent, op ongeveer de halve dosis: scherp blijven zonder nieuwe vermoeidheid */
    if(key){const s0=prof.slots[2][0],kn=familiar(st,monday,6,used),t=kn.find(x=>isSharp(x)&&baseOf(x)===s0)||kn.find(isSharp)||pickType(st,prof,isSharp(s0)?s0:'vo2',monday,0,used,true),l0=lv(t);key.key=true;key.wo=buildWorkout(t,Math.min(key.minutes,45),0,l0?Math.max(1,Math.floor(l0/2)):undefined,{kaal:true})}
    const before=free.find(d=>r(d)===1);
    if(before)before.wo=buildWorkout('openers',Math.min(before.minutes,45),0);
    for(const d of free.filter(d=>!d.wo&&r(d)>=3&&r(d)<=4))d.wo=buildWorkout('duur',Math.min(d.minutes,r(d)===3?45:60),0);
    for(const d of free)if(!d.wo&&d.i-evDay.i>=2)d.wo=buildWorkout('herstel',Math.min(d.minutes,45),0);
    /* ongeveer evenveel ritten als je gewend bent, alleen korter */
    {const usual=Math.round(usualDays(st,monday));let n=1+days.filter(d=>d.wo&&d.i<evDay.i).length;
      for(const d of free.filter(d=>!d.wo&&d.i<evDay.i&&d.minutes>=30).sort((a,b)=>r(a)-r(b))){if(n>=usual)break;d.wo=r(d)<=2?buildWorkout('herstel',30,0):buildWorkout('duur',Math.min(d.minutes,60),0);n++}}
  }else{
    /* je opgegeven tijd is een maximum: het aantal trainingsdagen volgt uit de uren die je echt hebt,
       ook als de coach meer zou willen, zodat elk kort gaatje niet wordt volgepropt */
    const availH=(free.reduce((a,d)=>a+d.minutes,0)+forced.reduce((a,d)=>a+mins(d),0))/60,effH=Math.min(C.weekH,availH);
    let nDays=effH<=3.5?3:effH<=5.5?4:effH<=8.5?5:6;
    /* weinig momenten (hooguit drie): die benut je zo goed mogelijk. Herstel komt dan uit de dagen ertussen, dus twee kwaliteitstrainingen
       achter elkaar mogen als er daarna minstens twee dagen rust volgen. Niet bij vermoeidheid, ziekte, afbouw of voor een beginner. */
    const live=forced.filter(d=>!gone(d)),slots=free.length+live.length,scarce=!rec&&fat.level<2&&nivIdx(st)>0&&ctx.kind!=='taper'&&ctx.kind!=='test'&&slots<=3&&!free.some(d=>d.easyOnly);
    const lightWk=rec||ctx.kind==='taper'||ctx.kind==='test'||fat.level===2,longMin=lightWk?60:90;
    if(rec)nDays=Math.min(nDays,4);
    /* afbouw: minder uren, maar ongeveer evenveel ritten (Wang 2023). Elke rit wordt korter */
    if(ctx.kind==='taper')nDays=Math.max(nDays,Math.min(Math.round(usualDays(st,monday)),slots));
    /* twee zware trainingen per week; drie bij veel uren, of als er geen tijd is voor een lange rit en je dus alleen korte ritten hebt */
    const longSlot=free.some(d=>d.minutes>=longMin&&!d.easyOnly)||forced.some(d=>d.own&&d.long);
    let nHard=rec?(ctx.after?0:1):ctx.kind==='base'||ctx.kind==='taper'||ctx.kind==='test'?2:effH>=7||!longSlot?3:2;
    if(fat.level===2&&nHard>1)nHard--;
    /* eigen ritten die samen de helft van je week of meer zijn: een zware training minder (een zware eigen rit telt hieronder al als zware dag) */
    const ownMin=forced.filter(d=>d.own&&!gone(d)).reduce((a,d)=>a+mins(d),0);if(ownMin>=C.weekH*60*.5&&nHard>1&&!forced.some(d=>d.own&&d.key))nHard--;
    /* met weinig dagen blijft er naast de lange rit ruimte voor een rustige dag */
    nHard=scarce?Math.min(nHard,2,slots):Math.min(nHard,Math.max(1,slots-(longSlot?2:1)));
    if(nivIdx(st)===0)nHard=Math.min(nHard,2);
    /* de prikkels van een herstelweek tellen ook als je ze al deed: anders komen ze elke keer terug */
    nHard=Math.max(0,nHard-forced.filter(d=>(d.key&&!d.extra)||(rec&&d.logged&&PRIK.includes(d.logged.t))).length);
    nDays=Math.max(0,nDays-live.length);
    const wantLong=!forced.some(d=>d.long);
    /* de prikkeldag van een herstelweek houdt zijn plek in de week, ook als hij al gereden is */
    /* een test die op een rustige dag kwam (extra) telde bij het kiezen van de dagen niet mee, dus nu ook niet */
    const fixed=forced.filter(d=>(d.key&&!d.extra)||d.long||(rec&&d.logged&&PRIK.includes(d.logged.t))).map(d=>d.i);
    /* een rustige rit van een half uur levert alleen een beginner iets op; anders liever een rustdag */
    const easyMin=nivIdx(st)===0||scarce||ctx.kind==='taper'?30:40;
    /* zware dagen en lange rit: zo goed mogelijk passend in de beschikbare tijd en nooit twee zware dagen achter elkaar */
    /* een eigen lange of zware rit op de maandag erna: dan zondag niet zwaar */
    const nxo=(st.overrides[iso(addDays(monday,7))]||{}).own,nxHard=!!nxo&&(ownHard(nxo)||ownLong(nxo,C));
    let best=null;
    const td=tk&&days.find(d=>d.iso===tk),was=td&&plog[tk]?(plog[tk].l?'l':plog[tk].k?'k':'r'):null;
    for(const Ld of wantLong&&nDays>0?[null,...free.filter(d=>d.minutes>=longMin&&!d.easyOnly)]:[null]){
      const pool=free.filter(d=>d!==Ld&&d.minutes>=45&&!d.easyOnly),kmax=Math.max(0,Math.min(nHard,pool.length,nDays-(Ld?1:0)));
      /* liever een zware training minder dan twee zware dagen achter elkaar */
      for(const k of kmax>1||(kmax===1&&fixed.length)?[kmax,kmax-1]:[kmax])for(const H of combos(pool,k)){
        const S=[...fixed,...H.map(d=>d.i)].concat(Ld?[Ld.i]:[]).sort((a,b)=>a-b);
        let sc=k*20+(Ld?25:0);
        for(const d of H)sc+=Math.min(d.minutes,C.keyT)/C.keyT*10;
        if(Ld)sc+=Math.min(Ld.minutes,C.longT)/C.longT*12+(Ld.i>=5?8:0)+Ld.i*.01;
        /* wat al gereden is zoals het stond, houdt zijn plek */
        for(const d of free)if(d.role&&(Ld===d?'l':H.includes(d)?'k':'o')!==(d.role==='k'||d.role==='l'?d.role:'o'))sc-=1000;
        /* wat er vandaag al stond, verandert niet zonder goede reden */
        if(was&&(Ld===td?'l':H.includes(td)?'k':'r')!==was)sc-=12;
        /* zwaar vlak na de lange rit is het slechtst, zwaar vlak ervoor het minst erg; zondag en maandag tellen ook als buren */
        const rested=j=>scarce&&(j+1<S.length?S[j+1]:S[0]+7)-S[j]-1>=2;
        for(let j=1;j<S.length;j++)if(S[j]-S[j-1]===1)sc-=rested(j)?(Ld&&S[j-1]===Ld.i?12:Ld&&S[j]===Ld.i?2:4):Ld&&S[j-1]===Ld.i?40:Ld&&S[j]===Ld.i?25:34;
        if(S[0]===0&&S[S.length-1]===6&&S.length>1)sc-=rested(0)?4:Ld&&Ld.i===6?40:34;
        if(nxHard&&(H.some(d=>d.i===6)||(Ld&&Ld.i===6)))sc-=34;
        /* liever zware dagen zo dat de rustige ritten niet direct na een zware dag vallen */
        const Ss=new Set(S),fresh=free.filter(d=>d!==Ld&&!H.includes(d)&&d.minutes>=easyMin&&!Ss.has(d.i-1)&&!(d.i===0&&Ss.has(6))).length;
        sc+=Math.min(fresh,Math.max(0,nDays-k-(Ld?1:0)))*2;
        if(!best||sc>best.sc)best={sc,Ld,H};
      }
    }
    const Ld=best.Ld,H=best.H;
    /* soorten training: de blokken die tijd nodig hebben gaan naar de dagen met de meeste tijd */
    const climb=prof===GOALS.klimmen||prof===EVENTS.bergen||prof===EVENTS.middel;
    /* laatste FTP-tests laten weinig groei zien: een andere prikkel */
    if(trend&&trend.stall&&!rec&&!['peak','taper','event'].includes(ctx.kind))stalled=true;
    const src=stalled?[...new Set(prof.slots.flat())]:ctx.kind==='base'?(climb?['kracht','sweetspot']:['sweetspot','tempo']):prof.slots[ctx.sp];
    /* De soorten worden voor de hele week tegelijk gekozen, ook voor de zware dagen die al voorbij zijn (gepland en gemist, of zwaar gereden):
       die houden een plek in de verdeling, zodat de dagen die nog komen niet twee keer hetzelfde krijgen. */
    const had=forced.filter(d=>d.key&&!d.extra&&(d.logged||d.done)&&!(d.done&&!d.done.hard)),Hall=[...had,...H].sort((a,b)=>a.i-b.i);
    const rode=d=>d.done?rides.filter(r=>!r.sim&&r.date===d.iso).map(r=>TYPES[r.type]?r.type:r.as).find(t=>t&&TYPES[t]&&TYPES[t].hard&&!isFtpTest(t)):null;
    for(const d of forced)if(d.wo&&!had.includes(d))used.add(d.wo.type);
    const fix=!rec&&prof.vast&&fat.level<2&&Hall.length&&['build','base'].includes(ctx.kind)&&(TYPES[prof.vast].min||0)<=nivIdx(st)&&!used.has(prof.vast)?[prof.vast]:[];
    fix.forEach(t=>used.add(t));
    /* afbouw: de trainingen van je laatste weken, geen nieuwe */
    const known=ctx.kind==='taper'?familiar(st,monday,Hall.length,used):[];known.forEach(t=>used.add(t));
    const want=rec?[]:fix.concat(known,pickSlots(st,src,monday,Math.max(0,Hall.length-fix.length-known.length),stalled).map((b,k)=>{const t=pickType(st,prof,b,monday,k,used,peak);used.add(t);return t})).sort((x,y)=>(NEED[y]||2)-(NEED[x]||2));
    /* in de afbouw blijft er een korte, harde prikkel */
    if(ctx.kind==='taper'&&want.length&&!want.some(isSharp)){const t=pickType(st,prof,'vo2',monday,0,used,true);used.add(t);want[want.length-1]=t}
    const types=new Map();[...Hall].sort((x,y)=>y.minutes-x.minutes).forEach((d,k)=>types.set(d,rec?'openers':want[k]));
    /* twee zware dagen achter elkaar: de training die de meeste frisheid vraagt eerst, daarna een andere prikkel die op vermoeide benen werkt */
    /* reed je op een zware dag een andere soort dan er stond (bijvoorbeeld de training van donderdag al op dinsdag), dan ruilen die twee:
       de dag die nog komt krijgt wat er is blijven liggen */
    if(!rec)for(const d of had){const rt=rode(d),e=rt&&baseOf(rt)!==baseOf(types.get(d)||'')&&H.find(x=>baseOf(types.get(x)||'')===baseOf(rt));if(e){const t=types.get(d);types.set(d,types.get(e));types.set(e,t)}}
    if(scarce&&!rec&&Hall.length===2&&Hall[1].i-Hall[0].i===1){
      const [a,b]=Hall,[p,q]=[...want].sort((x,y)=>INTENSE.includes(y)-INTENSE.includes(x)),q2=INTENSE.includes(q)?(used.has('sweetspot')?'tempo':'sweetspot'):q;
      types.set(a,p);types.set(b,q2);
    }
    const need=[...H].reduce((a,d)=>a+Math.min(d.minutes,rec?60:keyLen(types.get(d))),0)+(Ld?Math.min(Ld.minutes,C.longT):0);
    const budget=C.weekH*60-forced.reduce((a,d)=>a+mins(d),0),fit=need>budget?clamp(budget/need,.6,1):1;
    /* minder tijd dan de coach zou willen: wat er over is, gaat naar deze trainingen, tot je beschikbare tijd vol is */
    const spare=scarce&&fit===1?Math.max(0,budget-need)/Math.max(1,H.length+(Ld?1:0)):0;
    for(const d of H){
      if(d.role)continue;
      const t=types.get(d);
      d.T=Math.min(d.minutes,Math.max(45,r5((rec?60:keyLen(t))*fit+spare)));d.wo=buildWorkout(t,d.T,L,lv(t));d.key=!rec;
    }
    /* FTP-test: in de eerste week en daarna elke zes weken, in een rustige week zodat je fris bent */
    /* een test staat maar in één week: staat er deze week nog een, dan niet ook volgende week. Komt hij er niet van, dan schuift hij door zodra de nieuwe week begint */
    let tdE=free.find(d=>d.role==='x')||null;
    const testOpen=thisWeek===7&&planWeek(st,mondayOf(today),today).days.some(d=>d.test&&d.iso>=tk&&!rides.some(r=>!r.sim&&r.date===d.iso));
    if(tk&&thisWeek>=0&&!testOpen&&!['peak','taper','event'].includes(ctx.kind)){
      /* een FTP die je bij de start zelf opgaf, telt als test */
      const tests=rides.filter(isTestRide).map(r=>r.date).concat(st.ftpGiven?[st.ftpGiven]:[]).sort(),last=tests[tests.length-1];
      /* na twee weken of langer ziek of geblesseerd: opnieuw testen zodra je weer zwaar mag trainen */
      const brk=(st.healthLog||[]).some(h=>h.to&&dayDiff(parseISO(h.from),parseISO(h.to))>=13&&(!last||last<h.to)&&iso(monday)>h.to)&&!hw.some(x=>x&&x.cap!=null);
      const since=dayDiff(parseISO(last||st.started||st.planStart),addDays(monday,6)),after=rides.filter(r=>!r.sim&&(!last||r.date>last));
      /* hartslag lager zonder dat het zwaar voelt, of het voelt steeds lichter dan verwacht: je FTP loopt waarschijnlijk achter, dus eerder testen */
      const fitter=last&&since>=28&&(after.filter(r=>r.hrOff<=-5&&rideSignal(r).f<=0).length>=3||after.filter(r=>rideSignal(r).f<0).length>=4);
      /* blijft het zwaarder voelen dan verwacht: misschien staat je FTP te hoog. Nog nooit getest: dan sneller */
      const tooHigh=read&&read.test&&since>=(rides.some(isTestRide)?42:21);
      /* gewoon op tijd: liefst in een rustige week, na acht weken ook in een andere. Niet als je net terug bent of eerst moet herstellen */
      /* een test rijd je fris: in een herstelweek of in de eerste week erna, niet in de derde week van de opbouw (dan zit de meeste vermoeidheid in je benen) */
      const opb=['build','base'].includes(ctx.kind),heavyWk=opb&&ctx.L===2,calm=rec||(opb&&ctx.L===0);
      const onTime=last?(since>=42&&calm)||(since>=70&&!heavyWk)||since>=84:calm||iso(monday)===st.planStart||since>=42;
      /* testweek aan het eind van het doelblok: altijd een test, tenzij je net getest hebt */
      const blockTest=ctx.kind==='test'&&since>=14;
      /* halverwege het blok een tussentest, in een rustige week tussen week 5 en 7 (anders in week 7): zo schuift het doel op tijd mee */
      const bw=ctx.toGo==null&&st.block?Math.floor(dayDiff(parseISO(st.block.start),monday)/7):-1,midTest=bw>=4&&bw<=7&&(rec||(bw>=6&&!heavyWk))&&!rides.some(r=>isTestRide(r)&&r.date>=st.block.start);
      /* binnen vijf weken komt de testweek van het blok: dan geen extra test ertussen */
      const soon=ctx.toGo==null&&st.block&&ctx.kind!=='test'&&dayDiff(monday,parseISO(st.block.end))<=35&&dayDiff(monday,parseISO(st.block.end))>=0;
      /* langer dan vier weken weg: na de eerste lichtere week een nieuwe test */
      const gapTest=cb&&cb.stage===3&&cb.age>=7&&!rides.some(r=>isTestRide(r)&&r.date>=cb.back);
      const due=!ctx.after&&(brk||gapTest||(fat.back==null&&fat.level<2&&(blockTest||midTest||(!soon&&(((fitter||tooHigh)&&!heavyWk)||onTime)))));
      /* nooit testen als het zwaar voelt: de uitslag valt dan te laag uit. Eerst een paar dagen zonder rit die zwaarder voelde dan verwacht */
      /* een test rijd je uitgerust: niet kort na een zware rit (testRest), en ook niet kort na een zware training die er nog gepland staat en nog moet komen (met het gevoel dat bij die soort hoort) */
      const heavyBefore=d=>rides.some(r=>!r.sim&&r.date<d.iso&&dayDiff(parseISO(r.date),d.date)<=testRest(r))
        ||[...(rec?[]:H),...forced.filter(x=>x.key&&!x.done)].some(x=>x!==d&&x.wo&&(!tk||x.iso>=tk)&&x.i<d.i&&d.i-x.i<=Math.max(1,testRest({type:x.wo.type,rpe:rpeExp(x.wo.type),tss:x.wo.tss,IF:x.wo.IF})));
      const tt=ftpTestOf(st),tMin=tt==='test20'?55:45;
      const ok=d=>d.iso>=tk&&!d.role&&!heavyBefore(d)&&(tt!=='test20'||d.minutes>=tMin);
      /* in een herstelweek of testweek pas vanaf donderdag, als de weken ervoor uit je benen zijn: op de zware dag, anders op een rustige dag (niet de lange rit) */
      const late=rec||ctx.kind==='test'?[...H,...free.filter(d=>d!==Ld&&!H.includes(d)&&d.minutes>=45&&!d.easyOnly)].filter(d=>d.i>=3&&ok(d)).sort((a,b)=>H.includes(b)-H.includes(a)||a.i-b.i)[0]:null;
      const td=due&&(late||H.filter(ok).sort((a,b)=>a.i-b.i)[0]);
      if(td){td.wo=buildWorkout(tt,tMin,0);td.T=td.wo.minutes;td.key=true;td.test=true;if(!H.includes(td)){tdE=td;td.extra=true}}
      /* eenmalig een 20-minutentest vier dagen tot ruim drie weken na een ramptest: daaruit volgt je eigen verhouding (calibrate) */
      const ramp=rides.filter(r=>!r.sim&&r.type==='ramptest'&&r.best&&r.best[60]).sort((a,b)=>a.date<b.date?1:-1)[0];
      if(!td&&tt==='ramptest'&&!st.ftpCal&&ramp&&ctx.kind==='build'&&!fat.level&&(TYPES.test20.min||0)<=nivIdx(st)&&!rides.some(r=>!r.sim&&r.type==='test20'&&r.date>=ramp.date)){
        const t20=H.filter(d=>{const n=dayDiff(parseISO(ramp.date),d.date);return d.iso>=tk&&!d.role&&n>=4&&n<=24&&d.minutes>=55&&!heavyBefore(d)}).sort((a,b)=>a.i-b.i)[0];
        if(t20){t20.wo=buildWorkout('test20',55,0);t20.key=true;t20.test=true}
      }
    }
    /* rustige dagen: genoeg om het weekvolume te halen, met rustdagen ertussen. Een test op een rustige dag telt hier al mee als zware dag,
       zodat de dagen eromheen niet verschuiven als hij gereden is */
    const E0=free.filter(d=>d!==Ld&&d!==tdE&&!H.includes(d)&&d.minutes>=easyMin);
    const nE=Math.max(0,Math.min(E0.length,nDays-H.length-(Ld?1:0)-(tdE?1:0)));
    const stressAt=new Set([...fixed,...H.map(d=>d.i)].concat(Ld?[Ld.i]:[],tdE?[tdE.i]:[],forced.filter(d=>d.extra).map(d=>d.i)));
    const afterStress=i=>stressAt.has(i-1)||(i===0&&stressAt.has(6));
    let bestE=null;
    for(const E of combos(E0,nE)){
      const on=new Array(7).fill(false);for(const i of stressAt)on[i]=true;for(const d of forced)on[d.i]=true;for(const d of E)on[d.i]=true;
      let sc=0,run=0;
      /* direct na een zware dag of de lange rit liever een rustdag dan een korte herstelrit */
      for(const d of E)sc+=Math.min(d.minutes,90)/90*3-(afterStress(d.i)?2:0);
      for(let i=0;i<7;i++){run=on[i]?run+1:0;if(run>3)sc-=6}
      for(const i of stressAt)if(i>0&&!on[i-1])sc+=1;
      for(const d of E0)if(d.role==='e'&&!E.includes(d))sc-=1000;
      if(!bestE||sc>bestE.sc)bestE={sc,E};
    }
    let E=bestE?bestE.E:[];
    if(Ld&&Ld.role)Ld.T=mins(Ld);
    else if(Ld){
      Ld.T=Math.min(Ld.minutes,Math.max(lightWk?60:90,r5(C.longT*fit+spare)));Ld.long=true;
      let lt=(ctx.kind==='build'||ctx.kind==='peak')&&Ld.T>=75?prof.long:'duur';
      /* weinig momenten: ook de lange rit krijgt een prikkel */
      if(scarce&&lt==='duur'&&Ld.T>=75)lt='duurtempo';
      Ld.wo=buildWorkout(lt,Ld.T,L,undefined,{b:blkFor(lt)});
    }
    let left=C.weekH*60-[...forced,...H].concat(Ld?[Ld]:[],tdE?[tdE]:[]).reduce((a,d)=>a+mins(d),0);
    E=E.slice().sort((a,b)=>a.minutes-b.minutes);
    while(E.length&&left/E.length<(scarce||ctx.kind==='taper'?30:40))E.shift();
    /* liever minder ritten die lang genoeg zijn dan veel korte: de kortste dag wordt dan een rustdag */
    if(!lightWk&&!scarce)while(E.length>1&&left/E.length<90&&E[E.length-1].minutes>=90)E.shift();
    /* cadanswerk één keer per week, ook als je die rit al reed */
    E.sort((a,b)=>Math.min(a.minutes,C.easyCap)-Math.min(b.minutes,C.easyCap));let soup=forced.some(d=>d.wo&&SOUP.includes(d.wo.type));
    /* een rustige rit is nooit langer dan de lange rit, en de dag na de lange rit hooguit een uur (behalve met veel uren per week) */
    const longAt=forced.filter(d=>d.long).map(d=>d.i).concat(Ld?[Ld.i]:[]),longLen=Ld?Ld.T:Math.max(0,...forced.filter(d=>d.long).map(d=>mins(d)||(d.wo?d.wo.minutes:0)));
    const eCap=longLen?Math.max(45,Math.min(C.easyCap,r5(longLen)-15)):C.easyCap;
    /* een rustdag die een rustdag bleef, viel maandag ook al af */
    E=E.filter(d=>d.role!=='r');
    /* gereden, maar nu nergens ingedeeld (de week is intussen veranderd): de minuten tellen wel */
    for(const d of free)if(d.role&&d.role!=='r'&&d!==Ld&&d!==tdE&&!H.includes(d)&&!E.includes(d))left-=mins(d);
    E.forEach((d,k)=>{
      if(d.role){left-=mins(d);if(d.wo&&SOUP.includes(d.wo.type))soup=true;return}
      const afterL=C.level<9&&longAt.some(i=>d.i===i+1||(i===6&&d.i===0));
      const T=r5(Math.min(d.minutes,afterL?60:eCap,left/(E.length-k)));
      if(T<30)return;
      const after=afterStress(d.i);
      /* een herstelrit alleen na een zware dag of de lange rit; verder rustige duur,
         één rit per week met cadanswerk: souplesse, een cadansladder of (voor klimmers) lage cadans */
      const wi=Math.floor(dayDiff(parseISO('2024-01-01'),monday)/7),soupT=(climb?['souplesse','duurkracht','cadansladder']:['souplesse','cadansladder'])[wi%(climb?3:2)];
      const t=after&&T<=60&&!scarce?'herstel':!soup&&!rec?(soup=true,soupT==='duurkracht'&&T<60?'souplesse':soupT):'duur';
      /* een korte duurrit blijft staan: korte sessies leveren ook op, en een rit die vervalt maakt het gat tot de volgende groter
         (Nuuttila 2026, Feely 2022; docs/onderbouwing.md voorstel 5) */
      d.T=T;d.wo=buildWorkout(t,T,L,lv(t));left-=d.wo.minutes;
    });
  }
  /* gewisseld met de knop: de dag blijft wat hij was, even lang en even zwaar bedoeld; alleen de training zelf is een andere uit hetzelfde pakket */
  for(const d of days)if(d.wo&&!d.event&&!d.logged&&!d.own){d.planType=d.wo.type;if(d.o.swap&&TYPES[d.o.swap]&&d.o.swap!==d.wo.type&&packOf(d.wo.type,st).includes(d.o.swap)){const w=d.wo;d.wo=buildWorkout(d.o.swap,w.minutes,w.L,lv(d.o.swap),{b:blkFor(d.o.swap)})}}
  /* op een dag waarop alleen rustig mag: een herstelrit, of niets */
  for(const d of days)if(d.easyOnly&&d.wo&&!d.event&&!d.own){if(d.minutes<20)d.wo=null;else if(d.key||d.long||!['herstel','duur'].includes(d.wo.type))d.wo=buildWorkout(d.ease&&d.wo.minutes>60?'duur':'herstel',Math.min(d.minutes,Math.max(30,d.wo.minutes)),0);if(d.wo)d.T=d.wo.minutes;d.key=false;d.long=false;d.test=false}
  /* gemiste of afgemelde trainingen in de lopende week: een zware training schuift door naar een latere dag,
     behalve als je te moe of ziek was; dan vervalt hij */
  if(today&&thisWeek===0){
    const tk=iso(today),has=k=>rides.some(r=>r.date===k),rep=st.missed||{};
    for(const d of days){
      const why=rep[d.iso]&&rep[d.iso].why;
      if(!(d.wo&&!has(d.iso)&&!(d.health&&d.health.during)&&(d.iso<tk||(why&&d.iso===tk))&&(d.key||why)&&(!st.started||d.iso>=st.started)))continue;
      d.missed=true;d.why=why||null;
      if(!d.key||d.own||why==='moe'||why==='ziek')continue;
      /* alleen naar een dag die niet naast een andere zware dag of de lange rit ligt; anders vervalt hij */
      const keys=days.filter(x=>(x.key||x.long)&&x!==d).map(x=>x.i);
      const cand=days.filter(x=>x.iso>=tk&&!rep[x.iso]&&!x.key&&!x.long&&!x.event&&!x.o.type&&!x.own&&!x.easyOnly&&x.minutes>=45&&!(x.iso===tk&&has(tk))&&!keys.some(k=>Math.abs(k-x.i)<=1));
      if(!cand.length)continue;
      const sc=x=>(x.wo?1:0)+x.minutes/1000;
      cand.sort((a,b)=>sc(b)-sc(a));
      const t=cand[0];
      /* de tijd die je die dag hebt, benut je: wat over is na de training wordt rustig doorrijden (tot anderhalf uur) */
      t.T=Math.min(t.minutes,Math.max(d.wo.minutes,90));t.wo=buildWorkout(d.wo.type,t.T,d.wo.L,d.wo.lvl);t.key=true;t.movedFrom=d.i;d.movedTo=t.i;
    }
  }
  /* vandaag: hoe je je voelt (één tik op Home) gaat voor. Een lage vorm alleen verandert de training niet: dat getal is informatie */
  const dNow=tk&&thisWeek===0&&days.find(d=>d.iso===tk);
  if(dNow&&dNow.wo&&!dNow.own&&!dNow.event&&!dNow.easyOnly&&!rides.some(r=>!r.sim&&r.date===tk)&&!(st.missed||{})[tk]){
    const fl=(st.feel||{})[tk],w=dNow.wo,hard=dNow.key||dNow.long||dNow.test,noZin=fl==='moe'&&(st.zin||{})[tk]==='nee';
    if((fl==='slecht'||noZin)&&w.type!=='herstel'){dNow.wo=buildWorkout('herstel',Math.min(dNow.minutes||45,45),0);dNow.key=dNow.long=dNow.test=false;dNow.adj=noZin?$t('Moe en geen zin: vandaag alleen rustig.'):$t('Je voelt je niet goed: vandaag alleen rustig.')}
    else if(hard&&fl==='moe'){
      if(isFtpTest(w.type)){dNow.wo=buildWorkout('duur',Math.min(dNow.minutes||45,60),0);dNow.key=dNow.test=false;dNow.adj=$t('Een FTP-test doe je fris: die schuift op.')}
      else{dNow.wo=buildWorkout(w.type,w.minutes,Math.max(0,w.L-1),w.lvl?Math.max(1,w.lvl-1):undefined,{b:w.b});dNow.adj=$t('Je voelt je moe: vandaag een stap lichter.')}
    }
  }
  /* één rit zwaarder dan verwacht: alleen de eerstvolgende zware training een stap lichter. Een hoge hartslag alleen doet dat niet:
     die zegt bij één rit weinig (warmte, Buchheit 2014, Lafrenz 2008; docs/onderbouwing.md voorstel 6); de melding bij de rit blijft */
  if(tk&&thisWeek===0&&!fat.level&&!rec){
    let sig=null;
    for(const r of rides.filter(r=>!r.sim&&r.date<=tk&&r.date>=iso(addDays(today,-4))).sort((a,b)=>b.ts-a.ts)){const s=rideSignal(r);if(s.f>0){sig=s;break}if(TYPES[r.type]&&TYPES[r.type].hard)break}
    const nx=sig&&days.find(d=>d.iso>=tk&&d.key&&d.wo&&!d.own&&!d.logged&&!d.adj&&!d.test&&!d.event&&!rides.some(r=>!r.sim&&r.date===d.iso));
    if(nx){const w=nx.wo;nx.wo=buildWorkout(w.type,w.minutes,Math.max(0,w.L-1),w.lvl?Math.max(1,w.lvl-1):undefined,{b:w.b});nx.adj=$t('Je vorige training voelde zwaar: deze een stap lichter.')}
  }
  return {monday,ctx,label:ctx.label,L,days,custom:!!wk,fat,read,coach:C,prof,trend,stalled};
}
/* Legt vast wat er tot en met vandaag gepland staat; vandaag kan nog veranderen, eerdere dagen niet meer. */
function logPlan(plan,today){
  const tk=iso(today),log=state.plog||(state.plog={}),cut=iso(addDays(today,-120));let ch=false;
  for(const d of plan.days){
    if(d.iso>tk||d.event||(d.iso<tk&&log[d.iso])||(d.iso===tk&&((state.missed||{})[tk]||d.done)&&log[tk]))continue;
    const e=d.wo?{t:d.wo.type,m:d.wo.minutes,L:d.wo.L}:{t:''};if(d.wo&&d.wo.lvl)e.v=d.wo.lvl;if(d.wo&&d.wo.b)e.b=d.wo.b;if(d.wo&&d.key)e.k=1;if(d.wo&&d.long)e.l=1;if(d.wo&&d.extra)e.x=1;
    if(JSON.stringify(log[d.iso])!==JSON.stringify(e)){log[d.iso]=e;ch=true}
  }
  for(const k of Object.keys(log))if(k<cut){delete log[k];ch=true}
  for(const k of Object.keys(state.missed||{}))if(k<cut){delete state.missed[k];ch=true}
  if(ch)save(false);
}
