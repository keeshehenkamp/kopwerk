'use strict';
/* ================= overzicht: Kalender, Prestaties en Voortgang, en de metingen die Home gebruikt ================= */

/* ---------- metingen ---------- */
/* eFTP: de schatting uit je beste 20 minuten (×0,95) of een FTP-test, over de zes weken tot en met dag t */
function eftpAt(t){const e=iso(t),s=iso(addDays(t,-42));let v=0;for(const r of state.rides)if(!r.sim&&r.date>=s&&r.date<=e)v=Math.max(v,ftpEstimate(r));return v||null}
/* Waarschijnlijke FTP op dag e: wat je gereden trainingen je FTP waarschijnlijk opleverden. Alleen weergave: trainingen rekenen met je ingestelde FTP.
   Vertrekpunt is je laatste FTP-test, een FTP die je zelf instelde (ftpLog), de start van je doelblok of je eerste rit. Daarvandaan het pad van
   het blok (zonder blok: de winst die bij je niveau past in twaalf weken, blockTarget), maal het deel van de geplande belasting dat je echt reed.
   Elke gereden training telt meteen mee; een training die nog moet komen niet. Vuistregel, geen meting: een test zet hem weer op de uitslag. */
function probFtp(e,planOf){
  const real=state.rides.filter(r=>!r.sim&&r.date<=e);if(!real.length)return null;
  const bl=state.block&&blockKind(state.block.goal)!=='sprint'&&state.block.target&&state.block.from&&state.block.start<=e?state.block:null;
  let a0='',v0=0,t=null;
  for(const r of real)if(isTestRide(r)&&ftpEstimate(r)&&r.date>a0){a0=r.date;v0=ftpEstimate(r);t=r}
  for(const x of state.ftpLog||[])if(x.d<=e&&x.d>a0){a0=x.d;v0=x.w;t=null}
  if(bl&&bl.start>a0){a0=bl.start;v0=bl.from;t=null}
  if(!a0){const f=real.reduce((a,r)=>r.date<a.date?r:a,real[0]);a0=f.date;v0=f.ftp||state.profile.ftp}
  const P=bl&&a0>=bl.start?bl:{start:a0,from:v0,target:blockTarget(state,'ftp',v0)},tk=iso(new Date()),rode=new Set(real.map(r=>r.date));
  let pl=0;
  for(let m=mondayOf(parseISO(a0));iso(m)<=e;m=addDays(m,7))for(const d of planOf(m).days)if(d.wo&&d.iso>=a0&&d.iso<=e&&!(t&&d.iso===a0)&&(d.iso<tk||rode.has(d.iso)))pl+=d.wo.tss||0;
  const dn=real.filter(r=>r.date>=a0&&r!==t).reduce((x,r)=>x+(r.tss||0),0);
  const v=Math.round(v0+Math.max(0,blockPath(P,parseISO(e))-blockPath(P,parseISO(a0)))*(pl?clamp(dn/pl,0,1):0));
  return {v,a0,v0};
}
/* niveau in woorden, op basis van watt per kilo bij je (geschatte) FTP */
const LEVELS=[[2,'beginner'],[2.5,'recreant'],[3,'getrainde recreant'],[3.5,'sterk'],[4,'zeer sterk'],[4.6,'wedstrijdniveau'],[99,'elite']];
const levelOf=wkg=>LEVELS.find(([t])=>wkg<t)[1];
const formOf=tsb=>tsb>5?$t('fris'):tsb<-25?$t('zwaar vermoeid'):tsb<-8?$t('vermoeid'):$t('in balans');
/* gereedheid: hoe klaar je vandaag bent, uit meldingen, je gevoel en hartslag bij de laatste ritten en je vorm */
function readiness(today){
  const tk=iso(today),f=fitness(state.rides,today,84),H=state.health;
  if(H)return {lvl:'stop',label:healthWord(H)==='ziek'?$t('Ziek gemeld'):$t('Geblesseerd'),why:HEALTH[H.kind].cap?$t('Alleen korte, rustige ritjes tot je weer beter bent.'):$t('Geen trainingen tot je weer beter bent.'),f};
  const hs=healthOn(state,tk),recent=state.rides.filter(r=>!r.sim&&r.date>=iso(addDays(today,-2))&&r.date<=tk);
  const tired=Object.entries(state.missed||{}).some(([k,v])=>v.why==='moe'&&k>=iso(addDays(today,-2))&&k<=tk);
  if(tired)return {lvl:'warn',label:$t('Neem het rustig'),why:$t('Je meldde dat je te moe was. De komende dagen zijn lichter.'),f};
  if(recent.some(rpeHeavy))return {lvl:'warn',label:$t('Neem het rustig'),why:$t('Je laatste training voelde zwaarder dan verwacht.'),f};
  if(hs&&hs.ret){const z=healthWord(hs.h)==='ziek';return {lvl:'warn',label:$t('Rustig opbouwen'),why:hs.cap!=null?(z?$t('Na je ziekte: eerst alleen rustige ritten.'):$t('Na je blessure: eerst alleen rustige ritten.')):(z?$t('Na je ziekte: deze week minder zware trainingen.'):$t('Na je blessure: deze week minder zware trainingen.')),f}}
  if(f.tsb<-25)return {lvl:'warn',label:$t('Veel vermoeidheid'),why:$t('De trainingen van de afgelopen dagen zitten nog in je benen.'),f};
  if(recent.some(r=>r.hrOff!=null&&r.hrOff>=6))return {lvl:'warn',label:$t('Let op je herstel'),why:$t('Je hartslag lag bij je laatste rit hoger dan normaal.'),f};
  return {lvl:'ok',label:f.tsb>5?$t('Fris'):$t('Klaar om te trainen'),why:f.tsb>5?$t('Je bent uitgerust.'):f.tsb<-8?$t('Je bent wat vermoeid, zoals hoort als je opbouwt.'):$t('Je vorm is in balans.'),f};
}
/* vermogen na werk: beste 1, 5 en 20 minuten vanaf het moment dat je 1.000 of 2.000 kJ had geleverd */
const KJ_STEPS=[1000,2000],KJ_DUR=[[60,'1 min'],[300,'5 min'],[1200,'20 min']];
function kjBests(p){
  const out={},at={};let acc=0;
  for(let i=0;i<p.length;i++){acc+=p[i];for(const k of KJ_STEPS)if(at[k]==null&&acc>=k*1000)at[k]=i}
  for(const k of KJ_STEPS)if(at[k]!=null){const rest=p.slice(at[k]),o={};for(const [w] of KJ_DUR)if(rest.length>=w)o[w]=bestEffort(rest,w);out[k]=o}
  return out;
}
/* fitheid en vermoeidheid van je eerste rit tot vandaag, en daarna met de trainingen die gepland staan */
function fitnessPath(today,ahead){
  const real=state.rides.filter(r=>!r.sim),first=real.length?real.reduce((a,r)=>r.date<a?r.date:a,real[0].date):iso(today);
  const f=fitness(state.rides,today,Math.max(42,dayDiff(parseISO(first),today)+1)),last=f.series[f.series.length-1]||{ctl:0,atl:0};
  let ctl=last.ctl,atl=last.atl;const fut=[],cache={};
  for(let i=1;i<=ahead;i++){const d=addDays(today,i),m=mondayOf(d),k=iso(m),p=cache[k]||(cache[k]=planWeek(state,m,today)),day=p.days.find(x=>x.iso===iso(d)),t=day&&day.wo?day.wo.tss:0;
    ctl+=(t-ctl)/42;atl+=(t-atl)/7;fut.push({d,ctl,atl})}
  return {past:f.series,fut,now:f};
}
/* tot je evenement (als dat binnen een halfjaar ligt), anders zes weken vooruit */
const horizonDays=today=>{const ev=state.event&&state.event.date?parseISO(state.event.date):null,n=ev?dayDiff(today,ev):0;return n>0&&n<=182?n:42};
const dateTick=(d,q,txt)=>`<span class="xl${q===0?' first':q===1?' last':''}" style="left:${q*100}%">${txt||`${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}`}</span>`;

