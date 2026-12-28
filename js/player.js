'use strict';
/* ================= player ================= */
let P=null,audio=null,wake=null;
function beep(freq,ms){
  if(!state.profile.sound||!audio)return;
  try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.connect(g);g.connect(audio.destination);
    const t=audio.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);o.start(t);o.stop(t+ms/1000+.02)}catch(e){}
}
function openPlayer(wo){
  const starts=[];let t=0;for(const s of wo.segs){starts.push(t);t+=s.d}
  const maxI=Math.max(1.3,...wo.segs.map(s=>Math.max(s.a,s.b)))*1.08;
  wo=Object.assign({},wo,{segs:wo.segs.map(s=>Object.assign({},s))});
  P={wo,planned:wo.sec,tr:[],free:false,freeSec:0,ftp:state.profile.ftp,starts,total:t,maxI,mode:'ready',sim:false,speed:1,clock:0,pos:0,si:-1,bias:1,erg:wo.type!=='test20',grade:1,gear:GEAR0,sent:-1,
     rec:{p:[],hr:[],cad:[],tgt:[]},game:gameNew(wo),laps:[],trace:'',last:now(),zero:0,auto:false,startTs:0,simP:0,simH:70,lastSave:0,stopArm:false,drawn:-1};
  ui.modal=null;ui.bleMsg='';ui.startTab=null;
  P.timer=setInterval(tick,200);
  render();
}
function rebuild(){
  const starts=[];let t=0;for(const s of P.wo.segs){starts.push(t);t+=s.d}
  P.starts=starts;P.total=t;P.maxI=Math.max(1.3,...P.wo.segs.map(s=>Math.max(s.a,s.b)))*1.08;
  P.trace=P.tr.map(([x,v])=>`${(x/t*1000).toFixed(1)},${(100-clamp(v/P.maxI,0,1)*100).toFixed(1)}`).join(' ')+' ';
  P.sent=-1;P.drawn=-1;
}
function enterFree(){
  gameEndBlock();P.free=true;P.erg=false;P.zero=0;
  P.laps.push({l:$t('Vrij rijden'),k:'steady',c:0,s:P.rec.p.length});
  if(ble.cp)setGrade(P.grade,51,P.gear);
  beep(990,600);renderPlayer();
}
/* schakelen kan zodra de trainer de helling volgt (ERG uit of vrij rijden); in de demo zie je het ook */
const gearOn=()=>!!P&&!P.end&&P.mode!=='ready'&&(P.free||!P.erg)&&(P.sim||!!ble.cp);
/* helling opnieuw naar de trainer: in 3D doet de wereld dat zelf (met de helling van de weg), anders de handmatige helling */
function simResend(){
  if(!ble.cp||P.sim)return;
  if(view3d()&&typeof W!=='undefined'&&W&&W.C){W.gs=null;W.gt=0}else setGrade(P.grade,51,P.gear);
}
function shift(d){
  if(!gearOn())return;
  const g=clamp(P.gear+d,1,GEARS);if(g===P.gear)return;
  P.gear=g;simResend();beep(d>0?1500:1200,35);
  for(const e of document.querySelectorAll('.pgear'))e.textContent=g;
}
/* cadansadvies per blok: wat de training vraagt, anders passend bij het soort blok; 5 rpm eromheen is goed */
const CLIMB_TYPES=['klim','heuvels','colsim','staand','muurtjes','duurklim','kracht','kasseien','duurkracht','heuveltrein','klimtrappen','tweecols','heuvelstart','kasseitempo'];
function cadAdvice(s){
  if(s.cad)return s.cad;
  if(s.kind==='work')return CLIMB_TYPES.includes(P.wo.type)?75:Math.max(s.a,s.b)>=1.05?95:90;
  return s.kind==='rest'?85:90;
}
const segAt=pos=>{let i=Math.max(0,P.si);while(i<P.wo.segs.length-1&&pos>=P.starts[i+1])i++;while(i>0&&pos<P.starts[i])i--;return i};
const fracAt=(i,pos)=>{const s=P.wo.segs[i];return s.a+(s.b-s.a)*clamp((pos-P.starts[i])/s.d,0,1)};
const tgtAt=pos=>Math.round(fracAt(segAt(pos),pos)*P.ftp*P.bias);
function startRide(sim){
  if(!P||P.mode!=='ready')return;
  if(state.profile.kit==null&&view3d()){state.profile.kit=kitPick();save()}
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  P.sim=!!sim;P.mode='run';P.startTs=Date.now();P.last=now();P.sent=-1;
  if(P.sim){P.simP=P.vrij?P.ftp*.5:tgtAt(0);if(P.vrij&&samenOn())P.speed=1}
  if(P.free&&ble.cp&&!P.sim)setGrade(P.grade,51,P.gear);
  keepAwake();
  renderPlayer();
}
/* scherm aan houden; de telefoon laat dat los als je even naar een andere app gaat, dus bij terugkomen opnieuw vragen */
function keepAwake(){
  try{if(navigator.wakeLock&&!wake)navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>{if(wake===w)wake=null})}).catch(()=>{})}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&P&&(P.mode==='run'||P.mode==='pause'))keepAwake()});
