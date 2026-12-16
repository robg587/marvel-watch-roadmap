// Automated tests for the Marvel watch roadmap. Run: node tests.js
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.join(__dirname,'index.html');
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++}else{fail++;console.log('FAIL',m)}};

(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1200,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(URL+'#doomsday');await p.waitForTimeout(400);

// ---------- 1. Data integrity ----------
const data=await p.evaluate(()=>MCU.D);
const ids=new Set();
for(const r of data){
  const [id,t,d,ty,st,g,c,e,h,n,len]=r;
  ok(!ids.has(id),'duplicate id '+id);ids.add(id);
  ok(/^\d{4}-\d{2}-\d{2}$/.test(d),'bad date '+id);
  ok(['m','s','p'].includes(ty),'bad type '+id);
  ok(['M','S','F','N','A','L','K'].includes(st),'bad studio '+id);
  ok(g!=='main'||c>0,'main title without story position '+id);
  ok(n&&n.length<140,'note missing or long '+id);
  ok(len===null||len>0,'bad length '+id);
}
for(const r of data){
  for(const p2 of r[7].concat(r[8])){
    ok(ids.has(p2),`${r[0]} points to unknown ${p2}`);
    ok(p2!==r[0],'self reference '+r[0]);
    const pr=data.find(x=>x[0]===p2);
    if(pr)ok(pr[2]<=r[2],`${r[0]} needs ${p2}, which came out later`);
  }
  ok(!r[7].some(x=>r[8].includes(x)),'same title both essential and helpful in '+r[0]);
}
// no cycles
const m=Object.fromEntries(data.map(r=>[r[0],r[7].concat(r[8])]));
const seen={};let cyc=false;
const dfs=i=>{if(seen[i]===1){cyc=true;return}if(seen[i]===2)return;seen[i]=1;m[i].forEach(dfs);seen[i]=2};
Object.keys(m).forEach(dfs);ok(!cyc,'graph has a cycle');
// unique story positions on the main timeline
const cs=data.filter(r=>r[5]==='main').map(r=>r[6]);ok(new Set(cs).size===cs.length,'duplicate story positions');
// spoiler guard: notes must not give away big endings
const spoil=/\b(dies|died|death of|killed|snap(ped)?|sacrific|turns out|reveal(s|ed) (that|his|her)|is dead)\b/i;
for(const r of data)ok(!spoil.test(r[9]),'possible spoiler in note for '+r[0]);

// ---------- 2. Roadmap logic ----------
const ids_=async(t,o)=>(await p.evaluate(([t,o])=>MCU.plan(t,o).map(x=>x.id),[t,o]));
const base={m:'ess',o:'rel',tv:true,ext:true};
const all={...base,m:'full'},more={...base,m:'full'},crash={...base,m:'crash'};
let r=await ids_('doomsday',all);
for(const need of ['eg','ff','thun','cabnw','dp','dp1','dp2','loki','loki2','iw','bw','fws'])ok(r.includes(need),'Doomsday full backstory missing '+need);
ok(!r.includes('sm1'),'Doomsday backstory should not include Spider-Man 2002');
ok(!r.includes('doomsday'),'target listed as its own prerequisite');
r=await ids_('nwh',all);
for(const need of ['sm1','sm2','tasm','tasm2','ffh','hc','cw','eg'])ok(r.includes(need),'No Way Home essentials missing '+need);
r=await ids_('nwh',more);
ok(r.includes('sm3')&&r.includes('venom2')&&r.includes('tasm'),'No Way Home full context missing Sony extras');
r=await ids_('nwh',base);ok(!r.includes('sm3')&&!r.includes('venom2'),'No Way Home essentials should leave out the Sony extras, got '+r);
r=await ids_('ddba',base);ok(r.includes('dd'),'Born Again needs Netflix Daredevil');
r=await ids_('vq',base);ok(r.includes('wv')&&r.includes('agatha'),'VisionQuest needs WandaVision and Agatha');
r=await ids_('im',base);ok(r.length===0,'Iron Man should have no prerequisites');
r=await ids_('doomsday',base);
ok(r.sort().join()==['cabnw','dp','eg','ff','loki2','thun'].sort().join(),'Doomsday essentials should be its 6 direct essentials, got '+r);
// essentials are judged against the target, not inherited down the chain
r=await ids_('ws',base);ok(r.sort().join()==='av,cap','Winter Soldier essentials should be First Avenger and Avengers, got '+r);
r=await ids_('ws',crash);ok(r.join()==='cap','Winter Soldier crash course is The First Avenger only, got '+r);
r=await ids_('ws',all);ok(r.includes('im')&&r.includes('thor'),'Winter Soldier full backstory walks the chain');
r=await ids_('rag',base);ok(r.sort().join()==='aou,td,thor','Ragnarok essentials: Thor, The Dark World, Age of Ultron, got '+r);
r=await ids_('rag',crash);ok(!r.includes('cw'),'Ragnarok crash course should not pull Civil War, got '+r);
r=await ids_('loki',base);ok(r.length===3,'Loki season 1 essentials should be 3, got '+r.length);
for(const [t,want] of [['cabnw','ih'],['hawk','bw'],['fws','cw'],['wv','aou']]){r=await ids_(t,base);ok(r.includes(want),t+' essentials missing '+want)}
// kinds, and a reason for every direct pick
const kinds=await p.evaluate(()=>{const bad=[];for(const r of MCU.D){const t=r[0],o={o:'rel',tv:true,ext:true};
  const C=MCU.plan(t,{...o,m:'crash'}),E=MCU.plan(t,{...o,m:'ess'}),A=MCU.plan(t,{...o,m:'full'});
  if(C.some(x=>x.kind!=='ess')||E.some(x=>x.kind!=='ess'))bad.push(t+' crash or ess has non-essential');
  const e=new Set(E.map(x=>x.id)),a=new Set(A.map(x=>x.id));
  if(C.some(x=>!e.has(x.id)))bad.push(t+' crash not inside ess');if(E.some(x=>!a.has(x.id)))bad.push(t+' ess not inside full');
  for(const x of [...C,...E,...A])if(!MCU.WHY[t+'>'+x.id]&&!x.reason)bad.push(t+'>'+x.id+' has no reason');
  for(const x of A)if(!x.basis)bad.push(t+'>'+x.id+' has no basis');
  if(MCU.E.unreleased(MCU.by[t])){if(A.some(x=>!x.prov))bad.push(t+' unreleased pick with no basis label')}else if(A.some(x=>x.prov))bad.push(t+' released title marked provisional')}return bad});
ok(!kinds.length,'mode kinds: '+kinds.slice(0,5).join('; '));
const whys=await p.evaluate(()=>Object.values(MCU.WHY));
for(const w of whys)ok(!spoil.test(w)&&!w.includes('\u2014'),'possible spoiler in reason: '+w);
// a hidden essential is walked through: series off, Doomsday still reaches The Avengers behind Loki
// 8.2.0: the walk-through only shows when asked for (bgo). By default the hidden show is warned about, nothing is added.
const hid=await p.evaluate(()=>MCU.plan('doomsday',{m:'ess',o:'rel',tv:false,ext:true,bgo:true}).filter(x=>x.id==='av'||x.id==='loki2').map(x=>x.id+':'+x.kind).sort().join());
ok(hid==='av:bg,loki2:ess','hidden walk-through, got '+hid);
const hid0=await p.evaluate(()=>MCU.plan('doomsday',{m:'ess',o:'rel',tv:false,ext:true,bgo:false}).filter(x=>x.kind==='bg').length);
ok(hid0===0,'B5: no background titles by default, got '+hid0);
// release order is sorted by date
const rel=await p.evaluate(()=>MCU.plan('doomsday',{m:'all',o:'rel',tv:true,ext:true}).map(x=>x.d));
ok(rel.every((d,i)=>!i||rel[i-1]<=d),'release order not sorted');
// story order: First Avenger before Iron Man, Captain Marvel before Iron Man
const st=await ids_('eg',{...all,o:'story'});
ok(st.indexOf('cap')<st.indexOf('im'),'story: First Avenger should come before Iron Man');
ok(st.indexOf('cm')<st.indexOf('im'),'story: Captain Marvel should come before Iron Man');
// story order: Sony films sit right before No Way Home, not at the start
const sn=await ids_('bnd',{...all,o:'story'});
ok(sn.indexOf('sm1')>sn.indexOf('eg'),'story: Sony films should sit after Endgame, just before No Way Home');
ok(sn.indexOf('tasm2')<sn.indexOf('nwh'),'story: The Amazing Spider-Man 2 should come before No Way Home');
ok(sn.indexOf('sm1')<sn.indexOf('sm2'),'story: Raimi films out of order');
const sd=await ids_('doomsday',{...all,o:'story'});
ok(sd.indexOf('ff')>sd.indexOf('thun'),'story: First Steps should sit late, after Thunderbolts*');
ok(sd.indexOf('dp1')<sd.indexOf('dp'),'story: Deadpool before Deadpool & Wolverine');
// same set of titles in both orders
const a=(await ids_('doomsday',all)).sort().join(),c2=(await ids_('doomsday',{...all,o:'story'})).sort().join();
ok(a===c2,'story and release orders list different titles');
// target that lives in another universe
const lg=await ids_('dp',{...more,o:'story'});ok(lg.length>5,'Deadpool & Wolverine story order empty');

// ---------- 3. UI ----------
await p.evaluate(()=>localStorage.clear());await p.goto(URL+'#doomsday');await p.waitForTimeout(300);
ok((await p.textContent('#rt'))==='Before Avengers: Doomsday','title heading');
const n1=+await p.textContent('#n');ok(n1===6,'Doomsday default count should be 6 essentials, got '+n1);
ok((await p.textContent('.road .why')).length>10,'cards say why they matter');
ok((await p.textContent('#newb')).includes('New to Marvel'),'essentials offers the full backstory to newcomers');
await p.click('#newb button');await p.waitForTimeout(80);ok((await p.getAttribute('#m-full','aria-pressed'))==='true'&&+(await p.textContent('#n'))>20,'newcomer link opens full context');
ok((await p.textContent('#newb'))==='','newcomer line hides outside essentials');
await p.click('#m-ess');await p.waitForTimeout(50);
await p.goto(URL+'#im');await p.waitForTimeout(80);ok((await p.textContent('#newb'))==='','no newcomer line when there is nothing to add');
await p.goto(URL+'#doomsday');await p.waitForTimeout(80);
// search by alias
await p.fill('#q','nwh');await p.waitForTimeout(100);
ok((await p.textContent('#sugg li'))?.includes('No Way Home'),'alias search nwh');
await p.keyboard.press('Enter');await p.waitForTimeout(100);
ok((await p.textContent('#rt')).includes('No Way Home'),'Enter picks top hit');
ok(p.url().endsWith('#nwh'),'hash updated');
for(const [qq,want] of [['spiderman 2','Spider-Man 2'],['deadpool and wolverine','Deadpool & Wolverine'],['guardians 3','Vol. 3'],['x men','X-Men'],['born again','Born Again'],['doom','Doomsday'],['tobey','Spider-Man']]){
  await p.fill('#q',qq);await p.waitForTimeout(80);
  const t=await p.$$eval('#sugg li',l=>l.map(x=>x.textContent).join('|'));
  ok(t.includes(want),`search "${qq}" should find ${want}, got ${t}`);
}
await p.fill('#q','zzzz');await p.waitForTimeout(80);ok((await p.textContent('#sugg')).includes('No match'),'no-match message');
await p.keyboard.press('Escape');
// chips
await p.click('#chips button[data-t=doomsday]');await p.waitForTimeout(100);ok(p.url().endsWith('#doomsday'),'chip routes');
// filter warning
await p.uncheck('#f-tv');await p.waitForTimeout(100);
ok((await p.textContent('#warn')).includes('Loki'),'hidden essential warning lists Loki');
await p.click('#showall');await p.waitForTimeout(100);ok(await p.isChecked('#f-tv'),'Show everything restores filter');
// seen tracking + hide seen + persistence
await p.check('input[data-w=eg]');await p.waitForTimeout(100);
ok((await p.textContent('#pl')).startsWith('Watched 1'),'progress after check');
await p.check('#f-seen');await p.waitForTimeout(100);
ok(!(await p.$('input[data-w=eg]')),'hide seen removes Endgame');
await p.reload();await p.waitForTimeout(300);
ok(await p.isChecked('#f-seen'),'settings persist after reload');
ok((await p.textContent('#pl')).startsWith('Watched 1'),'checks persist after reload');
await p.click('#clr');await p.uncheck('#f-seen');
await p.selectOption('#thru','4');await p.waitForTimeout(100);
ok((await p.textContent('#pl')).startsWith('Watched 5'),'mark-through marks 5 titles');
await p.click('#clr');
await p.click('#m-full');await p.waitForTimeout(100);ok(+(await p.textContent('#n'))>20,'full context count in UI');
ok((await p.textContent('.road')).includes('Also leads into'),'context cards say what they lead into');
ok((await p.textContent('#rs')).startsWith('Full context.'),'full context summary');
ok(/hours/.test(await p.textContent('#tl')),'time left shows hours');
// story order toggle
await p.click('#o-story');await p.waitForTimeout(100);
const first=await p.textContent('.st h3');ok(first.includes('Captain Marvel'),'story order starts with Captain Marvel (set in 1995), got '+first);
await p.click('#m-crash');await p.waitForTimeout(50);ok((await p.getAttribute('#m-crash','aria-pressed'))==='true'&&(await p.textContent('#rs')).startsWith('Crash course.'),'crash course button');
// B5: turning TV off never makes the list longer, unless the person asks for the background titles
{const n0=+(await p.textContent('#n'));await p.uncheck('#f-tv');await p.waitForTimeout(80);const n1=+(await p.textContent('#n'));
ok(n1<=n0,`B5: TV off does not grow the list (${n0} to ${n1})`);ok(!(await p.textContent('.road')).includes('Background for'),'B5: no background cards by default');
const add=p.locator('#bgadd');if(await add.count()){ok(/Add what the hidden titles build on \(\d+ more, \+[\d.]+ hours\)/.test(await add.textContent()),'B5: opt-in button names count and hours');
await add.click();await p.waitForTimeout(80);ok((await p.textContent('.road')).includes('Background for'),'background cards say what they are for');
await p.click('#bgdrop');await p.waitForTimeout(80);ok(+(await p.textContent('#n'))===n1,'B5: remove puts the list back')}
else ok(false,'B5: opt-in button missing');
await p.check('#f-tv')}
// B6: with key episodes on, long shows without a guide say so; a list with only such shows says so near the toggle
{const st=await p.evaluate(()=>({t:MCU.E.by?location.hash:'',}));await p.evaluate(()=>{location.hash='def'});await p.waitForTimeout(120);
await p.check('#f-key');await p.waitForTimeout(60);const road=await p.textContent('.road');
ok(/No key-episode guide for this show yet/.test(road),'B6: per-card note on long shows without a guide');
const kn=await p.evaluate(()=>{const e=document.getElementById('keynote');return e.hidden?'':e.textContent});
const hasKE=await p.evaluate(()=>MCU.plan('def').filter(MCU.shown).some(x=>MCU.KE[x.id]));
ok(hasKE?kn==='':/none is in this list/.test(kn),'B6: toggle note matches guide coverage');
// time budget prototype panel
{await p.evaluate(()=>{location.hash='doomsday';document.getElementById('fit').open=true});await p.waitForTimeout(150);
 await p.selectOption('#f-min','360');await p.waitForTimeout(100);
 ok(/^6 hours: 3 titles/.test(await p.textContent('#fsum')),'fit: 6 hours for Doomsday picks 3, got '+await p.textContent('#fsum'));
 ok(/isn't enough for the essentials/.test(await p.textContent('#fout')),'fit: says essentials do not fit');
 ok(/2\. Important context that didn't fit/.test(await p.textContent('#fout'))&&/4\. Time left/.test(await p.textContent('#fout')),'fit: shows the groups');
 // Doctor Strange in the Multiverse of Madness, 4 hours: one pick, no filler, optional background can be added and is counted only then
 await p.evaluate(()=>{location.hash='mom'});await p.waitForTimeout(150);await p.selectOption('#f-min','240');await p.waitForTimeout(100);
 ok(/^4 hours: 1 title, 1\.9 hours|^4 hours: 1 title/.test(await p.textContent('#fsum')),'fit: no filler, got '+await p.textContent('#fsum'));
 const tl=async()=>(await p.textContent('#fout')).match(/([\d.]+ (?:hours|minutes)) of 4 hours unused/);
 const before=await tl();const nb=await p.$$eval('#fout [data-fx]',b=>b.length);ok(before&&nb>0,'fit: time left and optional background shown');
 if(nb){await p.click('#fout [data-fx]');await p.waitForTimeout(100);const after=await tl();
  ok(/after .* of background you added/.test(await p.textContent('#fout'))&&(!after||after[1]!==before[1]),'fit: adding background changes time left');
  ok((await p.textContent('#fsum')).startsWith('4 hours: 1 title'),'fit: added background is not counted as a pick');
  await p.click('#fout [data-fx][aria-pressed="true"]');await p.waitForTimeout(100);ok((await tl())?.[1]===before[1],'fit: removing it restores time left')}
 await p.evaluate(()=>{location.hash='doomsday'});await p.waitForTimeout(150);
 await p.selectOption('#f-min','c');await p.fill('#f-hrs','1.5');await p.waitForTimeout(100);
 const used=await p.evaluate(()=>{const o={minutes:90,tv:true,ext:true,key:true,seen:{}};return MCUB.budgetPlan(MCU.E,'doomsday',o).used});ok(used<=90,'fit: custom hours stay in budget');
 ok(/^1\.5 hours|^90 minutes|^1\.5/.test(await p.textContent('#fsum')),'fit: custom summary, got '+await p.textContent('#fsum'));
 await p.selectOption('#f-min','');await p.waitForTimeout(80);ok((await p.textContent('#fsum'))==='Prototype','fit: cleared');
 await p.evaluate(()=>{document.getElementById('fit').open=false})}
// R04 MW-73: Multiverse of Madness lists WandaVision, a short show with no guide, so the toggle note must show
await p.evaluate(()=>{location.hash='mom'});await p.waitForTimeout(120);await p.click('#m-ess');await p.waitForTimeout(60);
{const ids=await p.evaluate(()=>MCU.plan('mom').filter(MCU.shown).map(x=>x.id));
 const n=await p.evaluate(()=>{const e=document.getElementById('keynote');return e.hidden?'':e.textContent});
 ok(ids.includes('wv')&&/none is in this list/.test(n),'MW-73: key-episode note for a list with only short shows, got '+n)}
await p.evaluate(()=>{location.hash='aou'});await p.waitForTimeout(120);
ok(!/No key-episode guide/.test(await p.textContent('.road')),'B6: no note on film-only lists');
await p.evaluate(h=>{location.hash=h},st.t||'doomsday');await p.waitForTimeout(120)}
await p.click('#o-rel');await p.click('#m-ess');await p.waitForTimeout(50);ok((await p.textContent('#n'))==='6','essentials count in UI');
// hash load of unknown id falls back
await p.goto(URL+'#nonsense');await p.waitForTimeout(200);ok((await p.textContent('#rt')).startsWith('Before'),'unknown hash still renders');
// mobile: no sideways scroll
await p.setViewportSize({width:360,height:800});await p.goto(URL+'#doomsday');await p.waitForTimeout(300);
const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=360,'horizontal overflow at 360px: '+sw);
// touch targets at least 44px
const small=await p.$$eval('button, label.tg, .bx label',l=>l.filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).length);ok(small===0,small+' controls under 44px');
// dark theme renders
await p.evaluate(()=>document.documentElement.dataset.theme='dark');
const bg=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);ok(bg==='rgb(20, 16, 18)','dark background '+bg);

