// Our app: budget cases (C21, C22) through the "Plan my days" control, C25 mobile, and interaction counts. Frozen baseline file only.
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','..');const PAGE=path.join(__dirname,'..','baseline','app-8.1.0-beta.1.html');const OUT=path.join(__dirname,'..','raw','ours');
(async()=>{const b=await chromium.launch();const res={executedAt:new Date().toISOString(),page:'baseline/app-8.1.0-beta.1.html'};
 const ctxNew=async o=>{const c=await b.newContext(o||{viewport:{width:1280,height:1000}});await c.addInitScript({path:path.join(ROOT,'fakeclaude.js')});return c};
 for(const [id,target,mins] of [['C21','Avengers: Infinity War',480],['C22','Avengers: Doomsday',360]]){
  const c=await ctxNew();const p=await c.newPage();await p.goto('file://'+PAGE);await p.waitForTimeout(300);
  const tid=await p.evaluate(t=>Object.values(MCU.E.by).find(x=>x.t===t).id,target);
  await p.goto('file://'+PAGE+'#'+tid);await p.waitForTimeout(300);
  await p.evaluate(()=>{const d=document.getElementById('plan');d.hidden=false;d.open=true});const planHiddenByApp=await p.evaluate(()=>document.getElementById('plan').hidden);await p.fill('#p-days','1');await p.dispatchEvent('#p-days','change');await p.selectOption('#p-hpd',String(mins/60));await p.waitForTimeout(400);
  const r=await p.evaluate(()=>({psum:document.getElementById('psum').innerText,pout:document.getElementById('pout').innerText,summary:document.getElementById('rs').innerText,
    list:[...document.querySelectorAll('#road li.st:not(.goal) h3')].map(h=>h.innerText),prov:document.getElementById('prov').innerText,warn:document.getElementById('warn').innerText}));
  await p.screenshot({path:path.join(OUT,id+'-plan.png'),fullPage:false});res[id]={actions:['open title','open Plan my days','Days to watch = 1','Hours a day = '+mins/60],...r};await c.close();console.log(id,JSON.stringify(r).slice(0,700))}
 // C25 mobile + interaction path from landing: type in search, pick suggestion
 const c=await ctxNew({...devices['iPhone 15']});const p=await c.newPage();await p.goto('file://'+PAGE);await p.waitForTimeout(400);
 const acts=[];const inp=await p.$('#q, input[type=search], #search');const sel='#q';
 await p.screenshot({path:path.join(OUT,'C25-landing.png')});
 await p.fill(sel,'Thunderbolts');acts.push('type "Thunderbolts" in search');await p.waitForTimeout(400);
 const sug=await p.$('#sugg li button, #sugg li');await sug.click();acts.push('tap suggestion');await p.waitForTimeout(500);
 const m=await p.evaluate(()=>{const de=document.documentElement;const road=document.getElementById('road');let minF=99;road.querySelectorAll('*').forEach(e=>{if(e.offsetParent&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){minF=Math.min(minF,parseFloat(getComputedStyle(e).fontSize))}});
   return {overflowX:de.scrollWidth>de.clientWidth,scrollWidth:de.scrollWidth,clientWidth:de.clientWidth,listVisible:!!road.querySelector('li.st'),titles:[...road.querySelectorAll('li.st:not(.goal) h3')].map(h=>h.innerText),minFontPxInList:minF}});
 await p.screenshot({path:path.join(OUT,'C25.png')});res.C25={device:'iPhone 15 (Playwright profile)',searchSelector:sel,actions:acts,interactions:acts.length,...m};console.log('C25',JSON.stringify(res.C25));
 fs.writeFileSync(path.join(OUT,'extra-results.json'),JSON.stringify(res,null,1));await b.close()})();