/* ---------- grafieken voor Voortgang ---------- */
/* fitheid en vermoeidheid: doorgetrokken tot vandaag, gestippeld waar je schema je naartoe brengt */
function fitChart(path){
  const all=path.past.concat(path.fut),N=all.length,now=path.past.length-1;if(N<2)return '';
  const max=Math.max(20,...all.map(x=>Math.max(x.ctl,x.atl)))*1.1,y=v=>200-v/max*200,part=(k,a,b)=>all.map((x,i)=>i>=a&&i<=b?x[k]:null);
  const ln=(k,c,w,dash,a,b)=>`<path d="${pathOf(part(k,a,b),y)}" fill="none" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="5 4"':''} vector-effect="non-scaling-stroke"/>`;
  const xn=(now/(N-1)*1000).toFixed(1);
  SCRUB.fit=f=>{
    const i=Math.round(f*(N-1)),p=all[i],t=Math.round(p.ctl-p.atl);
    return {x:i/(N-1),html:`<span>${p.d.getDate()} ${MONTHS[p.d.getMonth()].slice(0,3)}${i===now?' · '+$t('vandaag'):i>now?' · '+$t('verwacht'):''}</span><span><b>${Math.round(p.ctl)}</b> ${$t('fitheid')}</span><span>${$t('Vermoeidheid')} ${Math.round(p.atl)} · ${$t('vorm')} ${t>0?'+':t<0?'−':''}${Math.abs(t)}</span>`};
  };
  return `<div class="chart" data-scrub="fit" style="height:200px"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="${$t('Fitheid en vermoeidheid')}">
      <line x1="${xn}" x2="${xn}" y1="0" y2="200" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>
      <path d="${pathOf(part('ctl',0,now),y)}L${xn},200L0,200Z" fill="var(--t-blue)" fill-opacity=".14"/>
      ${ln('ctl','var(--t-blue)',2.5,0,0,now)}${ln('ctl','var(--t-blue)',2,1,now,N-1)}${ln('atl','var(--t-purple)',2,0,0,now)}${ln('atl','var(--t-purple)',1.5,1,now,N-1)}</svg>
      ${dateTick(all[0].d,0)}${now>0&&now<N-1?`<span class="xl" style="left:${now/(N-1)*100}%">${$t('vandaag')}</span>`:''}${dateTick(all[N-1].d,1)}${scrubMarks}</div>
    <div class="legend"><span><i style="background:var(--t-blue)"></i>${$t('Fitheid')}</span><span><i style="background:var(--t-purple)"></i>${$t('Vermoeidheid')}</span><span><i class="dash"></i>${$t('Verwacht')}</span></div>`;
}
/* ---------- Kalender: bovenaan wat nog komt, daaronder wat je deed, per week in te klappen ----------
   Verder vooruit plannen heeft geen zin: je tijd verandert elke week. */
