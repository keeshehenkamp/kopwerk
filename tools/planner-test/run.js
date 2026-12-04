/* De planner-test zonder browservenster: node tools/planner-test/run.js
   Opent tools/planner-test/index.html in headless Chromium en geeft de uitkomst door.
   Slaagt alleen als er bovenaan ALLES GOED staat en er geen fout in de console kwam. */
'use strict';
const path=require('path');
let chromium;try{({chromium}=require('playwright'))}catch(e){console.error('Playwright ontbreekt: npm i -g playwright');process.exit(2)}
(async()=>{
  const b=await chromium.launch(),p=await b.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
  await p.goto('file://'+path.join(__dirname,'index.html'));
  /* de scenario's rekenen een tijd; wachten tot de uitslag bovenaan staat */
  const t0=Date.now();let top='';
  while(Date.now()-t0<300000){top=await p.evaluate(()=>document.body.innerText.trim().split('\n')[0]||'');if(/ALLES GOED|FOUT|fout/i.test(top))break;await p.waitForTimeout(1000)}
  const body=await p.evaluate(()=>document.body.innerText);
  await b.close();
  const ok=/^ALLES GOED/.test(top)&&!err.length;
  console.log(ok?'ALLES GOED':body.slice(0,4000));
  if(err.length)console.log('\nFouten in de console:\n'+err.join('\n'));
  process.exit(ok?0:1);
})();