function enterSeg(i){
  P.si=i;const s=P.wo.segs[i];
  P.laps.push({l:s.label,k:s.kind,c:s.cad||0,s:P.rec.p.length});
  if(P.laps.length>1&&P.speed===1)beep(880,420);
}
function stepSecond(){
  if(P.free){
    const fr=now()-live.tP<3000,fh2=now()-live.tH<5000;
    if(P.sim){const w0=P.wo.bots?P.wo.bots*(state.profile.weight||75)*.8:P.ftp*.7;P.simP+=(w0-P.simP)/4;live.power=Math.max(0,Math.round(P.simP*(1+(Math.random()-.5)*.06)));
      live.cad=Math.round(88+(Math.random()-.5)*6);P.simH+=((64+live.power/P.ftp*104)-P.simH)/45;live.hr=Math.round(P.simH);live.tP=live.tH=now()}
    P.rec.p.push(fr&&live.power!=null?Math.round(live.power):0);P.rec.hr.push(fh2&&live.hr?live.hr:0);P.rec.cad.push(fr&&live.cad?Math.round(live.cad):0);P.rec.tgt.push(0);
    P.freeSec++;
    if(P.vrij&&!(typeof W!=='undefined'&&W&&W.C)){const w=P.rec.p[P.rec.p.length-1];P.dist=(P.dist||0)+(w?speedFor(w,0):0);if(P.wo.laps&&P.dist>=P.wo.laps*routeLen())finishRide()}
    return;
  }
  const i=segAt(P.pos);if(i!==P.si)enterSeg(i);
  const tgt=Math.round(fracAt(i,P.pos)*P.ftp*P.bias);
  if(P.sim){
    P.simP+=(tgt-P.simP)/3;
    live.power=Math.max(0,Math.round(P.simP*(1+(Math.random()-.5)*.05)));
    live.cad=Math.round((P.wo.segs[i].cad||88)+(Math.random()-.5)*5);
    P.simH+=((64+live.power/P.ftp*104)-P.simH)/45;live.hr=Math.round(P.simH);
    live.tP=live.tH=now();
  }
  const fresh=now()-live.tP<3000,fh=now()-live.tH<5000;
  P.rec.p.push(fresh&&live.power!=null?Math.round(live.power):0);
  /* afstand op een vlakke weg; in de 3D-wereld telt de route met zijn hellingen (W.dist) */
  {const w=P.rec.p[P.rec.p.length-1];P.dist=(P.dist||0)+(w?speedFor(w,0):0)}
  P.rec.hr.push(fh&&live.hr?live.hr:0);
  P.rec.cad.push(fresh&&live.cad?Math.round(live.cad):0);
  P.rec.tgt.push(tgt);
  gameStep(i,P.rec.p[P.rec.p.length-1],tgt);hrWatch(i,tgt);
  const v=P.rec.p[P.rec.p.length-1]/P.ftp;P.tr.push([P.pos,v]);
  P.trace+=`${(P.pos/P.total*1000).toFixed(1)},${(100-clamp(v/P.maxI,0,1)*100).toFixed(1)} `;
  P.pos+=1;
  /* FTP-test: houd je de stap tien seconden niet meer vast (vermogen onder 80% van het doel of cadans onder 50),
     dan is de test klaar en begint meteen het uitrijden */
  if(P.wo.type==='ramptest'&&!P.rampDone&&P.wo.segs[i].kind==='work'&&fresh&&!P.sim){
    P.rampLow=P.rec.p[P.rec.p.length-1]<tgt*.8||P.rec.cad[P.rec.cad.length-1]<50?(P.rampLow||0)+1:0;
    if(P.rampLow>=10){P.rampDone=true;P.pos=P.starts[P.wo.segs.length-1];P.sent=-1;beep(523,600);
      const b=bestEffort(P.rec.p,60);toast($t('Test klaar. Beste minuut {b} W, dus een FTP van ongeveer {f} W. Rij nu rustig uit.',{b,f:Math.round(b*.75)}))}
  }
  const rem=P.starts[i]+P.wo.segs[i].d-P.pos;
  if(P.speed===1&&rem>=1&&rem<=3&&i<P.wo.segs.length-1&&P.wo.segs[i].d>=10)beep(660,120);
  /* tijd om: in de 3D-wereld rij je nog naar de finishstreep (die ligt vlak voor je), anders meteen het eindscherm */
  if(P.pos>=P.total){if(typeof finishAhead==='function'&&finishAhead())enterFree();else endRide('finish')}
}
/* Hartslag als controle: ligt je hartslag in een gelijkmatig blok een minuut lang duidelijk boven wat bij dit vermogen normaal is,
   dan verschijnt een melding. Pas na tweeënhalve minuut in het blok, omdat hartslag achterloopt; één keer per blok. */
