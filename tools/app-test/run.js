/* Controle van de hele app in Chrome (headless), zonder inloggen: node tools/app-test/run.js
   Loopt elke functie door op telefoon- en laptopformaat, licht en donker, en meldt elke fout in de console.
   Daarna de belangrijkste schermen in het Engels en Spaans: geen fouten en geen tekst die nog niet vertaald is.
   Bovenaan de uitvoer staat ALLES GOED of wat er mis is. Beelden komen in tools/app-test/beelden/ (niet in git).
   Nodig: Node en Playwright met Chromium (npm i -g playwright && npx playwright install chromium).
   De app draait in de testmodus (?test, js/config.js): geen account, geen synchronisatie, alles in een lege browser.
   Bestanden worden rechtstreeks uit deze map geserveerd; verzoeken naar buiten worden geweigerd en gemeld,
   behalve de kaarttegels van OpenFreeMap (het kaartje valt dan terug op de ronde). */
'use strict';
const fs=require('fs'),path=require('path');
let chromium;try{({chromium}=require('playwright'))}catch(e){console.error('Playwright ontbreekt: npm i -g playwright');process.exit(2)}
const ROOT=path.join(__dirname,'..','..'),OUT=path.join(__dirname,'beelden'),BASE='http://localhost:8000/';
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml',
  '.woff2':'font/woff2','.bin':'application/octet-stream','.glb':'model/gltf-binary','.webmanifest':'application/manifest+json','.jpg':'image/jpeg'};
const ALLOW_EXT=/^https:\/\/tiles\.openfreemap\.org\//;
const fouten=[],gedaan=[];
const only=process.argv.slice(2);

/* een rit als .tcx en .gpx: 40 minuten, vermogen en hartslag, gisteren */
function ritBestanden(){
  const t0=new Date();t0.setDate(t0.getDate()-1);t0.setHours(9,0,0,0);
  /* de gpx is een andere rit, eergisteren: anders herkent de app hem terecht als dubbel */
  const g0=new Date(t0.getTime()-86400000);
  let tcx='',gpx='',d=0,ele=0;
  for(let s=0;s<2400;s+=1){
    const t=new Date(t0.getTime()+s*1000).toISOString(),p=Math.round(150+40*Math.sin(s/120)),hr=Math.round(120+20*Math.sin(s/300));d+=8;ele+=Math.sin(s/200)*.3;
    const lat=(52.30+d/1e6*Math.cos(s/600)).toFixed(6),lon=(4.90+d/1e6*Math.sin(s/600)).toFixed(6);
    tcx+=`<Trackpoint><Time>${t}</Time><Position><LatitudeDegrees>${lat}</LatitudeDegrees><LongitudeDegrees>${lon}</LongitudeDegrees></Position><AltitudeMeters>${(10+ele).toFixed(1)}</AltitudeMeters><DistanceMeters>${d}</DistanceMeters><HeartRateBpm><Value>${hr}</Value></HeartRateBpm><Cadence>88</Cadence><Extensions><ns3:TPX><ns3:Watts>${p}</ns3:Watts></ns3:TPX></Extensions></Trackpoint>`;
    if(s%5===0)gpx+=`<trkpt lat="${lat}" lon="${lon}"><ele>${(10+ele).toFixed(1)}</ele><time>${new Date(g0.getTime()+s*1000).toISOString()}</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>${hr}</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>`;
  }
  return {
    tcx:`<?xml version="1.0" encoding="UTF-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:ns3="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Activities><Activity Sport="Biking"><Id>${t0.toISOString()}</Id><Lap StartTime="${t0.toISOString()}"><Track>${tcx}</Track></Lap></Activity></Activities></TrainingCenterDatabase>`,
    gpx:`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"><trk><name>Testrit</name><type>cycling</type><trkseg>${gpx}</trkseg></trk></gpx>`};
}

/* teksten waar de test op let, per taal (de app kiest de taal met ?taal=) */
const TXT={nl:{welkom:/Welkom bij Kopwerk/,vandaag:/Vandaag/,kalender:/Deze week/,lib:/Trainingen/,voortgang:/Voortgang/,profiel:/Profiel/,gestopt:/Rit gestopt/},
  en:{welkom:/Welcome to Kopwerk/,vandaag:/Today/,kalender:/This week/,lib:/Workouts/,voortgang:/Progress/,profiel:/Profile/,gestopt:/Ride stopped/},
  es:{welkom:/bienvenida a Kopwerk/,vandaag:/Hoy/,kalender:/Esta semana/,lib:/Entrenamientos/,voortgang:/Progreso/,profiel:/Perfil/,gestopt:/Salida detenida/}};
