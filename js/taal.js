'use strict';
/* ================= talen =================
   De teksten staan in het Nederlands in de code: $t('Rustdag'). Een andere taal vertaalt ze in js/taal/<code>.js,
   met de Nederlandse tekst als sleutel. Ontbreekt een vertaling, dan blijft het Nederlands staan.
   Invullen gaat met {naam}: $t('Nog {n} dagen',{n:3}). De vertaling mag de volgorde veranderen.
   Betekent hetzelfde woord iets anders, zet dan na § waar het om gaat: $t('Duur§zone'). Dat deel toont het Nederlands niet.
   De eerste tekst is altijd letterlijk tussen enkele aanhalingstekens, anders vindt de controle hem niet.
   Taal: wat je in Profiel kiest (kopwerk.taal, per apparaat), anders de taal van je toestel, anders Engels.
   Een andere taal erbij: kopieer js/taal/es.js, vertaal, zet de code in TALEN en het bestand in index.html.
   node tools/taal/check.js meldt wat er nog ontbreekt. Wisselen herlaadt de app, zodat ook vaste lijsten meegaan. */
const TAAL={};
const TALEN=[['nl','Nederlands'],['en','English'],['es','Español']];
const TAAL_KEY='kopwerk.taal';
const langOk=c=>TALEN.some(x=>x[0]===c);
function getLangPref(){try{return localStorage.getItem(TAAL_KEY)||'auto'}catch(e){return 'auto'}}
/* de eerste taal van het toestel die de app kent; in de iOS-app geeft iOS hier de taal die je voor Kopwerk koos */
function deviceLang(){
  const l=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
  for(const x of l){const c=String(x).toLowerCase().slice(0,2);if(langOk(c))return c}
  return 'en';
}
const LANG=(()=>{
  const q=(String(location.search).match(/[?&]taal=([a-z]{2})/)||[])[1];if(q&&langOk(q))return q;
  if(typeof TAAL_VAST==='string'&&langOk(TAAL_VAST))return TAAL_VAST;
  const p=getLangPref();return p!=='auto'&&langOk(p)?p:deviceLang();
})();
const LOCALE={nl:'nl-NL',en:'en-GB',es:'es-ES'}[LANG]||'en-GB';
try{document.documentElement.lang=LANG}catch(e){}
function setLang(c){try{if(langOk(c))localStorage.setItem(TAAL_KEY,c);else localStorage.removeItem(TAAL_KEY)}catch(e){}location.reload()}
/* teksten zonder vertaling in deze taal, voor de app-test */
const TAAL_MIS=new Set();
function $t(s,v){
  let r=null;
  if(LANG!=='nl'){const d=TAAL[LANG],x=d&&d[s];if(x!=null&&x!=='')r=x;else TAAL_MIS.add(s)}
  if(r==null)r=s.indexOf('§')<0?s:s.slice(0,s.indexOf('§'));
  return v?r.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):r;
}
/* tekst die al bewaard is, zoals de naam van een oude rit: vertaald als hij in de lijst staat, anders zoals hij is */
function $td(s){if(LANG==='nl'||!s)return s;const d=TAAL[LANG],x=d&&d[s];return x||s}
/* getal met de komma of punt van de taal */
const numTxt=n=>LANG==='en'?String(n):String(n).replace('.',',');