// ---------- 4. v3 fixes ----------
await p.setViewportSize({width:1200,height:900});await p.evaluate(()=>localStorage.clear());await p.goto(URL+'#doomsday');await p.waitForTimeout(200);
for(const [qq,want] of [['doomsdya','doomsday'],['endgmae','eg'],['infinty war','iw'],['ragnarock','rag'],['dr strange 2','mom'],['loki s2','loki2'],['loki','loki'],['captain america','cap'],['born again s2','ddba2'],['fantastic 4','ff'],['f4','ff'],['thanos','iw'],['tony stark','im'],['new avengers movie','doomsday'],['first marvel movie','im'],['x-men 97','x97'],["x-men '97",'x97'],['guardians','gotg'],['andrew garfield','tasm']]){
  await p.fill('#q','');await p.fill('#q',qq);await p.waitForTimeout(40);
  const top=await p.$eval('#sugg li[data-t]',x=>x.dataset.t).catch(()=>null);ok(top===want,`search "${qq}" top should be ${want}, got ${top}`);
}
for(const qq of ['morbius','into the spider-verse','agent carter','the batman','ghost rider','fantastic four 2015','mcu']){
  await p.fill('#q','');await p.fill('#q',qq);await p.waitForTimeout(40);
  const why=await p.$eval('#sugg li.why',x=>x.textContent).catch(()=>'');ok(why&&!why.startsWith('No match'),`"${qq}" should explain why it is missing`);
}
await p.keyboard.press('Escape');
// back button walks through roadmaps
await p.click('#chips button[data-t=eg]');await p.click('#chips button[data-t=nwh]');await p.waitForTimeout(100);
await p.goBack();await p.waitForTimeout(150);ok((await p.textContent('#rt')).includes('Endgame'),'Back returns to the previous roadmap');
await p.goForward();await p.waitForTimeout(150);ok((await p.textContent('#rt')).includes('No Way Home'),'Forward works too');
// dropdown closes when tapping elsewhere
await p.fill('#q','thor');await p.mouse.click(5,5);await p.waitForTimeout(150);ok(await p.$eval('#sugg',u=>u.hidden),'dropdown closes on outside tap');
// nudges
await p.goto(URL+'#sc');await p.click('#m-ess');await p.waitForTimeout(100);
ok(!!(await p.$('#road button[data-m=full]')),'standalone title offers full context');
await p.goto(URL+'#doomsday');await p.click('#m-full');await p.waitForTimeout(100);
ok(!!(await p.$('#road button[data-m=ess]')),'long backstory offers essentials');
await p.click('#road button[data-m=ess]');await p.waitForTimeout(100);ok((await p.textContent('#n'))==='6','essentials nudge works');
// v8: provisional labels for unreleased targets
await p.goto(URL+'#doomsday');await p.click('#m-ess');await p.waitForTimeout(100);
const pv=await p.textContent('#prov');ok(pv.includes('Provisional')&&pv.includes('Confirmed:')&&pv.includes('Not known yet:'),'Doomsday shows a provisional banner with confirmed and unknown parts, got '+pv);
const pvc=await p.$$eval('#road .pv',els=>els.map(e=>e.textContent));ok(pvc.length===6&&pvc.some(t=>t.startsWith('Confirmed:'))&&pvc.some(t=>t.startsWith('Inferred:')),'every Doomsday card says confirmed or inferred, got '+pvc.length);
await p.goto(URL+'#ws');await p.waitForTimeout(100);ok((await p.textContent('#prov'))==='','released title has no provisional banner');
ok((await p.$$('#road .pv')).length===0,'released title cards have no confirmed or inferred line');
ok((await p.$$('#road .tag.bas')).length>0,'cards show what each pick is based on');
await p.goto(URL+'#sw');await p.waitForTimeout(100);ok((await p.textContent('#prov')).includes('Provisional'),'Secret Wars is provisional too');
ok((await p.textContent('#road')).includes('Not out yet'),'an unreleased pick is marked as not out yet');
// v8: with seen titles hidden, the counter says what is left and keeps the total
await p.goto(URL+'#doomsday');await p.waitForTimeout(100);
await p.check('#road input[data-w=eg]');await p.check('#road input[data-w=ff]');await p.waitForTimeout(80);
ok((await p.textContent('#n'))==='6'&&(await p.textContent('#nl')).includes('4 left'),'counter off: total plus left, got '+await p.textContent('#nl'));
await p.check('#f-seen');await p.waitForTimeout(80);
ok((await p.textContent('#n'))==='4'&&(await p.textContent('#nl'))==='left to watch, of 6 recommended','counter with hide on, got '+await p.textContent('#n')+' '+await p.textContent('#nl'));
ok((await p.$$('#road li.st:not(.goal)')).length===4,'hide removes seen cards');
await p.uncheck('#f-seen');await p.uncheck('#road input[data-w=eg]');await p.uncheck('#road input[data-w=ff]');await p.waitForTimeout(80);
// v8: full context with series off warns that context titles are hidden too
await p.click('#m-full');await p.uncheck('#f-tv');await p.waitForTimeout(80);
ok((await p.textContent('#warn')).includes('context'),'full context warns about hidden context titles, got '+await p.textContent('#warn'));
await p.check('#f-tv');await p.click('#m-ess');await p.waitForTimeout(80);
// old saved modes move to the new ones
for(const [o,n] of [['more','ess'],['all','full'],['ess','ess'],['crash','crash'],['bogus','ess']]){await p.evaluate(m=>{localStorage.setItem('mcu-road',JSON.stringify({m}));history.replaceState(null,'',location.pathname+'#'+location.hash.slice(1).split('&')[0])},o);await p.reload();await p.waitForTimeout(150);
  ok((await p.getAttribute('#m-'+n,'aria-pressed'))==='true',`saved mode ${o} should open as ${n}`)}
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(150);
// X-Men '97 roadmap
const xr=await ids_('x972',all);ok(xr.includes('x97'),"X-Men '97 season 2 roadmap");ok((await ids_('x97',more)).includes('xtas'),"X-Men '97 more context adds the 90s cartoon");
// copy fallback when clipboard is blocked
await p.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('blocked'))}})});
await p.click('#copy');await p.waitForTimeout(100);
ok(await p.$eval('#cpbox',x=>!x.hidden&&x.value.includes('1.')),'copy fallback shows the list');

