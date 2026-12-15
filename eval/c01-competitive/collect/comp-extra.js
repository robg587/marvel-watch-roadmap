// Competitors: C20 seen marking (Loom, Nicolfo), C21/C22 evidence of any time input, C25 mobile, landing-to-list paths, and load timing (3 runs, 5 cases).
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const {SLUG,URL,READY,parse}=require('./sites');const RAW=path.join(__dirname,'..','raw');
const save=(site,name,obj)=>fs.writeFileSync(path.join(RAW,site,name),typeof obj==='string'?obj:JSON.stringify(obj,null,1));
const quiet=async p=>{await p.waitForTimeout(2500)};
(async()=>{const b=await chromium.launch();const out={executedAt:new Date().toISOString()};
 const SEEN=['The Avengers','Avengers: Age of Ultron','Captain America: Civil War'];
 const extraSlug={loom:{'The Avengers':'the-avengers-2012','Avengers: Age of Ultron':'avengers-age-of-ultron-2015','Captain America: Civil War':'captain-america-civil-war-2016'},
                  nic:{'The Avengers':'the-avengers','Avengers: Age of Ultron':'avengers-age-of-ultron','Captain America: Civil War':'captain-america-civil-war'}};
 // C20
 for(const site of ['loom','nic']){const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();const acts=[];
  for(const t of SEEN){await p.goto(URL[site](extraSlug[site][t]),{waitUntil:'domcontentloaded'});await quiet(p);
   const loc=site==='loom'?p.getByRole('button',{name:/^Seen$/}).first():p.getByRole('button',{name:/^Mark as watched$/}).first();
   if(await loc.count()){await loc.click();acts.push('mark seen: '+t);await p.waitForTimeout(800)}else acts.push('NO seen control found on '+t)}
  await p.goto(URL[site](SLUG[site]['Avengers: Infinity War']),{waitUntil:'domcontentloaded'});await quiet(p);
  const txt=await p.evaluate(()=>document.body.innerText);save(site,'C20.txt',txt);await p.screenshot({path:path.join(RAW,site,'C20.png')});
  out[site+'_C20']={actions:acts,primary:parse[site](txt)};console.log(site,'C20',acts.join(' | '),'=>',out[site+'_C20'].primary.items.map(x=>x.title+'['+x.tier+']').join('; '));await ctx.close()}
 // Companion: C20 requires sign-in (record the prompt), Doomsday prep page for C22/C23
 {const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
  await p.goto('https://marvel.martinkova.dev/en/titles/the-avengers',{waitUntil:'domcontentloaded'});await quiet(p);
  out.comp_C20={note:'Tracking control text',evidence:(await p.evaluate(()=>document.body.innerText)).split('\n').filter(l=>/sign in|track|watched/i.test(l)).slice(0,6)};
  await p.goto('https://marvel.martinkova.dev/en/prep/avengers-doomsday',{waitUntil:'domcontentloaded'});await quiet(p);
  save('comp','C22-prep.txt',await p.evaluate(()=>document.body.innerText));await p.screenshot({path:path.join(RAW,'comp','C22-prep.png'),fullPage:true});
  for(const lv of ['Minimum','Recommended','Complete']){const l=p.getByText(lv,{exact:true}).first();if(await l.count()){await l.click();await p.waitForTimeout(1200);save('comp','C22-prep-'+lv+'.txt',await p.evaluate(()=>document.body.innerText))}}
  await ctx.close()}
 // Time-input evidence for Loom and Nicolfo (search rendered text for time controls)
 for(const site of ['loom','nic','comp']){const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
  await p.goto(URL[site](SLUG[site]['Avengers: Doomsday']),{waitUntil:'domcontentloaded'});await quiet(p);
  const t=await p.evaluate(()=>({text:document.body.innerText,inputs:[...document.querySelectorAll('input,select')].filter(e=>e.offsetParent).map(e=>(e.type||e.tagName)+':'+(e.getAttribute('aria-label')||e.name||e.placeholder||''))}));
  save(site,'C22.txt',t.text);await p.screenshot({path:path.join(RAW,site,'C22.png')});
  out[site+'_C22']={inputs:t.inputs,timeLines:t.text.split('\n').filter(l=>/\b(hours?|h \d+|minutes|time|left in)\b/i.test(l)).slice(0,10),primary:parse[site](t.text)};await ctx.close()}
 // C25 mobile: direct target page measurements + landing path
 const PATHS={
  loom:async p=>{const a=[];await p.goto('https://loom-timeline.specy.app/',{waitUntil:'domcontentloaded'});await quiet(p);
    const s=p.getByText(/^Search$/).first();await s.click();a.push('tap Search');await p.keyboard.type('Thunderbolts');a.push('type "Thunderbolts"');await p.waitForTimeout(1200);await p.keyboard.press('Enter');a.push('press Enter / open result');await p.waitForTimeout(3000);return a},
  comp:async p=>{const a=[];await p.goto('https://marvel.martinkova.dev/en',{waitUntil:'domcontentloaded'});await quiet(p);
    const tl=p.getByRole('link',{name:/Browse the timeline/i}).first();await tl.click();a.push('tap Browse the timeline');await quiet(p);
    const t=p.getByRole('link',{name:/Thunderbolts\*/}).first();await t.scrollIntoViewIfNeeded();a.push('scroll to Thunderbolts*');await t.click();a.push('tap Thunderbolts*');await quiet(p);return a},
  nic:async p=>{const a=[];await p.goto('https://marvel.nicolfo.it/en',{waitUntil:'domcontentloaded'});await quiet(p);
    const t=p.locator('a[href="/en/title/thunderbolts"]').first();await t.scrollIntoViewIfNeeded();a.push('scroll to Thunderbolts*');await t.click();a.push('tap Thunderbolts*');await quiet(p);return a}};
 for(const site of ['loom','comp','nic']){const ctx=await b.newContext({...devices['iPhone 15']});const p=await ctx.newPage();let acts=[],err=null;
  try{acts=await PATHS[site](p)}catch(e){err=String(e.message).slice(0,200)}
  const reached=await p.evaluate(r=>new RegExp(r,'i').test(document.body.innerText),READY[site] instanceof RegExp?READY[site].source:READY[site]);const urlAfterPath=p.url();
  await p.goto(URL[site](SLUG[site]['Thunderbolts*']),{waitUntil:'domcontentloaded'});await quiet(p);
  const m=await p.evaluate(()=>{const de=document.documentElement;let minF=99,small=[];document.querySelectorAll('body *').forEach(e=>{if(e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)){const f=parseFloat(getComputedStyle(e).fontSize);if(f<minF)minF=f;if(f<12&&small.length<5)small.push(f+'px: '+e.textContent.trim().slice(0,40))}});
    return {overflowX:de.scrollWidth>de.clientWidth+1,scrollWidth:de.scrollWidth,clientWidth:de.clientWidth,minFontPxPage:minF,under12px:small}});
  const txt=await p.evaluate(()=>document.body.innerText);await p.screenshot({path:path.join(RAW,site,'C25.png')});
  out[site+'_C25']={device:'iPhone 15 (Playwright profile)',pathActions:acts,interactions:acts.filter(x=>!x.startsWith('scroll')).length,scrolls:acts.filter(x=>x.startsWith('scroll')).length,pathError:err,listReachedByPath:reached,urlAfterPath,
   ...m,listOnPage:parse[site](txt).items.length};console.log(site,'C25',JSON.stringify(out[site+'_C25']))}
 // timing: 3 runs x 5 cases, fresh context each, desktop
 const TC=['Captain America: The Winter Soldier','Thunderbolts*','Avengers: Infinity War','Spider-Man: No Way Home','Doctor Strange in the Multiverse of Madness'];
 out.timing={};for(const site of ['loom','comp','nic']){out.timing[site]=[];for(const t of TC)for(let i=0;i<3;i++){const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
   const t0=Date.now();await p.goto(URL[site](SLUG[site][t]),{waitUntil:'domcontentloaded'});
   const ok=await p.waitForFunction(re=>new RegExp(re,'i').test(document.body.innerText),READY[site] instanceof RegExp?READY[site].source:READY[site],{timeout:20000}).then(()=>true).catch(()=>false);
   out.timing[site].push({target:t,run:i+1,ms:ok?Date.now()-t0:null});await ctx.close()}}
 fs.writeFileSync(path.join(RAW,'competitor-extra-results.json'),JSON.stringify(out,null,1));console.log('timing',JSON.stringify(out.timing).slice(0,300));await b.close()})();
