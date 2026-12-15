// Public site checks (docs/, built by build-public.js). Serves docs/ over HTTP and checks:
// no outside requests, no platform features, same lists as the beta, link-carried settings, title pages, phones.
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'docs');let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const TYPES={'.html':'text/html','.xml':'application/xml','.txt':'text/plain','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let f=path.join(D,decodeURIComponent(q.url.split(/[?#]/)[0]));if(!f.startsWith(D)){r.writeHead(403);return r.end()}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)){r.writeHead(404,{'content-type':'text/html'});return r.end(fs.readFileSync(path.join(D,'404.html')))}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
(async()=>{
await new Promise(res=>srv.listen(0,'127.0.0.1',res));const U=`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch();
const cx=await b.newContext();await cx.addInitScript(()=>{window.__TODAY='2026-12-15T12:00:00'});
const p=await cx.newPage();const errs=[],outside=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
cx.on('request',r=>{if(!r.url().startsWith(U))outside.push(r.url())});
await p.goto(U+'#thun');await p.waitForTimeout(400);
ok((await p.textContent('h1'))==='Marvel watch roadmap','planner loads');
for(const id of ['lab','ask','votes','group','fb'])ok(await p.locator('#'+id).count()===0,'removed: #'+id);
ok(/Public site [0-9.a-z-]+.*engine v9/.test(await p.textContent('#ver')),'version line');
ok(await p.evaluate(()=>typeof window.claude==='undefined'),'no platform bridge expected');
ok(/no cookies, no analytics/.test(await p.textContent('footer')),'privacy line');
ok(await p.locator('a[href="feedback.html"]').count()>=1&&await p.locator('a[href="about.html#issues"]').count()===1,'feedback and known-issues links');
// same lists as the beta's engine for every title and level, default filters
const same=await p.evaluate(()=>{const M=window.MCU;let n=0,bad=[];for(const id of Object.keys(M.by))for(const m of ['crash','ess','full']){n++;
  const a=M.plan(id,{m,o:'rel',tv:true,ext:true,hide:false,w:{}}).map(x=>x.id).join(),e=M.E.plan(id,{m,o:'rel',tv:true,ext:true,hide:false,w:{},key:true}).filter(x=>x.kind!=='bg').map(x=>x.id).join();if(a!==e)bad.push(id+m)}return {n,bad}});
ok(same.n===285&&!same.bad.length,'lists match the engine: '+same.bad.slice(0,3));
// interactions
await p.click('#m-crash');await p.waitForTimeout(60);ok(p.url().endsWith('#thun&m=crash'),'address bar carries a changed setting, got '+p.url());
await p.uncheck('#f-tv');await p.waitForTimeout(60);ok(/&tv=0/.test(p.url()),'tv off in the link');
await p.check('#f-tv');await p.click('#m-ess');await p.waitForTimeout(60);ok(p.url().endsWith('#thun'),'defaults leave a clean link');
await p.locator('.st input[type=checkbox]').first().check();await p.waitForTimeout(60);ok(!/[&#]w=|seen/.test(p.url()),'seen marks stay out of the link');
// a shared link opens with its settings even over saved ones
const p2=await cx.newPage();await p2.goto(U+'#doomsday&m=full&o=story&tv=0&ext=0&key=0');await p2.waitForTimeout(300);
ok(await p2.getAttribute('#m-full','aria-pressed')==='true'&&await p2.getAttribute('#o-story','aria-pressed')==='true','link sets level and order');
ok(!(await p2.isChecked('#f-tv'))&&!(await p2.isChecked('#f-ext'))&&!(await p2.isChecked('#f-key')),'link sets filters');
await p2.goto(U+'#doomsday&m=evil&tv=2');await p2.waitForTimeout(200);ok((await p2.textContent('h1'))==='Marvel watch roadmap'&&!errs.length,'bad link values are ignored');
await p2.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('blocked'))}})});
await p2.click('#link');await p2.waitForTimeout(80);const cp=await p2.$eval('#cpbox',x=>x.value);
ok(/#doomsday&m=\w+&o=\w+&tv=[01]&ext=[01]&key=[01]$/.test(cp),'copied link spells out every setting: '+cp);
await p2.click('#copy');await p2.waitForTimeout(80);ok(await p2.$eval('#cpbox',x=>!x.hidden&&x.value.includes('1.')),'copy list fallback');
await p2.close();
// plan my days, tv-off opt-in still work
await p.evaluate(()=>{location.hash='doomsday'});await p.waitForTimeout(150);
await p.evaluate(()=>{const d=document.getElementById('plan');d.open=true});await p.fill('#p-days','4');await p.waitForTimeout(80);
ok(await p.locator('#pout ol.days li').count()>0,'day plan renders');
await p.uncheck('#f-tv');await p.waitForTimeout(80);ok(await p.locator('#bgadd').count()===1,'background opt-in present');await p.check('#f-tv');
await p.evaluate(()=>{document.getElementById('fit').open=true});await p.selectOption('#f-min','240');await p.waitForTimeout(100);ok(/^4 hours: \d+ title/.test(await p.textContent('#fsum')),'fit panel works on the public site');
// static pages
const t=await cx.newPage();t.on('pageerror',e=>errs.push(e.message));
await t.goto(U+'t/thun/');ok((await t.textContent('h1'))==='What to watch before Thunderbolts*','title page');
ok(/Black Widow/.test(await t.textContent('ol.l'))&&/Falcon and the Winter Soldier/.test(await t.textContent('ol.l')),'title page lists essentials');
await t.click('a.cta');await t.waitForTimeout(300);ok(t.url().endsWith('/#thun')&&(await t.textContent('#rt'))==='Before Thunderbolts*','title page opens planner');
await t.goto(U+'t/doomsday/');ok(/Provisional/.test(await t.textContent('body')),'unreleased title page says provisional');
await t.goto(U+'titles.html');const nLinks=await t.locator('ul.t a').count();ok(nLinks===95,'title index lists 95, got '+nLinks);
let broken=0;for(const h of await t.$$eval('ul.t a',a=>a.map(x=>x.href))){const r=await (await cx.request.get(h)).status();if(r!==200)broken++}ok(!broken,'title links resolve, broken '+broken);
await t.goto(U+'about.html');ok(/Known issues/.test(await t.textContent('#issues'))&&!/more accurate than/.test((await t.textContent('body')).replace("I don't claim it is more accurate than","")),'about page, no accuracy claim');
await t.goto(U+'feedback.html');await t.check('input[name=q4][value="Very"]');await t.fill('#q8','A time limit');
await t.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('blocked'))}})});
await t.click('#go');await t.waitForTimeout(80);const fo=await t.$eval('#out',x=>x.value);ok(/Very/.test(fo)&&/A time limit/.test(fo)&&!/Which movie/.test(fo),'feedback copies only answered questions');
ok(/This page sends nothing/.test(await t.textContent('body')),'feedback says nothing is sent');
await t.goto(U+'nope/');ok(/Page not found/.test(await t.textContent('h1')),'404 page');
const sm=fs.readFileSync(path.join(D,'sitemap.xml'),'utf8');ok((sm.match(/<loc>/g)||[]).length===99,'sitemap has 99 URLs');
// source checks
const all=fs.readdirSync(D,{recursive:true}).filter(f=>f.endsWith('.html')).map(f=>fs.readFileSync(path.join(D,f),'utf8')).join('\n');
ok(!/window\.claude|claude\.use|googleapis|gstatic|@gmail|localhost/.test(all),'no platform calls, outside font hosts or private strings in pages');
ok((all.match(/Content-Security-Policy/g)||[]).length===100,'every page has the CSP');
// phones: no sideways scroll, tap targets
for(const [name,dev] of [['iPhone SE',{viewport:{width:320,height:640}}],['iPhone 13',devices['iPhone 13']],['Pixel 7',devices['Pixel 7']]]){
  const m=await b.newContext(dev);const q=await m.newPage();q.on('pageerror',e=>errs.push(e.message));
  for(const u of ['#doomsday','t/doomsday/','titles.html','about.html','feedback.html']){await q.goto(U+u);await q.waitForTimeout(200);
    const ov=await q.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);ok(ov<=0,`${name} ${u} no sideways scroll (${ov}px)`)}
  await m.close()}
ok(!errs.length,'no page errors: '+errs.slice(0,3).join(' | '));
ok(!outside.length,'no requests to other hosts: '+outside.slice(0,3).join(' '));
await b.close();srv.close();console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
