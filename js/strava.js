'use strict';
/* ================= Strava ================= */
/* Tokens staan in state.strava (dus gesynchroniseerd, niet in back-ups); het geheim staat alleen in de Worker. */
const stravaReady=()=>!!(CONFIG.strava&&CONFIG.strava.clientId&&CONFIG.strava.worker);
/* Strava stuurt na het inloggen terug naar de Worker (/callback); die stuurt door naar deze pagina of, in de iPhone-app,
   naar nl.kopwerk.app://strava. `state` draagt een eenmalige code mee, zodat alleen een koppeling die hier begon telt. */
const stravaApp=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const stravaBack=()=>stravaApp()?'app':location.origin+location.pathname;
let stravaBusy=false;
function stravaConnect(){
  const n=Math.random().toString(36).slice(2)+Date.now().toString(36);
  try{localStorage.setItem('kw-strava-state',n)}catch(e){}
  const q=new URLSearchParams({client_id:CONFIG.strava.clientId,response_type:'code',redirect_uri:CONFIG.strava.worker+'/callback',
    approval_prompt:'auto',scope:'activity:read_all,activity:write',state:n+'|'+stravaBack()});
  if(!stravaApp())return void(location.href='https://www.strava.com/oauth/authorize?'+q);
  /* in de app: inloggen in een browservenster boven de app (met de Strava-app als die er is), terug via appUrlOpen */
  const url='https://www.strava.com/oauth/mobile/authorize?'+q,B=Capacitor.Plugins.Browser;
  if(B)B.open({url,presentationStyle:'popover'});else window.open(url,'_blank');
}
/* in de app: Strava komt terug op nl.kopwerk.app://strava?code=... */
(function(){
  if(!stravaApp()||!stravaReady())return;
  const A=Capacitor.Plugins.App;if(!A)return;
  A.addListener('appUrlOpen',ev=>{
    const u=String(ev&&ev.url||'');if(!u.startsWith('nl.kopwerk.app://strava'))return;
    const B=Capacitor.Plugins.Browser;if(B)B.close().catch(()=>{});
    stravaFinish(new URLSearchParams(u.split('?')[1]||''));
  });
})();
async function stravaTokenCall(body){
  const r=await fetch(CONFIG.strava.worker+'/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const t=await r.json().catch(()=>({}));if(!r.ok||!t.access_token)throw new Error('token');return t;
}
/* terugkomst van Strava op de website: ?code=...&scope=...&state=... */
async function stravaCallback(){
  const q=new URLSearchParams(location.search);if(!q.has('code')&&!q.has('error'))return false;
  history.replaceState(null,'',location.pathname+location.hash);
  await stravaFinish(q);return true;
}
async function stravaFinish(q){
  let n=null;try{n=localStorage.getItem('kw-strava-state');localStorage.removeItem('kw-strava-state')}catch(e){}
  if(q.get('error')||!/activity:read/.test(q.get('scope')||''))return toast($t('Strava is niet gekoppeld. Geef toegang tot je activiteiten om ritten op te halen.'));
  if(!n||q.get('state')!==n)return toast($t('Koppelen met Strava lukte niet. Probeer het opnieuw.'));
  try{
    const t=await stravaTokenCall({code:q.get('code')});
    state.strava={write:/activity:write/.test(q.get('scope')||''),access:t.access_token,refresh:t.refresh_token,exp:t.expires_at,name:t.athlete?[t.athlete.firstname,t.athlete.lastname].filter(Boolean).join(' '):'',since:Math.floor(Date.now()/1000)-60*86400};
    save();render();toast($t('Strava is gekoppeld. Je ritten van de laatste twee maanden worden opgehaald.'));
    stravaFetch(true);
  }catch(e){toast($t('Koppelen met Strava lukte niet. Probeer het opnieuw.'))}
}
/* ontkoppelen: ook bij Strava de toegang intrekken; lukt dat niet (geen verbinding), dan toch hier los */
function stravaOff(){
  const s=state.strava;delete state.strava;save();render();toast($t('Strava is ontkoppeld.'));
  if(s&&s.access&&stravaReady())fetch(CONFIG.strava.worker+'/revoke',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:s.access})}).catch(()=>{});
}
async function stravaToken(){
  const s=state.strava;
  if(s.exp*1000<Date.now()+60000){const t=await stravaTokenCall({refresh_token:s.refresh});Object.assign(s,{access:t.access_token,refresh:t.refresh_token,exp:t.expires_at});save()}
  return s.access;
}
async function stravaGet(path){
  const r=await fetch(CONFIG.strava.worker+'/api/'+path,{headers:{Authorization:'Bearer '+await stravaToken()}});
  if(!r.ok)throw new Error('strava '+r.status);return r.json();
}
/* Haalt nieuwe fietsritten op. Ritten die al in Kopwerk staan (zelfde starttijd) worden overgeslagen. */
async function stravaFetch(manual){
  if(!state.strava||!stravaReady()||stravaBusy)return;
  stravaBusy=true;let n=0;
  try{
    const acts=(await stravaGet(`athlete/activities?after=${state.strava.since}&per_page=50`)).sort((a,b)=>a.start_date.localeCompare(b.start_date));
    for(const a of acts){
      const sport=a.sport_type||a.type||'',ts=Date.parse(a.start_date),id='s'+a.id;
      state.strava.since=Math.max(state.strava.since,Math.floor(ts/1000));
      if(!/Ride$/.test(sport)||/EBike/.test(sport))continue;
      /* een rit die Kopwerk zelf naar Strava stuurde: alleen onthouden waar hij op Strava staat */
      const mine=state.rides.find(r=>r.up&&r.up.ext==a.external_id);if(mine){if(!mine.strava){mine.strava=a.id;delete mine.up}continue}
      if(state.rides.some(r=>r.id===id||(!r.sim&&Math.abs((r.ts||0)-ts)<30*60000))||(state.deleted||[]).includes(id))continue;
      const st=await stravaGet(`activities/${a.id}/streams?keys=time,watts,heartrate,cadence,distance&key_by_type=true`);
      /* door Strava geschat vermogen (geen vermogensmeter, device_watts false) telt niet als gemeten vermogen */
      const T=(st.time&&st.time.data)||[],v=(k,i)=>k==='watts'&&a.device_watts===false?null:st[k]&&st[k].data?st[k].data[i]:null;
      const res=resample(T.map((t,i)=>({t:ts/1000+t,p:v('watts',i),hr:v('heartrate',i),cad:v('cadence',i),dm:v('distance',i)})));
      if(res.rec.p.length<120)continue;
      const ride=makeRide({wo:{name:a.name||'Buitenrit',type:'buiten',sec:res.rec.p.length},ftp:state.profile.ftp,rec:res.rec,laps:[{l:'Rit',k:'steady',c:0,s:0}],sim:false,startTs:ts});
      ride.id=id;ride.adj=true;ride.strava=a.id;ride.dist=Math.round(a.distance||0);ride.elev=Math.round(a.total_elevation_gain||0);
      if(!res.hasP){const IF=EFFORT[1][0];ride.IF=IF;ride.tss=Math.round(ride.dur/3600*IF*IF*100);ride.noPower=true;ride.best={};ride.zones=[0,0,0,0,0,0,0]}
      if(res.rec&&res.rec.p&&res.rec.p.some(x=>x>0))matchPlan(ride,res.rec);markRecords(ride);state.rides.push(ride);await idb.put('s:'+id,res.rec);n++;
    }
    if(n)toast($t('{ritten} van Strava opgehaald.',{ritten:ritTxt(n)}));else if(manual)toast($t('Geen nieuwe ritten op Strava.'));
  }catch(e){if(manual)toast($t('Ophalen van Strava lukte niet. Probeer het later opnieuw.'))}
  state.strava.checked=Date.now();save();stravaBusy=false;if(!P)render();
}

