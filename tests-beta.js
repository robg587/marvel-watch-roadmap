// Beta checks, updated for 8.2.0. (1) Every recommendation list matches to the evaluated v8 build (eval/benchmark/R03-build.html,
// the same build R04 ran on). (2) Beta label, disclaimer, version line. (3) Feedback form, storage, owner export.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const R=__dirname,OLD='file://'+R+'/eval/benchmark/R03-build.html',NEW='file://'+R+'/index.html';
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
(async()=>{
const b=await chromium.launch();
const dump=async (url,bgo)=>{const cx=await b.newContext();await cx.addInitScript(()=>{window.__TODAY='2026-12-15T12:00:00'});const p=await cx.newPage();await p.goto(url+'#doomsday');await p.waitForTimeout(300);
  const out=await p.evaluate(bgo=>{const M=window.MCU,o={};
    for(const id of Object.keys(M.by)){const x={id};for(const m of ['crash','ess','full'])for(const ord of ['rel','story'])for(const tv of [true,false])for(const ext of [true,false]){
      const opt={m,o:ord,tv,ext,hide:false,w:{},bgo};
      let v;try{v=M.plan(x.id,opt).map(y=>[y.id,y.kind,y.ess,y.basis,M.shown(y)].join(':')).join(',')}catch(e){v='ERR:'+e.message}o[[x.id,m,ord,tv,ext].join('|')]=v}}
    return o},bgo);
  // rendered cards for every title at each level, default filters
  const cards={};
  for(const id of await p.evaluate(()=>Object.keys(window.MCU.by)))for(const m of ['crash','ess','full']){
    await p.evaluate(([id,m])=>{location.hash=id},[id,m]);await p.click('#m-'+m);
    cards[id+'|'+m]=await p.evaluate(()=>document.getElementById('road').innerHTML+'|'+document.getElementById('n').textContent+'|'+document.getElementById('tl').textContent+'|'+document.getElementById('warn').textContent+'|'+document.getElementById('prov').textContent)}
  await cx.close();return {out,cards}};
const A=await dump(OLD),B=await dump(NEW,false),C=await dump(NEW,true);
// 8.2.0 change B5: background items stay out unless asked for. So the new default list is the old list minus 'bg' items,
// and with the opt-in it is the old list exactly. Card HTML differs only by the B6 key-episode note.
const noBg=v=>v.startsWith('ERR:')?v:v.split(',').filter(e=>e&&e.split(':')[1]!=='bg').join(',');
const noKn=v=>v.replace(/<p class="kn">[^<]*<\/p>/g,'')
  // B11 (engine/v9): a reviewed rewording of one spoiler-prone reason
  .replace(/Steve(&#39;|')s origin, plus Peggy Carter and Hydra from his war years\./g,"Steve's past with Bucky, Peggy and Hydra comes back in a big way.");
const ka=Object.keys(A.out);ok(ka.length===Object.keys(B.out).length&&ka.length>2000,'same list keys '+ka.length);
// engine v9: lists may change only for targets whose change was reviewed title by title (eval/v9/V9-REPORT.md)
const V9=new Set(['fc','apo','dph']);let v9n=0;
let diff=0,raw=0,opt=0;for(const k of ka){if(V9.has(k.split('|')[0])&&A.out[k]!==C.out[k]){v9n++;continue}if(A.out[k]!==B.out[k])raw++;if(noBg(A.out[k])!==B.out[k]){diff++;if(diff<5)console.log('DIFF',k)}if(A.out[k]!==C.out[k]){opt++;if(opt<5)console.log('OPT DIFF',k)}}
ok(diff===0,'default lists are the v8 lists minus background items');ok(v9n===48,'v9 changes exactly 48 reviewed lists, got '+v9n);console.log('v9 reviewed list changes: '+v9n);ok(opt===0,'opt-in lists identical to v8');console.log(`lists that lost background items: ${raw}`);const errsN=Object.values(B.out).filter(v=>v.startsWith('ERR:'));console.log('lists that throw in both builds:',errsN.length,[...new Set(errsN)].slice(0,3),Object.keys(B.out).filter(k=>B.out[k].startsWith('ERR:')).slice(0,6));console.log(`engine lists compared: ${ka.length}, differences: ${diff}`);
let cd=0,kn=0;for(const k of Object.keys(A.cards)){if(A.cards[k]!==B.cards[k])kn++;if(V9.has(k.split('|')[0]))continue;if(A.cards[k]!==noKn(B.cards[k])){cd++;if(cd<5)console.log('CARD DIFF',k)}}
ok(cd===0&&Object.keys(A.cards).length>=285,'rendered roadmaps identical');console.log(`rendered roadmaps compared: ${Object.keys(A.cards).length}, differences: ${cd}, with key-episode note: ${kn}`);
fs.writeFileSync(path.join(R,'eval','output-diff-9.0.0-rc.1.json'),JSON.stringify({old:'eval/benchmark/R03-build.html',new:'index.html',lists:ka.length,listDiffs:diff,listsLosingBg:raw,optInDiffs:opt,cardsWithKeyNote:kn,throwInBoth:Object.keys(B.out).filter(k=>B.out[k].startsWith('ERR:')),rendered:Object.keys(A.cards).length,renderedDiffs:cd},null,1));

// beta label, disclaimer, version
const cx=await b.newContext();await cx.addInitScript(()=>{window.__UID='me';window.__OWNER=true});await cx.addInitScript({path:R+'/fakeclaude.js'});
const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(NEW+'#thun');await p.waitForTimeout(300);
ok((await p.textContent('.beta'))==='Fan-made Beta','beta label');
ok(/Not affiliated with or endorsed by Marvel, Disney, Sony, Fox or Netflix/.test(await p.textContent('footer')),'disclaimer');
ok(/Beta 9\.0\.0-rc\.1\. Recommendation engine v9\./.test(await p.textContent('#ver')),'version line');
ok(!(await p.evaluate(()=>document.getElementById('fb').open)),'feedback closed by default');
// form
await p.click('#fb summary');
ok(/Thunderbolts\*, Essentials/.test(await p.textContent('#fb-for')),'form names target and mode');
ok(/not anonymous/.test(await p.textContent('#fb'))&&/Only the app owner can read feedback/.test(await p.textContent('#fb')),'disclosure');
ok(await p.locator('#fb-un input').count()===await p.evaluate(()=>window.MCU.plan('thun').filter(window.MCU.shown).length),'unneeded options follow list');
await p.click('#fb-send');ok(/at least one/.test(await p.textContent('#fb-msg')),'empty blocked');
ok(!(await p.evaluate(()=>window.__STORE&&window.__STORE.feedback)),'nothing saved when empty');
await p.click('label:has(input[name=fb-rel][value="4"])');await p.click('label:has(input[name=fb-ease][value="5"])');
await p.click('#fb-un li:first-child label');await p.fill('#fb-miss','Ant-Man and the Wasp');await p.click('label:has(input[value=yes])');await p.fill('#fb-com','=SUM(A1) "hi"');
await p.click('#fb-send');await p.waitForTimeout(150);
ok(/saved/.test(await p.textContent('#fb-msg')),'saved message');
let st=await p.evaluate(()=>window.__STORE.feedback.me.items);
ok(st.length===1&&st[0].target==='thun'&&st[0].mode==='ess'&&st[0].rel===4&&st[0].ease===5&&st[0].again==='yes'&&st[0].unneeded.length===1&&st[0].list.length===2&&st[0].app==='9.0.0-rc.1'&&st[0].engine==='v9','record fields');
ok(!('n' in st[0])&&!('name' in st[0])&&!('w' in st[0]),'no name or seen list stored');
ok((await p.inputValue('#fb-miss'))===''&&!(await p.locator('#fb input:checked').count()),'form reset');
await p.click('#m-full');await p.click('label:has(input[name=fb-rel][value="2"])');await p.click('#fb-send');await p.waitForTimeout(150);
st=await p.evaluate(()=>window.__STORE.feedback.me.items);ok(st.length===2&&st[1].mode==='full','second submission kept the first');
// cap at 20
await p.evaluate(()=>{window.__STORE.feedback.me.items=Array.from({length:20},(_,i)=>({at:'2026-01-'+String(i+1).padStart(2,'0'),title:'T',rel:3}))});
await p.click('label:has(input[name=fb-ease][value="1"])');await p.click('#fb-send');await p.waitForTimeout(150);
st=await p.evaluate(()=>window.__STORE.feedback.me.items);ok(st.length===20&&st[19].ease===1&&st[0].at==='2026-01-02','capped at 20, oldest dropped');
// denied
await p.evaluate(()=>{window.__DENY=true});await p.click('label:has(input[value=no])');await p.click('#fb-send');await p.waitForTimeout(150);
ok(/could not be saved/.test(await p.textContent('#fb-msg'))&&await p.isVisible('#fb-copy')&&/Use again: no/.test(await p.inputValue('#fb-copy')),'denied shows copy fallback');
await p.evaluate(()=>{window.__DENY=false});
// owner view and export
await p.evaluate(()=>{window.__STORE.feedback={me:{items:[{at:'2026-12-15T01:00:00Z',app:'8.1.0-beta.1',engine:'v8',target:'thun',title:'Thunderbolts*',mode:'ess',order:'rel',tv:true,ext:true,key:true,hide:false,list:['fws','bw'],rel:4,ease:5,missing:'x',unneeded:['fws'],other:'',again:'yes',comment:'=SUM(A1) "hi"'}]},pal:{items:[{at:'2026-12-15T02:00:00Z',title:'<b>X</b>',target:'eg',mode:'crash',list:[],rel:2,again:'no'}]}}});
await p.goto(NEW+'#feedback');await p.waitForTimeout(300);
ok(await p.isVisible('#fbv'),'owner view shows');
ok(/2 submissions from 2 people/.test(await p.textContent('#fbv-sum')),'owner sees all');
ok(!(await p.innerHTML('#fbv-rows')).includes('<b>X</b>'),'owner view escapes');
await p.click('#fbv-csv');const csv=await p.inputValue('#fbv-out');
ok(csv.split(/\r?\n/)[0].startsWith('respondent,submitted_at,app_version,engine_version,target_id,target_title,viewing_mode')&&csv.split(/\r?\n/).length===3,'csv header and rows');
ok(csv.includes(`"'=SUM(A1) ""hi"""`),'csv formula and quote safe');
ok(!/\bme\b|\bpal\b/.test(csv),'csv uses R1/R2, not account ids');
await p.click('#fbv-json');const js=JSON.parse(await p.inputValue('#fbv-out'));ok(js.length===2&&js[0].respondent&&js[0].recommendation_list==='The Falcon and the Winter Soldier; Black Widow','json export');
await p.evaluate(()=>{window.__DL=true});await p.click('#fbv-csv');await p.waitForTimeout(100);
ok(/^Saved marvel-roadmap-feedback-.*\.csv/.test(await p.textContent('#fbv-msg'))&&(await p.evaluate(()=>window.__SAVED.length))===1,'viewer downloads path');
await p.evaluate(()=>{window.__DL='decline'});await p.click('#fbv-json');await p.waitForTimeout(100);
ok(/cancelled/.test(await p.textContent('#fbv-msg'))&&await p.isVisible('#fbv-out'),'declined download keeps copy box');
ok(errs.length===0,'no page errors '+errs.join(';'));
// non-owner sees only own
const c2=await b.newContext();await c2.addInitScript(()=>{window.__UID='friend';window.__SEED={progress:{},votes:{},feedback:{me:{items:[{title:'X',rel:5}]},friend:{items:[{title:'Mine',rel:3}]}}}});await c2.addInitScript({path:R+'/fakeclaude.js'});
const q=await c2.newPage();await q.goto(NEW+'#feedback');await q.waitForTimeout(300);
ok(/1 submission from 1 person/.test(await q.textContent('#fbv-sum'))&&!(await q.textContent('#fbv-rows')).includes('X '),'non-owner sees only own');
// no storage
const c3=await b.newContext();const r=await c3.newPage();await r.goto(NEW+'#feedback');await r.waitForTimeout(200);
ok(/Open this page on claude.ai/.test(await r.textContent('#fbv-sum')),'no storage owner view message');
await r.goto(NEW+'#doomsday');await r.click('#fb summary');await r.click('label:has(input[value=maybe])');await r.click('#fb-send');
ok(/only be saved when this page is open on claude.ai/.test(await r.textContent('#fb-msg'))&&await r.isVisible('#fb-copy'),'no storage fallback');
await b.close();console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