function calWhen(d){return `<span class="when"><b>${DAYS[dow(d)]}</b>${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}</span>`}
const calRide=(r,cls='')=>`<button data-act="openRide" data-id="${r.id}" class="${cls}">${calWhen(parseISO(r.date))}<span class="dot done">${I.check}</span><span class="w"><b>${esc(rideName(r))}</b><span>${clock(r.dur)}${r.manual&&r.dist?` · ${nl((r.dist/1000).toFixed(1))} km`:''}</span></span>${r.rpe?`<b class="rpev r${r.rpe}">${r.rpe}</b>`:''}<span class="r">${r.tss} TSS</span></button>`;
/* een eigen rit in de lijst: tik om aan te passen */
const ownRow=(k,w)=>`<button data-act="ownOpen" data-iso="${k}">${calWhen(parseISO(k))}<span class="dot" style="background:var(--acc)"></span><span class="w"><b>${$t('Eigen rit')}</b><span>${durTxt(w.minutes)} · ${OWN_E[w.e].toLowerCase()}</span></span><span class="r">${w.tss} TSS</span></button>`;
function kalenderView(){
  if(!state.setup)return setupView();
  const today=new Date(),tk=iso(today),mon=mondayOf(today),real=state.rides.filter(r=>!r.sim);
  const planned=(m,title,edit)=>{
    /* vandaag staat op Home; hier wat daarna komt */
    const k=iso(m),rows=planWeek(state,m,today).days.filter(d=>d.iso>tk).flatMap(d=>{
      if(d.event)return [`<div class="li">${calWhen(d.date)}<span class="dot ev"></span><span class="w"><b>${esc(d.event)}</b></span>${I.flag}</div>`];
      if(!d.wo)return [];
      if(d.wo.own)return [ownRow(d.iso,d.wo)];
      return [`<button data-act="openDay" data-iso="${d.iso}">${calWhen(d.date)}<span class="dot" style="background:var(--z${woZone(d.wo)})"></span><span class="w"><b>${esc(d.wo.name)}</b><span>${durTxt(d.wo.minutes)}</span></span><span class="r">${d.wo.tss} TSS</span></button>`]});
    const open=ui.calEdit===k;
    return `<div class="wkh">${sech(k===iso(mon)?'tblue':'tpurple',ICON.schema,title)}${edit?`<button class="ibtn${open?' on':''}" data-act="calEdit" data-k="${k}" aria-pressed="${open}" aria-label="${$t('Tijd per dag')}, ${title.toLowerCase()}" title="${$t('Tijd per dag')}">${ICO.tijd}</button>`:''}</div>
      ${open?`<div class="card" style="margin-bottom:8px">${availEditor(k)}</div>`:''}
      <div class="card tl">${rows.length?`<div class="list">${rows.join('')}</div>`:`<p class="muted" style="padding:10px 0">${$t('Geen trainingen.')}</p>`}</div>`};
  /* geweest: alleen wat je echt deed, per week ingeklapt; een tik op de week klapt hem open */
  const weeks=new Map();
  for(const r of real){if(r.date>tk)continue;const w=iso(mondayOf(parseISO(r.date)));if(!weeks.has(w))weeks.set(w,[]);weeks.get(w).push(r)}
  const open=ui.calOpen||{};let month='',log='';
  for(const w of [...weeks.keys()].sort().reverse()){
    const m=parseISO(w),rs=weeks.get(w).sort((a,b)=>b.ts-a.ts),sec=rs.reduce((a,r)=>a+r.dur,0),tss=rs.reduce((a,r)=>a+r.tss,0);
    const mt=MONTHS[m.getMonth()].replace(/^./,c=>c.toUpperCase())+(m.getFullYear()!==today.getFullYear()?' '+m.getFullYear():'');
    if(mt!==month){month=mt;log+=`<div class="month">${mt}</div>`}
    log+=`<details class="wkf" data-wk="${w}"${open[w]?' open':''}><summary class="wkl"><span>${$t('Week {n}',{n:weekNo(m)})}</span><span>${rs.length}× · ${durTxt(Math.round(sec/60))} · ${tss} TSS</span></summary><div class="card tl"><div class="list">${rs.map(r=>calRide(r)).join('')}</div></div></details>`;
  }
  const tools=`<div class="row"><button class="btn lab" data-act="ownOpen" aria-label="${$t('Rit plannen')}">${I.calplus}${$t('Plannen')}</button><button class="btn pri lab" data-act="openLog" data-iso="${tk}" data-p="1">${I.plus}${$t('Toevoegen')}</button></div>`;
  /* eigen ritten na volgende week: alleen die ritten, het schema eromheen komt pas als die week dichtbij is */
  const ver=iso(addDays(mon,14)),later=Object.keys(state.overrides).filter(k=>k>=ver&&state.overrides[k].own).sort().map(k=>ownRow(k,ownWo(state.overrides[k].own)));
  const strip=phaseStrip(today);
  return `<div class="head"><div><h1>${$t('Kalender')}</h1></div>${tools}</div><div class="timeline">${strip?`<div style="margin-bottom:6px">${strip}</div>`:''}
    ${planned(mon,$t('Deze week'),true)}${planned(addDays(mon,7),$t('Volgende week'),true)}
    ${later.length?`<div class="wkh">${sech('tacc',I.calplus,$t('Later'))}</div><div class="card tl"><div class="list">${later.join('')}</div></div>`:''}
    ${log?`<div class="wkh">${sech('tgreen',I.check,$t('Geweest'))}</div>${log}`:''}</div>`;
}

