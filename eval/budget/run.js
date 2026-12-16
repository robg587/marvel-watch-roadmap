// Runs the frozen time budget cases (T-CASES.json) and the design's properties against src/budget.js.
// Run: node eval/budget/run.js   writes eval/budget/results-v2.json (results-v0.json and results.json are the earlier runs, kept as they were)
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const E=require('../../src/engine.js'),B=require('../../src/budget.js');
const CF=path.join(__dirname,'T-CASES.json'),frozen=fs.readFileSync(path.join(__dirname,'FROZEN.sha256'),'utf8').split(' ')[0];
const sha=crypto.createHash('sha256').update(fs.readFileSync(CF)).digest('hex');
let pass=0,fail=0;const fails=[];const ok=(c,m)=>{if(c)pass++;else{fail++;fails.push(m);console.log('FAIL',m)}};
ok(sha===frozen,'cases unchanged since freeze');
const C=JSON.parse(fs.readFileSync(CF,'utf8'));
const spoil=/\b(dies|died|death of|killed|snap(ped)?|sacrific|turns out|reveal(s|ed) (that|his|her)|is dead)\b/i;
const ids=p=>[...p.watch,...p.key].map(x=>x.id);
const caseRes=[];
for(const c of C.cases){
  const seen=Object.fromEntries((c.seen||[]).map(i=>[i,1]));
  const p=B.budgetPlan(E,c.target,{minutes:c.budget,...C.defaults,seen});const got=ids(p);const r=[];
  const chk=(cond,m)=>{r.push([m,!!cond]);ok(cond,`${c.id} ${m} (got ${got.join(',')})`)};
  chk(p.used<=c.budget,'within budget');
  for(const i of c.mustInclude||[])chk(got.includes(i),'includes '+i);
  for(const i of c.mustExclude||[])chk(!got.includes(i),'excludes '+i);
  if(c.exactlyOneOf)chk(c.exactlyOneOf.filter(i=>got.includes(i)).length===1,'exactly one of '+c.exactlyOneOf);
  if(c.maxItems!=null)chk(got.length<=c.maxItems,'at most '+c.maxItems+' items');
  for(const i of c.fullSeason||[])chk(p.watch.some(x=>x.id===i),i+' as a full season');
  chk(p.essentialsFit===!c.saysEssentialsDontFit,'essentials-fit flag');
  caseRes.push({id:c.id,target:c.target,budget:c.budget,watch:p.watch.map(x=>x.title),key:p.key.map(x=>x.title+' ('+x.keyEpisodes+' key episodes)'),notFit:p.notFit.map(x=>x.title),optional:p.optional.map(x=>x.title),warnings:p.warnings,used:p.used,left:p.left,essentialsMinutes:p.essentialsMinutes,checks:r});
}
// properties over every title and preset
const PRE=[30,120,360,720,1440],T=Object.keys(E.by),W=B.W;let n=0;
// titles in a next-chapter link: P2 doesn't apply to them, since swapping one can mean swapping its chapter too (P8 covers them)
const linked=new Set();for(const t of T)for(const d of B.prevChapters(E,E.by[t])){linked.add(t);linked.add(d)}
for(const t of T){let last=-1;for(const mn of PRE)for(const tv of [true,false])for(const ext of [true,false]){
  const o={minutes:mn,tv,ext};const p=B.budgetPlan(E,t,o);n++;
  ok(p.used<=mn,`P1 ${t} ${mn}`);
  const chosen=[...p.watch,...p.key],free=mn-p.used;
  for(const d of p.notFit.filter(s=>(s.tier==='direct'||s.tier==='crash')&&!s.guess&&!linked.has(s.id)))for(const c of chosen.filter(c=>W[c.tier]<W[d.tier]&&!linked.has(c.id)))ok(d.min>free+c.min,`P2 ${t} ${mn}: ${c.title} chosen over ${d.title}`);
  if(tv&&ext){ok(p.value>=last,`P3 ${t} ${mn}`);last=p.value}
  ok(p.notFit.every(s=>s.reason&&!spoil.test(s.reason))&&p.warnings.every(w=>!spoil.test(w)),`P4 ${t} ${mn}`);
  // P8: every context pick (tier ess) has its previous chapter in the plan, when that chapter is in the full list,
  // passes the filters and isn't seen. Direct lead-ins may stand alone, with a warning (checked too).
  const got=new Set(chosen.map(c=>c.id)),fullIds=new Set(E.plan(t,{m:'full',o:'rel',tv,ext}).filter(x=>x.kind!=='bg'&&(tv||x.ty==='m')&&(ext||x.st==='M')).map(x=>x.id));
  for(const c of chosen)for(const d of B.prevChapters(E,E.by[c.id]).filter(d=>fullIds.has(d)))
    if(c.tier==='ess')ok(got.has(d),`P8 ${t} ${mn}: ${c.title} without ${E.by[d].t}`);
    else if(c.tier!=='full'&&!got.has(d))ok(p.warnings.some(w=>w.startsWith(c.title+' follows')),`P8 warning ${t} ${mn}: ${c.title} without ${E.by[d].t}`);
  // P9: no background filler. A background title is in the plan only as a story pick's previous chapter
  for(const c of chosen.filter(c=>c.tier==='full'))ok(c.previousChapterFor.length>0,`P9 ${t} ${mn}: ${c.title} added as filler`);
  // P10: time left is honest, and every optional title fits in it and isn't already in the plan
  ok(p.left===mn-p.used&&p.optional.every(o=>o.min<=p.left&&!got.has(o.id)),`P10 ${t} ${mn}`);
  ok(JSON.stringify(B.budgetPlan(E,t,o))===JSON.stringify(p),`P5 ${t} ${mn}`);
  // P6: the naive cut, Essentials in release order until the next one doesn't fit. It follows the same next-chapter rule
  // as the planner (a context title brings its previous chapter, which counts 1), so the comparison is like for like.
  const ess=E.plan(t,{m:'ess',tv,ext}).filter(x=>x.kind!=='bg'&&(tv||x.ty==='m')&&(ext||x.st==='M'));let left=mn,naive=0;const took=new Set();
  const cr=new Set(E.crashPicks(t)),fl=new Set(E.plan(t,{m:'full',o:'rel',tv,ext}).filter(x=>x.kind!=='bg'&&(tv||x.ty==='m')&&(ext||x.st==='M')).map(x=>x.id));
  for(const x of ess){const tier=cr.has(x.id)?'crash':E.by[t].e.includes(x.id)?'direct':'ess';
    const ch=tier==='ess'?B.prevChapters(E,x).filter(d=>fl.has(d)&&!took.has(d)&&!ess.some(e=>e.id===d)):[];
    const mm=E.mins(x,true)+ch.reduce((a,d)=>a+E.mins(E.by[d],false),0);if(mm>left)break;left-=mm;took.add(x.id);ch.forEach(d=>took.add(d));
    naive+=W[tier]*10/(x.prov&&x.prov[0]!=='confirmed'?2:1)*(E.KE[x.id]&&E.mins(x,true)<E.mins(x,false)?0.8:1)+ch.length}
  ok(p.value>=Math.floor(naive)-1,`P6 ${t} ${mn}: ${p.value} < naive ${naive}`);
  ok(chosen.every(c=>(tv||E.by[c.id].ty==='m')&&(ext||E.by[c.id].st==='M')),`P7 filters ${t} ${mn}`);
}}
// P7 seen
{const p=B.budgetPlan(E,'eg',{minutes:1440,seen:{iw:1,av:1}});ok(!ids(p).includes('iw')&&!ids(p).includes('av'),'P7 seen titles never appear')}
// timing
const t0=Date.now();for(const t of T)B.budgetPlan(E,t,{minutes:2880});const ms=Date.now()-t0;ok(ms<5000,'all titles at 48 h in under 5 s, took '+ms+' ms');
fs.writeFileSync(path.join(__dirname,'results-v2.json'),JSON.stringify({casesSha256:sha,engine:E.version,cases:caseRes,propertyRuns:n,pass,fail,fails,msAllTitles48h:ms},null,1));
console.log(`cases ${caseRes.filter(c=>c.checks.every(x=>x[1])).length}/${caseRes.length}, property runs ${n}, checks ${pass} passed, ${fail} failed, ${ms} ms for all titles at 48 h`);
process.exit(fail?1:0);
