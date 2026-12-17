'use strict';
/* ================= Apple Gezondheid (alleen in de iPhone-app) =================
   Strava, Garmin Connect, Wahoo en de Apple Watch zetten fietsritten vaak al vanzelf in Gezondheid. Kopwerk leest ze daar
   (alleen lezen) en importeert een rit via dezelfde stappen als een bestand: Training afronden, Rit importeren (logModal).
   De native kant staat in ios/App/App/GezondheidPlugin.swift. In de browser bestaat HK niet en doet dit bestand niets.
   Toestemming is per apparaat; iOS zegt niet of je ja of nee zei, daarom onthoudt Kopwerk alleen dát het gevraagd heeft. */
const HK=(()=>{
  if(typeof NATIVE==='undefined'||!NATIVE)return null;
  const C=window.Capacitor;
  try{return C.registerPlugin?C.registerPlugin('KopwerkGezondheid'):((C.Plugins||{}).KopwerkGezondheid||null)}catch(e){return null}
})();
const HK_KEY='kopwerk.hk';
let hkOk=null,hkCache=null,hkBusy=false;
const hkAsked=()=>{try{return localStorage.getItem(HK_KEY)==='1'}catch(e){return false}};
/* in een oudere build zonder de plugin geeft available() een fout: dan geen Gezondheid */
const hkReady=()=>!!HK&&hkOk===true;
async function hkInit(){
  if(!HK)return;
  try{hkOk=!!((await HK.available())||{}).value}catch(e){hkOk=false}
  if(hkOk&&!P)render();
}
const hkId=w=>'h'+Math.round(w.start/1000).toString(36);
/* staat deze rit al in Kopwerk? Zelfde rit uit Gezondheid, of een opgenomen rit (app, bestand, Strava) die binnen een half uur begon */
const hkHave=w=>state.rides.some(r=>!r.sim&&(r.hk===w.id||r.id===hkId(w)||(!r.manual&&Math.abs((r.ts||0)-w.start)<30*60000)))||(state.deleted||[]).includes(hkId(w));
/* fietsritten van de laatste 30 dagen die nog niet in Kopwerk staan, nieuwste eerst */
async function hkRides(force){
  if(!hkReady()||!hkAsked())return [];
  if(!force&&hkCache&&Date.now()-hkCache.at<60000)return hkCache.list.filter(w=>!hkHave(w));
  const to=Date.now(),r=await HK.rides({from:to-30*864e5,to});
  const list=((r&&r.rides)||[]).filter(w=>w.bundle!=='nl.kopwerk.app'&&w.end-w.start>=120000).sort((a,b)=>b.start-a.start);
  hkCache={at:Date.now(),list};
  return list.filter(w=>!hkHave(w));
}
/* toegang vragen (het venster van iOS) en daarna meteen de lijst ophalen */
async function hkAsk(){
  if(!hkReady())return;
  try{await HK.authorize();try{localStorage.setItem(HK_KEY,'1')}catch(e){}}
  catch(e){return toast($t('Apple Gezondheid gaf geen toegang. Probeer het opnieuw.'))}
  hkCache=null;await hkLoad(true);
}
/* lijst voor het importvenster ophalen en het venster opnieuw tekenen */
async function hkLoad(force){
  if(hkBusy||!hkReady()||!hkAsked())return;
  hkBusy=true;
  try{const l=await hkRides(force);if(ui.modal&&ui.modal.kind==='log'){ui.modal.hk=l;render()}}
  catch(e){if(ui.modal&&ui.modal.kind==='log'){ui.modal.hk=[];render()}}
  hkBusy=false;
}
/* Van de meetpunten uit Gezondheid naar één punt per seconde, zoals resample() dat voor een bestand doet.
   Waarden blijven staan tot het volgende meetpunt (hartslag hooguit 30 s, vermogen en cadans 10 s; daarna 0).
   De afstand wordt over elk meetinterval uitgesmeerd. Pauzes tellen niet mee; zonder pauzes in Gezondheid tellen
   stukken van meer dan 10 s zonder vooruitgang en zonder vermogen als stilstand, maar alleen als de afstand fijn genoeg gemeten is. */
function hkRec(w,s){
  const t0=w.start,T=Math.max(1,Math.round((w.end-w.start)/1000)),at=t=>Math.round((t-t0)/1000);
  const hold=(rows,max)=>{
    const a=new Array(T).fill(0);
    (rows||[]).forEach((x,i,R)=>{
      const from=Math.max(0,at(x[0])),nx=i+1<R.length?at(R[i+1][0]):T,to=Math.min(T,nx,from+max);
      for(let k=from;k<to;k++)a[k]=Math.round(x[1]||0);
    });
    return a;
  };
  const p=hold(s.p,10),hr=hold(s.hr,30),cad=hold(s.cad,10),dm=new Float64Array(T);
  for(const [a,b,m] of s.dist||[]){
    const i=Math.max(0,at(a)),j=Math.min(T,Math.max(i+1,at(b)));
    for(let k=i;k<j;k++)dm[k]+=m/(j-i);
  }
  for(let k=1;k<T;k++)dm[k]+=dm[k-1];
  const keep=new Array(T).fill(true);
  for(const [a,b] of w.pauses||[])for(let k=Math.max(0,at(a));k<Math.min(T,at(b));k++)keep[k]=false;
  const fine=(s.dist||[]).length>=T/60;
  if(!(w.pauses||[]).length&&fine){
    for(let k=0;k<T;k++){
      const a=Math.max(0,k-5),b=Math.min(T-1,k+5);
      if(dm[b]-dm[a]<1&&!p[k])keep[k]=false;
    }
  }
  const rec={p:[],hr:[],cad:[],tgt:[]};
  for(let k=0;k<T;k++)if(keep[k]){rec.p.push(p[k]);rec.hr.push(hr[k]);rec.cad.push(cad[k]);rec.tgt.push(0)}
  const dist=Math.round(w.dist||dm[T-1]||0);
  return {rec,hasP:(s.p||[]).length>0&&p.some(x=>x>0),dist,elev:Math.round(w.elev||0),start:w.start};
}
/* een rit uit de lijst kiezen: meetpunten ophalen en door naar 'Hoe zwaar was het?' */
async function hkPick(id){
  const M=ui.modal,w=M&&(M.hk||[]).find(x=>x.id===id);if(!w)return;
  M.hkLoading=id;render();
  try{
    const s=await HK.samples({id});
    const r=hkRec(w,s||{});
    if(r.rec.p.length<120)throw 0;
    const ride=importedRide(r,hkId(w));ride.hk=w.id;
    if(ui.modal!==M)return;
    Object.assign(M,{ride,rec:r.rec,step:2,iso:ride.date,hkLoading:null});render();
  }catch(e){if(ui.modal===M){M.hkLoading=null;render()}toast($t('Deze rit kon niet uit Apple Gezondheid worden gelezen.'))}
}
/* één regel per rit: tijd, duur, afstand en waar hij vandaan komt */
function hkRow(w){
  const d=new Date(w.start),day=iso(d)===iso(new Date())?'Vandaag':dayShort(d);
  const dur=w.dur||(w.end-w.start)/1000,km=w.dist>=100?` · ${nl((w.dist/1000).toFixed(1))} km`:'';
  return `<button data-act="hkPick" data-id="${esc(w.id)}"${ui.modal.hkLoading===w.id?' aria-busy="true"':''}>${I.heart}<b>${clock(dur)}${km}</b><small>${day} ${pad(d.getHours())}:${pad(d.getMinutes())}${w.source?' · '+esc(w.source):''}</small></button>`;
}
