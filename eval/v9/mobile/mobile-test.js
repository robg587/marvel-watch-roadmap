// Mobile checks for the beta interface at common phone sizes. Writes results.json and screenshots here.
const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const R=path.join(__dirname,'..','..','..'),OUT=__dirname,URL='file://'+R+'/index.html';
const SIZES=[['iPhone SE (3rd gen)','iPhone SE'],['iPhone 15','iPhone 15'],['iPhone 15 Pro Max','iPhone 15 Pro Max'],['Pixel 7','Pixel 7'],['Galaxy S (360 wide)','Galaxy S9+'],['Small Android (320 wide)',null]];
(async()=>{const b=await chromium.launch();const res=[];
for(const [name,dev] of SIZES){
  const d=dev?{...devices[dev]}:{viewport:{width:320,height:640},deviceScaleFactor:2,isMobile:true,hasTouch:true};
  if(dev==='Galaxy S9+')d.viewport={width:360,height:800};
  const cx=await b.newContext(d);await cx.addInitScript(()=>{window.__UID='me';window.__OWNER=true});await cx.addInitScript({path:R+'/fakeclaude.js'});
  const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#doomsday');await p.waitForTimeout(400);
  const slug=name.replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/-$/,'');
  const r={name,viewport:d.viewport,errors:errs};
  const measure=async()=>p.evaluate(()=>{
    const W=document.documentElement.clientWidth,vis=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&b.width>0&&b.height>0&&!e.closest('[hidden]')&&!e.closest('details:not([open])>*:not(summary)')};
    const over=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&e.getBoundingClientRect().right>W+1&&!e.closest('.chips')).map(e=>e.tagName+'#'+e.id+'.'+e.className).slice(0,8);
    // a touch target is the clickable box: a checkbox or radio counts through its label
    const tgt=[...document.querySelectorAll('button,a[href],select,summary,input:not([type=checkbox]):not([type=radio]),label:has(input[type=checkbox]),label:has(input[type=radio])')].filter(vis).filter(e=>!e.closest('.lab'));
    const small=tgt.map(e=>{const b=e.getBoundingClientRect();return {t:(e.id||e.textContent.trim().slice(0,30)||e.tagName),w:Math.round(b.width),h:Math.round(b.height)}}).filter(x=>x.h<44||x.w<44);
    const fonts=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>parseFloat(getComputedStyle(e).fontSize));
    const cards=[...document.querySelectorAll('#road li.st')].map(e=>e.getBoundingClientRect()).filter(b=>b.right>W+1||b.left<-1).length;
    const ch=document.getElementById('chips');return {chipStripScrolls:ch.scrollWidth>ch.clientWidth&&getComputedStyle(ch).overflowX==='auto',pageWidth:document.documentElement.scrollWidth,viewWidth:W,horizontalOverflow:document.documentElement.scrollWidth>W,overflowing:over,targets:tgt.length,smallTargets:small,minFont:Math.min(...fonts),fontsUnder14:fonts.filter(f=>f<14).length,textNodes:fonts.length,cardsOutside:cards,cards:document.querySelectorAll('#road li.st').length}});
  r.top=await measure();
  await p.screenshot({path:path.join(OUT,slug+'-top.png')});
  // navigation: search and pick a title by touch
  await p.tap('#q');await p.fill('#q','thor');await p.waitForTimeout(150);
  const sugg=await p.locator('#sugg li[data-t]').count();r.searchResults=sugg;
  const sb=await p.locator('#sugg').boundingBox();r.suggestionsFit=sb?sb.x>=0&&sb.x+sb.width<=d.viewport.width+1:false;
  await p.screenshot({path:path.join(OUT,slug+'-search.png')});
  await p.locator('#sugg li[data-t]').first().tap();await p.waitForTimeout(200);r.pickedFromSearch=await p.evaluate(()=>location.hash);
  // mode buttons and toggles by touch
  for(const m of ['crash','full','ess']){await p.tap('#m-'+m);r['mode_'+m]=await p.getAttribute('#m-'+m,'aria-pressed')}
  await p.tap('label.tg:has(#f-tv)');r.tvToggle=!(await p.isChecked('#f-tv'));await p.tap('label.tg:has(#f-tv)');
  await p.tap('#o-story');r.storyOrder=await p.getAttribute('#o-story','aria-pressed');await p.tap('#o-rel');
  // tick a card
  await p.evaluate(()=>{location.hash='doomsday'});await p.waitForTimeout(150);
  const first=p.locator('#road li.st:not(.goal) label').first();await first.scrollIntoViewIfNeeded();await first.tap();r.tickCard=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('mcu-roadmap')||'{}').w||{}).length>0||document.querySelectorAll('#road li.done').length>0);
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight/3));await p.waitForTimeout(100);
  await p.screenshot({path:path.join(OUT,slug+'-cards.png')});
  r.cardsView=await measure();
  // scrolling to the end reaches the footer
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(150);
  r.footerReached=await p.evaluate(()=>{const b=document.querySelector('footer').getBoundingClientRect();return b.top<innerHeight});
  // feedback form open
  await p.locator('#fb summary').scrollIntoViewIfNeeded();await p.tap('#fb summary');await p.waitForTimeout(100);
  await p.locator('#fb').scrollIntoViewIfNeeded();
  r.feedbackOpen=await measure();
  await p.locator('#fb fieldset').first().scrollIntoViewIfNeeded();
  await p.screenshot({path:path.join(OUT,slug+'-feedback.png')});
  await p.tap('label:has(input[name=fb-rel][value="4"])');await p.tap('label:has(input[name=fb-again][value=yes])');
  await p.locator('#fb-send').scrollIntoViewIfNeeded();await p.tap('#fb-send');await p.waitForTimeout(150);
  r.feedbackSaved=/saved/.test(await p.textContent('#fb-msg'));
  // owner view
  await p.evaluate(()=>{location.hash='feedback'});await p.waitForTimeout(250);
  r.ownerView=await p.evaluate(()=>({shown:!document.getElementById('fbv').hidden,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth}));
  await p.locator('#fbv').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(OUT,slug+'-owner.png')});
  r.errors=errs;res.push(r);await cx.close();
  console.log(name,'overflow',r.top.horizontalOverflow,r.feedbackOpen.horizontalOverflow,'small',r.top.smallTargets.length,r.feedbackOpen.smallTargets.length,'minFont',r.top.minFont,'saved',r.feedbackSaved,'errs',errs.length);
}
// dark theme, one size
const cx=await b.newContext({...devices['iPhone 15'],colorScheme:'dark'});await cx.addInitScript({path:R+'/fakeclaude.js'});const p=await cx.newPage();await p.goto(URL+'#doomsday');await p.waitForTimeout(400);await p.screenshot({path:path.join(OUT,'iphone-15-dark-top.png')});
await p.tap('#fb summary');await p.locator('#fb fieldset').first().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(OUT,'iphone-15-dark-feedback.png')});
fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify(res,null,1));await b.close()})();
