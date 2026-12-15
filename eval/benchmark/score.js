// Scores the 44 list cases of the frozen benchmark against the engine.
// Run: node eval/benchmark/score.js [label]   writes eval/benchmark/run-<label>.json
// Reference answers come only from golden-v1-frozen.json and are never edited here.
const fs=require('fs'),path=require('path');
const E=require('../../src/engine.js');
const G=require('./golden-v1-frozen.json');
const label=process.argv[2]||E.version;

// workbook title -> catalog id (names differ only in punctuation or season wording)
const ALIAS={'Loki S1':'loki','Loki S2':'loki2','Spider-Man (2002)':'sm1','Spider-Man 2 (2004)':'sm2','Spider-Man 3 (2007)':'sm3',
  'What If...? S1':'whatif','X-Men (2000)':'xm','X2':'x2','Fantastic Four (2005)':'ff05','Blade (1998)':'blade',
  'Marvel One-Shot: All Hail the King':'oneshot-not-in-catalog'};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const byT=new Map(Object.values(E.by).map(x=>[norm(x.t),x.id]));
const idOf=n=>ALIAS[n]||byT.get(norm(n))||null;
const list=s=>s?String(s).split(';').map(x=>x.trim()).filter(Boolean):[];
const name=id=>E.by[id]?E.by[id].t:id;

// Workbook level names map to the app's three levels.
const MODE={'Essentials':'ess','Crash course':'crash','Full context':'full'};
const out=[];
for(const g of G){
  if(g.type!=='List'){out.push({id:g.id,split:g.split,type:g.type,target:g.target});continue}
  const t=idOf(g.target);
  const req=list(g.req).map(idOf),perm=list(g.perm).map(idOf);
  const got=E.plan(t,{m:MODE[g.settings],o:'rel',tv:true,ext:true}).map(x=>x.id).filter(i=>i!==t);
  const dup=got.length!==new Set(got).size;
  const order=got.every((id,i)=>i===0||E.by[got[i-1]].d<=E.by[id].d);
  const tp=req.filter(i=>got.includes(i)),fn=req.filter(i=>!got.includes(i)),fp=got.filter(i=>!req.includes(i)&&!perm.includes(i)),neutral=got.filter(i=>perm.includes(i));
  out.push({id:g.id,split:g.split,type:g.type,target:g.target,settings:g.settings,got:got.map(name),
    tp:tp.length,fp:fp.length,fn:fn.length,fpTitles:fp.map(name),fnTitles:fn.map(name),neutral:neutral.map(name),
    gate:(!dup&&order)?'Pass':'Fail',dup,order});
}
const L=out.filter(r=>r.type==='List');
const P=r=>r.tp+r.fp?r.tp/(r.tp+r.fp):(r.fn?0:1),R=r=>r.tp+r.fn?r.tp/(r.tp+r.fn):1,F=r=>{const p=P(r),q=R(r);return p+q?2*p*q/(p+q):0};
const strict=r=>r.fp===0&&r.fn===0&&r.gate==='Pass';
const sum=xs=>({n:xs.length,pass:xs.filter(strict).length,meanF1:+(xs.reduce((a,r)=>a+F(r),0)/xs.length).toFixed(3),
  fp:xs.reduce((a,r)=>a+r.fp,0),fn:xs.reduce((a,r)=>a+r.fn,0)});
const res={label,engine:E.version,date:new Date().toISOString().slice(0,10),all:sum(L),dev:sum(L.filter(r=>r.split==='Development')),holdout:sum(L.filter(r=>r.split==='Holdout')),cases:out};
fs.writeFileSync(path.join(__dirname,`run-${label}.json`),JSON.stringify(res,null,1));
console.log(`${label}: list cases ${res.all.pass}/${res.all.n} strict pass, mean F1 ${res.all.meanF1}, FP ${res.all.fp}, FN ${res.all.fn}`);
console.log(`  dev ${res.dev.pass}/${res.dev.n} (F1 ${res.dev.meanF1})   holdout ${res.holdout.pass}/${res.holdout.n} (F1 ${res.holdout.meanF1})`);
for(const r of L)if(!strict(r))console.log(`  ${r.id} ${r.split.slice(0,3)} ${r.target}: +[${r.fpTitles.join('; ')}] -[${r.fnTitles.join('; ')}]${r.gate==='Fail'?' GATE FAIL':''}`);
