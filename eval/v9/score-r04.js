// Scores the 16 R04 list cases (MW-51 to MW-66) against the current engine, using the evaluator's frozen key as
// copied into r04-key-extract.json. R04 is now a REGRESSION set: its results shaped v9, so this is not a blind score.
// Same scoring as the evaluator: permitted extras are neutral, an empty list that matches an empty key passes.
// Run: node eval/v9/score-r04.js <label>   writes eval/v9/run-R04-<label>.json
const fs=require('fs'),path=require('path');const E=require('../../src/engine.js');const K=require('./r04-key-extract.json');
const label=process.argv[2]||E.version;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');const byT=new Map(Object.values(E.by).map(x=>[norm(x.t),x.id]));
const ALIAS={'Spider-Man':'sm1','X-Men':'xm'};
const idOf=n=>ALIAS[n]||byT.get(norm(n))||(()=>{throw new Error('unknown title '+n)})();
const list=s=>!s||s==='None'?[]:String(s).split(';').map(x=>x.trim()).filter(Boolean).map(idOf);
const out=[];
for(const c of K.cases.filter(c=>c.type==='List')){
  const t=idOf(c.target),req=list(c.req),perm=list(c.perm);
  const got=E.plan(t,{m:'ess',o:'rel',tv:true,ext:true}).map(x=>x.id);
  const tp=req.filter(i=>got.includes(i)),fn=req.filter(i=>!got.includes(i)),fp=got.filter(i=>!req.includes(i)&&!perm.includes(i));
  const order=got.every((id,i)=>i===0||E.by[got[i-1]].d<=E.by[id].d);
  out.push({id:c.id,target:c.target,got:got.map(i=>E.by[i].t),tp:tp.length,fp:fp.length,fn:fn.length,fpTitles:fp.map(i=>E.by[i].t),fnTitles:fn.map(i=>E.by[i].t),pass:!fp.length&&!fn.length&&order,v8:c.v8_strict});
}
const s=k=>out.reduce((a,r)=>a+r[k],0),P=s('tp')/(s('tp')+s('fp')),R=s('tp')/(s('tp')+s('fn'));
const res={label,engine:E.version,note:'Regression score. R04 is no longer blind.',pass:out.filter(r=>r.pass).length,n:out.length,tp:s('tp'),fp:s('fp'),fn:s('fn'),microP:+P.toFixed(3),microR:+R.toFixed(3),cases:out};
fs.writeFileSync(path.join(__dirname,`run-R04-${label}.json`),JSON.stringify(res,null,1));
console.log(`${label}: R04 list cases ${res.pass}/${res.n}, TP ${res.tp} FP ${res.fp} FN ${res.fn}, micro P ${res.microP} R ${res.microR}`);
for(const r of out)if(!r.pass||r.v8!=='Pass')console.log(`  ${r.id} ${r.target}: ${r.pass?'pass':'FAIL'} (v8 ${r.v8}) +[${r.fpTitles.join('; ')}] -[${r.fnTitles.join('; ')}]`);
