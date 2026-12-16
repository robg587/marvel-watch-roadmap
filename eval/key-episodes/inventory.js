// Key-episode inventory. Ranks series without a key-episode guide by how often film lists need them,
// then measures how much a guide could change time-budget plans. No episode is picked here.
// Run: node eval/key-episodes/inventory.js   writes inventory.json
const fs=require('fs'),path=require('path');const E=require('../../src/engine.js'),B=require('../../src/budget.js');
const T=Object.values(E.by),films=T.filter(x=>x.ty==='m'),series=T.filter(x=>x.ty!=='m');
const today=new Date().toISOString().slice(0,10);
const lists={};for(const f of films){const o={o:'rel',tv:true,ext:true};
  lists[f.id]={crash:new Set(E.crashPicks(f.id)),ess:new Set(E.plan(f.id,{...o,m:'ess'}).filter(x=>x.kind!=='bg').map(x=>x.id)),full:new Set(E.plan(f.id,{...o,m:'full'}).filter(x=>x.kind!=='bg').map(x=>x.id))}}
const PRE=[120,240,360,480,720];
// how often a series is left out of a budget plan only because of its length: it's in "didn't fit", and a cut-down
// version at the given share of its runtime would have gone in. The share is a what-if, not a real guide.
function whatIf(s,share){let changed=0,runs=0;const KE0=E.KE[s.id];const full=E.mins(s,false);
  for(const f of films){if(!lists[f.id].ess.has(s.id))continue;for(const m of PRE){runs++;
    const before=B.budgetPlan(E,f.id,{minutes:m});if([...before.watch,...before.key].some(x=>x.id===s.id))continue;
    // a stand-in guide: n episodes whose total time is share of the series. Removed straight after.
    E.KE[s.id]={n:Math.max(1,Math.round(s.len*share)),l:[]};const origMins=E.mins;
    E.mins=(x,k)=>x.id===s.id&&k?Math.round(full*share):origMins(x,k);
    const after=B.budgetPlan(E,f.id,{minutes:m});E.mins=origMins;if(KE0)E.KE[s.id]=KE0;else delete E.KE[s.id];
    if([...after.watch,...after.key].some(x=>x.id===s.id))changed++}}
  return {plansWhereNeeded:runs,wouldNowFit:changed}}
const rows=series.map(s=>{const inCrash=films.filter(f=>lists[f.id].crash.has(s.id)).map(f=>f.id),inEss=films.filter(f=>lists[f.id].ess.has(s.id)).map(f=>f.id),
  inFull=films.filter(f=>lists[f.id].full.has(s.id)).map(f=>f.id);
  const why=[...new Set(inEss.map(f=>E.WHY[f+'>'+s.id]).filter(Boolean))];
  return {id:s.id,title:s.t,episodes:s.len,minutes:E.mins(s,false),hasGuide:!!E.KE[s.id],released:s.d<=today,
    filmCrashLists:inCrash.length,filmEssentialsLists:inEss.length,filmFullLists:inFull.length,essentialsFor:inEss.map(f=>E.by[f].t),
    distinctWrittenReasons:why.length,
    whatIf30:E.KE[s.id]?null:whatIf(s,0.3),whatIf50:E.KE[s.id]?null:whatIf(s,0.5)}});
rows.sort((a,b)=>b.filmEssentialsLists-a.filmEssentialsLists||b.filmCrashLists-a.filmCrashLists||b.minutes-a.minutes);
const out={note:'Counts use the engine on this branch. "whatIf" is a sensitivity test with a stand-in guide at 30% or 50% of the runtime. No episodes were chosen. It shows where a guide could matter, not what it should contain.',
  engine:E.version,films:films.length,series:series.length,withGuide:series.filter(s=>E.KE[s.id]).map(s=>s.t),presetsMinutes:PRE,rows};
fs.writeFileSync(path.join(__dirname,'inventory.json'),JSON.stringify(out,null,1));
console.log('series',series.length,'with guide',out.withGuide.length);
for(const r of rows)console.log([r.hasGuide?'GUIDE':'     ',r.id.padEnd(8),String(r.episodes).padStart(3),String(r.minutes).padStart(5),'crash',r.filmCrashLists,'ess',r.filmEssentialsLists,'full',r.filmFullLists,'reasons',r.distinctWrittenReasons,
  r.whatIf30?`w30 ${r.whatIf30.wouldNowFit}/${r.whatIf30.plansWhereNeeded} w50 ${r.whatIf50.wouldNowFit}/${r.whatIf50.plansWhereNeeded}`:'',r.released?'':'(unreleased)'].join(' '));
