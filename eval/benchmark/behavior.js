// Runs the 6 behavior cases (MW-45 to MW-50) in the real page and saves what it saw.
// Used for R02 against the v7 build (it clicks v7's buttons). Superseded by ui-bench.js, kept to reproduce R02.
// Run: node eval/benchmark/behavior.js [label] [page]
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const label=process.argv[2]||'v7',PAGE=path.resolve(process.argv[3]||path.join(__dirname,'..','..','index.html'));
(async()=>{
  const b=await chromium.launch();let ctx,p;
  // a fresh browser profile per case, so no setting carries over from the last one
  const open=async h=>{if(ctx)await ctx.close();ctx=await b.newContext({viewport:{width:1200,height:900}});
    await ctx.addInitScript({path:path.join(__dirname,'..','..','fakeclaude.js')});p=await ctx.newPage();
    await p.goto('file://'+PAGE+'#'+h);await p.waitForTimeout(150)};
  const titles=()=>p.$$eval('#road li.st:not(.goal) h3',l=>l.map(x=>x.textContent));
  const text=s=>p.$eval(s,x=>x.innerText).catch(()=>'');
  const R={};
  // MW-45 release order for Winter Soldier
  await open('ws');await p.click('#m-ess');await p.click('#o-rel');
  { const t=await titles();const d=await p.evaluate(ts=>ts.map(t=>Object.values(MCU.E.by).find(x=>x.t===t).d),t);
    R['MW-45']={titles:t,dates:d,sorted:d.every((x,i)=>!i||d[i-1]<=x)}; }
  // MW-46 Multiverse of Madness, TV off
  await open('mom');await p.click('#m-ess');await p.uncheck('#f-tv');
  R['MW-46']={titles:await titles(),warning:await text('#warn'),hasWandaVision:(await titles()).includes('WandaVision')};
  // MW-47 mark First Avenger watched, hide seen (Winter Soldier)
  await open('ws');await p.click('#m-ess');
  const before={titles:await titles(),count:await text('#n'),progress:await text('#pl'),stats:await text('#n')+' titles, time left '+await text('#tl')};
  await p.check('#road input[data-w="cap"]');await p.check('#f-seen');await p.waitForTimeout(100);
  R['MW-47']={before,after:{titles:await titles(),count:await text('#n'),progress:await text('#pl'),stats:await text('#n')+' titles, time left '+await text('#tl')}};
  // MW-48 No Way Home, full context, other universes off
  await open('nwh');await p.click('#m-all');const allOn=await titles();await p.uncheck('#f-ext');
  R['MW-48']={withUniverses:allOn,titles:await titles(),warning:await text('#warn'),summary:await text('#rs')};
  // MW-49 and MW-50 unreleased
  for(const [id,h] of [['MW-49','doomsday'],['MW-50','sw']]){await open(h);await p.click('#m-ess');
    R[id]={titles:await titles(),summary:await text('#rs'),page:(await text('main')).slice(0,2500)}}
  fs.writeFileSync(path.join(__dirname,`behavior-${label}.json`),JSON.stringify(R,null,1));
  console.log(JSON.stringify(R,(k,v)=>k==='page'?undefined:v,1));
  await b.close();
})();