const LOC={nl:'nl-NL',en:'en-GB',es:'es-ES'};
async function nieuw(browser,soort,thema,taal='nl',bt='leeg'){
  const tel=soort==='telefoon',locale=LOC[taal];
  const ctx=await browser.newContext(tel?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:thema,locale,timezoneId:'Europe/Amsterdam'}
    :{viewport:{width:1366,height:850},colorScheme:thema,acceptDownloads:true,locale:'nl-NL',timezoneId:'Europe/Amsterdam'});
  const tag=`${soort}, ${thema}${taal==='nl'?'':', '+taal}`,log=[];
  /* Chrome op Android en op de laptop heeft Web Bluetooth; headless Chromium niet. Zonder trainer koppelen we niets, dus een lege stand-in is genoeg. */
  if(bt==='nep')await ctx.addInitScript(nepTrainer);
  else if(bt==='geen')await ctx.addInitScript(()=>{try{delete Navigator.prototype.bluetooth}catch(e){}});
  else await ctx.addInitScript(()=>{if(!navigator.bluetooth)Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:()=>Promise.reject(new DOMException('test','NotFoundError')),getAvailability:()=>Promise.resolve(true)}})});
  await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
    if(u.origin+'/'!==BASE){if(!ALLOW_EXT.test(u.href))log.push('verzoek naar buiten: '+u.href.slice(0,90));return r.abort()}
    let f=path.join(ROOT,decodeURIComponent(u.pathname));if(f.endsWith(path.sep))f+='index.html';
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){log.push('ontbreekt: '+u.pathname);return r.fulfill({status:404,body:''})}
    r.fulfill({status:200,body:fs.readFileSync(f),headers:{'content-type':MIME[path.extname(f)]||'application/octet-stream'}})});
  const p=await ctx.newPage();
  p.on('pageerror',e=>log.push('fout: '+e.message+' '+((e.stack||'').split('\n')[1]||'').trim()));
  p.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|GL Driver/.test(m.text()))log.push('console: '+m.text().slice(0,200))});
  p.on('dialog',d=>{log.push('venster: '+d.message());d.dismiss()});
  await p.goto(BASE+'index.html?test'+(taal==='nl'?'':'&taal='+taal));await p.waitForTimeout(800);
  return {ctx,p,log,tag,tel,taal};
}
/* Een nagebootste trainer (FTMS) die vermogen stuurt en op commando wegvalt (NEP.weg) en terugkomt (NEP.terug). */
function nepTrainer(){
  const N=window.NEP={ok:true,w:150,ctl:[],ibd:null};
  class Kar extends EventTarget{
    constructor(k){super();this.k=k}
    async startNotifications(){if(this.k===0x2ad2)N.ibd=this}
    async writeValueWithResponse(v){N.ctl.push([...v])}
  }
  N.stuur=()=>{if(!N.ok||!N.ibd)return;const b=new DataView(new ArrayBuffer(8));b.setUint16(0,68,true);b.setUint16(4,176,true);b.setInt16(6,N.w,true);N.ibd.value=b;N.ibd.dispatchEvent(new Event('characteristicvaluechanged'))};
  setInterval(()=>{if(!N.stil)N.stuur()},250);
  const dev=new EventTarget(),srv={getPrimaryService:async()=>({getCharacteristic:async k=>new Kar(k)})};
  dev.name='Neptrainer';dev.gatt={connect:async()=>{if(!N.ok)throw new Error('buiten bereik');return srv},disconnect(){}};
  N.weg=()=>{N.ok=false;dev.dispatchEvent(new Event('gattserverdisconnected'))};N.terug=()=>{N.ok=true};
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{requestDevice:async()=>dev}});
}
const klik=async(p,sel,wacht=500)=>{const ok=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},sel);if(!ok)throw new Error('niet gevonden: '+sel);await p.waitForTimeout(wacht)};
const heeft=(p,s)=>p.evaluate(s=>!!document.querySelector(s),s);
const tekst=p=>p.evaluate(()=>document.body.innerText);
const wachtOp=async(p,fn,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(fn))return true;await p.waitForTimeout(250)}return false};
/* Beelden zijn om na te kijken, geen controle: met de 3D-wereld aan kan een trage machine (zoals GitHub Actions, zonder GPU)
   er lang over doen. Lukt een beeld niet, dan staat dat als opmerking onderaan, niet als fout. */
