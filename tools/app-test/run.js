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
async function nieuw(browser,soort,thema,taal='nl'){
  const tel=soort==='telefoon',locale=LOC[taal];
  const ctx=await browser.newContext(tel?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:thema,locale,timezoneId:'Europe/Amsterdam'}
    :{viewport:{width:1366,height:850},colorScheme:thema,acceptDownloads:true,locale:'nl-NL',timezoneId:'Europe/Amsterdam'});
  const tag=`${soort}, ${thema}${taal==='nl'?'':', '+taal}`,log=[];
  /* Chrome op Android en op de laptop heeft Web Bluetooth; headless Chromium niet. Zonder trainer koppelen we niets, dus een lege stand-in is genoeg. */
  await ctx.addInitScript(()=>{if(!navigator.bluetooth)Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:()=>Promise.reject(new DOMException('test','NotFoundError')),getAvailability:()=>Promise.resolve(true)}})});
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
  await browser.close();
  console.log(fouten.length?`FOUT (${fouten.length})\n`+[...new Set(fouten)].join('\n'):'ALLES GOED');
  if(opmerkingen.length)console.log('\nOpmerkingen (geen fout):\n'+opmerkingen.join('\n'));
  console.log(`\n${gedaan.length} stappen nagelopen. Beelden: ${path.relative(process.cwd(),OUT)}`);
  process.exit(fouten.length?1:0);
})();