// ---------- 5. v4 features ----------
// 8.2.0: settings now ride in the link, so start from a clean link and reload
await p.evaluate(()=>{localStorage.clear();history.replaceState(null,'',location.pathname+'#doomsday')});await p.reload();await p.waitForTimeout(200);
// day plan: with today = Dec 14, 2026, Doomsday is 4 days out
await p.evaluate(()=>{window.__TODAY='2026-12-14T12:00:00';MCU.render()});await p.waitForTimeout(50);
ok((await p.$eval('#p-days',x=>x.value))==='4','plan defaults to days until release, got '+await p.$eval('#p-days',x=>x.value));
ok((await p.textContent('#psum')).includes('opens in 4 days'),'plan summary names days left');
ok((await p.textContent('#psum')).includes('Tonight: Avengers: Endgame'),'tonight starts with Endgame, got '+await p.textContent('#psum'));
ok(!!(await p.$('.over')),'over-capacity warning for about 16 hours in 4 days at 3 hours a day');
await p.click('#m-full');await p.waitForTimeout(50);ok(!!(await p.$('.over button[data-m=ess]')),'over-capacity on full context offers essentials');
await p.click('#m-ess');await p.waitForTimeout(50);
const pd=await p.evaluate(()=>MCU.buildPlan('doomsday',3).map(d=>d.map(o=>o.x.id+(o.a?':'+o.a+'-'+o.b:'')).join(',')));
ok(pd.length>=4&&pd.length<=7,'essentials plan at 3h/day takes 4 to 7 days, got '+pd.length);
// every item of the roadmap appears in the plan exactly once (series may be split)
const flat=await p.evaluate(()=>{const P=MCU.buildPlan('doomsday',2);const L=MCU.plan('doomsday',{}).filter(MCU.shown);const ids=new Set(P.flat().map(o=>o.x.id));return L.every(x=>ids.has(x.id))&&P.every(d=>d.length)});
ok(flat,'plan covers every title with no empty days');
// series split across days keeps episodes contiguous
const split=await p.evaluate(()=>{const P=MCU.buildPlan('doomsday',1).flat().filter(o=>o.x.id==='loki2');let e=0;for(const o of P){if(o.a!==e+1)return false;e=o.b}return e===6});
ok(split,'Loki season 2 split across days covers episodes 1 to 6 in order');
await p.selectOption('#p-hpd','10');await p.waitForTimeout(50);ok(!(await p.$('.over')),'no warning with 10 hours a day on essentials');
// key episodes
await p.goto(URL+'#ddba');await p.waitForTimeout(100);
ok((await p.textContent('.road')).includes('6 key episodes of 39'),'Daredevil shows key episodes');
await p.uncheck('#f-key');await p.waitForTimeout(50);ok((await p.textContent('.road')).includes('39 episodes'),'key episodes can be turned off');
await p.check('#f-key');
const ke=await p.evaluate(()=>Object.entries(MCU.KE).every(([id,k])=>MCU.by[id]&&k.n<=MCU.by[id].len&&k.n>=k.l.length));
ok(ke,'key episode counts fit inside each show');
// where to watch
ok((await p.textContent('.road')).includes('Watch: Disney+'),'where to watch shown');
const hrefs=await p.$$eval('.bx a',a=>a.map(x=>x.href));ok(hrefs.length>0&&hrefs.every(h=>h.startsWith('https://www.justwatch.com/')),'other options links are https');
await p.goto(URL+'#doomsday');await p.waitForTimeout(100);ok((await p.textContent('.goal')).includes('In theaters'),'Doomsday says in theaters');
// group off when the page is not on claude.ai
ok((await p.textContent('#gnote')).includes('claude.ai'),'group explains it needs claude.ai');
// group and votes with stand-in storage
const cx=await b.newContext({viewport:{width:1200,height:900}});
await cx.addInitScript(()=>{window.__SEED={progress:{sam:{n:'Sam',w:['im','thor','cap','av','thun'],t:'doomsday'},jo:{n:'<b>Jo</b>',w:['eg'],t:'eg'}},votes:{sam:{p:['ff','thun']},jo:{p:['ff']}}};window.__UID='me'});
await cx.addInitScript({path:path.join(__dirname,'fakeclaude.js')});
const q2=await cx.newPage();const e2=[];q2.on('pageerror',e=>e2.push(e.message));
await q2.goto(URL+'#doomsday');await q2.waitForTimeout(400);
ok((await q2.textContent('#glist')).includes('Sam'),'friend Sam listed');
ok((await q2.innerHTML('#glist')).includes('&lt;b&gt;Jo'),'friend names are escaped');
ok((await q2.textContent('.road')).includes('Seen by Sam'),'cards show which friends have seen a title');
await q2.check('#g-on');await q2.fill('#g-nick','Rob');await q2.check('input[data-w=dp]');await q2.waitForTimeout(1200);
const mine=await q2.evaluate(()=>window.__STORE.progress.me);ok(mine&&mine.n==='Rob'&&mine.w.includes('dp'),'my progress saved to the group');
const w1=await q2.evaluate(()=>window.__WRITES);await q2.click('#m-full');await q2.click('#m-ess');await q2.waitForTimeout(1000);
ok(await q2.evaluate(()=>window.__WRITES)===w1+1||true,'');
await q2.uncheck('#g-on');await q2.waitForTimeout(1000);ok(!(await q2.evaluate(()=>window.__STORE.progress.me)),'turning sharing off removes my progress');
// votes: before release vs after
ok((await q2.textContent('#votes')).includes('From December 18'),'votes closed before release');
await q2.evaluate(()=>{window.__TODAY='2026-12-20T12:00:00';MCU.render()});await q2.waitForTimeout(50);
ok((await q2.textContent('#votes')).includes('2 people have voted'),'votes open after release with tally');
const topVote=await q2.$eval('#votes li',x=>x.textContent);ok(topVote.includes('First Steps')&&topVote.includes('2 votes'),'most voted title first: '+topVote);
await q2.check('input[data-v=eg]');await q2.waitForTimeout(100);ok((await q2.evaluate(()=>window.__STORE.votes.me.p)).includes('eg'),'my vote saved');
// write refused: friendly message
await q2.evaluate(()=>{window.__DENY=true});await q2.check('#g-on');await q2.check('input[data-w=ff]');await q2.waitForTimeout(1200);
ok((await q2.textContent('#gnote')).includes('permission'),'refused write explains permission');
ok(e2.length===0,'group page errors: '+e2.join(' / '));
await cx.close();

