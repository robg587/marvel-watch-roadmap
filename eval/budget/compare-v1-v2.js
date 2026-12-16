// Compares the v1 planner (commit 4168a06) with v2 over every title and preset. Writes compare-v1-v2.json.
// Run: node eval/budget/compare-v1-v2.js <path to v1 budget.js>
const fs=require('fs'),path=require('path');const E=require('../../src/engine.js'),B2=require('../../src/budget.js'),B1=require(path.resolve(process.argv[2]));
const PRE=[30,60,120,180,240,360,480,720,1440];let runs=0,same=0,onlyFiller=0,storyChanged=0;const ex=[];
for(const t of Object.keys(E.by))for(const mn of PRE){runs++;
  const a=B1.budgetPlan(E,t,{minutes:mn}),b=B2.budgetPlan(E,t,{minutes:mn});
  const ids=p=>[...p.watch,...p.key].map(x=>x.id+(p.key.includes(x)?'*':'')).sort();
  const st1=[...a.watch,...a.key].filter(x=>x.tier!=='full').map(x=>x.id).sort().join(),st2=[...b.watch,...b.key].filter(x=>x.tier!=='full').map(x=>x.id).sort().join();
  if(ids(a).join()===ids(b).join()){same++;continue}
  if(st1===st2){onlyFiller++;continue}
  storyChanged++;ex.push({target:t,minutes:mn,v1:[...a.watch,...a.key].map(x=>x.title+(x.tier==='full'?' (background)':'')),v2:[...b.watch,...b.key].map(x=>x.title+(x.tier==='full'?' (previous chapter)':'')),warnings:b.warnings});}
const out={runs,same,onlyBackgroundChanged:onlyFiller,storyPicksChanged:storyChanged,examples:ex};
fs.writeFileSync(path.join(__dirname,'compare-v1-v2.json'),JSON.stringify(out,null,1));
console.log(JSON.stringify({runs,same,onlyBackgroundChanged:onlyFiller,storyPicksChanged:storyChanged}));
