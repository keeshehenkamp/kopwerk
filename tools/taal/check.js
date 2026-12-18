/* Controle van de vertalingen: node tools/taal/check.js
   Zoekt elke $t('...') in js/ en meldt per taal wat nog niet vertaald is, vertalingen die niet meer gebruikt
   worden, en vertalingen waarin een {naam} ontbreekt of verzonnen is. Bovenaan staat ALLES GOED of wat er mis is.
   Met --lijst <taal> komen de ontbrekende teksten onder elkaar, klaar om te vertalen. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),JS=path.join(ROOT,'js');
const files=[];(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);
  if(fs.statSync(p).isDirectory()){if(f!=='taal')walk(p)}else if(f.endsWith('.js')&&f!=='taal.js')files.push(p)}})(JS);
const keys=new Map(),bad=[];
for(const f of files){
  const src=fs.readFileSync(f,'utf8'),rel=path.relative(ROOT,f);
  const re=/\$t\(\s*(?:'((?:[^'\\\n]|\\.)*)'|([^\s]))/g;let m;
  while((m=re.exec(src))){
    const line=src.slice(0,m.index).split('\n').length;
    if(m[1]==null){if(!/^function \$t|const \$t/.test(src.slice(Math.max(0,m.index-9),m.index+3)))bad.push(`${rel}:${line} $t zonder letterlijke tekst`);continue}
    const k=m[1].replace(/\\(.)/g,'$1');if(!keys.has(k))keys.set(k,`${rel}:${line}`);
  }
}
/* de woordenboeken laden zoals de app dat doet */
const ctx={TAAL:{}};vm.createContext(ctx);
const talen=fs.readdirSync(path.join(JS,'taal')).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3));
for(const l of talen)vm.runInContext(fs.readFileSync(path.join(JS,'taal',l+'.js'),'utf8').replace(/^'use strict';/,''),ctx,{filename:l+'.js'});
const ph=s=>[...String(s).matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort().join(',');
const out=[],lijst=process.argv.indexOf('--lijst');
for(const l of talen){
  const d=ctx.TAAL[l]||{},mis=[...keys.keys()].filter(k=>d[k]==null||d[k]==='');
  const ongebruikt=Object.keys(d).filter(k=>!keys.has(k));
  const ph1=[...keys.keys()].filter(k=>d[k]&&ph(k)!==ph(d[k]));
  if(mis.length)out.push(`${l}: ${mis.length} teksten niet vertaald, bijvoorbeeld ${mis.slice(0,5).map(k=>`"${k}" (${keys.get(k)})`).join(', ')}`);
  if(ph1.length)out.push(`${l}: {..} klopt niet in ${ph1.map(k=>`"${k}"`).join(', ')}`);
  if(ongebruikt.length)out.push(`${l}: ${ongebruikt.length} vertalingen niet meer gebruikt (opmerking): ${ongebruikt.slice(0,8).map(k=>`"${k}"`).join(', ')}`);
  if(lijst>0&&process.argv[lijst+1]===l)console.log(mis.join('\n'));
}
const fout=out.filter(x=>!/opmerking/.test(x)).concat(bad);
console.log((fout.length?'FOUT':'ALLES GOED')+` · ${keys.size} teksten, talen: nl, ${talen.join(', ')}`);
for(const x of bad.concat(out))console.log(x);
process.exit(fout.length?1:0);
