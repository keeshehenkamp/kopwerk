'use strict';
/* ================= views ================= */
const sel=(attrs,opts,val)=>`<select ${attrs}>${opts.map(([v,t])=>`<option value="${v}"${String(v)===String(val)?' selected':''}>${t}</option>`).join('')}</select>`;
const watts=f=>Math.round(f*state.profile.ftp);
/* gereden op dag k; een demo telt niet, die zou de echte training van die dag verbergen */
/* naam van een rit in de taal van nu (oude ritten hebben een Nederlandse naam) */
const rideName=r=>$td(r.name);
const rideOn=k=>{const l=state.rides.filter(r=>r.date===k&&!r.sim&&r.type!=='vrij');return l.length?l[l.length-1]:null};
const weekSum=p=>{let m=0,t=0;for(const d of p.days)if(d.wo){m+=d.wo.minutes;t+=d.wo.tss}return{m,t}};
const logo='<svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true"><rect x="0" y="12" width="5" height="8" rx="1" fill="var(--z2)"/><rect x="7" y="7" width="5" height="13" rx="1" fill="var(--z3)"/><rect x="14" y="0" width="5" height="20" rx="1" fill="var(--z5)"/><rect x="21" y="9" width="5" height="11" rx="1" fill="var(--z1)"/></svg>';
/* één iconenset: Lucide (lucide.dev, ISC-licentie). Lijnen van 2 px in de kleur van de tekst. */
const ic=p=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
  l:ic('<path d="m15 18-6-6 6-6"/>'),r:ic('<path d="m9 18 6-6-6-6"/>'),
  up:ic('<path d="m18 15-6-6-6 6"/>'),down:ic('<path d="m6 9 6 6 6-6"/>'),
  x:ic('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),calplus:ic('<path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M16 19h6"/><path d="M19 16v6"/>'),check:ic('<path d="M20 6 9 17l-5-5"/>'),
  clock:ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  zap:ic('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'),
  route:ic('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
  target:ic('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  play:ic('<polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/>'),
  swap:ic('<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>'),
  ban:ic('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'),
  upload:ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>'),
  pencil:ic('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>'),
  run:ic('<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>'),
  gym:ic('<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>'),
  other:ic('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>'),
  plus:ic('<path d="M5 12h14"/><path d="M12 5v14"/>'),
  filter:ic('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>'),
  flag:ic('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>'),
  link:ic('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
  data:ic('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>'),
  sun:ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  smile:ic('<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>'),
  meh:ic('<circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="15" y2="15"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>'),
  frown:ic('<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>'),
  say:ic('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  aup:ic('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),adown:ic('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'),
  done:ic('<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
  heart:ic('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
  user:ic('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>')
};
/* cijfer of feit met een icoon ervoor */
const iv=(i,t)=>`<span class="iv">${i}${t}</span>`;
/* kop van een onderdeel: icoon en titel in de kleur van dat onderdeel */
const sech=(c,i,t,h='h2')=>`<${h} class="sech ${c}">${i}${t}</${h}>`;
const ICON={
  vandaag:ic('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  schema:ic('<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'),
  ritten:ic('<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>'),
  lib:ic('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),
  profiel:ic('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>')
};
/* vijf tabs: Trainingen heeft een eigen plek; Prestaties is een onderdeel van Voortgang (wissel bovenaan dat scherm) */
const TABS=[['vandaag',$t('Home')],['kalender',$t('Kalender')],['lib',$t('Trainingen')],['voortgang',$t('Voortgang')],['profiel',$t('Profiel')]];
ICON.kalender=ICON.schema;ICON.voortgang=ICON.ritten;
ICON.lib=ic('<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>');
/* wissel tussen de twee schermen onder de tab Voortgang */
const vtabs=()=>`<div class="vtabs" role="group" aria-label="${$t('Onderdeel')}">${[['voortgang',$t('Fitheid')],['prestaties',$t('Prestaties')]].map(([v,t])=>`<button data-act="nav" data-v="${v}" aria-pressed="${ui.view===v}">${t}</button>`).join('')}</div>`;
const TAB_OF={ride:'kalender',schema:'kalender',ritten:'kalender',prestaties:'voortgang',analyse:'voortgang',settings:'profiel'};
const tabOf=v=>v==='training'?TAB_OF[(ui.detail&&ui.detail.from)||'vandaag']||(ui.detail&&ui.detail.from)||'vandaag':v==='ride'?ui.rideFrom||'kalender':TAB_OF[v]||v;
const dayShort=d=>`${DAYS[dow(d)]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}`;
/* zwaarste blok van een training, voor het gekleurde stipje */
const woZone=w=>{let f=0;for(const s of w.segs)if(s.d>=30)f=Math.max(f,(s.a+s.b)/2);return zoneOf(f||.5)};
/* elke rit op een dag, ook vrij rijden */
const realOn=k=>{const l=state.rides.filter(r=>r.date===k&&!r.sim);return l.length?l[l.length-1]:null};
/* gereden: vinkje; geplande training die voorbij is en niet gereden: kruisje */
const metaOf=w=>`${iv(I.clock,durTxt(w.minutes))}${iv(I.zap,w.tss+' TSS')}`;

let enterMain=false,lastScreen='',lastModal='';
function shell(body){
  const cur=tabOf(ui.view);
  return `<aside class="side${state.setup?'':' off'}"><div class="brand">${logo}Kopwerk</div>
    <nav class="tabs" aria-label="${$t('Hoofdmenu')}">${TABS.map(([k,t])=>`<button data-act="nav" data-v="${k}"${cur===k?' aria-current="page"':''}>${ICON[k]}<span>${t}</span></button>`).join('')}</nav>
    <div class="ftp"><div>FTP <b>${state.profile.ftp}</b> W</div><button class="link small" data-act="themeToggle" style="margin-top:10px">${isDark()?$t('Lichte weergave'):$t('Donkere weergave')}</button></div></aside>
    <main class="main${enterMain?' enter':''}">${ui.saveFail?`<p class="notice small" style="margin-bottom:14px">${$t('Opslaan lukt niet in deze browser. Je gegevens blijven staan tot je de pagina sluit; maak een back-up via Profiel.')}</p>`:''}${body}</main>`;
}

/* ---------- evenement in het formulier ---------- */
/* wat er nu in het formulier staat: je laatste keuze (ui.draft) of wat er opgeslagen is */
function formEvent(){
  const ev=state.event||{},d=ui.draft||{};
  const id=d['s-evid']!=null?d['s-evid']:ev.id||(ev.name||ev.date?'eigen':'');
  const v=d['s-evv']!=null&&id===ev.id?+d['s-evv']:id===ev.id?ev.v|0:d['s-evv']!=null?+d['s-evv']:0;
  return {id,v:EVBY[id]?clamp(v,0,EVBY[id].v.length-1):0,date:d['s-evd']!=null?d['s-evd']:ev.date||'',
    kind:d['s-evk']!=null?d['s-evk']:ev.kind||'',km:+(d['s-evkm']!=null?d['s-evkm']:ev.km||0)||0};
}
/* haalbaar? met wat je net invulde in het formulier (niveau, FTP, gewicht) */
/* het doelblok in één regel: van, naar en tot wanneer */
const dtShort=d=>`${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}`;
function blockVal(b,v){const kg=state.profile.weight||75;return blockKind(b.goal)==='wkg'?`${nl((v/kg).toFixed(1))} W/kg`:blockKind(b.goal)==='sprint'?$t('{w} W over 15 sec',{w:v}):`${v} W`}
/* het doel met de marge eromheen */
function blockGoal(b){
  const B=blockBand(b),kg=state.profile.weight||75;
  return blockKind(b.goal)==='sprint'?$t('{w} W over 15 sec',{w:`${B.lo}-${B.hi}`}):blockKind(b.goal)==='wkg'?`${blockVal(b,b.target)} ±${nl((B.m/kg).toFixed(1))}`:`${b.target} W ±${B.m}`;
}
function blockLine(){
  const b=state.block;if(!b||(state.event&&state.event.date&&state.event.date>=iso(new Date())))return '';
  const what=blockKind(b.goal)==='sprint'?$t('Sprint'):blockKind(b.goal)==='wkg'?$t('Klimmen'):'FTP';
  return `<p class="small muted">${b.from?$t('{wat} van {van} naar {naar}, tot {tot}.',{wat:what,van:blockVal(b,b.from),naar:blockGoal(b),tot:dtShort(parseISO(b.end))}):$t('Doel volgt uit je eerste sprints, tot {tot}.',{tot:dtShort(parseISO(b.end))})}</p>`;
}
function evNotice(cur){
  if(!cur.id||!/^\d{4}-\d{2}-\d{2}$/.test(cur.date))return '';
  const d=ui.draft||{},P=Object.assign({},state.profile);
  if(d['s-niv'])P.niveau=d['s-niv'];if(+d['s-ftp'])P.ftp=clamp(+d['s-ftp'],60,600);if(+d['s-w'])P.weight=clamp(+d['s-w'],35,200);
  if(!P.niveau&&!state.setup)P.niveau='recreant';
  /* bij het instellen: de tijd per dag die je in stap 3 kiest (ui.setupAvail) */
  const st=Object.assign({},state,{profile:P},!state.setup?{avail:ui.setupAvail||state.avail,weeks:{}}:{}),ev=Object.assign({},cur,cur.id==='eigen'?{id:undefined}:{});
  const r=evCheck(st,ev,new Date());if(!r)return '';
  const h=m=>durTxt(r5(m*60)),E=EVBY[cur.id];
  if(r.st==='ok')return `<p class="small" style="margin-top:10px"><b class="tgreen">${$t('Haalbaar.')}</b> <span class="muted">${$t('Ongeveer {t} onderweg.',{t:h(r.h)})}${r.day?' '+$t('Plan minstens één dag van {t}.',{t:h(r.dayNeed)}):''}</span></p>`;
  const alt=r.alt?`<button class="btn small" data-act="evAlt" data-v="${r.alt.i}">${$t('Kies de {afstand}',{afstand:E.v[r.alt.i].naam?esc(E.v[r.alt.i].naam)+' ('+r.alt.km+' km)':r.alt.km+' km'})}</button>`:'';
  return `<div class="notice small stack" style="margin-top:12px;gap:8px"><p><b class="${r.st==='krap'?'tyellow':'tred'}">${r.st==='krap'?$t('Krap.'):$t('Waarschijnlijk te zwaar.')}</b> ${$t('Ongeveer {t} onderweg.',{t:h(r.h)})} ${$t('Langste rit nodig: {t}, haalbaar in {n} weken: {r}.',{t:h(r.need),n:Math.round(r.weeks),r:h(r.reach)})}</p>
    <p class="muted">${r.alt?$t('Een kortere afstand past wel.'):$t('Kies een evenement later in het jaar, of een kortere tocht.')}</p>${alt?`<div>${alt}</div>`:''}</div>`;
}
/* ---------- formulier met je gegevens (eerste keer en Profiel) ---------- */
function settingsForm(first){
  const p=state.profile,ev=state.event||{};
  /* de eerste keer in drie stappen; alle velden blijven in de pagina staan, alleen de stap van nu is zichtbaar */
  const st=first?ui.step||0:-1,hid=i=>first&&st!==i?' hidden':'';
  const save=`<div class="row spread setupnav">${st>0?`<button class="btn big" data-act="setupStep" data-s="${st-1}">${$t('Terug')}</button>`:'<span></span>'}${st<2?`<button class="btn pri big" data-act="setupStep" data-s="${st+1}">${$t('Verder')}</button>`:`<button class="btn pri big" data-act="saveSettings">${$t('Maak mijn schema')}</button>`}</div>`;
  /* doelen: 'gewoon beter worden' voorop; een evenement is optioneel */
  const goals=['fit','ftp','klimmen','sprint','duur','koers'].filter(k=>GOALS[k]).map(k=>[k,GOALS[k].name]);
  /* evenement: kies uit de lijst, of 'Ander evenement' en vul het zelf in. Wat je net koos (ui.draft) gaat voor. */
  const cur=formEvent(),E=EVBY[cur.id];
  const opts=`<option value="">${$t('Kies een evenement')}</option>${EVGROUPS.map(([g,t])=>`<optgroup label="${t}">${EVLIST.filter(e=>e.groep===g).map(e=>`<option value="${e.id}"${cur.id===e.id?' selected':''}>${esc(e.naam)} · ${e.land}</option>`).join('')}</optgroup>`).join('')}<option value="eigen"${cur.id==='eigen'?' selected':''}>${$t('Ander evenement')}</option>`;
  const event=`<details class="evbox"${cur.id?' open':''}><summary>${$t('Ik train voor een evenement')}</summary>
      <div class="form" style="margin-top:12px">
        <div class="wide"><label class="f" for="s-evid">${$t('Evenement')}</label><select id="s-evid">${opts}</select></div>
        ${E&&E.v.length>1?`<div><label class="f" for="s-evv">${$t('Afstand')}</label>${sel('id="s-evv"',E.v.map((x,i)=>[i,evVarTxt(x)]),cur.v)}</div>`:''}
        ${cur.id==='eigen'?`<div><label class="f" for="s-evn">${$t('Naam')}</label><input type="text" id="s-evn" maxlength="40" value="${esc(ev.id?'':ev.name||'')}" placeholder="${$t('optioneel')}" style="width:100%"></div>`:''}
        ${cur.id?`<div><label class="f" for="s-evd">${$t('Datum')}</label><input type="date" id="s-evd" value="${cur.date||''}" min="2000-01-01" max="2099-12-31"></div>`:''}
        ${cur.id==='eigen'?`<div><label class="f" for="s-evk">${$t('Soort')}</label>${sel('id="s-evk"',EVENT_KINDS,ev.id?'':ev.kind||'')}</div>
        <div><label class="f" for="s-evkm">${$t('Afstand in km')}</label><input type="number" id="s-evkm" min="20" max="400" value="${ev.id?'':ev.km||''}" placeholder="${$t('optioneel')}"></div>`:''}
      </div>
      ${E?`<p class="small muted" style="margin-top:10px">${E.v.length===1?evVarTxt(E.v[0])+'. ':''}${$t('Meestal {maand}. Richtwaarden.',{maand:esc(E.maand)})}</p>`:''}
      ${first?'':evNotice(cur)}${first||cur.id!==(ev.id||(ev.name||ev.kind?'eigen':''))?'':profileCard()}</details>`;
  const niv=p.niveau||'',nivNow=NIVEAU[(ui.draft&&ui.draft['s-niv'])||niv||(first?'recreant':'')];
  return `<div class="stack">
    <div class="card stack"${hid(0)}>${sech('tacc',I.target,$t('Wat wil je bereiken?'))}
      <div class="form"><div><label class="f" for="s-goal">${$t('Doel')}</label>${sel('id="s-goal"',goals,p.goal||'fit')}</div></div>${first?'':blockLine()}${event}</div>
    <div class="card stack"${hid(1)}>${sech('tblue',I.user,first?$t('Over jou'):$t('Jij'))}
      <div class="form">
        <div class="wide"><label class="f" for="s-niv">${$t('Niveau')}</label>${sel('id="s-niv"',(niv||first?[]:[['',$t('Nog niet gekozen')]]).concat(NIV_KEYS.map(k=>[k,NIVEAU[k].name])),niv||(first?'recreant':''))}${nivNow?`<p class="small muted" style="margin-top:6px">${nivNow.desc}</p>`:''}</div>
        <div><label class="f" for="s-ftp">${$t('FTP in watt')}</label><input type="number" id="s-ftp" min="60" max="600" value="${first&&!state.setup?'':p.ftp}" placeholder="${$t('weet ik niet')}"></div>
        <div><label class="f" for="s-w">${$t('Gewicht in kg')}</label><input type="number" id="s-w" min="35" max="200" value="${p.weight}"></div>
 ${first?'':`<div><label class="f" for="s-mhr">${$t('Maximale hartslag')}</label><input type="number" id="s-mhr" min="120" max="230" value="${p.maxHr||''}" placeholder="${$t('optioneel')}"></div>
        <div><label class="f" for="s-snd">${$t('Geluid bij blokwissel')}</label>${sel('id="s-snd"',[[1,$t('Aan')],[0,$t('Uit')]],p.sound?1:0)}</div>
        <div><label class="f" for="s-ftest">${$t('FTP-test')}</label>${sel('id="s-ftest"',[['ramp',$t('Ramptest')],['20',$t('20 minuten')]],p.ftpTest==='20'?'20':'ramp')}</div>`}
      </div>${first?evNotice(cur):''}
</div>
    ${first?`<div class="card"${hid(2)}><div style="margin-bottom:12px">${sech('tgreen',I.clock,$t('Wanneer kun je fietsen?'))}</div>${availEditor('setup')}</div>`:''}
    ${first?save:''}</div>`;
}
function setupView(){
  const st=ui.step||0;
  return `<div class="setup"><div class="head"><div><h1>${$t('Welkom bij Kopwerk')}</h1><p>${$t('Stap {n} van 3',{n:st+1})}</p></div></div>
    <div class="steps" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>${settingsForm(true)}</div>`;
}

/* ---------- je tijd per dag ----------
   Op één plek: de weken in de Kalender (en bij het instellen). Tik op een dag en scrol naar de tijd die je hebt;
   zodra het wiel stilstaat, staat het opgeslagen. Een week die je niet invult, neemt de vorige over. */
const WHEEL=[0,30,45,60,75,90,105,120,135,150,165,180,210,240,270,300],WROW=40;
const minShort=m=>m?(m>=60?(m%60?`${Math.floor(m/60)}u${m%60}`:`${m/60}u`):`${m}m`):'–';
const ICO={
  ziek:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>',
  tijd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
};
function avWeek(k){
  if(k==='setup'){const m=ui.setupAvail||(ui.setupAvail=state.avail.slice());return {mins:m,lock:m.map(()=>false)}}
  const tk=iso(new Date()),plan=planWeek(state,parseISO(k),new Date());
  return {mins:plan.days.map(d=>d.own?d.own.m:d.o.skip?0:(d.o.minutes!=null?d.o.minutes:d.base)),lock:plan.days.map(d=>d.iso<tk||!!d.own),dates:plan.days.map(d=>d.date),today:plan.days.map(d=>d.iso===tk)};
}
const wheelIdx=m=>{let b=0;WHEEL.forEach((v,i)=>{if(Math.abs(v-m)<Math.abs(WHEEL[b]-m))b=i});return b};
function availEditor(k){
  const w=avWeek(k),sel=ui.avSel&&ui.avSel.k===k&&!w.lock[ui.avSel.i]?ui.avSel.i:null,tot=w.mins.reduce((x,y)=>x+y,0);
  const tiles=w.mins.map((m,i)=>`<button class="avd${sel===i?' on':''}${w.today&&w.today[i]?' today':''}" data-act="avDay" data-k="${k}" data-i="${i}"${w.lock[i]?' disabled':''} aria-pressed="${sel===i}"><span aria-hidden="true">${DAYS[i]}${w.dates?' '+w.dates[i].getDate():''}</span><b aria-hidden="true">${minShort(m)}</b><span class="sr">${DAYS_L[i]}${w.dates?' '+w.dates[i].getDate():''}: ${m?durTxt(m):$t('rust')}</span></button>`).join('');
  let pick='';
  if(sel!=null){const ix=wheelIdx(w.mins[sel]),d=w.dates&&w.dates[sel];
    pick=`<div class="avpick"><div class="avlbl"><b>${DAYS_L[sel].replace(/^./,c=>c.toUpperCase())}</b>${d?`<span>${d.getDate()} ${MONTHS[d.getMonth()]}</span>`:''}</div>
      <div class="wheelwrap"><div class="wheel" tabindex="0" role="listbox" aria-label="${$t('Tijd op {dag}',{dag:DAYS_L[sel]})}" data-k="${k}" data-idx="${ix}" data-cur="${ix}"><div class="wpad"></div>${WHEEL.map((m,i)=>`<button class="${i===ix?'on':''}" data-act="wheelTo" data-i="${i}" role="option" aria-selected="${i===ix}">${m?durTxt(m):$t('Rust')}</button>`).join('')}<div class="wpad"></div></div></div></div>`}
  return `<div class="aved" data-k="${k}"><div class="avdays">${tiles}</div>${pick}<div class="avtot">${tot?$t('{t} beschikbaar',{t:durTxt(tot)}):$t('Nog geen tijd gekozen')}</div></div>`;
}
function avRefresh(k){const el=document.querySelector(`.aved[data-k="${k}"]`);if(el){el.outerHTML=availEditor(k);initWheels()}}
/* het wiel: scrollen kiest, stilstaan bewaart */
function initWheels(){
  for(const w of document.querySelectorAll('.wheel')){
    if(w.dataset.on)continue;w.dataset.on='1';w.scrollTop=+w.dataset.idx*WROW;let t=0;
    w.addEventListener('scroll',()=>{
      const n=clamp(Math.round(w.scrollTop/WROW),0,WHEEL.length-1);
      if(+w.dataset.cur!==n){w.dataset.cur=n;w.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',j===n);b.setAttribute('aria-selected',j===n)});
        const tile=w.closest('.aved').querySelector('.avd.on b');if(tile)tile.textContent=minShort(WHEEL[n])}
      clearTimeout(t);t=setTimeout(()=>{const c=+w.dataset.cur;if(c!==+w.dataset.idx){w.dataset.idx=c;actions.avPick({k:w.dataset.k,m:WHEEL[c]})}},300);
    },{passive:true});
    w.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();w.scrollBy({top:e.key==='ArrowDown'?WROW:-WROW,behavior:'smooth'})}});
  }
}

/* ---------- vandaag ---------- */
/* hoe je ervoor staat: gereedheid, ziek gemeld of een lichtere week; bovenaan, met ziek melden als icoon */
/* één tik: hoe voel je je vandaag? Alleen als er vandaag een training staat die je nog niet reed */
function feelHTML(plan,today,H){
  const k=iso(today),d=plan.days.find(x=>x.iso===k);
  if(H||!d||!d.wo||d.event||realOn(k)||(state.missed||{})[k])return '';
  const v=(state.feel||{})[k];
  return `<div class="feel" role="group" aria-label="${$t('Hoe voel je je vandaag')}">${[['goed',$t('Goed'),I.smile],['moe',$t('Moe'),I.meh],['slecht',$t('Slecht'),I.frown]].map(([x,t,i])=>`<button class="btn small lab fe-${x}" data-act="feel" data-v="${x}" aria-pressed="${v===x}">${i}${t}</button>`).join('')}</div>${v==='moe'?`<div class="feel zin" role="group" aria-label="${$t('Zin om te trainen')}"><span class="small muted">${$t('Zin om te trainen?')}</span>${[['ja',$t('Ja'),'goed'],['nee',$t('Nee'),'moe']].map(([x,t,c])=>`<button class="btn small fe-${c}" data-act="zin" data-v="${x}" aria-pressed="${(state.zin||{})[k]===x}">${t}</button>`).join('')}</div>`:''}`;
}
/* de coach zegt één ding tegelijk: wat hij zag en wat er daardoor verandert; meer tijd vragen doet hij zelden */
function coachLine(plan,today,rd){
  const fat=plan.fat,R=plan.read,tk=iso(today),k=iso(plan.monday),hs=healthOn(state,tk);
  if(fat.health||fat.tired||(hs&&hs.ret)||plan.ctx.kind==='event')return null;
  const test=plan.days.some(d=>d.test&&d.iso>=tk);
  if(plan.ctx.kind==='test')return {t:$t('Laatste blokweek: rustiger, met een test.')};
  if(plan.ctx.after)return {t:$t('Je evenement zit erop: deze week alleen rustig.')};
  const last=(state.blockLog||[]).slice(-1)[0],b=state.block;
  if(b&&b.raised&&dayDiff(parseISO(b.raised.date),today)<7)return {t:$t('Je loopt voor op schema: nieuw doel {doel}.',{doel:blockGoal(b)})};
  if(last&&b&&last.result&&dayDiff(parseISO(b.start),today)<7)return {t:(blockHit(last,last.result)?$t('Blok klaar: {van} naar {naar}, doel gehaald. Nieuw doel: {doel}.',{van:blockVal(last,last.from),naar:blockVal(last,last.result),doel:blockGoal(b)}):$t('Blok klaar: {van} naar {naar}. Nieuw doel: {doel}.',{van:blockVal(last,last.from),naar:blockVal(last,last.result),doel:blockGoal(b)}))};
  if(fat.back!=null)return {t:$t('{n} dagen niet gereden: je bouwt rustig weer op.',{n:fat.back})+(fat.stage===3?' '+$t('Na een week een FTP-test.'):'')+' '+$t('Je hartslag kan even hoger zijn.')};
  if(fat.restart)return {t:$t('{n} dagen niet gereden: eerst een paar rustige dagen.',{n:fat.restart})};
  /* twee weken te weinig gereden: zeggen dat meer nodig is, en waarvoor */
  const sf=shortfall(state,today);
  if(sf)return {t:state.event&&plan.ctx.toGo!=null?$t('Twee weken maar {p}% van je schema gereden: zo ben je niet klaar voor {ev}. Rij deze week wat er staat.',{p:sf.pct,ev:state.event.name||$t('je evenement')}):$t('Twee weken maar {p}% van je schema gereden: zo word je niet sterker. Rij deze week wat er staat.',{p:sf.pct})};
  if(R&&R.k==='diep')return {t:R.ease?$t('Zwaar gevoel, lage hartslag: eerst een paar lichtere dagen, dan kijken we opnieuw.'):$t('Zwaar gevoel en lage hartslag komen terug: deze week rustiger.')};
  if(R&&R.k==='moe')return {t:$t('Zwaar gevoel, hoge hartslag: deze week minder.')};
  if(R&&R.k==='zwaar')return {t:R.ease?$t('Trainingen voelden zwaarder dan verwacht: eerst een paar lichtere dagen.'):$t('Trainingen voelden zwaarder dan verwacht: deze week lichter.')};
  if(R&&R.test&&test)return {t:$t('Lichtere dagen gehad: nu de FTP-test.')};
  if(R&&R.k==='hoog')return {t:$t('Hartslag al een paar ritten hoog: zware trainingen lichter.')};
  /* een test die eraan komt, zegt de coach vooraf: in een rustige week rijd je hem pas na een paar rustige dagen */
  const tst=plan.days.find(d=>d.test&&d.iso>tk&&!d.logged);
  if(tst&&!fat.level)return {t:(plan.ctx.rec?$t('{dag} FTP-test: tot dan rustig, dan rijd je hem fris.',{dag:DAYS_L[tst.i]}):$t('{dag} FTP-test.',{dag:DAYS_L[tst.i]})).replace(/^./,c=>c.toUpperCase())};
  if(fat.level&&fat.pct)return {t:$t('{p}% meer gereden dan normaal en het voelt zwaar: zware trainingen lichter.',{p:fat.pct})};
  const nx=plan.days.find(d=>d.adj&&d.iso>tk);if(nx)return {t:$t('{waarom}: {dag} een stap lichter.',{waarom:nx.adj.split(':')[0],dag:DAYS_L[nx.i]})};
  /* een rit in deze week die veel langer is dan je gewend bent: alleen een melding */
  const lg=plan.days.find(d=>d.wo&&d.iso>=tk&&!d.logged&&!d.done&&longJump(d.wo.minutes,tk,state));
  if(lg)return {t:$t('{dag} {t}: veel langer dan je langste van 30 dagen ({l}). Begin rustig.',{dag:DAYS_L[lg.i],t:durTxt(lg.wo.minutes),l:durTxt(longJump(lg.wo.minutes,tk,state))}).replace(/^./,c=>c.toUpperCase())};
  /* eigen ritten deze week: de coach zegt dat de week eromheen staat */
  const own=plan.days.filter(d=>d.own&&d.wo&&d.iso>=tk&&!d.done&&(d.key||d.long));
  if(own.length)return {t:(o=>own.length>1?$t('{dagen} je eigen ritten: de week staat eromheen.',o):$t('{dagen} je eigen rit: de week staat eromheen.',o))({dagen:own.map(d=>d.iso===tk?$t('vandaag'):DAYS_L[d.i]).join(' '+$t('en')+' ')}).replace(/^./,c=>c.toUpperCase())};
  const from=iso(addDays(today,-14));
  if(R&&R.k==='gegroeid')return {t:$t('Lichter gevoel, lagere hartslag: je wordt sterker. Trainingen gaan omhoog.')+(test?' '+$t('Met FTP-test.'):'')};
  if(R&&R.k==='kanmeer'){
    const d=!(state.coachNo||{})[k]&&plan.days.find(x=>x.long&&x.wo&&x.iso>=tk&&!x.logged&&plan.coach.longT>x.minutes&&x.wo.minutes>=x.minutes-5);
    return d?{t:$t('Voelt lichter dan verwacht. Heb je {dag} een half uur extra?',{dag:DAYS_L[d.i]}),btn:`<button class="btn small" data-act="coachMore" data-iso="${d.iso}" data-m="${d.minutes+30}">${$t('Ja, {t}',{t:durTxt(d.minutes+30)})}</button><button class="btn small" data-act="coachNo" data-k="${k}">${$t('Nee')}</button>`}:{t:$t('Voelt lichter dan verwacht: trainingen gaan omhoog.')};
  }
  /* echt te weinig tijd: eens in de vier weken noemen, niet elke week */
  const tip=weekNo(plan.monday)%4===0?moreTimeTip(plan):'';if(tip)return {t:tip};
  if(rd.lvl==='ok'&&state.rides.filter(r=>!r.sim&&r.date>=from).length>=2)return {t:$t('Lekker bezig. Zo doorgaan.')};
  return null;
}
function statusCard(plan,today){
  const rd=readiness(today),f=rd.f,e=eftpAt(today),ftp=state.profile.ftp,H=state.health,fat=plan.fat,hs=H?null:healthOn(state,iso(today));
  const coach=H?null:coachLine(plan,today,rd);
  const why=H?`${$t('Sinds {datum}',{datum:dateLong(parseISO(H.from))})} · ${HEALTH[H.kind].cap?$t('alleen korte, rustige ritjes'):$t('niet trainen')}`:rd.lvl==='ok'?'':rd.why;
  /* cijfers voorop: vorm, fitheid en FTP; bij een ziekmelding alleen de melding */
  const sg=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
  const nums=H?'':`<div class="nums"><div class="${f.tsb<-25?'tred':f.tsb<-8?'torange':'tgreen'}"><span>${$t('Vorm')}</span><b>${sg(f.tsb)}</b></div><div class="tblue"><span>${$t('Fitheid')}</span><b>${f.ctl}</b></div><div class="tacc"><span>FTP</span><b>${ftp}<i>W ±${ftpMargin(ftp)}</i></b></div></div>`;
  return `<div class="card"><div class="sthead"><div><p class="stat ${rd.lvl}"><i></i>${rd.label}</p>${why?`<p class="small muted" style="margin-top:6px">${why}</p>`:''}${coach?`<p class="small coachl">${I.say}<span>${coach.t}</span></p>${coach.btn?`<div class="row coachb">${coach.btn}</div>`:''}`:''}</div>
      ${H?'':`<button class="ibtn" data-act="openHealth" aria-label="${$t('Ziek of geblesseerd melden')}" title="${$t('Ziek of geblesseerd')}">${ICO.ziek}</button>`}</div>${nums}
    ${H?`<div class="hbtns"><button class="btn small pri" data-act="healthBetter">${$t('Ik ben weer beter')}</button><button class="btn small" data-act="openHealth">${$t('Aanpassen')}</button><button class="btn small" data-act="healthDrop">${$t('Intrekken')}</button></div>`
      :hs&&hs.ret?`<div class="row" style="margin-top:12px"><button class="btn small" data-act="healthUndo" data-from="${hs.h.from}">${$t('Melding intrekken')}</button></div>`:''}
    ${feelHTML(plan,today,H)}
    ${e&&e>=ftp+5?`<p class="small" style="margin-top:12px"><button class="link tacc" data-act="setFtp" data-w="${e}">${$t('FTP naar {w} W',{w:e})}</button> <span class="muted">${$t('volgens je ritten')}</span></p>`:''}</div>`;
}
/* zonder de app gedaan: alles loopt via één route (training afronden) */
const logBtn=(d,t=$t('Al gedaan'))=>`<button class="btn lab logb" data-act="openLog" data-iso="${d.iso}">${I.done}${t}</button>`;
function dayCard(d,tk){
  const r=rideOn(d.iso);
  if(r)return `<button class="wcard day donec" data-act="openRide" data-id="${r.id}"><div class="t"><div><h3>${I.check}${esc(rideName(r))}</h3><div class="m">${iv(I.clock,clock(r.dur))}${r.dist>=100?iv(I.route,nl((r.dist/1000).toFixed(1))+' km'):''}${iv(I.zap,r.tss+' TSS')}</div></div>${cijfer(r)!=null?`<b class="dgrade">${nl(cijfer(r).toFixed(1))}</b>`:`<span class="chev">${I.r}</span>`}</div></button>`;
  if(d.event)return `<div class="wcard day"><h3>${I.flag}${esc(d.event)}</h3></div>`;
  if(d.wo){
    const why={tijd:$t('geen tijd'),moe:$t('te moe'),ziek:$t('ziek')}[d.why],miss=why?$t('Niet gedaan ({waarom})',{waarom:why}):$t('Gemist');
    const note=d.adj?`<div class="note moved">${esc(d.adj)}</div>`:d.missed?`<div class="note late">${d.movedTo!=null?$t('{x}, verplaatst naar {dag}',{x:miss,dag:DAYS_L[d.movedTo]}):d.why==='moe'?miss+'. '+$t('De dagen erna zijn lichter.'):miss}</div>`:d.movedFrom!=null?`<div class="note moved">${$t('Verplaatst van {dag}',{dag:DAYS_L[d.movedFrom]})}</div>`:'';
    const lukt=`<button class="btn lab" data-act="openMissed" data-iso="${d.iso}">${I.ban}${$t('Lukt niet')}</button>`;
    const act=d.iso>tk?'':d.missed&&d.why?`<div class="row" style="margin-top:8px"><button class="link small" data-act="undoMissed" data-iso="${d.iso}">${$t('Melding intrekken')}</button></div>${logBtn(d)}`
      :d.iso===tk&&!d.missed&&!d.own?(canRide()?`<button class="btn pri big lab dstart" data-act="startDay" data-iso="${d.iso}">${I.play}${$t('Start training')}</button>`:noRide())+`<div class="dacts">${logBtn(d)}${swapBtn(d)}${lukt}</div>`
      :`<div class="dacts">${logBtn(d)}${lukt}</div>`;
    return `<button class="wcard day" data-act="openDay" data-iso="${d.iso}"><div class="t"><div><h3>${esc(d.wo.name)}</h3><div class="m">${metaOf(d.wo)}</div>${note}</div><span class="chev">${I.r}</span></div>${profileSVG(d.wo.segs)}</button>
      ${act}`;
  }
  const m=d.health&&d.health.during?(healthWord(d.health.h)==='ziek'?$t('Ziek gemeld'):$t('Geblesseerd gemeld')):d.o.skip?$t('Overgeslagen'):'';
  return `<div class="wcard day"><h3>${$t('Rustdag')}</h3>${m?`<div class="m">${m}</div>`:''}</div><div class="dacts">${canRide()?`<button class="btn" data-act="vrij">${$t('Vrij rijden')}</button>`:noRide()}</div><div class="row dlinks">${d.iso===tk&&!(d.health&&d.health.during)?`<button class="link small" data-act="openLog" data-iso="${d.iso}">${$t('Al gedaan')}</button>`:''}<button class="link small" data-act="openDay" data-iso="${d.iso}">${$t('Toch trainen')}</button></div>`;
}
/* na een geplande training die voorbij is en waarvan de app niets weet: buiten gereden, iets anders gedaan, of niet gedaan.
   Geen vraag als je die dag reed, als je dezelfde training die week op een andere dag deed, of als hij is doorgeschoven.
   Alleen de laatste zeven dagen, de nieuwste eerst. */
function openChecks(today){
  const tk=iso(today),from=iso(addDays(today,-7)),rep=state.missed||{},out=[];
  for(const off of[-7,0])for(const d of planWeek(state,addDays(mondayOf(today),off),today).days)
    if(d.wo&&!d.event&&d.iso<tk&&d.iso>=from&&(!state.started||d.iso>=state.started)&&!rep[d.iso]&&!(d.health&&d.health.during)&&d.movedTo==null&&!state.rides.some(r=>!r.sim&&(r.date===d.iso||(r.type===d.wo.type&&iso(mondayOf(parseISO(r.date)))===iso(mondayOf(d.date))))))out.push(d);
  return out.sort((a,b)=>a.iso<b.iso?1:-1);
}
const checkBtns=k=>`<div class="cbtns"><button class="btn lab ink" data-act="openLog" data-iso="${k}">${I.check}${$t('Gedaan')}</button><button class="btn lab" data-act="openMissed" data-iso="${k}">${I.x}${$t('Niet gedaan')}</button></div>`;
function checkCard(today){
  const l=openChecks(today);if(!l.length)return '';
  const d=l[0],y=d.iso===iso(addDays(today,-1)),when=y?$t('Gisteren'):dateLong(d.date).replace(/^./,c=>c.toUpperCase());
  return `<div class="card">${sech('tacc',I.done,$t('Hoe ging je training?'))}<p class="small muted" style="margin-top:3px">${when} · ${esc(d.wo.name)} · ${durTxt(d.wo.minutes)}${l.length>1?' · '+$t('nog {n} open',{n:l.length-1}):''}</p>
    ${checkBtns(d.iso)}</div>`;
}
/* je tijd per week: elke week vraagt de app opnieuw hoeveel tijd je hebt. Op zondag voor volgende week,
   anders voor deze week als die nog niet is ingevuld. Tot je op Klaar tikt blijft de vraag staan (ui.wkAsk). */
function wkAskKey(today){
  const w=state.weeks||{},cur=iso(mondayOf(today)),next=iso(addDays(mondayOf(today),7));
  if(ui.wkAsk&&(ui.wkAsk===cur||ui.wkAsk===next))return ui.wkAsk;
  if(dow(today)===6&&!w[next])return next;
  return w[cur]?null:cur;
}
function weekAskCard(today){
  const k=wkAskKey(today);if(!k)return '';
  const mon=parseISO(k),sun=addDays(mon,6),nxt=k!==iso(mondayOf(today));
  const span=`${mon.getDate()}${mon.getMonth()!==sun.getMonth()?' '+MONTHS[mon.getMonth()].slice(0,3):''} – ${sun.getDate()} ${MONTHS[sun.getMonth()].slice(0,3)}`;
  return `<div class="card wkask"><div class="sthead"><div>${sech('tgreen',I.clock,nxt?$t('Tijd volgende week'):$t('Tijd deze week'))}
      <p class="small muted" style="margin-top:3px">${span}</p></div></div>
    <div style="margin-top:14px">${availEditor(k)}</div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="wkAskDone" data-k="${k}">${$t('Klaar')}</button></div></div>`;
}
/* waarom het schema er zo uitziet: ingeklapt onder de week, per onderwerp één of twee korte zinnen */
const joinEn=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' '+$t('en')+' '+a[a.length-1],cap=t=>t.replace(/^./,c=>c.toUpperCase());
function whyHTML(plan){
  const goal=GOALS[state.profile.goal]||GOALS.ftp,prof=plan.prof,sum=weekSum(plan),K=plan.ctx.kind,C=plan.coach;
  const phaseTxt={build:$t('Elke week iets meer werk in de zware blokken.'),rec:$t('Minder en lichter, zodat het werk kan landen.'),base:$t('Vooral rustige uren en lange blokken onder je drempel.'),peak:$t('De zwaarste weken, gericht op je evenement.'),taper:$t('Korter op dezelfde zwaarte, zodat je fris wordt.'),test:$t('Lichter, zodat je fris bent voor de test.'),event:$t('Alleen korte prikkels, fris aan de start.')}[K];
  const availM=plan.days.reduce((a,d)=>a+(d.event?0:d.minutes),0),idealM=r5(C.weekH*60),free=availM-sum.m;
  const tijd=K==='event'||!sum.m?'':$t('{t} gepland van {v}.',{t:durTxt(sum.m),v:durTxt(availM)})+(free>=60&&idealM-sum.m<45?' '+$t('Meer helpt deze week niet.'):free>=30?' '+$t('De rest is rust.'):'');
  const pf=plan.ctx.toGo!=null&&evProfile(state.event),PS=pf&&profileSummary(pf,state.profile.ftp,state.profile.weight||75);
  const chk=plan.ctx.toGo!=null&&evCheck(state,state.event,new Date());
  const evt=PS?`${esc(pf.naam.replace(/ \(\d+ km\)$/,''))}: ${Math.round(pf.afstand_km)} km${pf.hoogtemeters?', '+$t('{n} hoogtemeters',{n:Math.round(pf.hoogtemeters).toLocaleString(LOCALE)}):''}${PS.climbs.length?', '+$t('{n} hellingen van meestal {t}',{n:PS.climbs.length,t:durTxt(Math.max(1,Math.round(PS.median)))}):''}.`:'';
  const evc=chk&&chk.st!=='ok'?(chk.st==='krap'?$t('Krap'):$t('Waarschijnlijk te zwaar'))+': '+$t('je bent op de dag ongeveer {t} onderweg. Bij Profiel kun je een kortere afstand kiezen.',{t:durTxt(r5(chk.h*60))}):'';
  const tr=plan.trend,ftpT=tr?$t('Van {van} naar {naar} W.',{van:tr.from,naar:tr.to})+' '+(plan.stalled?$t('Weinig groei, dus deze weken ligt het accent anders.'):tr.stall?$t('Weinig groei.'):$t('Dit werkt, dus we gaan door.')):'';
  const bk=plan.ctx.toGo==null&&state.block,bkTxt=bk?blockLine().replace(/<[^>]+>/g,''):'';
  const rows=[[$t('Deze week'),esc(plan.label)+'. '+phaseTxt],[$t('Doel'),bkTxt],[prof===goal?goal.name:prof.name,esc(prof.plan)],[$t('Jouw tijd'),tijd],[$t('Evenement'),[evt,evc].filter(Boolean).join(' ')],[$t('Aangepast'),rodeTxt(plan)],[$t('FTP-test'),ftpT],
    [$t('Zwaarte'),state.levelAdj?`${state.levelAdj>0?$t('De zware trainingen staan een stap zwaarder.'):$t('De zware trainingen staan een stap lichter.')} <button class="link" data-act="resetAdj">${$t('Terugzetten')}</button>`:'']].filter(r=>r[1]);
  return `<details class="why"><summary>${$t('Waarom dit schema?')}</summary><dl class="whyl">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>${canRide()?`<p style="margin-top:10px"><button class="link small" data-act="zwoWeek">${$t('Week naar Zwift')}</button></p>`:''}</details>`;
}
/* aangepast aan wat je echt deed: zwaarder of rustiger dan gepland */
function rodeTxt(plan){
  const on=fn=>joinEn(plan.days.filter(fn).map(d=>DAYS_L[d.i])),hard=on(d=>d.unplanned&&d.done.hard),long=on(d=>d.unplanned&&!d.done.hard&&d.done.long),swap=on(d=>d.easier&&d.done.long),easy=on(d=>d.easier&&!d.done.long);
  return [hard&&cap($t('{dagen} trainde je zwaar, dus de dag erna is rustig en er valt een zware training af.',{dagen:hard})),long&&cap($t('{dagen} reed je lang, dus de dag erna is rustig.',{dagen:long})),
    swap&&cap($t('{dagen} reed je lang in plaats van de zware training.',{dagen:swap})),easy&&cap($t('{dagen} ging rustiger dan gepland.',{dagen:easy})),swap||easy?$t('De zware training komt later in de week terug als dat past.'):''].filter(Boolean).join(' ');
}
/* meer tijd adviseren alleen als het echt nodig is: voor je evenement, of ruim onder wat je doel vraagt */
function moreTimeTip(plan){
  /* in de piekweken is het te laat om er nog iets mee te doen */
  if(state.health||plan.ctx.rec||['rec','peak','taper','test','event'].includes(plan.ctx.kind))return '';
  const chk=plan.ctx.toGo!=null&&state.event&&evCheck(state,state.event,new Date());
  /* kort, zonder uitleg: alleen wat zou helpen */
  if(chk&&chk.st!=='ok')return chk.day?$t('Plan als het kan één dag van {t}.',{t:durTxt(r5(chk.dayNeed*60))}):$t('Je langste rit moet naar {t}.',{t:durTxt(r5(chk.need*60))});
  const av=plan.days.reduce((a,d)=>a+(d.event?0:d.minutes),0),ideal=Math.round(plan.coach.ideal*2)*30;
  if(!av||ideal-av<60||av>=ideal*.6)return '';
  return plan.days.some(d=>d.minutes>=90)?$t('Meer tijd helpt: ongeveer {t} per week.',{t:durTxt(ideal)}):$t('Meer tijd helpt: één rit van anderhalf uur.');
}
/* de week in het kort: fase, voortgang en waarom. De dagen en je tijd per dag staan in de Kalender */
function weekCard(today){
  const mon=mondayOf(today),k=iso(mon),plan=planWeek(state,mon,today),sum=weekSum(plan);
  const planned=plan.days.filter(d=>d.wo),wk=state.rides.filter(r=>!r.sim&&r.date>=k&&r.date<=iso(addDays(mon,6))),doneM=Math.round(wk.reduce((a,r)=>a+r.dur,0)/60);
  const ev=state.event,evDate=ev&&ev.date?parseISO(ev.date):null,toEv=evDate?dayDiff(today,evDate):-1,sub=[esc(plan.label)];
  if(toEv>=0)sub.push(toEv===1?$t('{ev} over 1 dag',{ev:esc(ev.name)}):$t('{ev} over {n} dagen',{ev:esc(ev.name),n:toEv}));
  else if(state.block&&state.block.target)sub.push($t('doel {doel} op {datum}',{doel:blockGoal(state.block),datum:dtShort(parseISO(state.block.end))}));
  return `<div class="card wk"><div class="wkhead"><div>${sech('tblue',ICON.schema,$t('Week {n}',{n:weekNo(mon)}))}<p class="small muted">${sub.join(' · ')}</p></div></div>
    <div class="prog"><i style="width:${sum.m?Math.min(100,Math.round(doneM/sum.m*100)):0}%"></i></div>
    <div class="kvl"><span><b>${Math.min(wk.length,planned.length)}/${planned.length}</b> ${$t('trainingen')}</span><span><b>${durTxt(doneM)}</b> ${$t('van {t}',{t:durTxt(sum.m)})}</span></div>
    <div style="margin-top:6px">${whyHTML(plan)}</div></div>`;
}
function vandaagView(){
  if(!state.setup)return setupView();
  const today=new Date(),tk=iso(today),mon=mondayOf(today),plan=planWeek(state,mon,today);
  logPlan(plan,today);
  const td=plan.days.find(d=>d.iso===tk);
  const pend=ui.pending?`<div class="notice row spread"><span>${$t('Onderbroken training: {naam}, {tijd}',{naam:esc(ui.pending.wo.name),tijd:clock(ui.pending.rec.p.length)})}</span><span class="row"><button class="btn small" data-act="pendSave">${$t('Opslaan')}</button><button class="btn small" data-act="pendDrop">${$t('Weggooien')}</button></span></div>`:'';
  return `<div class="head"><div><h1>${$t('Vandaag')}</h1><p>${dateLong(today).replace(/^./,c=>c.toUpperCase())}</p></div></div>
    <div class="home"><div class="stack">${pend}${statusCard(plan,today)}${checkCard(today)}${weekAskCard(today)}<div class="dayw">${dayCard(td,tk)}</div>${weekCard(today)}</div></div>`;
}

/* ---------- schema ---------- */
function phaseStrip(today){
  const ev=state.event;if(!ev||!ev.date||ev.date<iso(today))return '';
  const start=parseISO(state.planStart),end=mondayOf(parseISO(ev.date)),n=Math.round(dayDiff(start,end)/7)+1;
  if(n<2||n>60)return '';
  const cur=mondayOf(today),cells=[];
  for(let w=0;w<n;w++){const m=addDays(start,7*w),c=weekCtx(state,m);cells.push(`<i class="${c.kind}${iso(m)===iso(cur)?' now':''}" title="${$t('Week {n}',{n:weekNo(m)})}: ${c.label}"></i>`)}
  return `<div class="card"><div class="kvl"><span><b>${esc(ev.name)}</b></span><span>${parseISO(ev.date).getDate()} ${MONTHS[parseISO(ev.date).getMonth()]}</span></div>
    <div class="phase" style="margin-top:12px">${cells.join('')}</div>
    <div class="legend"><span><i style="background:var(--z2);opacity:.55"></i>${$t('Basis')}</span><span><i style="background:var(--z3)"></i>${$t('Opbouw')}</span><span><i style="background:var(--z1);opacity:.6"></i>${$t('Herstel')}</span><span><i style="background:var(--z5)"></i>${$t('Piek')}</span><span><i style="background:var(--z4)"></i>${$t('Afbouw')}</span></div></div>`;
}
/* ---------- een training in detail ---------- */
function modalWo(){
  const m=ui.detail;if(!m)return null;
  if(m.kind==='wo')return {wo:libWo(m.type,m.min)};
  if(m.kind==='eigen'){const e=(state.eigen||[]).find(x=>x.id===m.id);return e?{wo:eigenWo(e)}:null}
  const d=parseISO(m.iso),plan=planWeek(state,mondayOf(d),new Date());
  const day=plan.days.find(x=>x.iso===m.iso);
  return {wo:day.wo,day};
}
/* één knop: een andere training uit hetzelfde pakket, op dezelfde plek */
function swapBtn(d,cls='btn'){
  if(!d||!d.wo||!d.planType||d.logged||d.iso<iso(new Date())||packOf(d.planType,state).length<2)return '';
  return `<button class="${cls} lab" data-act="swapWo" data-iso="${d.iso}">${I.swap}${$t('Wissel')}</button>`;
}
function trainingView(){
  const x=modalWo();if(!x){ui.view='vandaag';return vandaagView()}
  const {wo:w,day}=x,from=TABS.find(t=>t[0]===((ui.detail&&ui.detail.from)||'vandaag'));
  const back=`<button class="back" data-act="back">${I.l}${from?from[1]:$t('Terug')}</button>`;
  const title=day?dateLong(day.date).replace(/^./,c=>c.toUpperCase()):$t('Losse training');
  let adjust='';
  if(day){
    const types=[['',$t('Automatisch')]].concat(Object.entries(TYPES).filter(([k])=>!isFtpTest(k)).map(([k,t])=>[k,t.name]));
    const ty=`<div class="form"><div><label class="f" for="m-type">${$t('Soort training')}</label>${sel('id="m-type" data-chg="ovType"',w?types:[['',$t('Rust')]].concat(types.slice(1)),day.o.type||'')}</div></div>`;
    adjust=w?(day.o.type?`<button class="link small" data-act="pickAlt" data-t="">${$t('Terug naar de training van het schema')}</button>`:''):`<div class="stack"><h3>${$t('Toch trainen')}</h3><div class="row">${['herstel','duur'].map(k=>`<button class="btn" data-act="pickAlt" data-t="${k}">${TYPES[k].name}</button>`).join('')}</div><details class="why"><summary>${$t('Andere training')}</summary><div style="margin-top:10px">${ty}</div></details></div>`;
  }
  if(w&&w.own)return `${back}<div class="head"><div><h1>${$t('Eigen rit')}</h1><p>${title}</p></div></div>
    <div class="stack"><div class="nrow"><div class="tacc"><b>${durTxt(w.minutes)}</b><span>${$t('duur')}</span></div><div class="tblue"><b>${w.tss}</b><span>TSS · ${OWN_E[w.e]}</span></div></div>
      ${day.iso<iso(new Date())&&!rideOn(day.iso)?`<div class="card">${sech('tacc',I.done,$t('Hoe ging je rit?'))}${checkBtns(day.iso)}</div>`:`<div class="row"><button class="btn lab" data-act="ownOpen" data-iso="${day.iso}">${I.pencil}${$t('Aanpassen')}</button></div>`}</div>`;
  if(!w)return `${back}<div class="head"><div><h1>${$t('Rustdag')}</h1><p>${title}</p></div></div>
    <div class="detail">${adjust}</div>`;
  if(w.type==='eigen'){const more=`<button class="btn lab" data-act="eigenEdit">${I.pencil}${$t('Aanpassen')}</button><button class="btn" data-act="zwoModal">Zwift</button>`;
    return `${back}<div class="head"><div><h1>${esc(w.name)}</h1><p>${$t('Eigen training')}</p></div></div>
    <div class="stack">
      <div class="nrow sm"><div class="tacc"><b>${durTxt(w.minutes)}</b><span>${$t('duur')}</span></div><div class="tblue"><b>${w.tss}</b><span>TSS</span></div></div>
      ${woScroll(w)}
      ${canRide()?`<div class="cta"><button class="btn pri big lab" data-act="startModal">${I.play}${$t('Start training')}</button>${more}</div>`:`<div class="row">${more}</div>${noRide()}`}</div>`}
  const why=whyOn(day?day.date:new Date(),w.type);
  return `${back}<div class="head"><div><h1>${esc(w.name)}</h1><p>${title}</p></div></div>
    <div class="stack">
      <div class="nrow sm"><div class="tacc"><b>${durTxt(w.minutes)}</b><span>${$t('duur')}</span></div><div class="tblue"><b>${w.tss}</b><span>TSS</span></div></div>
      ${woScroll(w)}
      ${day&&day.iso<iso(new Date())&&!rideOn(day.iso)?`<div class="card">${sech('tacc',I.done,$t('Hoe ging deze training?'))}${checkBtns(day.iso)}</div>`
      :canRide()?`<div class="cta"><button class="btn pri big lab" data-act="startModal">${I.play}${$t('Start training')}</button>${swapBtn(day)}<button class="btn" data-act="zwoModal">Zwift</button></div>`:`<div class="noride">${swapBtn(day)}</div>${noRide()}`}
      <div class="card stack"><p>${esc(w.desc)}</p>${['duur','duurgolf','duuropbouw'].includes(w.type)&&state.profile.maxHr?`<p class="small muted">♥ ${$t('onder {n} bpm',{n:Math.round(state.profile.maxHr*.7)})}</p>`:''}${why?`<details class="why"><summary>${$t('Waarom deze training?')}</summary><p class="small muted" style="margin-top:8px">${esc(why)}</p></details>`:''}${!day&&!isFtpTest(w.type)?`<p><button class="link small" data-act="eigenCopy">${$t('Zelf aanpassen')}</button></p>`:''}</div>
      ${adjust}</div>`;
}

/* ---------- trainingen ---------- */
/* een losse training volgt je eigen niveau: geen keuze voor zwaarte, wel de trede die bij jou past */
function libWo(t,min){
  const mon=mondayOf(new Date()),ctx=weekCtx(state,mon),fat={level:0},C=coachTargets(state,mon,ctx,fat);
  return buildWorkout(t,min,1,lvlFor(state,t,C,ctx,fat));
}
/* zwaarte van een soort training: uit het gevoel dat erbij hoort (1-10) */
const ZWAAR=[['licht',$t('Licht')],['middel',$t('Gemiddeld')],['zwaar',$t('Zwaar')]],zwaarOf=t=>{const e=isFtpTest(t)?10:rpeExp(t)??5;return e<=4?'licht':e<=6?'middel':'zwaar'};
const LIB_MIN=[30,45,60,75,90,120];
/* zonder gekozen tijd: elke training in zijn kortste vorm die nog dezelfde training is */
const LIB_SHORT={},libShort=t=>LIB_SHORT[t]||(LIB_SHORT[t]=LIB_MIN.find(m=>{const w=buildWorkout(t,m,1);return w.type===t&&Math.abs(w.minutes-m)<=6})||60);
function libView(){
  const l=ui.lib,on=l.cats||[],zw=l.zw||[],n=on.length+zw.length+(l.min?1:0);
  const keys=Object.keys(TYPES).filter(k=>(!on.length||on.includes(CAT_OF[k]))&&(!zw.length||zw.includes(zwaarOf(k))));
  const grp=(title,items)=>`<div class="libgrp" role="group" aria-label="${title}"><span>${title}</span><div>${items}</div></div>`;
  const list=keys.map(k=>{const m=l.min||libShort(k);return {k,m,w:libWo(k,m)}});
  if(!l.min)list.sort((a,b)=>a.w.minutes-b.w.minutes||a.w.tss-b.w.tss);
  const cards=list.map(({k,m,w})=>
    `<button class="wcard" data-act="openWo" data-type="${k}" data-m="${m}"><h3>${esc(w.name)}</h3><div class="m">${metaOf(w)}</div>${profileSVG(w.segs)}</button>`).join('');
  /* je eigen trainingen bovenaan, de nieuwste eerst; bij een filter alleen de bibliotheek */
  const mine=n?[]:(state.eigen||[]).slice().sort((a,b)=>(b.upd||0)-(a.upd||0)).map(e=>{const w=eigenWo(e);
    return `<button class="wcard" data-act="eigenOpen" data-id="${esc(e.id)}"><h3>${esc(w.name)}</h3><div class="m">${metaOf(w)}</div>${profileSVG(w.segs)}</button>`}).join('');
  return `<div class="head"><div><h1>${$t('Trainingen')}</h1></div>
    <div class="row"><button class="btn lab" data-act="eigenNew">${I.plus}${$t('Nieuw')}</button>${canRide()?`<button class="btn pri" data-act="vrij">${$t('Vrij rijden')}</button>`:''}</div></div>
    ${mine?`<h2 class="libh">${$t('Eigen')}</h2><div class="grid">${mine}</div><h2 class="libh">${$t('Bibliotheek')}</h2>`:''}
    <div class="libbar"><button class="btn small lab" data-act="libFilter" aria-expanded="${!!l.open}">${I.filter}${$t('Filter')}${n?` · ${n}`:''}</button><span class="small muted">${keys.length}${l.min?' · '+durTxt(l.min):''}</span>${n?`<button class="link small" data-act="libClear">${$t('Wissen')}</button>`:''}</div>
    ${l.open?`<div class="libfil">${grp($t('Soort'),CATS.filter(([k])=>k).map(([k,t])=>`<button class="btn small" data-act="libCat" data-c="${k}" aria-pressed="${on.includes(k)}">${t}</button>`).join(''))}
      ${grp($t('Zwaarte'),ZWAAR.map(([k,t])=>`<button class="btn small" data-act="libZw" data-z="${k}" aria-pressed="${zw.includes(k)}">${t}</button>`).join(''))}
      ${grp($t('Tijd'),LIB_MIN.map(m=>`<button class="btn small" data-act="libMin" data-m="${m}" aria-pressed="${l.min===m}">${durTxt(m)}</button>`).join(''))}</div>`:''}
    <div class="grid">${cards}</div>${canRide()?`<p style="margin-top:18px"><button class="link small" data-act="demo">${$t('Bekijk de demo')}</button></p>`:''}`;
}

/* ---------- eigen training maken ----------
   Blokken en herhalingen onder elkaar; per regel duur, vermogen in % van je FTP (met de watt eronder) en eventueel cadans.
   Bovenaan wat het geheel wordt: duur, TSS en het verloop. Opslaan is de enige hoofdknop. */
function maakView(){
  const E=ui.edit;if(!E){ui.view='lib';return libView()}
  const w=eigenWo(E),ftp=state.profile.ftp,W=p=>Math.round(p/100*ftp);
  const f=(i,k,val,lab,cls,mode)=>`<label class="ef${cls?' '+cls:''}"><input type="text" inputmode="${mode||'text'}" autocomplete="off" id="ei-${i}-${k}" data-chg="eiSet" data-i="${i}" data-f="${k}" value="${esc(String(val))}"><span>${lab}</span></label>`;
  const dot=p=>`<i class="edot" style="background:var(--z${zoneOf(p/100)})"></i>`;
  const ctl=i=>`<span class="ectl"><button class="ibtn" data-act="eiMove" data-i="${i}" aria-label="${$t('Omhoog')}"${i?'':' disabled'}>${I.up}</button><button class="ibtn" data-act="eiDel" data-i="${i}" aria-label="${$t('Verwijderen')}">${I.x}</button></span>`;
  const rows=E.items.map((it,i)=>{
    if(it.k==='herh')return `<div class="eitem herh"><div class="erow">${f(i,'n',it.n,$t('keer'),'n','numeric')}<b class="ex">×</b>${ctl(i)}</div>
      <div class="erow sub">${dot(it.p)}${f(i,'s',durFmt(it.s),$t('aan'))}${f(i,'p',it.p+'%',`${W(it.p)} W`,'p')}${f(i,'c',it.c||'','rpm','c','numeric')}</div>
      <div class="erow sub">${dot(it.p2)}${f(i,'s2',durFmt(it.s2),$t('ertussen'))}${f(i,'p2',it.p2+'%',`${W(it.p2)} W`,'p')}${f(i,'c2',it.c2||'','rpm','c','numeric')}</div></div>`;
    const q=it.q&&it.q!==it.p;
    return `<div class="eitem"><div class="erow">${dot(q?(it.p+it.q)/2:it.p)}${f(i,'s',durFmt(it.s),$t('duur'))}${f(i,'p',q?`${it.p}-${it.q}%`:it.p+'%',`${q?`${W(it.p)}–${W(it.q)}`:W(it.p)} W`,'p')}${f(i,'c',it.c||'','rpm','c','numeric')}${ctl(i)}</div></div>`}).join('');
  return `<button class="back" data-act="eigenBack">${I.l}${E.id?$t('Terug'):$t('Trainingen')}</button>
    <div class="head"><div><h1>${E.id?$t('Aanpassen'):$t('Nieuwe training')}</h1></div></div>
    <div class="stack maak">
      <label class="ename"><input type="text" id="ei-name" data-chg="eiName" maxlength="60" placeholder="${$t('Naam')}" value="${esc(E.name||'')}" aria-label="${$t('Naam')}"></label>
      <div class="nrow sm"><div class="tacc"><b>${durTxt(w.minutes)}</b><span>${$t('duur')}</span></div><div class="tblue"><b>${w.tss}</b><span>TSS</span></div></div>
      ${w.segs.length?profileSVG(w.segs):''}
      <div class="elist">${rows||`<p class="muted">${$t('Nog leeg.')}</p>`}</div>
      <div class="row"><button class="btn small lab" data-act="eiAdd" data-k="blok">${I.plus}${$t('Blok')}</button><button class="btn small lab" data-act="eiAdd" data-k="herh">${I.plus}${$t('Herhaling')}</button></div>
      <div class="mfoot"><button class="btn pri" data-act="eigenSave">${$t('Opslaan')}</button>${E.id?`<button class="btn" data-act="eigenDel">${$t('Verwijderen')}</button>`:''}</div>
    </div>`;
}

/* ---------- ritten ---------- */
/* Vooruitgang: je FTP door de weken, wat je ritten erover zeggen en waar het schema je naartoe brengt. */
function progressCard(){
  const real=state.rides.filter(r=>!r.sim);if(!real.length)return '';
  const today=new Date(),mon=mondayOf(today),first=mondayOf(parseISO(real.reduce((a,r)=>r.date<a?r.date:a,real[0].date)));
  const NW=Math.min(26,Math.max(6,Math.round(dayDiff(first,mon)/7)+1)),N0=NW,log=(state.ftpLog||[]).slice().sort((a,b)=>a.d<b.d?-1:1),pts=[];
  for(let w=NW-1;w>=0;w--){const m=addDays(mon,-7*w),e=iso(addDays(m,6));
    /* ingestelde FTP aan het eind van die week; schatting uit je beste 20 minuten of een FTP-test in de zes weken ervoor */
    let f=null,fd='';for(const r of real)if(r.date<=e&&r.date>=fd&&r.ftp){f=r.ftp;fd=r.date}for(const x of log)if(x.d<=e&&x.d>=fd){f=x.w;fd=x.d}
    if(w===0)f=state.profile.ftp;
    const s0=iso(addDays(m,-35)),inW=real.filter(r=>r.date>=s0&&r.date<=e);
    /* de hoogste van: wat je echt voluit reed, en het midden van wat je ritten en je gevoel erover aangeven */
    const hard=Math.max(0,...inW.map(ftpEstimate)),soft=inW.map(ftpFromFeel).filter(v=>v).sort((a,b)=>a-b),mid=soft.length?soft[Math.floor(soft.length/2)]:0;
    const est=Math.round(Math.max(hard,mid));
    /* een schatting ver onder je FTP zegt alleen dat je niet voluit reed; die laten we weg */
    pts.push({m,f,est:est&&(!f||est>=f*.85)?est:null})}
  const kg=state.profile.weight||75,now=state.profile.ftp,est=pts[N0-1].est,bl=state.block&&blockKind(state.block.goal)!=='sprint'&&state.block.target&&!(state.event&&state.event.date>=iso(today))?state.block:null,goal=bl?bl.target:0;
  /* het grote getal loopt mee met je trainingen: de waarschijnlijke FTP, of je schatting uit ritten als die hoger is. Het doel kijkt naar wat gemeten is */
  const tk0=iso(today),wkPlan=new Map(),planOf=m=>{const k=iso(m);if(!wkPlan.has(k))wkPlan.set(k,planWeek(state,m,today));return wkPlan.get(k)};
  const pr=probFtp(tk0,planOf),meas=est||now,head=Math.max(pr?pr.v:0,meas),hk=head/kg,up=pr&&head>pr.v0?head-pr.v0:0;
  /* verwacht: als je het schema volgt. Groei per week hangt af van je niveau (hoe sterker, hoe trager) en van of je fitheid
     volgens het schema stijgt of daalt; samen nooit meer dan 12% erbij. Een schatting, geen belofte. */
  /* verwacht: met een doelblok het pad van het blok (van je FTP bij de start naar het doel op de einddatum);
     anders volgt het je schema: groei per week naar niveau en fitheid, samen nooit meer dan 12%. Een schatting, geen belofte. */
  let FW;
  if(bl){FW=Math.max(1,Math.round(dayDiff(mon,mondayOf(parseISO(bl.end)))/7));for(let k=1;k<=FW;k++){const m=addDays(mon,7*k);pts.push({m,fut:blockPath(bl,addDays(m,6))})}}
  else{FW=clamp(Math.round(horizonDays(today)/7),6,16);const path=fitnessPath(today,FW*7),c0=Math.max(path.now.ctl,15),g0=gainFor(hk)*.07;let fv=head;
    for(let k=1;k<=FW;k++){const p=path.fut[Math.min(path.fut.length-1,k*7-1)],ratio=p?p.ctl/c0:1;fv=Math.min(head*1.12,fv*(1+g0*clamp((ratio-.8)/.2,-.5,1.5)));pts.push({m:addDays(mon,7*k),fut:Math.round(fv)})}}
  /* één lijn voor wat je FTP was: de waarschijnlijke FTP (of de schatting uit je ritten als die hoger is), en voor je eerste rit wat er ingesteld stond */
  pts.forEach((p,i)=>{if(i>=N0)return;const e=iso(addDays(p.m,6)),q=probFtp(e<tk0?e:tk0,planOf);
    if(q){p.prob=q.v;p.v=Math.max(q.v,p.est||0)}else p.v=p.est||p.f});
  pts[N0-1].v=head;
  /* gereden FTP-tests als stip */
  const tdots=real.filter(isTestRide).map(r=>{const i=pts.findIndex((p,j)=>j<N0&&r.date>=iso(p.m)&&r.date<=iso(addDays(p.m,6)));return i>=0&&ftpEstimate(r)?[i,ftpEstimate(r)]:null}).filter(Boolean);
  const N=pts.length,vals=pts.flatMap(p=>[p.v,p.fut]).concat(goal?[goal]:[],tdots.map(d=>d[1])).filter(v=>v),lo=Math.min(...vals)*.8,hi=Math.max(...vals)*1.06,y=v=>200-(v-lo)/(hi-lo)*200,X=i=>(i/(N-1)*1000).toFixed(1);
  const was=pts.map((p,i)=>p.v?[i,p.v]:null).filter(Boolean),wasD=was.map(([i,v],j)=>`${j?'L':'M'}${X(i)},${y(v).toFixed(1)}`).join('');
  /* met een blok: het schema vanaf de start van het blok, ook het stuk dat al voorbij is; anders vanaf vandaag */
  const b0=bl?Math.max(0,pts.findIndex(p=>iso(addDays(p.m,6))>=bl.start)):N0-1;
  const futLine=bl?pts.slice(b0).map((p,j)=>`${j?'L':'M'}${X(b0+j)},${y(p.fut||blockPath(bl,addDays(p.m,6))).toFixed(1)}`).join(''):`M${X(N0-1)},${y(head).toFixed(1)}`+pts.slice(N0).map((p,j)=>`L${X(N0+j)},${y(p.fut).toFixed(1)}`).join('');
  const dt=m=>`${m.getDate()} ${MONTHS[m.getMonth()].slice(0,3)}`,q=(N0-1)/(N-1);
  const tk=`<span class="xl first" style="left:0">${dt(pts[0].m)}</span><span class="xl" style="left:${q*100}%">${$t('vandaag')}</span><span class="xl last" style="left:100%">${dt(pts[N-1].m)}</span>`;
  /* op schema? Alleen te zeggen na een FTP-test in dit blok: een schatting uit gewone ritten is daar te grof voor */
  const tst=bl?real.filter(r=>isTestRide(r)&&r.date>=bl.start&&ftpEstimate(r)).sort((a,b)=>a.date<b.date?1:-1)[0]:null,gap=tst?ftpEstimate(tst)-blockPath(bl,parseISO(tst.date)):null;
  /* het doel als eigen regel: waar, wanneer, en hoe ver je nog moet */
  const hit=bl&&blockHit(bl,meas),pct=bl?clamp(Math.round((head-bl.from)/Math.max(1,goal-bl.from)*100),0,100):0;
  const goalHTML=!bl?'':`<div class="ftpgoal"><div class="kvl"><span>${$t('<b>Doel {w} W</b> op {datum}',{w:goal,datum:dt(parseISO(bl.end))})}</span><span>${hit?$t('gehaald'):gap!=null&&gap<-blockBand(bl).m?$t('{w} W achter',{w:-gap}):gap!=null?$t('op schema'):$t('nog {w} W',{w:Math.max(0,goal-head)})}</span></div><div class="prog"><i style="width:${hit?100:pct}%;background:var(--acc)"></i></div></div>`;
  SCRUB.ftp=f=>{
    const i=Math.round(f*(N-1)),p=pts[i],v=p.fut||p.v;
    return {x:i/(N-1),html:`<span>${$t('Week {n}',{n:weekNo(p.m)})} · ${dt(p.m)}${i===N0-1?' · '+$t('nu'):''}</span><span><b>${v||'–'} W</b> ${p.fut?(bl?$t('volgens schema'):$t('verwacht')):p.prob&&v===p.prob?$t('waarschijnlijk'):p.est?$t('geschat'):$t('ingesteld')}</span>${p.prob&&p.est&&p.est!==v?`<span>${$t('Uit je ritten {w} W',{w:p.est})}</span>`:goal&&v&&goal>v?`<span>${$t('Nog {w} W tot je doel',{w:goal-v})}</span>`:''}`};
  };
  const ftpCard=`<div class="card"><div class="bignum tacc"><span>${pr||est?$t('Geschatte FTP'):'FTP'}</span><b>${head}<i>W ±${ftpMargin(head)}</i></b><small>${nl(hk.toFixed(1))} W/kg${up?' · '+$t('<em class="up">+{w} W</em> door je trainingen sinds {datum}',{w:up,datum:dt(parseISO(pr.a0))}):''}${head!==state.profile.ftp?' · '+$t('ingesteld {w} W',{w:state.profile.ftp}):''}</small></div>
    ${goalHTML}
    <div class="chart" data-scrub="ftp" style="height:170px;margin-top:14px"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="${$t('Je FTP: was, nu en verwacht')}">
      <line x1="${X(N0-1)}" x2="${X(N0-1)}" y1="0" y2="200" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>
      ${goal?`<line x1="0" x2="1000" y1="${y(goal).toFixed(1)}" y2="${y(goal).toFixed(1)}" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>`:''}
      ${was.length>1?`<path d="${wasD}L${X(was[was.length-1][0])},200L${X(was[0][0])},200Z" fill="var(--acc)" fill-opacity=".14"/>`:''}
      <path d="${futLine}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
      ${was.length>1?`<path d="${wasD}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`:was.length?`<path d="M${X(was[0][0])},${y(was[0][1]).toFixed(1)}h.01" stroke="var(--acc)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`:''}
      ${tdots.map(([i,v])=>`<path d="M${X(i)},${y(v).toFixed(1)}h.01" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>
      ${goal?`<span class="yl" style="top:${y(goal)/2}%">${$t('Doel')}</span>`:''}${tk}${scrubMarks}</div>
    <div class="legend"><span><i style="background:var(--acc)"></i>${bl?$t('Waarschijnlijk'):$t('Jouw FTP')}</span>${tdots.length?`<span><i style="background:var(--ink);border-radius:50%"></i>${$t('Test')}</span>`:''}<span><i class="dash" style="border-color:var(--acc)"></i>${bl?$t('Schema naar je doel'):$t('Verwacht')}</span></div>
</div>`;
  return {ftpCard};
}
/* ---------- een gereden rit ----------
   Bovenaan wat ertoe doet: je cijfer met de uitleg van de coach en vier kerngetallen.
   Daaronder het verloop en je zones; de rest (per blok, alle inspanningen, hartslagzones) zit in de diepgaande analyse. */
/* wat er door deze rit in je schema verandert; bij oudere ritten blijft alleen over wat nog moet komen */
function changeHTML(r){
  if(r.sim||!r.change||r.date<iso(addDays(new Date(),-7)))return '';
  const tk=iso(new Date()),l=r.change.filter(c=>c.iso>=tk);
  return `<div class="chg">${sech('tblue',ICON.schema,$t('Je schema'),'h3')}${l.length?`<div class="chgl">${l.slice(0,3).map(c=>{const d=parseISO(c.iso);
    return `<div><b>${DAYS[dow(d)]}</b><span>${esc($td(c.from))}</span><span class="to">${esc($td(c.to))}${c.m?` · ${durTxt(c.m)}`:''}</span><i class="${c.dir>0?'tacc':'tblue'}" aria-label="${c.dir>0?$t('zwaarder'):$t('lichter')}">${c.dir>0?I.aup:I.adown}</i></div>`}).join('')}</div>`:`<p class="small muted" style="margin-top:4px">${$t('Blijft gelijk.')}</p>`}</div>`;
}
function rideView(){
  const r=state.rides.find(x=>x.id===ui.rideId);
  if(!r){ui.view='kalender';return kalenderView()}
  const d=new Date(r.ts),rec=ui.streams&&ui.streams.id===r.id?ui.streams.rec:null,kg=state.profile.weight||75,outdoor=r.type==='buiten';
  const v=verdict(r,state.profile.ftp),est=ftpEstimate(r),c=cijfer(r);
  const fs=r.ftpSet&&state.profile.ftp===r.ftpSet.to?r.ftpSet:null;
  const ftpBtn=fs?`<p class="small">${$t('Je FTP is bijgewerkt van {van} naar {naar} W. Alle trainingen zijn daarop aangepast.',{van:fs.from,naar:fs.to})} <button class="link" data-act="setFtp" data-w="${fs.from}">${$t('Terugzetten naar {w} W',{w:fs.from})}</button></p>`
    :est&&(isFtpTest(r.type)?Math.abs(est-state.profile.ftp)>=2:est>=state.profile.ftp+5)?`<button class="btn pri" data-act="setFtp" data-w="${est}">${$t('FTP bijwerken naar {w} W',{w:est})}</button>`:'';
  /* cijfer (of bij een FTP-test de uitkomst) met wat de coach ervan vindt */
  const mark=isFtpTest(r.type)&&est?`<div class="grade"><b>${est}</b><span>W FTP ±${ftpMargin(est)}</span></div>`:c!=null?`<div class="grade ${c>=7.5?'hi':c>=5.5?'mid':'lo'}"><b>${nl(c.toFixed(1))}</b><span>${$t('cijfer')}</span></div>`:'';
  const hero=v.length||mark?`<div class="card hero">${mark}<div class="herotxt"><p>${esc(v[0]||'')}</p>${v.slice(1).map(t=>`<p class="small muted">${esc(t)}</p>`).join('')}${ftpBtn?`<div style="margin-top:12px">${ftpBtn}</div>`:''}</div></div>`:'';
  /* met de hand ingevoerd: alleen wat je invulde; iets anders dan een training uit het schema heeft geen geplande duur */
  const other=r.manual&&!TYPES[r.type];
  const run=r.type==='hardlopen'&&r.dist;
  /* buiten en zonder vermogen: afstand en hoogtemeters voorop; een training: tijd, watt en TSS. De rest klein op één regel */
  const noP=r.manual||r.noPower,road=!run&&(outdoor||noP)&&r.dist>=100,km=r.dist>=100?nl((r.dist/1000).toFixed(1)):'',hm=r.elev>=5?Math.round(r.elev).toLocaleString(LOCALE):'';
  const speed=road&&r.dur?nl((r.dist/1000/(r.dur/3600)).toFixed(1)):'',tijd=[clock(r.dur),!outdoor&&!other&&r.planned&&Math.abs(r.planned-r.dur)>30?$t('tijd · van {t}',{t:clock(r.planned)}):$t('tijd')];
  const keyN=(run?[[km,'km'],tijd,[r.tss,'TSS']]:road?[[km,'km'],hm?[hm,$t('hoogtemeters')]:null,tijd,hm?null:[r.tss,'TSS']]:[tijd,r.avgP?[r.avgP,$t('watt gemiddeld')]:null,[r.tss,'TSS']]).filter(Boolean);
  const keyM=[road&&hm?`${r.tss} TSS`:'',!road&&!run&&km?km+' km':'',!road&&hm?hm+' '+$t('hm'):'',speed?`${speed} ${$t('km/u')}`:'',road&&r.avgP?$t('{w} W gemiddeld',{w:r.avgP}):'',r.np?$t('{w} W genormaliseerd',{w:r.np}):'',r.kj?`${r.kj.toLocaleString(LOCALE)} kcal`:'',r.avgHr?`♥ ${r.avgHr} ${$t('bpm')}${r.maxHr?`, max ${r.maxHr}`:''}`:''].filter(Boolean).join(' · ');
  const keys=`<div><div class="nrow md ncol">${keyN.map(([v,k])=>`<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>${keyM?`<p class="small muted keym">${keyM}</p>`:''}${r.strava?`<p class="small"><a class="onstrava" href="https://www.strava.com/activities/${+r.strava}" target="_blank" rel="noopener">View on Strava</a></p>`:''}</div>`;
  /* gevoel: eerst de vraag; na je antwoord een korte regel die je kunt aanpassen */
  const scale=rpeScale('rpe',r.rpe);
  const rpe=r.sim?'':r.rpe==null?`<div class="card stack"><h3>${$t('Hoe zwaar was het?')}</h3>${scale}</div>`
    :`<div class="card"><div class="row spread"><span>${$t('Gevoel')} <b class="rpev r${r.rpe}">${r.rpe}</b></span><button class="link small" data-act="rpeEdit">${ui.rpeEdit?$t('Klaar'):$t('Aanpassen')}</button></div>${ui.rpeEdit?`<div class="stack" style="margin-top:12px">${scale}</div>`:''}</div>`;
  const prs=recordsHTML(r.prs);
  /* tijd per zone als één balk */
  const zs=r.zones||[],tot=zs.reduce((a,b)=>a+b,0);
  const zones=tot?`<div class="card"><div style="margin-bottom:12px">${sech('tgreen',I.zap,$t('Tijd per zone'),'h3')}</div><div class="zstack">${zs.map((s,i)=>s?`<i style="flex:${s};background:var(--z${i+1})" title="${ZN[i+1]}"></i>`:'').join('')}</div>
      <div class="zonelist">${zs.map((s,i)=>s/tot>=.005?`<div><i style="background:var(--z${i+1})"></i><span>${ZN[i+1]}</span><b>${clock(s)}</b><em>${Math.round(s/tot*100)}%</em></div>`:'').join('')}</div></div>`:'';
  const chart=r.manual||(r.noPower&&!r.avgHr)?'':`<div class="card"><div style="margin-bottom:10px">${sech('tblue',ICON.ritten,$t('Verloop'),'h3')}</div>${rec?rideChart(r,rec):`<p class="muted">${$t('Geen meetgegevens op dit apparaat.')}</p>`}</div>`;
  /* diepgaande analyse */
  let deep='';
  if(ui.deep){
    const prd=new Set((r.prs||[]).map(x=>x.d));
    const more=`<div class="nrow sm"><div><b>${nl(r.IF.toFixed(2))}</b><span>${$t('intensiteit')}</span></div><div><b>${r.kj}</b><span>kJ</span></div>${r.avgCad?`<div><b>${r.avgCad}</b><span>${$t('rpm gemiddeld')}</span></div>`:''}</div>`;
    /* beste inspanningen: 1, 5 en 20 minuten, plus wat in deze rit een record was */
    const best=BESTS.filter(([w])=>r.best[w]&&(w===60||w===300||w===1200||prd.has(w))).map(([w,t])=>`<tr><td>${t}${prd.has(w)?' <span class="badge" style="background:var(--z5);color:#fff">'+$t('Record')+'</span>':''}</td><td>${r.best[w]} W</td></tr>`).join('');
    let hz='';
    if(rec&&r.avgHr){const mh=state.profile.maxHr;
      if(mh){const z=hrZones(rec.hr,mh),ht=z.reduce((a,b)=>a+b,0)||1;
        hz=`<div class="card"><h3 style="margin-bottom:10px">${$t('Tijd per hartslagzone')}</h3>${z.map((s,i)=>`<div class="zrow"><span>${HZN[i]}</span><span class="bar"><i style="width:${s/ht*100}%;background:var(--z${[1,2,3,5,6][i]})"></i></span><span>${clock(s)} &nbsp;${Math.round(s/ht*100)}%</span></div>`).join('')}
          ${r.maxHr>mh?`<p class="small muted" style="margin-top:10px">${$t('{n} bpm gehaald, boven je maximum van {m}. Pas het aan bij Profiel.',{n:r.maxHr,m:mh})}</p>`:''}</div>`}
      else hz=`<div class="card"><h3 style="margin-bottom:8px">${$t('Tijd per hartslagzone')}</h3><p class="muted">${$t('Vul je maximale hartslag in bij Profiel.')}</p></div>`}
    const why=verdictMore(r).map(t=>`<p class="small muted">${esc(t)}</p>`).join('');
    deep=`<div class="stack">${why?`<div class="stack" style="gap:6px">${why}</div>`:''}${more}<div class="cols"><div class="card"><h3 style="margin-bottom:8px">${$t('Beste inspanningen')}</h3><table><tbody>${best||`<tr><td class="muted">${$t('Geen vermogensgegevens.')}</td></tr>`}</tbody></table></div>${hz||'<div></div>'}</div>
      ${rec?`<div><button class="btn" data-act="csv">${$t('Download meetgegevens')}</button></div>`:''}</div>`;
  }
  const from=TABS.find(t=>t[0]===tabOf('ride'))||TABS[1];
  return `<button class="back" data-act="back" data-v="${from[0]}">${I.l}${from[1]}</button>
    <div class="head"><div><h1>${esc(rideName(r))}${r.sim?` <span class="badge" style="vertical-align:middle">${$t('Demo')}</span>`:''}</h1><p>${dateLong(d)} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}</p></div></div>
    <div class="stack">${r.perf&&/[?&]meet/.test(location.search)?`<div class="card"><h3 style="margin-bottom:6px">Meting 3D-wereld</h3><p><b>${r.perf.fps}</b> beelden per seconde · ${r.perf.big} haperingen · ${r.perf.small} gemiste beelden</p>${r.perf.list.length?`<p class="small muted" style="margin-top:6px">Grootste haperingen: ${r.perf.list.map(x=>`${clock(x.t)} (${x.ms} ms${x.b?', bijbouwen':''})`).join(', ')}</p>`:''}</div>`:''}${hero}${changeHTML(r)}${prs}${keys}${rpe}${chart}${zones}
      ${r.manual?'':`<button class="btn deepbtn" data-act="deep" aria-expanded="${!!ui.deep}">${$t('Meer cijfers')}<span aria-hidden="true">${ui.deep?I.up:I.down}</span></button>`}
      ${deep}
      <div class="row" style="gap:16px">${!r.sim&&!r.manual&&!r.strava&&(TYPES[r.type]||r.type==='vrij')?`<button class="link small" data-act="rideFile">${$t('Bestand voor Strava')}</button>`:''}<button class="link small down" data-act="delRide">${ui.confirm==='ride'?$t('Klik nog eens om te verwijderen'):$t('Rit verwijderen')}</button></div></div>`;
}

/* ---------- profiel ---------- */
/* je evenement: de hellingen met hoe lang ze voor jou duren en met welk vermogen; en welk soort schema daarbij hoort */
function profileCard(){
  const ev=state.event,p=evProfile(ev);if(!p)return '';
  const S=profileSummary(p,state.profile.ftp,state.profile.weight||75),k=evKind(state),K=EVENTS[k];
  const rows=S.climbs.slice(0,15).map(c=>`<tr><td>${esc(c.naam)}</td><td>${nl((+c.lengte_km).toFixed(1))} km</td><td>${nl((+c.gemiddeld_pct).toFixed(1))}%${c.max_pct?` <span class="muted">max ${Math.round(c.max_pct)}%</span>`:''}</td><td>${clock(c.min*60)}</td><td>${c.watt} W</td></tr>`).join('');
  const how=S.climbs.length?(S.longest>S.median*1.5?$t('De hellingen duren voor jou meestal {t}, de langste {l}.',{t:durTxt(Math.max(1,Math.round(S.median))),l:durTxt(Math.round(S.longest))}):$t('De hellingen duren voor jou meestal {t}.',{t:durTxt(Math.max(1,Math.round(S.median)))})):'';
  return `<details class="why evdet"><summary>${S.climbs.length?(S.climbs.length===1?$t('1 helling en je schema'):$t('{n} hellingen en je schema',{n:S.climbs.length})):$t('Over je evenement')}</summary><div class="stack" style="margin-top:10px">
    ${p.kenmerken?`<p style="max-width:70ch">${esc(p.kenmerken)}</p>`:''}
    ${K?`<p class="small" style="max-width:70ch"><b style="font-weight:600">${$t('Je schema: {soort}.',{soort:esc(K.name.toLowerCase())})}</b> <span class="muted">${how}</span></p>`:''}
    ${rows?`<div class="scroll"><table><thead><tr><th>${$t('Helling')}</th><th>${$t('Lengte')}</th><th>${$t('Stijging')}</th><th>${$t('Jouw tijd')}</th><th>${$t('Richtvermogen')}</th></tr></thead><tbody>${rows}</tbody></table></div>${S.climbs.length>15?`<p class="small muted">${$t('En nog {n} hellingen.',{n:S.climbs.length-15})}</p>`:''}`:''}
    </div></details>`;
}
/* Koppelingen staan altijd in beeld, ook wat nog komt: Strava (zodra de koppeling aan staat) en Apple Gezondheid in de iPhone-app,
   waar ritten van Garmin, Wahoo en Strava vanzelf binnenkomen */
function linkCard(){
  const s=state.strava;
  const str=!stravaReady()?'':s?`<div class="li"><span class="w"><b>Strava</b><span>${[s.name?esc(s.name):$t('Gekoppeld'),s.checked?$t('bijgewerkt {tijd}',{tijd:pad(new Date(s.checked).getHours())+':'+pad(new Date(s.checked).getMinutes())}):$t('ritten komen vanzelf binnen')].join(' · ')}${s.write?'':` · <button class="link small" data-act="stravaConnect">${$t('ook versturen')}</button>`}</span></span><span class="row"><button class="btn small" data-act="stravaFetch">${$t('Nu ophalen')}</button><button class="btn small warn" data-act="stravaOff">${$t('Ontkoppelen')}</button></span></div>`
    :`<div class="li"><span class="w"><b>Strava</b></span><button class="btn small" data-act="stravaConnect">${$t('Koppel Strava')}</button></div>`;
  const soon=(t,s)=>`<div class="li"><span class="w"><b>${t}</b><span>${s}</span></span></div>`;
  const str2=stravaReady()?str:soon('Strava',$t('Ritten vanzelf ophalen · binnenkort'));
  const apple=!hkReady()?soon($t('Apple Gezondheid'),$t('Ritten van Garmin, Wahoo en Strava · in de iPhone-app'))
    :hkAsked()?soon($t('Apple Gezondheid'),$t('Ritten kies je bij Rit importeren'))
    :`<div class="li"><span class="w"><b>${$t('Apple Gezondheid')}</b><span>${$t('Ritten van Garmin, Wahoo en Strava')}</span></span><button class="btn small" data-act="hkAsk">${$t('Toegang geven')}</button></div>`;
  return `<div class="card"><div style="margin-bottom:6px">${sech('tpurple',I.link,$t('Koppelingen'))}</div><div class="list">${str2}${apple}</div></div>`;
}
function profielView(){
  if(!state.setup)return setupView();
  return `<div class="head"><div><h1>${$t('Profiel')}</h1></div></div>
    <div class="stack">${settingsForm(false)}
    <div class="card stack">${sech('tyellow',I.sun,$t('Weergave'))}<div class="form"><div><label class="f" for="s-theme">${$t('Licht of donker')}</label>${sel('id="s-theme" data-chg="theme"',[['auto',$t('Zoals je apparaat')],['light',$t('Licht§weergave')],['dark',$t('Donker')]],getTheme())}</div>
      <div><label class="f" for="s-lang">${$t('Taal')}</label>${sel('id="s-lang" data-chg="lang"',[['auto',$t('Zoals je apparaat')]].concat(TALEN),getLangPref())}</div></div></div>
    ${acctCard()}${linkCard()}
    <div class="card"><div style="margin-bottom:6px">${sech('tgreen',I.data,$t('Je gegevens'))}</div><div class="list">
      <div class="li"><span class="w"><b>${$t('Back-up')}</b></span><span class="row"><button class="btn small" data-act="backup">${$t('Downloaden')}</button><label class="btn small" style="cursor:pointer">${$t('Terugzetten')}<input type="file" accept=".json,application/json" data-chg="restore" style="position:absolute;opacity:0;width:1px;height:1px"></label></span></div>
      <div class="li"><span class="w"><b>${$t('Opnieuw beginnen')}</b></span><button class="btn small warn" data-act="wipe">${$t('Alles wissen')}</button></div></div></div></div>`;
}

/* ---------- vensters ---------- */
/* training niet gedaan: waarom? */
/* ---------- eigen rit vooruit inplannen ----------
   Een weekendje fietsen of een toertocht: datum, hoe lang en hoe zwaar. Het schema van die week wordt eromheen gezet. */
const OWN_E=[$t('Rustig'),$t('Gemiddeld'),$t('Zwaar'),$t('Zeer zwaar')];
const OWN_MIN=[60,90,120,150,180,210,240,270,300,330,360,420,480];
function ownModal(){
  const M=ui.modal,tk=iso(new Date()),o=M.iso&&(state.overrides[M.iso]||{}).own,m=o?o.m:180,e=o?o.e|0:1;
  return `<div class="veil" data-act="veil"><div class="modal narrow stack" role="dialog" aria-modal="true" aria-label="${$t('Rit plannen')}">
    <h2>${o?$t('Eigen rit'):$t('Rit plannen')}</h2>
    <div class="form logform"><div><label class="f" for="o-date">${$t('Datum')}</label><input type="date" id="o-date" value="${M.iso||''}" min="${tk}"></div>
      <div><label class="f" for="o-min">${$t('Duur')}</label>${sel('id="o-min"',OWN_MIN.map(x=>[x,durTxt(x)]),OWN_MIN.reduce((b,x)=>Math.abs(x-m)<Math.abs(b-m)?x:b))}</div></div>
    <div class="opts">${OWN_E.map((t,i)=>`<label class="opt"><input type="radio" name="oe" value="${i}"${i===e?' checked':''}><span><b>${t}</b><small>${EFFORT[i][1].split(', ')[1]||''}</small></span></label>`).join('')}</div>
    <p class="small muted" id="o-err" role="alert"></p>
    <div class="mfoot"><button class="btn pri" data-act="ownSave">${$t('Opslaan')}</button>${o?`<button class="btn" data-act="ownDel">${$t('Verwijderen')}</button>`:''}<button class="btn" data-act="closeModal">${$t('Annuleren')}</button></div></div></div>`;
}
function missedModal(){
  const d=parseISO(ui.modal.iso),tk=iso(new Date());
  return `<div class="veil" data-act="veil"><div class="modal stack" role="dialog" aria-modal="true" aria-label="${$t('Training niet gedaan')}">
    <div><p class="muted">${dateLong(d).replace(/^./,c=>c.toUpperCase())}</p><h2>${ui.modal.iso===tk?$t('Lukt het vandaag niet?'):$t('Training niet gedaan')}</h2></div>
    <div class="logopts"><button data-act="missedWhy" data-why="tijd">${I.clock}<b>${$t('Geen tijd')}</b></button><button data-act="missedWhy" data-why="moe">${I.meh}<b>${$t('Te moe')}</b></button><button data-act="missedWhy" data-why="ziek">${ICO.ziek}<b>${$t('Ziek of geblesseerd')}</b></button></div>
    <div><button class="btn" data-act="closeModal">${$t('Annuleren')}</button></div></div></div>`;
}
/* ---------- training afronden ----------
   Alles wat niet in de app gereden is loopt via dezelfde drie stappen: wat je deed, de gegevens, hoe zwaar het was.
   Opslaan brengt je naar het ritscherm: de analyse en wat er in je schema verandert. */
const LOG_KIND={manual:{t:$t('Gefietst, niet opgenomen'),name:$t('Buitenrit'),type:'buiten',i:'pencil',min:60},hardlopen:{t:$t('Hardgelopen'),name:$t('Hardlopen'),type:'hardlopen',i:'run',min:30},fitness:{t:$t('Krachttraining'),name:$t('Krachttraining'),type:'fitness',i:'gym',min:45},anders:{t:$t('Iets anders'),name:$t('Iets anders'),type:'anders',i:'other',min:45}};
const rpeScale=(act,cur)=>`<div class="rpe">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-act="${act}" data-n="${n}" aria-pressed="${cur===n}" aria-label="${$t('{n} van 10',{n})}">${n}</button>`).join('')}</div><div class="rpel"><span>${$t('Moeiteloos')}</span><span>${$t('Alles gegeven')}</span></div>`;
/* wat je invult bij hardlopen: snelheid, tempo en de belasting die daaruit volgt */
function runPreview(){
  const el=document.getElementById('c-run');if(!el)return;
  const km=+document.getElementById('c-km').value,min=+document.getElementById('c-min').value;
  if(!(km>0&&min>0)){el.textContent='';return}
  const L=runLoad(km,min);
  el.innerHTML=`<b>${L.pace}</b> ${$t('per km')} · <b>${nl(L.kmh.toFixed(1))}</b> ${$t('km/u')}`;
}
function logModal(){
  const M=ui.modal,day=planWeek(state,mondayOf(parseISO(M.iso)),new Date()).days.find(x=>x.iso===M.iso),w=day&&day.wo&&!rideOn(M.iso)?day.wo:null,K=LOG_KIND[M.how];
  const when=`${M.iso===iso(new Date())?$t('Vandaag'):dayShort(parseISO(M.iso))}${w?' · '+esc(w.name):''}`;
  const head=(t)=>`<div class="loghd">${M.step?`<button class="ibtn plain" data-act="logBack" aria-label="${$t('Terug')}">${I.l}</button>`:''}<div><h2>${t}</h2><p class="small muted">${when}</p></div><button class="ibtn plain" data-act="closeModal" aria-label="${$t('Sluiten')}">${I.x}</button></div><div class="steps" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<=M.step?'on':''}"></i>`).join('')}</div>`;
  let body;
  if(M.step===0){
    const opt=(how,i,t,s)=>`<button data-act="logHow" data-how="${how}">${i}<b>${t}</b>${s?`<small>${s}</small>`:''}</button>`;
    /* staat er in Apple Gezondheid een rit van deze dag, dan staat die bovenaan */
    const hd=(M.hk||[]).find(x=>iso(new Date(x.start))===M.iso);
    body=`${head($t('Wat heb je gedaan?'))}${hd?`<div class="logopts">${hkRow(hd)}</div>`:''}<div class="logopts">${opt('file',I.upload,$t('Rit importeren'),hkReady()?$t('Apple Gezondheid, Strava of fietscomputer'):$t('Strava of fietscomputer'))}${Object.entries(LOG_KIND).map(([k,v])=>opt(k,I[v.i],v.t)).join('')}</div>
      ${w?`<button class="link small" data-act="openMissed" data-iso="${M.iso}">${$t('Niet gedaan')}</button>`:''}`;
  }else if(M.step===1&&M.how==='file'){
    const hk=hkReady(),hkPart=!hk?'':!hkAsked()?`<button class="btn pri big lab" data-act="hkAsk">${I.heart}${$t('Apple Gezondheid')}</button>`
      :M.hk==null?`<p class="small muted">${$t('Ritten zoeken in Apple Gezondheid…')}</p>`
      :M.hk.length?`<div class="logopts">${M.hk.slice(0,6).map(hkRow).join('')}</div>`
      :`<p class="small muted">${$t('Geen nieuwe ritten in Apple Gezondheid. Toegang: Instellingen, Gezondheid, Gegevenstoegang.')}</p>`;
    body=`${head($t('Rit importeren'))}<div class="stack" style="gap:10px">${hkPart}<label class="btn ${hk?'':'pri big '}lab logfile">${I.upload}${$t('Kies bestand')}<input type="file" accept=".fit,.gpx,.tcx" data-chg="logFile" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="small muted">${$t('.fit, .gpx of .tcx. Op Strava: rit openen, exporteren.')}</p>
      ${state.strava&&stravaReady()?`<button class="btn lab" data-act="stravaFetch">${I.upload}${$t('Ophalen van Strava')}</button>`:''}</div>`;
  }else if(M.step===1){
    const min=M.min||(M.how==='manual'&&w?w.minutes:K.min),km=M.km||(M.how==='hardlopen'?5:'');
    body=`${head(M.how==='manual'?$t('Gefietst'):K.t)}<div class="form logform">
      ${M.pick?`<div class="wide"><label class="f" for="c-date">${$t('Datum')}</label><input type="date" id="c-date" value="${M.iso}" max="${iso(new Date())}"></div>`:''}
      ${M.how==='anders'?`<div class="wide"><label class="f" for="c-name">${$t('Wat?')}</label><input type="text" id="c-name" maxlength="30" value="${esc(M.name||'')}" placeholder="${$t('Zwemmen')}"></div>`:''}
      <div><label class="f" for="c-min">${$t('Minuten')}</label><input type="number" id="c-min" min="5" max="900" inputmode="numeric" value="${min}"></div>
      ${M.how==='manual'||M.how==='hardlopen'?`<div><label class="f" for="c-km">${$t('Kilometer')}</label><input type="number" id="c-km" min="0" max="400" step="0.1" inputmode="decimal" value="${km}"></div>`:''}
      ${M.how==='manual'?`<div><label class="f" for="c-hm">${$t('Hoogtemeters')}</label><input type="number" id="c-hm" min="0" max="9000" step="10" inputmode="numeric" value="${M.hm||''}"></div>`:''}</div>
      ${M.how==='hardlopen'?'<p class="small" id="c-run"></p>':''}
      <button class="btn pri big" data-act="logNext">${$t('Verder')}</button>`;
  }else{
    const r=M.ride,sum=r?`${clock(r.dur)}${r.dist>=100?' · '+nl((r.dist/1000).toFixed(1))+' km':''}`:'';
    body=`${head($t('Hoe zwaar was het?'))}${sum?`<p class="logsum">${sum}</p>`:''}<div>${rpeScale('logRpe',M.rpe)}</div><button class="btn pri big" data-act="logSave">${$t('Opslaan')}</button>`;
  }
  return `<div class="veil" data-act="veil"><div class="modal narrow stack logm" role="dialog" aria-modal="true" aria-label="${$t('Training afronden')}">${body}</div></div>`;
}
/* ziek of geblesseerd melden of aanpassen */
function healthModal(){
  const H=state.health,cur=(H&&H.kind)||'ziekL',from=(H&&H.from)||ui.modal.from||iso(new Date());
  return `<div class="veil" data-act="veil"><div class="modal stack" role="dialog" aria-modal="true" aria-label="${$t('Ziek of geblesseerd')}">
    <h2>${$t('Ziek of geblesseerd')}</h2>
    <div class="opts">${Object.entries(HEALTH).map(([k,h])=>`<label class="opt"><input type="radio" name="hk" value="${k}"${k===cur?' checked':''}><span><b>${h.label}</b><small>${h.cap?$t('Alleen kort en rustig'):$t('Niet trainen')}</small></span></label>`).join('')}</div>
    <div><label class="f" for="h-from">${$t('Sinds')}</label><input type="date" id="h-from" value="${from}" max="${iso(new Date())}"></div>
    <div class="mfoot"><button class="btn pri" data-act="saveHealth">${$t('Opslaan')}</button>${H?`<button class="btn" data-act="healthDrop">${$t('Melding intrekken')}</button>`:''}<button class="btn" data-act="closeModal">${$t('Annuleren')}</button></div></div></div>`;
}
/* bevestigen voordat er iets verdwijnt: een back-up terugzetten of alles wissen */
const ritTxt=n=>n===1?$t('1 rit'):$t('{n} ritten',{n});
function restoreModal(){
  const n=state.rides.filter(r=>!r.sim).length,m=ui.modal.o.state.rides.filter(r=>!r.sim).length;
  return `<div class="veil" data-act="veil"><div class="modal narrow stack" role="dialog" aria-modal="true" aria-label="${$t('Back-up terugzetten')}">
    <h2>${$t('Back-up terugzetten?')}</h2>
    <p>${$t('Alles wat nu in Kopwerk staat{nu} wordt vervangen door de back-up{nieuw}.',{nu:n?` (${ritTxt(n)})`:'',nieuw:m?' '+$t('met {ritten}',{ritten:ritTxt(m)}):''})}</p>
    ${ui.modal.name?`<p class="small muted">${esc(ui.modal.name)}</p>`:''}
    <div class="row"><button class="btn danger" data-act="restoreGo">${$t('Vervangen')}</button><button class="btn" data-act="closeModal">${$t('Annuleren')}</button></div></div></div>`;
}
function wipeModal(){
  const n=state.rides.filter(r=>!r.sim).length;
  return `<div class="veil" data-act="veil"><div class="modal narrow stack" role="dialog" aria-modal="true" aria-label="${$t('Alles wissen')}">
    <h2>${$t('Alles wissen?')}</h2>
    <p>${n?$t('Je schema, je instellingen en {ritten} worden verwijderd. Dit kun je niet terugdraaien.',{ritten:ritTxt(n)}):$t('Je schema en je instellingen worden verwijderd. Dit kun je niet terugdraaien.')}</p>
    <div class="row"><button class="btn danger" data-act="wipeGo">${$t('Alles wissen')}</button><button class="btn" data-act="backup">${$t('Eerst een back-up')}</button><button class="btn" data-act="closeModal">${$t('Annuleren')}</button></div></div></div>`;
}
function modalHTML(){
  if(ui.modal&&ui.modal.kind==='restore')return restoreModal();
  if(ui.modal&&ui.modal.kind==='wipe')return wipeModal();
  if(ui.modal&&ui.modal.kind==='missed')return missedModal();
  if(ui.modal&&ui.modal.kind==='health')return healthModal();
  if(ui.modal&&ui.modal.kind==='log')return logModal();
  if(ui.modal&&ui.modal.kind==='own')return ownModal();
  if(ui.modal&&ui.modal.kind==='acctDel')return acctDelModal();
  return '';
}

function render(){
  const app=document.getElementById('app');
  if(ensureBlock(state,new Date()))save(false);
  if(P){renderPlayer();document.getElementById('modal').innerHTML='';return}
  if(W)worldClose();
  /* zonder account geen app: inloggen eerst (js/account.js) */
  {const g=acctGate();if(g){app.innerHTML=g;document.getElementById('modal').innerHTML='';lastScreen='';return}}
  const views={vandaag:vandaagView,kalender:kalenderView,schema:kalenderView,ritten:kalenderView,prestaties:prestatiesView,voortgang:voortgangView,analyse:voortgangView,ride:rideView,lib:libView,profiel:profielView,settings:profielView,training:trainingView,maak:maakView};
  const v=views[ui.view]||vandaagView,fe=document.activeElement,fid=fe&&fe.id&&/^(INPUT|SELECT|TEXTAREA)$/.test(fe.tagName)?fe.id:'';
  const body=v(),scr=typeof routeOf==='function'?routeOf():ui.view;
  enterMain=!!lastScreen&&scr!==lastScreen;lastScreen=scr;
  app.innerHTML=shell(body);
  if(fid){const el=document.getElementById(fid);if(el)el.focus({preventScroll:true})}
  /* wat je in het formulier had getypt, blijft staan als het scherm opnieuw wordt opgebouwd */
  if(ui.draft){for(const [id,val] of Object.entries(ui.draft)){const el=document.getElementById(id);if(el)el.value=val}
    const ev=document.querySelector('.evbox');if(ev&&Object.keys(ui.draft).some(k=>/^s-ev/.test(k)))ev.open=true}
  const mk=ui.modal?ui.modal.kind:'',mEl=document.getElementById('modal');
  mEl.innerHTML=modalHTML();
  /* een venster dat net opengaat komt zacht in beeld en krijgt de focus, zodat Tab binnen het venster begint */
  if(mk&&mk!==lastModal){const v=mEl.querySelector('.veil'),m=mEl.querySelector('.modal');if(v)v.classList.add('enter');if(m){m.tabIndex=-1;m.focus({preventScroll:true})}}
  lastModal=mk;
  initWheels();
  if(ui.view==='ride')bindChart();
  if(ui.view==='training')bindWoScroll();
  bindScrubs();if(ui.modal&&ui.modal.kind==='check')runPreview();
  routeSync();
}
async function openRide(id){
  if(ui.view!=='ride')ui.rideFrom=tabOf(ui.view);
  if(ui.rideId!==id){ui.deep=false;ui.rpeEdit=false}
  ui.view='ride';ui.rideId=id;ui.confirm='';
  if(!ui.streams||ui.streams.id!==id){ui.streams=null;render();const rec=await idb.get('s:'+id)||await syncGetStream(id);if(rec&&ui.rideId===id){ui.streams={id,rec};render()}}
  else render();
  window.scrollTo(0,0);
}
