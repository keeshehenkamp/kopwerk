/* Cloudflare Worker voor Kopwerk: wisselt Strava-codes om voor tokens en stuurt API-verzoeken door.
   Het Strava-geheim staat alleen hier, als secret STRAVA_CLIENT_SECRET; STRAVA_CLIENT_ID is een gewone variabele.
   Strava stuurt na het inloggen altijd terug naar deze Worker (/callback). Zo is er in de Strava-instellingen maar één
   callback-domein nodig (dat van de Worker), voor de website en voor de iPhone-app. De Worker stuurt dan door naar de
   website of naar de app (nl.kopwerk.app://strava). */
const ORIGINS=['https://keeshehenkamp.github.io','https://kopwerk.pages.dev','http://localhost:8772','capacitor://localhost'];
const APP='nl.kopwerk.app://strava';
/* alleen terug naar Kopwerk zelf, nooit naar een ander adres dat in de link is gezet */
const backTo=t=>t==='app'?APP:(ORIGINS.some(o=>o.startsWith('http')&&(t===o||t.startsWith(o+'/')))?t:null);
export default{async fetch(req,env){
  const o=req.headers.get('Origin')||'',cors={'Access-Control-Allow-Origin':ORIGINS.includes(o)?o:ORIGINS[0],'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Vary':'Origin'};
  if(req.method==='OPTIONS')return new Response(null,{headers:cors});
  const url=new URL(req.url),pass=r=>r.text().then(t=>new Response(t,{status:r.status,headers:{...cors,'Content-Type':'application/json'}}));
  /* terugkomst van Strava: state = "<code tegen namaak>|app" of "<code>|<adres van Kopwerk>" */
  if(url.pathname==='/callback'&&req.method==='GET'){
    const st=url.searchParams.get('state')||'',i=st.indexOf('|'),to=i>0?backTo(st.slice(i+1)):null;
    if(!to)return new Response('Onbekend adres om naar terug te gaan.',{status:400,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    const q=new URLSearchParams();for(const k of['code','scope','error'])if(url.searchParams.has(k))q.set(k,url.searchParams.get(k));
    q.set('state',st.slice(0,i));
    return new Response(null,{status:302,headers:{Location:to.split('?')[0].split('#')[0]+'?'+q,'Cache-Control':'no-store'}});
  }
  if(url.pathname==='/token'&&req.method==='POST'){
    const b=await req.json().catch(()=>({})),body=new URLSearchParams({client_id:env.STRAVA_CLIENT_ID,client_secret:env.STRAVA_CLIENT_SECRET});
    if(b.code){body.set('code',b.code);body.set('grant_type','authorization_code')}
    else if(b.refresh_token){body.set('refresh_token',b.refresh_token);body.set('grant_type','refresh_token')}
    else return new Response('{"error":"missing"}',{status:400,headers:cors});
    return pass(await fetch('https://www.strava.com/oauth/token',{method:'POST',body}));
  }
  /* ontkoppelen: Kopwerk geeft de toegang ook bij Strava terug */
  if(url.pathname==='/revoke'&&req.method==='POST'){
    const b=await req.json().catch(()=>({}));if(!b.token)return new Response('{"error":"missing"}',{status:400,headers:cors});
    const r=await fetch('https://www.strava.com/oauth/revoke',{method:'POST',headers:{Authorization:'Basic '+btoa(env.STRAVA_CLIENT_ID+':'+env.STRAVA_CLIENT_SECRET)},body:new URLSearchParams({token:b.token})});
    /* oude manier, werkt tot juni 2027 */
    return pass(r.ok?r:await fetch('https://www.strava.com/oauth/deauthorize',{method:'POST',body:new URLSearchParams({access_token:b.token})}));
  }
  /* een rit uit Kopwerk naar Strava (multipart, zoals Kopwerk hem maakt) */
  if(url.pathname==='/upload'&&req.method==='POST')
    return pass(await fetch('https://www.strava.com/api/v3/uploads',{method:'POST',headers:{Authorization:req.headers.get('Authorization')||'','Content-Type':req.headers.get('Content-Type')||''},body:req.body}));
  /* alleen wat Kopwerk zelf gebruikt: je ritten, de meetgegevens van één rit en of een upload klaar is */
  if(/^\/api\/(athlete\/activities|activities\/\d+\/streams|uploads\/\d+)$/.test(url.pathname)&&req.method==='GET')
    return pass(await fetch('https://www.strava.com/api/v3/'+url.pathname.slice(5)+url.search,{headers:{Authorization:req.headers.get('Authorization')||''}}));
  return new Response('{"error":"not found"}',{status:404,headers:cors});
}};
