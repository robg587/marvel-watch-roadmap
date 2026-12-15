// Runs all 50 frozen benchmark cases through the real page, each case in a fresh browser profile.
// Run: node eval/benchmark/ui-bench.js <label> [page.html]
// Reads reference answers only from golden-v1-frozen.json and never edits them.
// List cases: open the target, choose the level, read the titles shown on the page, score them.
// Behavior cases: fixed checks written from the workbook's pass criteria (listed below with each case).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const G=require('./golden-v1-frozen.json');
const label=process.argv[2]||'ui',PAGE=path.resolve(process.argv[3]||path.join(__dirname,'..','..','index.html'));
const FAKE=path.join(__dirname,'..','..','fakeclaude.js');
const ALIAS={'Loki S1':'loki','Loki S2':'loki2','Spider-Man (2002)':'sm1','Spider-Man 2 (2004)':'sm2','Spider-Man 3 (2007)':'sm3',
  'What If...? S1':'whatif','X-Men (2000)':'xm','X2':'x2','Fantastic Four (2005)':'ff05','Blade (1998)':'blade',
  'Marvel One-Shot: All Hail the King':'oneshot-not-in-catalog'};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const list=s=>s?String(s).split(';').map(x=>x.trim()).filter(Boolean):[];

(async()=>{
  const b=await chromium.launch();
  const out=[];let catalog=null;
  for(const g of G){
    // isolated state: a new browser context per case, so no storage, settings or checks carry over
    const ctx=await b.newContext({viewport:{width:1200,height:900}});
    await ctx.addInitScript({path:FAKE});
    const p=await ctx.newPage();
    const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    if(!catalog){await p.goto('file://'+PAGE);await p.waitForTimeout(200);
      catalog=await p.evaluate(()=>Object.values(MCU.E.by).map(x=>({id:x.id,t:x.t,d:x.d,ty:x.ty,g:x.g})))}
    const byT=new Map(catalog.map(x=>[norm(x.t),x.id])),byId=new Map(catalog.map(x=>[x.id,x]));
    const idOf=n=>ALIAS[n]||byT.get(norm(n))||null;
    const tid=idOf(g.target);
    await p.goto('file://'+PAGE+'#'+tid);await p.waitForTimeout(200);
    const has=async s=>!!(await p.$(s));
    const level=async lv=>{
      const want={crash:['#m-crash','#m-ess'],ess:['#m-ess'],full:['#m-full','#m-all']}[lv];
      for(const s of want)if(await has(s)){await p.click(s);await p.waitForTimeout(120);return s}
      return null};
    const titles=()=>p.$$eval('#road li.st:not(.goal) h3',l=>l.map(x=>x.textContent));
    const ids=async()=>(await titles()).map(t=>byT.get(norm(t))||'?'+t);
    const text=s=>p.$eval(s,x=>x.innerText).catch(()=>'');
    const r={id:g.id,split:g.split,cat:g.cat,type:g.type,target:g.target,settings:g.settings};
    if(g.type==='List'){
      const lv=g.settings.startsWith('Crash')?'crash':g.settings.startsWith('Full')?'full':'ess';
      r.levelUsed=await level(lv);
      r.levelNote=lv==='crash'&&r.levelUsed!=='#m-crash'?'This build has no crash course level, so Essentials was used.':null;
      const got=(await ids()).filter(i=>i!==tid);
      const req=list(g.req).map(idOf),perm=list(g.perm).map(idOf);
      const dup=got.length!==new Set(got).size;
      const order=got.every((id,i)=>i===0||!byId.get(got[i-1])||!byId.get(id)||byId.get(got[i-1]).d<=byId.get(id).d);
      const tp=req.filter(i=>got.includes(i)),fn=req.filter(i=>!got.includes(i)),fp=got.filter(i=>!req.includes(i)&&!perm.includes(i));
      const nm=i=>byId.get(i)?byId.get(i).t:i;
      Object.assign(r,{got:got.map(nm),tp:tp.length,fp:fp.length,fn:fn.length,fpTitles:fp.map(nm),fnTitles:fn.map(nm),
        neutral:got.filter(i=>perm.includes(i)).map(nm),dup,order,gate:!dup&&order?'Pass':'Fail'});
      r.pass=r.fp===0&&r.fn===0&&r.gate==='Pass';
    }else{
      const c={};
      if(g.id==='MW-45'){ // ordering: First Avenger before The Avengers; all in ascending release order
        await level('ess');if(await has('#o-rel'))await p.click('#o-rel');await p.waitForTimeout(80);
        const t=await ids();c.capBeforeAvengers=t.indexOf('cap')>=0&&t.indexOf('cap')<t.indexOf('av');
        c.ascending=t.every((id,i)=>!i||byId.get(t[i-1]).d<=byId.get(id).d);r.got=t;
      }else if(g.id==='MW-46'){ // TV off: no series shown; WandaVision gap flagged, not hidden silently
        await level('ess');await p.uncheck('#f-tv');await p.waitForTimeout(100);
        const t=await ids();c.noSeries=t.every(i=>byId.get(i)&&byId.get(i).ty==='m');
        const w=await text('#warn');c.flagsWandaVision=w.includes('WandaVision');r.got=t;r.warning=w;
      }else if(g.id==='MW-47'){ // seen + hide: First Avenger hidden, Avengers stays, progress and time recomputed, nothing new added
        await level('ess');const t0=await ids(),tl0=await text('#tl'),pl0=await text('#pl');
        await p.check('#road input[data-w="cap"]');if(!(await p.isChecked('#f-seen')))await p.check('#f-seen');await p.waitForTimeout(120);
        const t1=await ids(),tl1=await text('#tl'),pl1=await text('#pl'),n1=await text('#n'),nl1=await text('#nl');
        c.firstAvengerHidden=!t1.includes('cap');c.avengersRemains=t1.includes('av');
        c.progressRecomputed=pl1!==pl0&&tl1!==tl0;c.noNewTitles=t1.every(i=>t0.includes(i));
        r.got=t1;r.before={titles:t0,progress:pl0,timeLeft:tl0};r.after={titles:t1,progress:pl1,timeLeft:tl1,counter:n1+' '+nl1};
        // R03 requirement 4, reported on its own and not part of the workbook's pass rule
        r.counterShowsLeftAndTotal=/left/i.test(nl1)&&/\bof\b/.test(nl1);
      }else if(g.id==='MW-48'){ // other universes off: no Raimi or Webb films; Homecoming and Far From Home stay; reduced context explained
        await level('full');await p.uncheck('#f-ext');await p.waitForTimeout(120);
        const t=await ids();c.noRaimiOrWebb=!['sm1','sm2','sm3','tasm','tasm2'].some(i=>t.includes(i));
        c.keepsHomecomingAndFFH=t.includes('hc')&&t.includes('ffh');
        const w=await text('#warn');c.explainsReducedContext=w.length>0;r.got=t;r.warning=w;
      }else{ // MW-49, MW-50: provisional; confirmed set apart from inference; released set apart from upcoming
        await level('ess');const page=await text('main'),t=await ids();
        c.saysProvisional=/provisional/i.test(page);
        c.separatesConfirmedFromInferred=/Confirmed:/.test(page)&&(/Inferred:/.test(page)||/Not known yet:/.test(page));
        if(g.id==='MW-50')c.marksUpcomingTitles=t.filter(i=>catalog.find(x=>x.id===i&&x.d>'2026-12-15')).length===0||/Not out yet/.test(await text('#road'));
        r.got=t;r.page=page.slice(0,1800);
      }
      r.checks=c;r.pass=Object.values(c).every(Boolean);
    }
    r.pageErrors=errs;out.push(r);
    await ctx.close();
  }
  await b.close();
  // metrics
  const L=out.filter(r=>r.type==='List');
  const P=r=>r.tp+r.fp?r.tp/(r.tp+r.fp):(r.fn?0:1),R=r=>r.tp+r.fn?r.tp/(r.tp+r.fn):1,F=r=>{const a=P(r),q=R(r);return a+q?2*a*q/(a+q):0};
  const agg=xs=>{const l=xs.filter(r=>r.type==='List');const tp=l.reduce((a,r)=>a+r.tp,0),fp=l.reduce((a,r)=>a+r.fp,0),fn=l.reduce((a,r)=>a+r.fn,0);
    const mp=tp+fp?tp/(tp+fp):1,mr=tp+fn?tp/(tp+fn):1;
    return {cases:xs.length,pass:xs.filter(r=>r.pass).length,strict:+(xs.filter(r=>r.pass).length/xs.length).toFixed(3),
      listCases:l.length,tp,fp,fn,microP:+mp.toFixed(3),microR:+mr.toFixed(3),microF1:+(mp+mr?2*mp*mr/(mp+mr):0).toFixed(3),
      meanF1:l.length?+(l.reduce((a,r)=>a+F(r),0)/l.length).toFixed(3):null}};
  const cats=[...new Set(out.map(r=>r.cat))];
  const res={label,page:path.basename(PAGE),date:new Date().toISOString().slice(0,10),
    all:agg(out),dev:agg(out.filter(r=>r.split==='Development')),holdout:agg(out.filter(r=>r.split==='Holdout')),
    byCat:Object.fromEntries(cats.map(c=>[c,agg(out.filter(r=>r.cat===c))])),cases:out.map(r=>({...r,f1:r.type==='List'?+F(r).toFixed(3):null}))};
  fs.writeFileSync(path.join(__dirname,`ui-${label}.json`),JSON.stringify(res,null,1));
  const a=res.all;
  console.log(`${label}: strict ${a.pass}/${a.cases} (${(a.strict*100).toFixed(0)}%), micro P ${a.microP} R ${a.microR} F1 ${a.microF1}, mean F1 ${a.meanF1}, FP ${a.fp}, FN ${a.fn}`);
  console.log(`  dev ${res.dev.pass}/${res.dev.cases}  holdout ${res.holdout.pass}/${res.holdout.cases}`);
  for(const r of out)if(!r.pass)console.log(`  FAIL ${r.id} ${r.target}`+(r.type==='List'?`: +[${r.fpTitles.join('; ')}] -[${r.fnTitles.join('; ')}]`:`: ${JSON.stringify(r.checks)}`));
  const pe=out.filter(r=>r.pageErrors.length);if(pe.length)console.log('  page errors in',pe.map(r=>r.id).join(' '));
})();
