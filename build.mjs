// Genera docs/datos.json y docs/glosario.json a partir de Old World Builder (CC BY 4.0) + datos/*.tsv|json
// Uso: node build.mjs [ruta-al-repo-old-world-builder]
import {buildSync} from 'esbuild'; import fs from 'fs'; import path from 'path';
const O=path.resolve(process.argv[2]||'../src/owb'), R=O+'/public/games/the-old-world/', J=f=>JSON.parse(fs.readFileSync(f));
buildSync({entryPoints:[O+'/src/components/rules-index/rules-map.js'],bundle:true,format:'esm',outfile:'.rules.mjs',logLevel:'error'});
const {getRuleData,rulesMap}=await import('./.rules.mjs');
const G={}; for(const l of fs.readFileSync('datos/glosario.tsv','utf8').split('\n')) if(l&&l[0]!='#'){const [e,s,v]=l.split('=');G[e]=[s,v]}
const clean=s=>(s||'').replace(/\s*\{.*?\}/g,'').replace(/\*/g,'').replace(/\s+/g,' ').trim();
const link=r=>r?.url?(r.url.startsWith('http')?r.url:'https://tow.whfb.app/'+r.url).split('?')[0]:'';
const cap=s=>s.replace(/(^|[\s(\-"])([a-záéíóú])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (Of|The|And|In|From|To|For|Or) /g,m=>m.toLowerCase());
const armies=J(O+'/src/assets/the-old-world.json').armies, S=[], units=[];
const opt=o=>[clean(o.name_en),o.points||0,o.perModel?1:0,...(o.options?.length?[o.options.map(opt)]:[])];
for(const a of armies){const w=J(R+a.id+'.json'),seen={};
 for(const c of ['characters','core','special','rare','mercenaries','allies'])for(const u of w[c]||[]){
  const ren=/renegade\}/.test(u.name_en), r=getRuleData(u.name_en,a.id)||getRuleData(clean(u.name_en),a.id)||{}, n=clean(u.name_en);
  let comps=u.armyComposition; const cat=comps&&typeof comps=='object'&&!Array.isArray(comps)?Object.fromEntries(Object.entries(comps).map(([k,v])=>[k,v?.category]).filter(([,v])=>v&&v!==c)):{};
  comps=!comps?[]:typeof comps=='string'?[comps]:Array.isArray(comps)?comps:Object.keys(comps);
  const x={a:a.id,c,n,p:u.points||0,min:u.minimum||0,max:u.maximum||0,comps,nm:u.named?1:0,r:ren||comps.length&&comps.every(x=>/renegade$/.test(x))?1:0,cat,st:(r.stats||[]).map(s=>[s.Name,s.M,s.WS,s.BS,s.S,s.T,s.W,s.I,s.A,s.Ld]),t:r.troopType||'',pg:r.page||'',u:link(r),
   eq:[...(u.equipment||[]),...(u.armor||[])].map(opt),op:(u.options||[]).map(opt),cm:(u.command||[]).map(opt),mo:(u.mounts||[]).map(opt),lo:u.lores||[],
   sr:clean(u.specialRules?.name_en).split(/, *(?![^()]*\))/).filter(Boolean)};
  const k=JSON.stringify({...x,comps:0}); if(seen[k]){seen[k].comps=[...new Set([...seen[k].comps,...comps])];continue} seen[k]=x; units.push(x)}}
const sec={'special-rules':[],'weapons-of-war':[],'spell':[]}, du=new Set();
for(const [k,v] of Object.entries(rulesMap)){const s=(v.url||'').split('/')[0]; if(!sec[s]||du.has(v.url)||!v.page&&s!='spell')continue; du.add(v.url); sec[s].push([cap(k),v.page||'',v.url])}
const lores=J(O+'/src/assets/lores-of-magic-with-spells.json');
const spells=Object.entries(lores).filter(([l])=>!/renegade/.test(l)).map(([l,s])=>[l,Object.entries(s).map(([n,i])=>{const r=getRuleData(n)||getRuleData(n.replace(/-/g,' '));return [cap(n.replace(/([a-z])-([a-z])/g,'$1 $2').replace(/ (wood elves|beastmen)$/,'')),i.index??'',r?.page||'',link(r)]})]);
const MI=J(R+'magic-items.json'), items=[];
for(const c in MI)for(const i of MI[c]){const r=getRuleData(i.name_en,c)||{};items.push([clean(i.name_en),i.points||0,i.type,c,/\*/.test(i.name_en)?1:0,r.page||'',link(r),/renegade\}/.test(i.name_en)?1:0])}
const out={fecha:new Date().toISOString().slice(0,10),armies:armies.map(a=>({id:a.id,n:clean(a.name_en),comps:a.armyComposition,items:a.items})),reglas:sec['special-rules'].sort(),armas:sec['weapons-of-war'].sort(),spells,items,units};
fs.writeFileSync('docs/datos.json',JSON.stringify([out]).replace(/\},\{"a":/g,'},\n{"a":')); fs.writeFileSync('docs/glosario.json',JSON.stringify([G]));
// cobertura
const nu=new Set(units.filter(u=>!u.nm).map(u=>u.n)), sg=n=>[n,n.replace(/s$/,''),n.replace(/ies$/,'y'),n.replace(/es$/,''),n.replace(/men$/,'man')];
const falta=[...nu].filter(n=>!sg(n.toLowerCase()).some(x=>G[x]));
console.log({unidades:units.length,personajes:units.filter(u=>u.nm).length,reglas:out.reglas.length,armas:out.armas.length,hechizos:spells.flatMap(s=>s[1]).length,objetos:items.length,sinPerfil:units.filter(u=>!u.st.length).length,hechizosSinURL:spells.flatMap(s=>s[1]).filter(s=>!s[3]).map(s=>s[0]),nombres:nu.size,falta});