const opmerkingen=[];
async function beeld(S,naam){fs.mkdirSync(OUT,{recursive:true});
  try{await S.p.screenshot({path:path.join(OUT,`${naam} (${S.tag}).png`),fullPage:false,timeout:90000})}
  catch(e){opmerkingen.push(`${S.tag} · beeld ${naam} niet gemaakt: ${e.message.split('\n')[0]}`)}}

/* stappen; elk krijgt een verse of de doorlopende sessie S */
async function instellen(S){
  const {p}=S;
  if(!TXT[S.taal].welkom.test(await tekst(p)))throw new Error('geen welkomstscherm');
  await beeld(S,'01 welkom');
  await klik(p,'[data-act=setupStep]:last-of-type');
  await p.fill('input[type=number] >> nth=0','200');await p.fill('input[type=number] >> nth=1','80');
  const all=await p.$$('[data-act=setupStep]');await all[all.length-1].click();await p.waitForTimeout(400);
  await klik(p,'[data-act=saveSettings]',800);
  if(!await heeft(p,'[data-act=nav][data-v=kalender]'))throw new Error('geen app na instellen');
}
/* Toegankelijkheid (VoiceOver): elke knop en elk invulveld heeft een naam die voorgelezen kan worden */
async function naamloos(p){
  return p.evaluate(()=>{
    const zicht=e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed';
    const naam=e=>(e.getAttribute('aria-label')||e.getAttribute('title')||e.textContent||'').trim()||(e.getAttribute('aria-labelledby')||'').trim();
    const out=[];
    for(const e of document.querySelectorAll('button,a[href],[role=button]'))if(zicht(e)&&!e.closest('[aria-hidden=true]')&&!naam(e))out.push(e.outerHTML.slice(0,90));
    for(const e of document.querySelectorAll('input:not([type=hidden]),select,textarea')){
      if(!zicht(e))continue;
      const ok=e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.closest('label')||(e.id&&document.querySelector(`label[for="${e.id}"]`))||e.getAttribute('title');
      if(!ok)out.push(e.outerHTML.slice(0,90));
    }
    return out;
  });
}
async function schermen(S){
  const {p}=S;
  for(const [v,n] of [['vandaag','02 home'],['kalender','03 kalender'],['lib','04 trainingen'],['voortgang','05 voortgang'],['profiel','06 profiel']]){const moet=TXT[S.taal][v];
    await klik(p,`[data-act=nav][data-v=${v}]`,600);
    if(!moet.test(await tekst(p)))throw new Error(v+': inhoud ontbreekt');
    const nl=await naamloos(p);if(nl.length)throw new Error(v+': zonder naam voor VoiceOver: '+nl.slice(0,3).join(' | '));
    await beeld(S,n);
  }
}
async function trainingBekijken(S){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=kalender]');await klik(p,'[data-act=openDay]',700);
  if(!await heeft(p,'[data-act=startModal]'))throw new Error('geen startknop bij een training');
  {const nl=await naamloos(p);if(nl.length)throw new Error('training: zonder naam voor VoiceOver: '+nl.slice(0,3).join(' | '))}
  await beeld(S,'07 training');
  await klik(p,'[data-act=swapWo]',600);await beeld(S,'08 wisselen');
}
async function demoRit(S,drieD){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=kalender]');await klik(p,'[data-act=openDay]',600);await klik(p,'[data-act=startModal]',1500);
  if(!S.tel){/* de eerste keer staat het tabblad Fietser open; de keuze 3D of cijfers staat onder Rit */
    if(await wachtOp(p,()=>!!document.querySelector('[data-act=startTab][data-v=rit]'),8000))await klik(p,'[data-act=startTab][data-v=rit]',500);
    if(!await wachtOp(p,()=>!!document.querySelector('[data-act=view]'),20000))throw new Error('geen keuze 3D of cijfers');
    await klik(p,`[data-act=view][data-v="${drieD?'3d':'cijfers'}"]`,800);
    if(await p.evaluate(()=>view3d())!==drieD)throw new Error('weergave wisselen lukt niet')}
  if(drieD&&!await wachtOp(p,()=>!!document.querySelector('canvas'),20000))throw new Error('3D-wereld laadt niet');
  await beeld(S,drieD?'09 start 3D':'09 start');
  await klik(p,'[data-act=goSim]',1000);
  if(!await wachtOp(p,()=>P&&P.mode==='run'&&P.clock>120,40000))throw new Error('demo rijdt niet');
  await beeld(S,drieD?'10 rijden 3D':'10 rijden');
  await klik(p,'[data-act=stop]',800);
  if(!TXT[S.taal].gestopt.test(await tekst(p)))throw new Error('geen stopscherm');
  await beeld(S,'11 gestopt');
  await klik(p,'[data-act=endSave]',300);
  if(!await wachtOp(p,()=>!P&&ui.view==='ride',30000))throw new Error('opslaan na de demo lukt niet');
  await p.waitForTimeout(600);await beeld(S,'12 rit');
}
async function vrijRijden(S){
  const {p}=S;
  /* Vrij rijden staat op Vandaag alleen op een rustdag; in Trainingen staat de knop altijd */
  await klik(p,'[data-act=nav][data-v=lib]');await klik(p,'[data-act=vrij]',1500);
  if(!S.tel&&await wachtOp(p,()=>!!document.querySelector('[data-act=startTab][data-v=rit]'),8000))await klik(p,'[data-act=startTab][data-v=rit]',500);
  if(!S.tel&&await wachtOp(p,()=>!!document.querySelector('[data-act=view]'),20000))await klik(p,'[data-act=view][data-v=cijfers]',600);
  await klik(p,'[data-act=goSim]',1000);
  if(!await wachtOp(p,()=>P&&P.mode==='run'&&P.clock>90,30000))throw new Error('vrij rijden in de demo start niet');
  await beeld(S,'13 vrij rijden');
  await klik(p,'[data-act=stop]',800);
  /* vrij rijden in de demo wordt niet bewaard: terug naar de app */
  if(await heeft(p,'[data-act=endSave]'))await klik(p,'[data-act=endSave]',300);
  if(!await wachtOp(p,()=>!P,20000))throw new Error('vrij rijden stoppen lukt niet');
}
async function afronden(S){
  const {p}=S;
  /* gefietst maar niet opgenomen: tijd en km, dan gevoel */
  await klik(p,'[data-act=nav][data-v=vandaag]');await klik(p,'[data-act=openLog]',600);
  await beeld(S,'14 afronden');
  await klik(p,'[data-act=logHow][data-how=manual]',500);
  await p.fill('#c-min','60');await p.fill('#c-km','28');
  await klik(p,'[data-act=logNext]',500);
  await klik(p,'[data-act=logRpe][data-n="6"], [data-act=logRpe]',300).catch(()=>{});
  await klik(p,'.rpe button:nth-child(6)',300).catch(()=>{});
  await klik(p,'[data-act=logSave]',1500);
  if(!await wachtOp(p,()=>ui.view==='ride'||!ui.modal,10000))throw new Error('afronden zonder bestand slaat niet op');
  await beeld(S,'15 afgerond');
  /* hardlopen */
  await klik(p,'[data-act=nav][data-v=kalender]');await klik(p,'[data-act=openLog]',600);
  await klik(p,'[data-act=logHow][data-how=hardlopen]',500);await p.fill('#c-min','30');await p.fill('#c-km','6');
  await klik(p,'[data-act=logNext]',500);await klik(p,'.rpe button:nth-child(5)',300).catch(()=>{});await klik(p,'[data-act=logSave]',1500);
  if(!await wachtOp(p,()=>!ui.modal,10000))throw new Error('hardlopen slaat niet op');
}
async function importeren(S){
  const {p}=S,f=ritBestanden();
  for(const [ext,body] of [['tcx',f.tcx],['gpx',f.gpx]]){
    await klik(p,'[data-act=nav][data-v=kalender]');await klik(p,'[data-act=openLog]',600);await klik(p,'[data-act=logHow][data-how=file]',500);
    await p.setInputFiles('input[type=file][data-chg=logFile]',{name:'rit.'+ext,mimeType:'application/xml',buffer:Buffer.from(body)});
    await p.waitForTimeout(1500);
    if(await heeft(p,'[data-act=logSave]')){await klik(p,'.rpe button:nth-child(5)',300).catch(()=>{});await klik(p,'[data-act=logSave]',1500)}
    if(!await wachtOp(p,()=>!ui.modal,10000))throw new Error(ext+': importeren rondt niet af ('+(await p.evaluate(()=>document.getElementById('modal').innerText.slice(0,120)))+')');
    if(ext==='tcx')await beeld(S,'16 geimporteerd');
  }
  if(/staat er al in/.test(await tekst(p)))throw new Error('gpx als dubbel gezien');
  const n=await p.evaluate(()=>state.rides.filter(r=>!r.sim&&!r.manual).length);
  if(n<2)throw new Error('geïmporteerde ritten ontbreken ('+n+')');
}
async function voortgang(S){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=voortgang]',800);await beeld(S,'17 voortgang');
  await klik(p,'[data-act=nav][data-v=prestaties]',800).catch(()=>{});await beeld(S,'18 prestaties');
  await klik(p,'[data-act=nav][data-v=kalender]',600);await beeld(S,'19 kalender met ritten');
}
async function eigenTraining(S){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=lib]');await klik(p,'[data-act=eigenNew]',600);
  await beeld(S,'20 nieuwe training');
  const naam=await p.$('#e-name, input[type=text]');if(naam)await naam.fill('Testtraining');
  await klik(p,'[data-act=eigenSave]',800);
  const n=await p.evaluate(()=>(state.eigen||[]).length);
  if(!n)throw new Error('eigen training niet bewaard');
}
async function plannen(S){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=kalender]');await klik(p,'[data-act=ownOpen]',600);
  await beeld(S,'21 plannen');
  await klik(p,'[data-act=ownSave]',800).catch(()=>{});
  await klik(p,'[data-act=closeModal]',300).catch(()=>{});
  await klik(p,'[data-act=calEdit]',600);await beeld(S,'22 tijd per dag');
}
async function profiel(S){
  const {p}=S;
  await klik(p,'[data-act=nav][data-v=profiel]',600);
  if(!S.tel){const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),klik(p,'[data-act=backup]',600)]);if(!dl)throw new Error('back-up downloaden geeft geen bestand')}
}