function hrWatch(i,tgt){
  const s=P.wo.segs[i],into=P.pos-P.starts[i],n=P.rec.p.length;
  if(P.free||!tgt||s.d<180||into<150||tgt>P.ftp*1.05||(P.hintOff&&P.hintOff[i])||(P.hint&&P.hint.i===i)){if(P.hint&&P.hint.i!==i)P.hint=null;P.hrHi=0;return}
  if(n<60)return;let sp=0,sh=0,c=0;for(let k=n-60;k<n;k++)if(P.rec.hr[k]>0){sp+=P.rec.p[k];sh+=P.rec.hr[k];c++}
  const e=c>=50?hrExpect(sp/c):null;if(!e)return;
  P.hrHi=sh/c-e>=Math.max(8,e*.05)?(P.hrHi||0)+1:0;
  if(P.hrHi>=60)P.hint={i,hr:Math.round(sh/c),exp:Math.round(e)};
}
function tick(){
  if(!P)return;
  const t=now(),dt=Math.min(5,(t-P.last)/1000);P.last=t;
  if(P.mode==='run'){
    if(!P.sim&&ble.on){
      const lp=t-live.tP<3000?live.power:0;
      if(!lp)P.zero+=dt;else P.zero=0;
      if(P.free&&P.zero>120)return finishRide();
      const a=P.zero>4;
      if(a!==P.auto){P.auto=a;renderPlayer();return}
    }else P.auto=false;
    if(!P.auto){
      P.clock+=dt*(P.sim?P.speed:1);
      let guard=0;
      while(P&&P.mode==='run'&&P.rec.p.length<Math.floor(P.clock)&&guard++<600)stepSecond();
      if(!P||P.mode!=='run')return;
      /* 3D tekent niets in een verborgen tabblad: daar rijdt de fietser hier verder */
      if(document.hidden&&typeof worldHidden==='function'){worldHidden(dt);if(!P||P.mode!=='run')return}
      if(ble.cp&&!P.sim){
        if(P.erg&&!P.free){const w=tgtAt(Math.min(P.pos,P.total-1));if(w!==P.sent){setPower(w);P.sent=w}}
      }
      if(t-P.lastSave>30000&&P.rec.p.length>60){P.lastSave=t;idb.put('active',{wo:P.wo,planned:P.planned,ftp:P.ftp,rec:P.rec,laps:P.laps,sim:P.sim,startTs:P.startTs})}
    }
  }
  paintPlayer();
}
function dispPower(){
  if(P.sim)return P.mode==='ready'?null:live.power;
  if(now()-live.tP>3000||!live.hist.length)return null;
  return Math.round(avg(live.hist.map(h=>h.p)));
}
const v3now=()=>typeof W!=='undefined'&&!!W&&!!W.C&&view3d();
function paintPlayer(){
  const el=id=>document.getElementById(id);
  if(!P||!el('p-power'))return;
  const pos=Math.min(P.pos,P.total-1),i=segAt(pos),s=P.wo.segs[i],tgt=tgtAt(pos),pw=dispPower();
  const fh=now()-live.tH<5000,fp=now()-live.tP<3000;
  el('p-elapsed').textContent=clock(P.rec.p.length);
  if(!P.vrij){if(el('p-prog'))el('p-prog').style.width=Math.min(100,P.pos/P.total*100)+'%';const rs=el('p-rest');if(rs)rs.textContent=clock(Math.max(0,P.total-P.pos));if(!P.free)paintList(segAt(Math.min(P.pos,P.total-1)))}
  /* aftellen in de laatste 3 seconden van een blok, in 3D en in de cijferweergave */
  {const cd=el('p-cd'),rem=P.starts[i]+s.d-P.pos,on=!P.free&&P.mode==='run'&&s.d>=20&&P.wo.segs[i+1]&&rem>0&&rem<=3;
    if(cd){cd.hidden=!on;if(on&&cd.textContent!==String(rem)){cd.textContent=rem;cd.style.animation='none';void cd.offsetWidth;cd.style.animation=''}}}
  const rp=el('p-repeat');if(rp)rp.hidden=P.free||!(s.kind==='work'||s.kind==='rest');
  if(P.free){
    el('p-target').textContent='–';el('p-power').textContent=pw==null?'–':pw;
    el('p-cad').textContent=fp&&live.cad?Math.round(live.cad):'–';el('p-hr').textContent=fh&&live.hr?live.hr:'–';
    el('p-cadl').textContent=$t('Cadans');if(el('p-cadadv'))el('p-cadadv').textContent='';if(el('p-blk'))el('p-blk').style.width='0';if(el('p-blen'))el('p-blen').textContent='';el('p-seg').textContent=$t('Vrij rijden');el('p-left').textContent=clock(P.freeSec);
    el('p-next').dataset.n='';
    if(!P.vrij){const fm=typeof finishLeft==='function'?finishLeft():null;el('p-next').textContent=fm!=null?$t('Nog {m} m tot de finish',{m:fm}):$t('Training klaar · vrij rijden')}else if(!v3now())el('p-next').textContent=samenOn()?$t('Groepsrit {code}',{code:SAMEN.code}):$t('Geen schema');
    el('p-zone').style.background='var(--z3)';if(el('p-dot'))el('p-dot').style.left='50%';toneOff('p-pv');toneOff('p-cv');
    el('p-cur').setAttribute('x1',1000);el('p-cur').setAttribute('x2',1000);
    if(P.drawn!==P.tr.length){P.drawn=P.tr.length;el('p-trace').setAttribute('points',P.trace)}
    return;
  }
  el('p-target').textContent=tgt;
  el('p-power').textContent=pw==null?'–':pw;
  el('p-cad').textContent=fp&&live.cad?Math.round(live.cad):'–';
  /* cadans: advies en meter kijken live mee, net als bij het vermogen */
  {const c=cadAdvice(s),v=fp&&live.cad?Math.round(live.cad):null,off=v==null?0:v-c,a=el('p-cadadv'),dt=el('p-cdot');
    if(a){a.textContent=`${$t('advies {c} rpm',{c})}${v==null||Math.abs(off)<=5?'':off<0?' ↑':' ↓'}`;a.dataset.ok=v==null?'':Math.abs(off)<=5?'1':'0'}
    if(dt)dt.style.left=(50+clamp(off,-40,40)/40*50)+'%';
    if(el('p-cdoel'))el('p-cdoel').textContent=c;
    /* kleur alleen waar het ertoe doet: in de warming-up, herstel en cooling-down blijft het rustig.
       Een cadans die de training echt vraagt is strenger dan het algemene advies: die keuze is ook een kwestie van smaak. */
    const calm=s.kind==='rest'||s.kind==='warmup'||s.kind==='cooldown';
    tone('p-cv',calm||v==null?null:off,s.cad?5:10,s.cad?10:20);tone('p-pv',calm||pw==null||!tgt?null:(pw/tgt-1)*100,5,10)}
  el('p-hr').textContent=fh&&live.hr?live.hr:'–';
  el('p-seg').textContent=s.label;
  el('p-left').textContent=clock(P.starts[i]+s.d-P.pos);
  if(el('p-blen'))el('p-blen').textContent=$t('blok van {t}',{t:clock(s.d)});
  {const b=el('p-blk');if(b){b.style.width=clamp((pos-P.starts[i])/s.d*100,0,100)+'%';b.style.background=`var(--z${zoneOf(fracAt(i,pos)*P.bias)})`}}
  {const ex=el('p-ext');if(ex)ex.hidden=i<P.wo.segs.length-1}
  const nx=P.wo.segs[i+1];
  const sk=el('p-sk');if(sk)sk.textContent=`${Math.round((pw?speedFor(pw,0):0)*3.6)} ${$t('km/u')} · ${nl(((P.dist||0)/1000).toFixed(1))} km`;
  /* kort: het schema links toont al wat er komt; op de telefoon is dit de enige plek */
  el('p-next').dataset.n=nx?'1':'';
  el('p-next').textContent=nx?$t('Hierna {w} W · {t}',{w:Math.round(nx.a*P.ftp*P.bias),t:clock(nx.d)}):(fm=>fm!=null?$t('Finish over {m} m',{m:fm}):$t('Laatste blok'))(typeof finishLeft==='function'?finishLeft():null);
  el('p-zone').style.background=`var(--z${zoneOf(fracAt(i,pos)*P.bias)})`;
  const dev=pw==null||!tgt?0:clamp((pw/tgt-1)*100,-20,20);
  if(el('p-dot'))el('p-dot').style.left=(50+dev*2.5)+'%';
  const hb=el('p-hint');if(hb){const on=!!P.hint&&P.hint.i===i;hb.hidden=!on;if(on)el('p-hintt').textContent=$t('Hartslag {hr}, normaal {exp}',{hr:P.hint.hr,exp:P.hint.exp})}
  el('p-cur').setAttribute('x1',P.pos/P.total*1000);el('p-cur').setAttribute('x2',P.pos/P.total*1000);
  {const pp=el('p-past');if(pp)pp.setAttribute('width',(P.pos/P.total*1000).toFixed(1));
}
  if(P.drawn!==P.tr.length){P.drawn=P.tr.length;el('p-trace').setAttribute('points',P.trace)}
}
/* cijfer in de cijferweergave: groen goed, oranje of rood eraf, met een pijl de kant op die je moet */
function tone(id,off,a,b){const e=document.getElementById(id);if(!e)return;
  if(off==null)return toneOff(id);
  const m=Math.abs(off),t=m<=a?'ok':m<=b?'warn':'bad';e.dataset.t=t;e.querySelector('.parr').textContent=t==='ok'?'':off<0?'↑':'↓'}
