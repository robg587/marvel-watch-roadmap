// B1/B4 acceptance checks for engine v9 (continuity lines). Run: node eval/v9/acceptance.js
const E=require('../../src/engine.js');let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const ids=Object.keys(E.by),lv=['crash','ess','full'];
// 1. No title from a line the target can't see is Crash course or Essentials unless a written story link puts it there
for(const t of ids)for(const m of lv)for(const tv of [true,false])for(const ext of [true,false])
  for(const x of E.plan(t,{m,tv,ext}))if(x.kind!=='hlp'&&!E.sameLine(x,E.by[t]))ok(E.by[t].e.includes(x.id)||x.kind==='bg','unseen line in '+m+' '+t+': '+x.id);
// 2. Named cases (B4): Apocalypse and Dark Phoenix keep no original-timeline film in Essentials
const ess=t=>E.plan(t,{m:'ess'}).map(x=>x.id);
for(const t of ['apo','dph'])ok(!ess(t).some(i=>['xm','x2','xm3'].includes(i)),'B4 '+t+' '+ess(t));
// 3. The bridge stays a bridge: Days of Future Past still needs both timelines (R03 MW-43)
ok(['xm','x2','xm3','fc'].every(i=>ess('dofp').includes(i)),'DOFP keeps both timelines: '+ess('dofp'));
// 4. Original-timeline sequels are unchanged
ok(ess('xm3').join()==='xm,x2','Last Stand: '+ess('xm3'));ok(ess('x2').join()==='xm','X2: '+ess('x2'));
// 5. Left-out titles move to Full context with a reason, never vanish
for(const t of ['apo','dph']){const f=E.plan(t,{m:'full'});for(const i of ['xm','x2','xm3']){const x=f.find(y=>y.id===i);ok(x&&x.kind==='hlp'&&x.basis==='cont'&&/Helpful background/.test(x.reason),'full keeps '+i+' for '+t)}}
// 6. A prequel doesn't need the films set after it
ok(ess('fc').length===0,'First Class needs nothing: '+ess('fc'));
// 7. Titles with no line are untouched by the rule
ok(ids.filter(i=>!E.LINE[i]).every(i=>E.plan(i,{m:'ess'}).every(x=>E.sameLine(x,E.by[i]))),'unlined titles never filtered');
// 8. Every line named in LINE is defined in SEES, and every LINE id exists
ok(Object.values(E.LINE).every(l=>l in E.SEES)&&Object.keys(E.LINE).every(i=>E.by[i]),'line table is consistent');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