/* rijden met de nagebootste trainer, in cijfers of in 3D */
async function rijMetTrainer(p,drieD){
  await p.evaluate(d=>{setView3d(d);openPlayer(eigenWo({id:'t',name:'Test',items:[{k:'blok',s:3600,p:65,q:0,c:0}]}))},drieD);
  if(drieD&&!await wachtOp(p,()=>typeof W!=='undefined'&&W&&W.C&&W.ready,40000))throw new Error('3D-wereld laadt niet');
  await p.evaluate(()=>connectTrainer());await p.evaluate(()=>startRide(false));
  if(!await wachtOp(p,()=>P.mode==='run'&&P.rec.p.length>=2,40000))throw new Error('rit met trainer start niet: '+JSON.stringify(await p.evaluate(()=>({m:P.mode,auto:P.auto,n:P.rec.p.length,zero:P.zero,on:ble.on,tp:now()-live.tP,msg:ui.bleMsg}))));
}
async function trainerWeg(S){
  const {p}=S;await rijMetTrainer(p,false);
  await p.evaluate(()=>NEP.weg());await p.waitForTimeout(500);
  if(await p.evaluate(()=>P.mode)!=='pause')throw new Error('rit pauzeert niet als de trainer wegvalt');
  if(!await heeft(p,'[data-act=connect]'))throw new Error('geen knop om de trainer tijdens de rit weer te koppelen');
  await beeld(S,'23 trainer weg');
  /* langer weg dan de twaalf seconden waarna de app het vroeger opgaf */
  await p.waitForTimeout(16000);await p.evaluate(()=>{NEP.ctl=[];NEP.terug()});
  if(!await wachtOp(p,()=>ble.on,9000))throw new Error('trainer die na 16 seconden terugkomt wordt niet opnieuw verbonden');
  if(!await wachtOp(p,()=>P.mode==='run'&&NEP.ctl.some(c=>c[0]===5),3000))throw new Error('rit gaat niet vanzelf verder na opnieuw verbinden');
  /* zelf gepauzeerd blijft gepauzeerd */
  await p.evaluate(()=>{actions.pause();NEP.weg();NEP.terug()});
  if(!await wachtOp(p,()=>ble.on,9000))throw new Error('trainer niet opnieuw verbonden tijdens een pauze');
  await p.waitForTimeout(400);if(await p.evaluate(()=>P.mode)!=='pause')throw new Error('een eigen pauze wordt opgeheven door opnieuw verbinden');
  /* zelf koppelen tijdens het wachten */
  await p.evaluate(()=>{actions.pause();NEP.weg()});await p.evaluate(()=>{NEP.terug();return connectTrainer()});
  if(!await p.evaluate(()=>ble.on&&P.mode==='run'))throw new Error('zelf opnieuw koppelen tijdens de rit werkt niet');
}
/* Verborgen tabblad: Chrome laat de klok nog maar één keer per minuut lopen, de trainer blijft wel sturen. Tien minuten versneld. */
async function achtergrond(S){
  const {p}=S;
  for(const drieD of [false,true]){
    await rijMetTrainer(p,drieD);
    const r=await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
      clearInterval(P.timer);NEP.stil=true;const echt=performance.now.bind(performance),n0=P.rec.p.length,d0=W&&W.dist||0,p0=P.dist||0;let plus=0;performance.now=()=>echt()+plus;
      for(let i=1;i<=2400;i++){plus+=250;NEP.stuur();if(i%240===0)tick()}
      const uit={sec:P.rec.p.length-n0,wereld:(W&&W.dist||0)-d0,vlak:(P.dist||0)-p0};
      delete performance.now;delete document.hidden;NEP.stil=false;P.last=now();return uit});
    if(r.sec<595||r.sec>605)throw new Error(`${drieD?'3D':'cijfers'}: van 600 seconden op de achtergrond ${r.sec} geteld`);
    if(drieD&&!(r.wereld>500))throw new Error('3D: de fietser staat stil op de achtergrond ('+Math.round(r.wereld)+' m)');
    if(drieD){await p.waitForTimeout(1500);if(!await p.evaluate(()=>W&&W.C&&!W.errs))throw new Error('3D hapert na terugkomst')}
    await p.evaluate(()=>{clearInterval(P.timer);P=null;render()});await p.waitForTimeout(300);
  }
}
/* De oude hartslaglijn (met buitenritten erin) mag nooit meer tellen, ook niet als van een rit de meetgegevens ontbreken */
async function hartslaglijn(S){
  const {p}=S;
  await p.evaluate(async()=>{
    for(let i=1;i<=6;i++){const d=addDays(new Date(),-i*2),id='h'+i;state.rides.push({id,date:iso(d),ts:d.getTime(),name:'Duur',type:'duur',dur:2400,planned:2400,ftp:200,avgP:130,np:130,IF:.65,tss:30,avgHr:130,zones:[0,2400,0,0,0,0,0],best:{3600:0},laps:[],rpe:4,adj:true});
      /* van de eerste rit ontbreken de metingen */
      if(i>1){const q=[...Array(2400)].map((_,s)=>s<1200?120:140);await idb.put('s:'+id,{p:q,hr:q.map(w=>w*.5+75),cad:q.map(()=>90),tgt:q})}}
    /* oude lijn: 116 slagen bij 130 W */
    state.hrm={sx:0,sy:0,sxx:0,sxy:0,n:0,rides:9,lo:100,hi:160};for(let w=100;w<=160;w++){const m=state.hrm,h=w*.5+51;m.n++;m.sx+=w;m.sy+=h;m.sxx+=w*w;m.sxy+=w*h}
    save(false)});
  if(await p.evaluate(()=>hrExpect(130))!=null)throw new Error('de oude hartslaglijn telt nog mee');
  await p.reload();await p.waitForTimeout(1200);
  const h=await p.evaluate(()=>({v:state.hrm&&state.hrm.v,e:hrExpect(130)}));
  if(h.v!==2||!h.e||Math.abs(h.e-140)>4)throw new Error('hartslaglijn niet opnieuw opgebouwd: '+JSON.stringify(h));
}
/* iPhone-website: geen Bluetooth, dus geen startknop, maar wel waar je dan rijdt */
async function zonderBluetooth(S){
  const {p}=S;
  if(await p.evaluate(()=>canRide()))throw new Error('de test heeft toch Bluetooth');
  await klik(p,'[data-act=nav][data-v=vandaag]');if(!await heeft(p,'.norid'))throw new Error('Home zegt niet waar je kunt rijden');
  await beeld(S,'24 zonder bluetooth');
  await klik(p,'[data-act=nav][data-v=lib]');await klik(p,'[data-act=openWo]',600);if(!await heeft(p,'.norid'))throw new Error('training zegt niet waar je kunt rijden');
}
/* deze stappen vragen een eigen browser: soort, naam, stap, soort Bluetooth */
const LOS=[['laptop','trainer valt weg',trainerWeg,'nep'],['laptop','op de achtergrond',achtergrond,'nep'],['laptop','hartslaglijn',hartslaglijn,'leeg'],['telefoon','zonder bluetooth',zonderBluetooth,'geen']];