function toneOff(id){const e=document.getElementById(id);if(e){e.dataset.t='';e.querySelector('.parr').textContent=''}}
/* iconen voor de bedieningsbalk (24×24, eigen lijntekening) */
const PICO={
  pause:['f','<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'],
  play:['f','<path d="M7 4.5v15l12.5-7.5z"/>'],
  stop:['f','<rect x="6" y="6" width="12" height="12" rx="2"/>'],
  volgend:['f','<path d="M5 5v14l10-7z"/><rect x="16" y="5" width="3" height="14" rx="1"/>'],
  herhaal:['s','<path d="M4 11a8 8 0 0 1 14.3-4.9L20 8"/><path d="M20 3v5h-5"/><path d="M20 13a8 8 0 0 1-14.3 4.9L4 16"/><path d="M4 21v-5h5"/>'],
  plus5:['s','<circle cx="11" cy="13" r="7.5"/><path d="M11 9v4l2.5 2"/><path d="M19.5 2.5v5M17 5h5"/>'],
  hart:['s','<path d="M11 19.5S3.5 15 3.5 9.5A4.2 4.2 0 0 1 11 7a4.2 4.2 0 0 1 7.5 2.5"/><path d="M18 13v7M14.5 16.5h7"/>'],
  minus:['s','<path d="M5 12h14"/>'],
  plus:['s','<path d="M12 5v14M5 12h14"/>'],
  berg:['s','<path d="M2.5 19.5 9 8l4 6.5 2.5-3.5 6 8.5z"/>'],
  licht:['s','<path d="m6 9 6 6 6-6"/>'],
  zwaar:['s','<path d="m6 15 6-6 6 6"/>']
};
const pico=k=>{const [t,d]=PICO[k];return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" ${t==='f'?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`};
const pib=(act,k,label,extra='',cls='')=>`<button class="btn icon${cls}" data-act="${act}" title="${label}" aria-label="${label}"${extra}>${pico(k)}</button>`;
const plb=(act,k,label,title,extra='',cls='')=>`<button class="btn lab${cls}" data-act="${act}" title="${title}"${extra}>${k?pico(k):''}<span>${label}</span></button>`;
function playerHTML(){
  const w=P.wo,ready=P.mode==='ready',run=P.mode==='run',pause=P.mode==='pause',v3=view3d();
  let x=0;
  /* zwaarder of lichter (P.bias) schaalt de balken mee: hoogte en zonekleur volgen het echte doel */
  const B=P.bias,yOf=f=>Math.max(1,100-f*B/P.maxI*100);
  const polys=w.segs.map(s=>{const x0=x/P.total*1000,x1=(x+s.d)/P.total*1000;x+=s.d;const y0=yOf(s.a),y1=yOf(s.b);
    return `<polygon${x1-x0<8?' class="n"':''} points="${x0.toFixed(1)},100 ${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},100" fill="var(--z${zoneOf((s.a+s.b)/2*B)})"/>`}).join('');
  /* de hele training als balk; wat je al reed iets lichter */
  const chartIn=`<svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="${$t('Verloop van de training')}">${polys}<rect id="p-past" x="0" y="0" width="0" height="100"/><polyline id="p-trace" points=""/><line id="p-cur" x1="0" x2="0" y1="0" y2="100"/></svg>`;
  const tr=ble.on?`<span class="dotst on"></span>${esc(ble.name)}`:ble.lost?`<span class="dotst"></span>${$t('{naam} verbinden…',{naam:esc(ble.name)})}`:`<span class="dotst"></span>${$t('Geen trainer gekoppeld')}`;
  const hr=ble.hrOn?`<span class="dotst on"></span>${esc(ble.hrName)}`:ble.hrBusy?`<span class="dotst"></span>${$t('{naam} verbinden…',{naam:esc(ble.hrName)})}`:'';
  const status=P.sim?(/demo/i.test(w.name)?'':`<span class="badge">${$t('Demo')}</span>`):!navigator.bluetooth&&!ble.on?'':`<span class="small muted">${tr}${hr?' &nbsp; '+hr:''}</span>`;
  /* voor de start: weergave, route, vrij/samen rijden, trainer koppelen en starten */
  const viewSeg=`<div class="seg" role="group" aria-label="${$t('Weergave')}"><button class="btn small" data-act="view" data-v="3d" aria-pressed="${v3}">${$t('3D-wereld')}</button><button class="btn small" data-act="view" data-v="cijfers" aria-pressed="${!v3}">${$t('Alleen cijfers')}</button></div>`;
  const bleRow=navigator.bluetooth?`<div class="row">
        <button class="btn" data-act="connect">${ble.on?$t('Andere trainer'):$t('Trainer koppelen')}</button>
        <button class="btn" data-act="connectHr">${ble.hrOn?$t('Andere hartslagmeter'):$t('Hartslagmeter koppelen')}</button>
        <button class="btn pri big" data-act="go" ${ble.on?'':'disabled'}>${P.vrij?$t('Start'):$t('Start training')}</button>
      </div>`:`<p class="notice small">${NO_BLE}</p>`;
  const bleMsg=ui.bleMsg?`<p class="notice small">${esc(ui.bleMsg)}</p>`:'';
  const demoRow=`<div class="row small"${samenOn()?' hidden':''}>
        <button class="btn small" data-act="goSim">${$t('Demo zonder trainer')}</button>
        <select id="simspeed" aria-label="${$t('Snelheid van de demo')}"><option value="1">1×</option><option value="10">10×</option><option value="60" selected>60×</option></select>
      </div>`;
  const readyBox=ready&&!v3?`<div class="pready stack">${isPhone()?'':`<div class="row">${viewSeg}</div>`}${P.vrij?vrijReadyHTML():''}${bleRow}${bleMsg}${demoRow}</div>`:'';
  /* startscherm in 3D: links een paneel met twee tabbladen (Rit en Fietser), rechts je fietser om omheen te draaien */
  const tab=startTab();
  const startBox=ready&&v3?`<div class="zstart">
      <div class="zsh"><div><h2>${esc(w.name)}</h2><span class="small muted">${P.vrij?$t('Geen schema, de trainer volgt de weg'):$t('{n} minuten',{n:Math.round(P.total/60)})}</span></div><button class="btn small" data-act="closePlayer">${$t('Sluiten')}</button></div>
      <div class="seg zstab" role="tablist">${[['rit',$t('Rit')],['fietser',$t('Fietser')]].map(([v,t])=>`<button class="btn small" role="tab" data-act="startTab" data-v="${v}" aria-selected="${tab===v}" aria-pressed="${tab===v}">${t}</button>`).join('')}</div>
      <div class="zsbody stack">${tab==='fietser'?kitHTML():`
        <div class="row">${viewSeg}</div>
        ${(()=>{const rp=routeProfile(routeId());return `<div class="rpick"><select id="p-route" data-chg="route" aria-label="${$t('Route')}">${ROUTES.map(x=>{const q=routeProfile(x.id);return `<option value="${x.id}"${x.id===routeId()?' selected':''}>${esc(x.name)} · ${q.km} km · ${q.hm} hm</option>`}).join('')}</select>${rp.svg}</div>`})()}
        ${P.vrij?vrijReadyHTML():`<div class="zsprev"><span class="small muted">${$t('Verloop van de training')}</span><svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="${$t('Verloop van de training')}">${polys}</svg></div>`}`}</div>
      <div class="zsfoot stack">${status}${bleRow}${bleMsg}${demoRow}</div>
    </div><div class="zorbit">${$t('Sleep om je fietser te draaien')}</div>`:'';
  /* bedieningsbalk: iconen, de uitleg staat in de tooltip */
  const ctl=ready?'':`<div class="row"${P.vrij&&(v3||!ble.cp)?' hidden':''}>
        ${P.vrij?'':`${pib('bias','minus',$t('Lichter'),' data-d="-0.05"')}
        <span class="num" style="font-size:22px;min-width:58px;text-align:center" title="${$t('Zwaarte van de training')}">${Math.round(P.bias*100)}%</span>
        ${pib('bias','plus',$t('Zwaarder'),' data-d="0.05"')}`}
        ${ble.cp&&!P.sim?`${P.free?(v3?'':`<span class="ctlico" title="${$t('Helling')}">${pico('berg')}</span>`):`<button class="btn" data-act="erg" aria-pressed="${P.erg}" title="${P.erg?$t('ERG aan: de trainer houdt het doelvermogen vast'):$t('ERG uit: je regelt het vermogen zelf')}">ERG</button>`}${P.erg||v3?'':`${pib('grade','minus',$t('Minder helling'),' data-d="-1"')}<span class="num" style="font-size:20px" title="${$t('Helling')}">${P.grade}%</span>${pib('grade','plus',$t('Meer helling'),' data-d="1"')}`}`:''}
      </div>
      <div class="row">
        ${P.auto?`<span class="badge">${$t('Gepauzeerd: begin met trappen')}</span>`:''}
        ${navigator.bluetooth&&!P.sim&&!ble.on?`<button class="btn" data-act="connect">${$t('Trainer koppelen')}</button>`:''}
        ${navigator.bluetooth&&!P.sim&&!ble.hrOn?pib('connectHr','hart',$t('Hartslagmeter koppelen')):''}
        ${gearOn()?`<span class="gears">${pib('shift','licht',$t('Lichter schakelen (pijl omlaag)'),' data-d="-1"')}<span class="num" title="${$t('Versnelling, 1 is de lichtste')}"><i>${$t('Versn.')}</i> <b class="pgear">${P.gear}</b></span>${pib('shift','zwaar',$t('Zwaarder schakelen (pijl omhoog)'),' data-d="1"')}</span>`:''}
        ${P.free?'':`${plb('repeat','herhaal',$t('Herhalen'),$t('Dit blok herhalen'),' id="p-repeat" hidden')}${plb('blockMore','','+30 s',$t('Dit blok 30 seconden langer'),' data-s="30"')}${plb('blockMore','',$t('+1 min'),$t('Dit blok een minuut langer'),' data-s="60"')}`}
        ${pib('pause',pause?'play':'pause',pause?$t('Verder'):$t('Pauze'),'',' pri big')}
        ${P.free?'':`${plb('skip','volgend',$t('Overslaan'),$t('Naar het volgende blok'))}${plb('extend','plus5',$t('Uitrijden'),$t('5 minuten uitrijden toevoegen'),' id="p-ext" hidden')}`}
        ${pib('stop','stop',$t('Stoppen'),'',' warn')}
      </div>`;
  const hud=v3&&P.game.on?'<div class="ppop" id="p-pop" hidden></div>':'',game=v3&&P.game.on?`<span class="zgame"><b id="p-pts">0</b><i>${$t('punten')}</i><em id="p-stars">★ 0</em><small id="p-mult"></small></span>`:'';
  const load=v3?`<div class="pload" id="p-load" hidden><span>${$t('Wereld laden')}</span><b><i></i></b></div><div class="pprof"><div class="pkaart"><canvas id="p-kaart" width="540" height="330"></canvas><b id="p-plaats" hidden></b><div class="pzoom"><button data-act="kaartZoom" data-d="1" aria-label="${$t('Inzoomen')}" title="${$t('Inzoomen')}">+</button><button data-act="kaartZoom" data-d="-1" aria-label="${$t('Uitzoomen')}" title="${$t('Uitzoomen')}">−</button></div><small class="pbron">OpenFreeMap © OpenMapTiles © OpenStreetMap</small></div><canvas id="p-prof" width="360" height="84"></canvas><span id="p-proft"></span></div><div class="pcd" id="p-cd" hidden></div>`:'';
  const endBox=P.end?endHTML():'';
  if(v3)return `<div class="player w3${P.vrij?' vrij':''}${ready?' start':''}${P.end?' end':''}">${endBox}
    <div class="zpow"><i class="zband" id="p-zone"></i><div class="zp1"><b id="p-power">–</b><i>W</i></div>
      <div class="zhr"><span aria-hidden="true">♥</span><b id="p-hr">–</b><i>bpm</i></div>
      <div class="zp2"><span><b id="p-cad">–</b><i>rpm</i></span>${gearOn()?`<span title="${$t('Versnelling')}"><b class="pgear">${P.gear}</b><i>${$t('versn.')}</i></span>`:''}</div>
      <span id="p-cadadv" class="padv"></span>
      <div class="zgauge" aria-hidden="true"><span class="ok"></span><span class="mid"></span><span class="dot" id="p-dot"></span></div><span id="p-cadl" hidden></span></div>
    <div class="zbar"><div class="zb1"><span><b id="p-spd">0</b><i>${$t('km/u')}</i></span><span><b id="p-km">0,0</b><i>km</i></span><span><b id="p-hm">0</b><i>m</i></span>${game}<span><b id="p-elapsed">0:00</b><i>${P.vrij?'':`/ ${clock(P.total)}${P.free?' +':''}`}</i></span></div>
      <div class="zprog"><i id="p-prog"></i></div>
      <div class="zb2"><span class="zname">${esc(w.name)}</span>${status}<span class="zbtns">${ready?`<button class="btn small" data-act="closePlayer">${$t('Sluiten')}</button>`:`<button class="btn small" data-act="view3d">${$t('Alleen cijfers')}</button>`}</span></div></div>
    <div class="zlist"><div class="zlh"><b>${P.vrij?$t('Rit'):$t('Schema')}</b><span>${P.vrij?'':$t('nog')+' '}<b id="p-rest">${clock(P.total)}</b></span></div><div id="p-list"></div>
      <div class="zcur"><span id="p-seg"></span><div class="zct"><span><b id="p-target">–</b><i>W</i></span><b id="p-left"></b></div><div class="pbar"><i id="p-blk"></i></div><span id="p-next" class="znext"></span></div></div>
    ${hud}${load}
    ${startBox}
    <div class="zchart">${chartIn}</div>
    <div class="phint" id="p-hint" hidden><span id="p-hintt"></span><span class="row"><button class="btn small pri" data-act="hintLower">${$t('Stap lager')}</button><button class="btn small" data-act="hintOk">${$t('Gaat goed')}</button></span></div>
    <div class="pctl zctl" id="p-ctl">${ctl}</div>
  </div>`;
  return `<div class="player${ready?' isready':''}${P.vrij?' vrij':''}${P.end?' end':''}">${endBox}
    <div class="pzone" id="p-zone"></div>
    <div class="ptop">
      <div><h2>${esc(w.name)}</h2>${status}${v3?' <span class="small" id="p-km"></span>':''}</div>
      <div class="pclock"><span id="p-elapsed" style="color:var(--ink);font-size:34px;font-weight:600">0:00</span><span>${P.vrij?'':` / ${clock(P.total)}${P.free?' +':''}`}</span></div>
      <div class="row">${ready?`<button class="btn" data-act="closePlayer">${$t('Sluiten')}</button>`:isPhone()?'':`<button class="btn" data-act="view3d">${$t('3D-wereld')}</button>`}</div>
    </div>
    ${hud}${load}<div class="pcd" id="p-cd" hidden></div>
    ${P.vrij||P.free?'':`<div class="plist"><div class="plh"><b>${$t('Schema')}</b><span>${$t('nog')} <b id="p-rest">${clock(P.total)}</b></span></div><div id="p-list"></div></div>`}
    <div class="pmain">
      ${readyBox}
      <div class="pblock"><div class="pbh"><span id="p-seg"></span><span id="p-next"></span></div><div class="pbar"><i id="p-blk"></i></div></div>
      <div class="pgrid">
        <div class="ppow"><div class="pv"><b id="p-left"></b></div><div class="ptgt" id="p-blen"></div></div>
        <div class="ppow pmid" id="p-pv"><div class="pv"><b id="p-power">–</b><span class="parr" aria-hidden="true"></span></div><div class="ptgt">${$t('watt · doel')} <b id="p-target">–</b></div></div>
        <div class="ppow" id="p-cv"><span id="p-cadl" hidden></span><div class="pv"><b id="p-cad">–</b><span class="parr" aria-hidden="true"></span></div><div class="ptgt">${$t('rpm · advies')} <b id="p-cdoel">–</b></div></div>
      </div>
      <div class="pfoot"><span><i aria-hidden="true">♥</i> <b id="p-hr">–</b> bpm</span><span id="p-sk"></span></div>
    </div>
    <div class="pchart">${chartIn}</div>
    <div class="phint" id="p-hint" hidden><span id="p-hintt"></span><span class="row"><button class="btn small pri" data-act="hintLower">${$t('Stap lager')}</button><button class="btn small" data-act="hintOk">${$t('Gaat goed')}</button></span></div>
    <div class="pctl">${ctl}</div>
  </div>`;
}
/* 3D: schema als lijst, het huidige blok uitgelicht, sterren bij afgeronde blokken */
function paintList(i){
  const el=document.getElementById('p-list');if(!el)return;
  const g=P.game||{},key=i+'|'+(g.stars?g.stars.length:0)+'|'+P.bias+'|'+v3now();if(el.dataset.k===key)return;el.dataset.k=key;
  const segs=P.wo.segs,a=Math.max(0,i-2),b=Math.min(segs.length,a+8);
  el.innerHTML=segs.slice(a,b).map((s,j)=>{const k=a+j,st=v3now()&&g.by&&g.by[k];
    return `<div class="zrow${k===i?' on':''}${k<i?' done':''}"><i style="background:var(--z${zoneOf((s.a+s.b)/2*P.bias)})"></i><span>${st!=null?'<em>'+'★'.repeat(st)+'</em>':''}${esc(s.label)}</span><b>${clock(s.d)}</b><b>${Math.round(s.a*P.ftp*P.bias)} W</b></div>`}).join('');
}
function renderPlayer(){if(!P)return;const sb=document.querySelector('.zsbody'),top=sb?sb.scrollTop:0;
  document.getElementById('app').innerHTML=playerHTML();const nb=document.querySelector('.zsbody');if(nb)nb.scrollTop=top;P.drawn=-1;paintPlayer();worldSync()}
/* eerste keer in 3D: eerst je fietser kiezen */
const startTab=()=>ui.startTab||(state.profile.kit==null?'fietser':'rit');
function newRecords(ride){
  const old=records(state.rides),prs=[];
  for(const[w,t]of BESTS){const v=ride.best[w]||0;if(v&&old[w]&&v>old[w].w)prs.push({d:w,t,w:v,old:old[w].w})}
  return prs;
}
function recordsHTML(prs){
  if(!prs||!prs.length)return '';
  /* de drie langste groot; de rest klein op één regel */
  const top=prs.slice(-3),rest=prs.slice(0,-3);
  return `<div class="prs"><h3>${prs.length>1?$t('Nieuwe records'):$t('Nieuw record')}</h3><div class="nrow md">${top.map(x=>`<div><b>${x.w} W</b><span>${x.t} · <em>+${x.w-x.old} W</em></span></div>`).join('')}</div>${rest.length?`<p class="small muted" style="margin-top:6px">${$t('Ook op {lijst}',{lijst:rest.map(x=>x.t).join(', ')})}</p>`:''}</div>`;
}
function markRecords(ride){
  if(ride.sim)return;
  const prs=newRecords(ride);
  ride.prs=prs;
  if(prs.length)setTimeout(()=>toast($t('Nieuw record: {t} op {w} W',{t:prs[prs.length-1].t,w:prs[prs.length-1].w})),600);
}
function makeRide(a){
  const an=analyze(a.rec,a.ftp,a.laps,a.wo.type==='vrij'?a.rec.p.length:(a.planned||a.wo.sec),a.wo.type);
  const d=new Date(a.startTs||Date.now());
  const hrOff=a.sim?null:hrOffset(a.rec,a.ftp,a.wo.type),perf=typeof meetSummary==='function'?meetSummary():null;
  /* afstand uit de 3D-wereld, tenzij je vooral in de cijferweergave reed: dan staat de wereld stil en telt de rit zelf */
  const wd=typeof W!=='undefined'&&W&&W.dist||0,useW=wd>=(a.dist||0)*.5,dist=Math.round(useW?wd:a.dist||0),elev=Math.round(useW&&W?W.climb||0:a.elev||0);
  return Object.assign({id:'r'+(a.startTs||Date.now()).toString(36),dist,elev,date:iso(d),ts:d.getTime(),name:a.wo.name,type:a.wo.type,lvl:a.wo.lvl||null,route:typeof W!=='undefined'&&W&&W.C?W.C.route.id:undefined,planned:a.wo.type==='vrij'?a.rec.p.length:(a.planned||a.wo.sec),ftp:a.ftp,sim:!!a.sim,rpe:null,adj:false,laps:a.laps,game:gameResult(a.game),kjb:a.sim?{}:kjBests(a.rec.p)},hrOff!=null?{hrOff}:{},perf?{perf}:{},an);
}
async function storeRide(a){
  const before=a.sim?null:planSnap(),ride=makeRide(a);if(!a.sim)learnHr(a.rec,a.ftp,a.wo.type);
  state.rides=state.rides.filter(r=>r.id!==ride.id);
  /* van demo's bewaren we alleen de laatste */
  if(a.sim){const old=state.rides.filter(r=>r.sim);for(const r of old)await idb.del('s:'+r.id);state.rides=state.rides.filter(r=>!r.sim);state.deleted=(state.deleted||[]).concat(old.map(r=>r.id))}
  markRecords(ride);
  /* een eigen training: geen training uit het schema, wel wat je reed (zoals een rit van buiten) */
  if(ride.type==='eigen'&&!a.sim)ride.as=rideKind(ride);
  /* na een FTP-test: bij een verschil van 5 W of meer gaat je FTP naar de uitkomst; op de ritpagina kun je hem terugzetten.
     Een 20-minutentest telt alleen als hij je verhouding geeft: anders was hij niet voluit */
  if(isFtpTest(ride.type)&&!a.sim){
    /* is de 20-minutentest je vaste test, dan geeft hij gewoon je FTP; anders bepaalt hij eenmalig je verhouding */
    if(ride.type==='test20'&&ftpTestOf(state)==='test20')ride.std=true;else if(calibrate(ride,state))ride.cal=state.ftpCal.r;
    const e=ftpEstimate(ride),old=state.profile.ftp;
    if((ride.type==='ramptest'||ride.std||ride.cal)&&ftpAdopt(e,old)){state.profile.ftp=e;logFtp(e);ride.ftpSet={from:old,to:e}}}
  state.rides.push(ride);if(before){ride.change=planDiff(before,ride);ui.planBefore={id:ride.id,snap:before}}save();
  await idb.put('s:'+ride.id,a.rec);await idb.del('active');
  if(!a.sim&&typeof stravaPush==='function')stravaPush(ride,a.rec);
  ui.rideFrom=tabOf(ui.view);ui.deep=false;ui.rpeEdit=false;ui.streams={id:ride.id,rec:a.rec};ui.view='ride';ui.rideId=ride.id;
}
/* einde van de rit: over de finish, of op stop gedrukt. De rit staat stil (in 3D rolt de fietser uit) en je ziet je cijfers;
   dan een cijfer voor hoe zwaar het voelde en opslaan, of toch doorrijden */
function endRide(why){
  if(!P||P.end||P.mode==='done'||P.mode==='ready')return;
  if(P.wo.type==='demo')return finishRide();
  gameEndBlock();
  P.end={why,rpe:null,sum:makeRide(P),game:gameResult(P.game)};P.mode='pause';P.stopArm=false;P.auto=false;
  if(ble.cp&&!P.sim)setGrade(0);
  if(why==='finish')beep(990,600);
  renderPlayer();
}
function endHTML(){
  const e=P.end,r=e.sum,g=e.game,fin=e.why==='finish';
  /* drie cijfers groot, de rest klein op één regel; de vraag hoe het voelde is de enige handeling */
  const nums=[[clock(r.dur),$t('tijd')],[r.avgP||'–',$t('watt gemiddeld')],[r.tss,'TSS']];
  const more=[r.dist>=100?`${nl((r.dist/1000).toFixed(1))} km`:'',r.np?$t('{w} W genormaliseerd',{w:r.np}):'',r.avgHr?`♥ ${r.avgHr} bpm`:''].filter(Boolean).join(' · ');
  const rpe=P.sim?'':`<div class="stack zrpe" style="gap:8px"><h3>${$t('Hoe zwaar voelde het?')}</h3>
      <div class="rpe">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-act="endRpe" data-n="${n}" aria-pressed="${e.rpe===n}" aria-label="${$t('{n} van 10',{n})}">${n}</button>`).join('')}</div>
      <div class="rpel"><span>${$t('Moeiteloos')}</span><span>${$t('Alles gegeven')}</span></div></div>`;
  return `<div class="zend stack" role="dialog" aria-label="${fin?$t('Finish'):$t('Rit gestopt')}">
      <div><h2>${fin?$t('Finish'):$t('Rit gestopt')}</h2><span class="small muted">${esc(P.wo.name)}${g?` · ★ ${$t('{a} van {b}',{a:g.stars,b:g.max})}`:''}</span></div>
      <div class="nrow">${nums.map(([v,k])=>`<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>
      ${more?`<p class="small muted">${more}</p>`:''}
      ${P.sim?'':recordsHTML(newRecords(r))}
      ${rpe}
      <div class="zendbt"><button class="btn pri big" data-act="endSave">${$t('Opslaan')}</button><button class="link small" data-act="endResume">${$t('Doorrijden')}</button></div>
    </div>`;
}
async function finishRide(){
  if(!P||P.mode==='done')return;
  gameEndBlock();const a=P;a.mode='done';clearInterval(a.timer);
  if(ble.cp&&!a.sim)setGrade(0);
  if(a.vrij&&samenOn())samenStop(true);
  try{if(wake){wake.release();wake=null}}catch(e){}
  if(a.wo.type==='demo'){P=null;toast($t('Demo afgelopen'));return render()}
  if(a.rec.p.length<60){await idb.del('active');P=null;toast($t('Korter dan een minuut gereden: niet opgeslagen.'));return render()}
  await storeRide(a);P=null;render();
}
