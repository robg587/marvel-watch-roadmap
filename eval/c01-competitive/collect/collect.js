// node collect.js <site> : collects every C01 case the site can express. Saves raw text, html-free JSON and a screenshot per case.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const {SLUG,URL,READY,parse}=require('./sites');const site=process.argv[2];
const CASES=require('../C01_CASES.json');const OUT=path.join(__dirname,'..','raw',site);fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const meta={site,executedAt:new Date().toISOString(),browser:'Chromium '+b.version(),viewport:'1280x1000'};const res=[];
 for(const c of CASES){
  if(!['List','Budget','Behavior'].includes(c.type))continue;
  if(['C21','C22','C25'].includes(c.id))continue; // budget and mobile handled by their own scripts
  const slug=SLUG[site][c.target];const r={id:c.id,target:c.target,site};
  if(!slug){r.status='not supported';r.reason='target not in catalog';res.push(r);console.log(c.id,r.status);continue}
  if(c.seen){r.status='pending-seen';res.push(r);continue}
  const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
  try{const t0=Date.now();await p.goto(URL[site](slug),{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForFunction(re=>{const t=document.body.innerText;return typeof re==='string'?t.includes(re):new RegExp(re,'i').test(t)},READY[site] instanceof RegExp?READY[site].source:READY[site],{timeout:20000}).catch(()=>{});
   r.msToListText=Date.now()-t0;await p.waitForTimeout(2500);
   r.url=p.url();r.text=await p.evaluate(()=>document.body.innerText);r.primary=parse[site](r.text);
   await p.screenshot({path:path.join(OUT,c.id+'.png'),fullPage:false});
   if(site==='nic'&&r.primary.found){for(const [lab,v] of [['must','Must watch'],['could','Could watch']]){
     const ok=await p.evaluate(v=>{const h=[...document.querySelectorAll('*')].find(e=>/^ADJUST WHAT COUNTS/i.test(e.innerText||'')&&e.children.length<3);
       const box=h?h.parentElement:document;const btn=[...box.querySelectorAll('button,label,[role=radio]')].find(e=>e.innerText.trim().startsWith(v));if(btn){btn.click();return true}return false},v);
     await p.waitForTimeout(1200);const tt=await p.evaluate(()=>document.body.innerText);r['variant_'+lab]={clicked:ok,parsed:parse.nic(tt)};}
     await p.evaluate(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].find(e=>e.innerText.trim().startsWith('Should watch'));b&&b.click()});}
   if(site==='loom'&&r.primary.found){const btn=p.getByText('SHOW BACKGROUND STEPS',{exact:true});if(await btn.count()){await btn.first().click();await p.waitForTimeout(1500);
     const tt=await p.evaluate(()=>document.body.innerText);const L=require('./sites').lines(tt);const i=L.indexOf('HIDE BACKGROUND STEPS');r.backgroundStepsText=i<0?null:L.slice(L.indexOf('WHAT TO WATCH FIRST'),L.indexOf('PARTICULARS')).join('\n')}}
   r.status='collected';
  }catch(e){r.status='error';r.error=String(e.message).slice(0,300)}
  fs.writeFileSync(path.join(OUT,c.id+'.txt'),r.text||'');delete r.text;res.push(r);await ctx.close();
  console.log(c.id,r.status,r.primary?r.primary.items.map(x=>x.title+'['+x.tier+']').join('; '):'');}
 fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify({meta,results:res},null,1));await b.close()})();