const STAPPEN=[['instellen',instellen],['schermen',schermen],['training bekijken',trainingBekijken],['demo in cijfers',S=>demoRit(S,false)],
  ['demo in 3D',S=>demoRit(S,true),{laptop:1}],['vrij rijden',vrijRijden],['afronden',afronden],['importeren',importeren],
  ['voortgang',voortgang],['eigen training',eigenTraining],['plannen',plannen],['profiel',profiel]];
/* in een andere taal: dezelfde schermen, en geen enkele tekst die nog niet vertaald is */
const TAALSTAPPEN=['instellen','schermen','training bekijken','demo in cijfers','profiel'];
async function vertaald(S){
  const mis=await S.p.evaluate(()=>[...TAAL_MIS]);
  if(mis.length)throw new Error('niet vertaald: '+mis.slice(0,5).join(' | '));
}

(async()=>{
  fs.rmSync(OUT,{recursive:true,force:true});
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const runs=[['telefoon','light'],['laptop','light'],['telefoon','dark'],['laptop','dark'],['telefoon','light','en'],['laptop','dark','es']];
  for(const [soort,thema,taal='nl'] of runs){
    if(only.length&&only.every(n=>LOS.some(l=>l[1]===n)))break;
    const S=await nieuw(browser,soort,thema,taal);
    const stappen=taal==='nl'?STAPPEN:STAPPEN.filter(([n])=>TAALSTAPPEN.includes(n)).concat([['vertaald',vertaald]]);
    for(const [naam,fn,o] of stappen){
      if(only.length&&!only.includes(naam)&&naam!=='instellen')continue;
      if(o&&o.laptop&&S.tel)continue;
      const voor=S.log.length;
      try{await fn(S)}catch(e){fouten.push(`${S.tag} · ${naam}: ${e.message}`);await beeld(S,'FOUT '+naam).catch(()=>{});
        /* zonder rit of venster verder */
        await S.p.evaluate(()=>{try{if(P){clearInterval(P.timer);P=null}ui.modal=null;render()}catch(e){}}).catch(()=>{})}
      for(const l of S.log.slice(voor))fouten.push(`${S.tag} · ${naam}: ${l}`);
      gedaan.push(`${S.tag} · ${naam}`);
    }
    await S.ctx.close();
  }
  /* naast elkaar, behalve de stap met de 3D-wereld: die houdt de hele machine bezig */
  const los=async([soort,naam,fn,bt])=>{
    if(only.length&&!only.includes(naam))return;
    const S=await nieuw(browser,soort,'light','nl',bt);
    try{await instellen(S);await fn(S)}catch(e){fouten.push(`${S.tag} · ${naam}: ${e.message}`);await beeld(S,'FOUT '+naam)}
    for(const l of S.log)fouten.push(`${S.tag} · ${naam}: ${l}`);
    gedaan.push(`${S.tag} · ${naam}`);await S.ctx.close();
  };
  await Promise.all(LOS.filter(l=>l[2]!==achtergrond).map(los));
  for(const l of LOS)if(l[2]===achtergrond)await los(l);
  await browser.close();
  console.log(fouten.length?`FOUT (${fouten.length})\n`+[...new Set(fouten)].join('\n'):'ALLES GOED');
  if(opmerkingen.length)console.log('\nOpmerkingen (geen fout):\n'+opmerkingen.join('\n'));
  console.log(`\n${gedaan.length} stappen nagelopen. Beelden: ${path.relative(process.cwd(),OUT)}`);
  process.exit(fouten.length?1:0);
})();