/* ---------- Prestaties: vermogenscurve, vermogen na werk en records ---------- */
const PERIODS=[[42,$t('6 weken')],[91,$t('3 maanden')],[365,$t('1 jaar')],[0,$t('Alles')]];
function prestatiesView(){
  if(!state.setup)return setupView();
  const head=`<div class="head"><div><h1>${$t('Prestaties')}</h1></div>${vtabs()}</div>`,real=state.rides.filter(r=>!r.sim);
  if(!real.length)return `${head}<div class="card"><p class="muted">${$t('Nog geen ritten.')}</p></div>`;
  const per=ui.perf??91,cut=per?iso(addDays(new Date(),-per)):'',sel=real.filter(r=>!cut||r.date>=cut);
  const chips=`<div class="seg plain" role="group" aria-label="${$t('Periode')}">${PERIODS.map(([v,t])=>`<button class="btn small" data-act="perf" data-p="${v}" aria-pressed="${v===per}">${t}</button>`).join('')}</div>`;
  /* word je sterker? je beste 1, 5 en 20 minuten met wat dat per kilo is, en het verschil met de periode ervoor */
  const now=records(sel),prev=per?records(real.filter(r=>r.date<cut&&r.date>=iso(addDays(new Date(),-2*per)))):{},kg=state.profile.weight||75;
  const nums=[[60,'1 min'],[300,'5 min'],[1200,'20 min']].map(([w,t])=>{const v=now[w]&&now[w].w,o=prev[w]&&prev[w].w,d=v&&o?v-o:0;
    return `<div><b>${v||'–'}${v?'<i>W</i>':''}</b><span>${t}${d?` · <em class="${d>0?'up':'down'}">${d>0?'+':'−'}${Math.abs(d)} W</em>`:''}</span>${v?`<span class="kg">${nl((v/kg).toFixed(1))} W/kg</span>`:''}</div>`}).join('');
  /* nieuwe records staan er één bezoek: wat je nu voor het eerst ziet, blijft staan tot je de pagina verlaat */
  if(lastScreen!==routeOf()||!ui.prNew){ui.prNew=real.filter(r=>r.prs&&r.prs.length&&!r.prSeen).map(r=>r.id);if(ui.prNew.length){for(const r of real)if(ui.prNew.includes(r.id))r.prSeen=true;save()}}
  const best=new Map();for(const r of real)if(ui.prNew.includes(r.id))for(const x of r.prs){const o=best.get(x.d);if(!o||x.w>o.x.w)best.set(x.d,{x,r})}
  /* de langste drie: daar zit de vooruitgang die telt */
  const prs=[...best.values()].sort((a,b)=>b.x.d-a.x.d).slice(0,3).reverse();
  const prHTML=prs.length?`<div class="prnew">${I.flag}<span><b>${prs.length>1?$t('Nieuwe records'):$t('Nieuw record')}</b> ${prs.map(({x,r})=>`<button class="link" data-act="openRide" data-id="${r.id}">${x.t} ${x.w} W <em>+${x.w-x.old}</em></button>`).join(' · ')}</span></div>`:'';
  /* wat je reed in deze periode: afstand, hoogtemeters, tijd en ritten (alleen fietsen) */
  const bike=sel.filter(r=>r.type!=='hardlopen'&&(!r.manual||r.type==='buiten'));
  const km=Math.round(bike.reduce((a,r)=>a+(r.dist||0),0)/1000),hm=bike.reduce((a,r)=>a+(r.elev||0),0),uur=Math.round(bike.reduce((a,r)=>a+r.dur,0)/3600);
  const tot=bike.length?`<div class="nrow sm tots">${[[km.toLocaleString(LOCALE),'km'],[Math.round(hm).toLocaleString(LOCALE),$t('hoogtemeters')],[uur,$t('uur')],[bike.length,bike.length===1?$t('rit'):$t('ritten')]].map(([v,k])=>`<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>`:'';
  return `${head}<div class="stack">${chips}${prHTML}<div class="nrow prow">${nums}</div>${tot}${curveChart(now,prev,per)}${monthTable(real)}</div>`;
}
/* per maand en per jaar: ritten, km, hoogtemeters en uren, nieuwste eerst, als één doorlopende lijst (alleen fietsen) */
function monthTable(real){
  const bike=real.filter(r=>r.type!=='hardlopen'&&(!r.manual||r.type==='buiten'));if(!bike.length)return '';
  const M=new Map();for(const r of bike){const k=r.date.slice(0,7);const m=M.get(k)||{n:0,km:0,hm:0,s:0};m.n++;m.km+=(r.dist||0)/1000;m.hm+=r.elev||0;m.s+=r.dur;M.set(k,m)}
  const f=v=>Math.round(v).toLocaleString(LOCALE),row=(t,m,cls='')=>`<div class="mrow${cls}"><span>${t}</span><b>${m.n}</b><b>${f(m.km)}</b><b>${f(m.hm)}</b><b>${f(m.s/3600)}</b></div>`;
  let out='',yr='';const keys=[...M.keys()].sort().reverse();
  for(const k of keys){const y=k.slice(0,4);
    if(y!==yr){yr=y;const t={n:0,km:0,hm:0,s:0};for(const [kk,m] of M)if(kk.startsWith(y)){t.n+=m.n;t.km+=m.km;t.hm+=m.hm;t.s+=m.s}out+=row(y,t,' yr')}
    out+=row(MONTHS[+k.slice(5,7)-1].replace(/^./,c=>c.toUpperCase()),M.get(k))}
  return `<div class="mtabw">${sech('tgreen',I.route,$t('Per maand'),'h3')}<div class="mtab"><div class="mrow mh"><span></span><span>${$t('ritten')}</span><span>km</span><span>${$t('hm')}</span><span>${$t('uur')}</span></div>${out}</div></div>`;
}
/* je beste vermogen per duur: hoe lang je hoeveel watt volhield */
function curveChart(now,prev,per){
  const ds=BESTS.filter(([w])=>now[w]);if(ds.length<2)return '';
  const a=Math.log(ds[0][0]),z=Math.log(ds[ds.length-1][0]),X=w=>(Math.log(w)-a)/(z-a),pv=ds.filter(([w])=>prev[w]);
  const vals=ds.map(([w])=>now[w].w).concat(pv.map(([w])=>prev[w].w)),hi=Math.max(...vals)*1.08,lo=Math.min(...vals)*.7,y=v=>200-(v-lo)/(hi-lo)*200;
  const line=(l,G)=>l.map(([w],i)=>`${i?'L':'M'}${(X(w)*1000).toFixed(1)},${y(G[w].w).toFixed(1)}`).join('');
  const ticks=ds.filter(([w],i)=>[5,60,300].includes(w)||i===ds.length-1).map(([w,t])=>{const q=X(w);return `<span class="xl${q===0?' first':q===1?' last':''}" style="left:${q*100}%">${t}</span>`}).join('');
  const kg=state.profile.weight||75;
  SCRUB.curve=f=>{
    const [w,t]=ds.reduce((p,c)=>Math.abs(X(c[0])-f)<Math.abs(X(p[0])-f)?c:p),d=parseISO(now[w].date),o=prev[w];
    return {x:X(w),html:`<span>${t}</span><span><b>${now[w].w} W</b> ${nl((now[w].w/kg).toFixed(1))} W/kg</span><span>${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}${o?' · '+$t('ervoor {w} W',{w:o.w}):''}</span>`};
  };
  return `<div>${sech('tacc',I.zap,$t('Per duur'),'h3')}
    <div class="chart" data-scrub="curve" style="height:150px;margin-top:12px"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="${$t('Beste vermogen per duur')}">
      <path d="${line(ds,now)}L1000,200L0,200Z" fill="var(--acc)" fill-opacity=".14"/>
      ${pv.length>1?`<path d="${line(pv,prev)}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`:''}
      <path d="${line(ds,now)}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>${ticks}${scrubMarks}</div>
    ${pv.length>1?`<div class="legend"><span><i style="background:var(--acc)"></i>${PERIODS.find(p=>p[0]===per)[1]}</span><span><i class="dash"></i>${$t('De periode ervoor')}</span></div>`:''}</div>`;
}

/* ---------- Voortgang: fitheid, vermoeidheid, vorm, eFTP en niveau door de tijd ---------- */
function voortgangView(){
  if(!state.setup)return setupView();
  const today=new Date(),head=`<div class="head"><div><h1>${$t('Voortgang')}</h1></div>${vtabs()}</div>`;
  if(!state.rides.some(r=>!r.sim))return `${head}<div class="card"><p class="muted">${$t('Nog geen ritten.')}</p></div>`;
  const path=fitnessPath(today,horizonDays(today)),f=path.now;
  const pc=progressCard()||{ftpCard:''};
  /* fitheid en vermoeidheid: de stand van nu groot, de lijn eronder; vorm is het verschil */
  const fit=`<div class="card"><div class="trio"><div class="bignum tblue"><span>${$t('Fitheid')}</span><b>${f.ctl}</b></div><div class="bignum tpurple"><span>${$t('Vermoeidheid')}</span><b>${f.atl}</b></div><div class="bignum ${f.tsb<-25?'tred':f.tsb<-8?'torange':'tgreen'}"><span>${$t('Vorm')}</span><b>${f.tsb>0?'+':f.tsb<0?'−':''}${Math.abs(f.tsb)}</b><small>${formOf(f.tsb)}</small></div></div>${fitChart(path)}</div>`;
  /* belasting per week: gereden tegenover gepland */
  const mon=mondayOf(today),bars=[];let mx=1;
  for(let w=7;w>=0;w--){const m=addDays(mon,-7*w),s=iso(m),en=iso(addDays(m,6));
    const done=state.rides.filter(r=>!r.sim&&r.date>=s&&r.date<=en).reduce((a,r)=>a+r.tss,0),pl=s>=state.planStart?weekSum(planWeek(state,m)).t:0;
    mx=Math.max(mx,done,pl);bars.push({m,done,pl})}
  const load=`<div class="card"><div style="margin-bottom:14px">${sech('tgreen',I.zap,$t('Belasting per week'),'h3')}</div><div class="bars">${bars.map(b=>`<div class="b"><span class="num">${b.done||''}</span><div class="col" style="height:${Math.max(2,Math.max(b.pl,b.done)/mx*100)}%${b.pl?'':';border-color:transparent'}"><i style="height:${Math.round(b.done/Math.max(1,Math.max(b.pl,b.done))*100)}%"></i></div><span>${$t('wk {n}',{n:weekNo(b.m)})}</span></div>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--t-green)"></i>${$t('Gereden')}</span><span><i class="box"></i>${$t('Gepland')}</span></div></div>`;
  return `${head}<div class="stack"><div class="cols">${pc.ftpCard}${fit}</div>${load}</div>`;
}