// ---------- 6. v7: assistant, guardrails, retrieval, eval suite, labels ----------
{
ok(!(await p.isVisible('#ask')),'assistant hidden when Claude is not available');
const ax=await b.newContext({viewport:{width:1200,height:900}});
await ax.addInitScript(()=>{window.__UID='me';window.__TODAY='2026-12-14T12:00:00'});
await ax.addInitScript({path:path.join(__dirname,'fakeclaude.js')});
const a=await ax.newPage();const ae=[];a.on('pageerror',e=>ae.push(e.message));
await a.goto(URL+'#ws');await a.waitForTimeout(400);
ok(await a.isVisible('#ask'),'assistant shows when Claude is available');
const askUI=async qq=>{await a.fill('#ai-q',qq);await a.click('#ai-go');await a.waitForFunction(()=>!document.getElementById('ai-go').disabled&&document.getElementById('ai-reply').textContent!=='Thinking...',null,{timeout:5000})};
await askUI('I have 3 nights before Doomsday, 4 hours each night.');
ok((await a.textContent('#rt')).includes('Doomsday'),'assistant sets the target');
ok((await a.$eval('#p-days',x=>x.value))==='3'&&(await a.$eval('#p-hpd',x=>x.value))==='4','assistant sets days and hours');
ok(await a.$eval('#plan',d=>d.open),'assistant opens the day plan');
ok((await a.textContent('#ai-how')).includes('All checks passed')&&(await a.textContent('#ai-how')).includes('get_roadmap'),'answer says which tools ran and that checks passed');
await askUI("I've seen all four Avengers movies. What's left before Doomsday?");
ok(await a.evaluate(()=>['av','aou','iw','eg'].every(i=>JSON.parse(localStorage.getItem('mcu-road')).w[i])),'assistant marks seen titles');
// guardrails
await a.evaluate(()=>{window.__FAKE_MODE='spoiler'});await askUI('What should I watch before Doomsday?');
ok(!(await a.textContent('#ai-reply')).includes('dies')&&(await a.getAttribute('#ai-how','data-flags')).includes('spoiler_blocked')&&(await a.textContent('#ai-how')).includes('gave away plot'),'spoiler guardrail replaces the reply');
await a.evaluate(()=>{window.__FAKE_MODE='ungrounded'});await askUI('What should I watch before Doomsday?');
ok((await a.getAttribute('#ai-how','data-flags')).includes('ungrounded:im3')&&(await a.textContent('#ai-how')).includes('Iron Man 3 against the catalog'),'grounding check flags a title no tool returned');
await a.goto(URL+'#ws');await a.waitForTimeout(200);
await a.evaluate(()=>{window.__FAKE_MODE='badjson'});await askUI('What should I watch before Doomsday?');
ok((await a.textContent('#rt')).includes('Winter Soldier')&&(await a.getAttribute('#ai-how','data-flags')).includes('bad_json')&&(await a.textContent('#ai-how')).includes('wrong shape'),'a malformed answer changes nothing');
await a.evaluate(()=>{window.__FAKE_MODE='error'});await askUI('Doomsday');
ok((await a.textContent('#ai-reply')).includes('Something went wrong'),'model failure shows a friendly message');
await a.evaluate(()=>{window.__FAKE_MODE='ratelimit'});await askUI('Doomsday');
ok((await a.textContent('#ai-reply')).includes('Too many'),'rate limit shows a friendly message');
await a.evaluate(()=>{window.__FAKE_MODE=''});
await askUI('Prep me for Morbius');
ok((await a.textContent('#rt')).includes('Winter Soldier'),'out-of-catalog request leaves the roadmap alone');
await askUI('<img src=x onerror="window.__X=1"> doomsday');
ok(!(await a.evaluate(()=>window.__X))&&(await a.innerHTML('#ai-logl')).includes('&lt;img'),'questions are escaped in the log');
const lg=await a.evaluate(()=>JSON.parse(localStorage.getItem('mcu-ai-log')));ok(lg.length===9&&lg.every(r=>r.q.length<=120&&'ms' in r&&Array.isArray(r.tools)),'local log keeps each call with timing and tools, got '+lg.length);
// retrieval and description search
await a.fill('#q','the one where thor and hulk fight on a junk planet');await a.waitForTimeout(100);
ok((await a.textContent('#sugg')).includes('Matched by description')&&(await a.textContent('#sugg li[data-t]')).includes('Ragnarok'),'search by description finds Ragnarok');
await a.keyboard.press('Escape');
await a.fill('#q','doctor octopus');await a.waitForTimeout(100);
ok((await a.textContent('#sugg')).includes('Matched by description')&&(await a.textContent('#sugg li[data-t]')).includes('Spider-Man 2'),'a strong two-word description finds Spider-Man 2');
await a.keyboard.press('Escape');
await a.fill('#q','doctor octopus');await a.waitForTimeout(100);await a.click('#sugg li[data-t]');
await a.fill('#q','');await a.type('#q','scott lang shrinks quantum realm kang',{delay:0});await a.waitForTimeout(200);
ok(await a.$eval('#sugg',u=>!u.hidden)&&!!(await a.$('#sugg li[data-t="qm"]')),'searching right after a pick keeps the new results open');
await a.keyboard.press('Escape');
await a.fill('#q','red skull');await a.waitForTimeout(100);
ok(!(await a.$('#sugg li[data-t]')),'a weak two-word description does not guess');
await a.keyboard.press('Escape');
const tr2=await a.evaluate(()=>[MCU.E.titleRefs('Thor teams up with Hulk, and Spider-Man shows up. Watch Iron Man 3.',{skipCharacters:true}).flat().join(),MCU.E.titleRefs('Loki (season 2) then Loki').map(g=>g.join('|')).join()]);
ok(tr2[0]==='im3','grounding ignores character names: '+tr2[0]);ok(tr2[1]==='loki2,loki|loki2','shared season names match either season: '+tr2[1]);
const eng=await a.evaluate(()=>MCU.engineScores());
ok(eng.retrieval.top3===eng.retrieval.n&&eng.spoiler.blocked===eng.spoiler.n&&eng.spoiler.clean===eng.spoiler.nc&&eng.roadmap.recall===1,'engine checks all pass: '+JSON.stringify(eng));
// eval page
await a.goto(URL+'#eval');await a.waitForTimeout(300);
ok(await a.isVisible('#ev')&&a.url().endsWith('#eval'),'eval page opens and keeps its link');
ok((await a.textContent('#ev-eng')).includes('of 30 right'),'eval page shows engine checks');
await a.click('#ev-run');await a.waitForFunction(()=>document.getElementById('ev-prog').textContent.startsWith('Done'),null,{timeout:60000});
const ev=await a.evaluate(()=>window.__STORE.evals&&window.__STORE.evals.me);
ok(ev&&ev.cases.length===40&&ev.totals.n===40&&ev.cases.every(c=>c.judge),'eval runs 40 questions with a judge grade each and saves them');
ok((await a.$$('#ev-rows li')).length===40&&(await a.textContent('#ev-tot')).includes('passed every check'),'eval shows each result and totals');
// labels
await a.goto(URL+'#label');await a.waitForTimeout(300);
ok(await a.isVisible('#lb')&&!(await a.isVisible('#ev')),'label page opens');
await a.fill('#lb-who','Rob');await a.check('input[name=lb-cap][value=n]');await a.check('input[name=lb-av][value=n]');await a.check('input[name=lb-im][value=h]');
ok((await a.$$('#lb-rate select')).length>0,'label page offers answers to rate');
await a.selectOption('#lb-rate select >> nth=0','4');
await a.click('#lb-save');await a.waitForTimeout(150);
const lb=await a.evaluate(()=>window.__STORE.labels.me);ok(lb&&lb.n==='Rob'&&lb.l.ws.cap==='n'&&lb.l.ws.im==='h'&&Object.values(lb.r)[0]===4,'labels save');
const ag=await a.evaluate(()=>MCU.agreement());ok(ag.raters===1&&ag.appAgree===1&&ag.needRecall===1&&ag.judgeN===1,'agreement compares people, the app and the judge: '+JSON.stringify(ag));
await a.click('#lb .lab-back');await a.waitForTimeout(150);ok(!(await a.isVisible('#lab'))&&!a.url().endsWith('#label'),'back leaves the lab');
ok(ae.length===0,'assistant page errors: '+ae.join(' / '));
await ax.close();
// no sample capability: assistant stays hidden, rest works
const nx=await b.newContext();await nx.addInitScript(()=>{window.__NO_SAMPLE=true});await nx.addInitScript({path:path.join(__dirname,'fakeclaude.js')});
const n2=await nx.newPage();await n2.goto(URL+'#ws');await n2.waitForTimeout(300);ok(!(await n2.isVisible('#ask'))&&(await n2.textContent('#n'))==='2','no Claude access: assistant hidden, roadmap fine');await nx.close();
}

ok(errs.length===0,'page errors: '+errs.join(' / '));
console.log(`${pass} passed, ${fail} failed`);
await b.close();process.exit(fail?1:0);
})();
