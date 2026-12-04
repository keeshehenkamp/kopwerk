'use strict';
/* ================= fouten opvangen =================
   Een fout in de app (een uitzondering of een mislukte belofte) wordt bewaard, zodat crashes bij gebruikers zichtbaar worden.
   Zonder extra dienst en zonder tracking: alleen de melding, het bestand en de regel, de versie, het scherm en de browser.
   Geen ritten, namen of e-mailadressen. Op dit apparaat de laatste 20 in localStorage (`kopwerk.fouten`);
   met een account ook in je eigen Firestore-map (`users/{uid}/fouten`), die alleen jij en de beheerder van het project kunnen lezen.
   Per sessie hooguit tien verschillende meldingen online. In de testmodus (js/config.js) alleen op dit apparaat. */
const FOUT_KEY='kopwerk.fouten';
const fouten={sent:new Set(),n:0};
const foutVersie=(()=>{try{const s=document.querySelector('script[src*="js/config.js"]');return (s&&s.src.split('v=')[1])||''}catch(e){return ''}})();
function foutBewaar(msg,bron){
  try{
    msg=String(msg||'onbekend').slice(0,300);
    /* meldingen van extensies of van buiten de app zeggen niets over Kopwerk */
    if(bron&&/^(chrome|moz|safari)-extension:/.test(bron))return;
    const f={t:Date.now(),m:msg,b:String(bron||'').replace(location.origin,'').slice(0,160),v:foutVersie,s:typeof ui!=='undefined'&&ui?String(ui.view||''):'',
      r:typeof P!=='undefined'&&P?1:0,ua:navigator.userAgent.slice(0,160),app:typeof NATIVE!=='undefined'&&NATIVE?1:0};
    let l=[];try{l=JSON.parse(localStorage.getItem(FOUT_KEY)||'[]')}catch(e){}
    l.push(f);localStorage.setItem(FOUT_KEY,JSON.stringify(l.slice(-20)));
    const key=f.m+'|'+f.b;
    if(fouten.sent.has(key)||fouten.n>=10)return;
    fouten.sent.add(key);fouten.n++;
    /* online alleen als er al ingelogd is; Firebase zelf laden we hier niet */
    if(typeof fb!=='undefined'&&fb&&typeof syncInfo!=='undefined'&&syncInfo.user){
      const F=fb.F;F.addDoc(F.collection(fb.db,'users',syncInfo.user.uid,'fouten'),f).catch(()=>{});
    }
  }catch(e){}
}
window.addEventListener('error',e=>{
  /* een bestand dat niet laadt (afbeelding, script) heeft geen melding: alleen echte fouten */
  if(!e.message)return;
  foutBewaar(e.message,(e.filename||'')+':'+(e.lineno||0)+':'+(e.colno||0));
});
window.addEventListener('unhandledrejection',e=>{
  const r=e.reason;
  /* zelf geannuleerd (Bluetooth-keuze gesloten, inloggen afgebroken) is geen fout */
  if(r&&/^(AbortError|NotFoundError|NotAllowedError)$/.test(r.name||''))return;
  if(r&&/cancel|popup-closed|network-request-failed/i.test(String(r.code||r.message||'')))return;
  foutBewaar(r&&r.message?r.message:String(r),r&&r.stack?String(r.stack).split('\n').slice(0,2).join(' '):'belofte');
});