/* ================= naar Strava =================
   Een rit die je in Kopwerk reed, gaat vanzelf naar Strava (als je dat bij het koppelen toestond): als .tcx met
   vermogen, hartslag en cadans per seconde, gemarkeerd als binnenrit. Strava verwerkt hem even; daarna weet Kopwerk
   waar hij staat (ride.strava, voor "View on Strava"). Ritten van buiten of uit een bestand gaan niet terug. */
function rideTcx(r,rec){
  const t0=r.ts,n=rec.p.length,w=rec.p.map(p=>Math.cbrt(Math.max(0,p))),tot=w.reduce((a,b)=>a+b,0)||1;
  let d=0;const pts=[];
  for(let i=0;i<n;i++){
    d+=(r.dist||0)*w[i]/tot;
    pts.push(`<Trackpoint><Time>${new Date(t0+i*1000).toISOString()}</Time>${r.dist?`<DistanceMeters>${d.toFixed(1)}</DistanceMeters>`:''}${rec.hr[i]?`<HeartRateBpm><Value>${rec.hr[i]}</Value></HeartRateBpm>`:''}${rec.cad[i]?`<Cadence>${rec.cad[i]}</Cadence>`:''}<Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Watts>${rec.p[i]||0}</Watts></TPX></Extensions></Trackpoint>`);
  }
  const st=new Date(t0).toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="Biking"><Id>${st}</Id><Lap StartTime="${st}"><TotalTimeSeconds>${n}</TotalTimeSeconds><DistanceMeters>${r.dist||0}</DistanceMeters><Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>${pts.join('')}</Track></Lap></Activity></Activities><Creator xsi:type="Device_t" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><Name>Kopwerk</Name></Creator></TrainingCenterDatabase>`;
}
async function stravaPush(ride,rec){
  const s=state.strava;
  if(!s||!s.write||!stravaReady()||ride.sim||ride.strava||ride.up||!rec||!rec.p||rec.p.length<60)return;
  const ext='kopwerk-'+ride.id+'.tcx';
  try{
    const f=new FormData();
    f.append('file',new Blob([rideTcx(ride,rec)],{type:'application/xml'}),ext);
    f.append('data_type','tcx');f.append('trainer','1');f.append('name',ride.name||'Kopwerk');f.append('external_id',ext);
    const r=await fetch(CONFIG.strava.worker+'/upload',{method:'POST',headers:{Authorization:'Bearer '+await stravaToken()},body:f});
    const u=await r.json().catch(()=>({}));if(!r.ok||!u.id)throw new Error('upload');
    ride.up={id:u.id,ext};save(false);toast($t('Rit staat ook op Strava.'));
    stravaUpCheck(ride,[4e3,15e3,6e4]);
  }catch(e){toast($t('Naar Strava sturen lukte niet. Hij gaat mee met de volgende rit.'));ride.upRetry=1;save(false)}
}
/* Strava verwerkt een upload in een paar seconden tot een minuut: daarna staat de activiteit-id klaar */
async function stravaUpCheck(ride,waits){
  if(!ride.up||!waits.length)return;
  await new Promise(r=>setTimeout(r,waits[0]));
  try{
    const u=await stravaGet('uploads/'+ride.up.id);
    if(u.activity_id){ride.strava=u.activity_id;delete ride.up;save(false);if(!P)render();return}
    /* dubbel (al op Strava) of fout: niet nog eens proberen */
    if(u.error){delete ride.up;ride.upFail=String(u.error).slice(0,120);save(false);return}
  }catch(e){}
  stravaUpCheck(ride,waits.slice(1));
}
/* wat de vorige keer niet lukte (geen verbinding), gaat alsnog: alleen ritten van de laatste week */
async function stravaRetry(){
  if(!state.strava||!state.strava.write)return;
  for(const r of state.rides.filter(x=>x.upRetry&&Date.now()-x.ts<7*864e5)){
    const rec=await idb.get('s:'+r.id);delete r.upRetry;await stravaPush(r,rec);
  }
}
