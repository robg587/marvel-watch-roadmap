// Simulates 1,000 users on the real page and records what they hit. Run: node sim/simulate.js
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');const URL='file://'+path.resolve(FILE);const TAG=path.basename(FILE,'.html');
let seed=+process.argv[4]||20261214;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const pickR=a=>a[Math.floor(rnd()*a.length)];

// What people type, and what they mean. null = not in the catalog.
const Q=require('./queries.js');delete Q.all;
const GOLD=require('./gold.js');const EVC=require('../src/evalcases.js');
// A/B: v4 has crash/ess/full (ess walks the whole chain). v5 has ess/more/all (ess is direct only).
let MODES,SHORT,DEFM;
const judged=[];
const PERSONAS=process.argv[5]==='alt'?[['casual',25],['catchup',15],['hardcore',20],['spidey',10],['xmen',10],['newbie',20]]:[['casual',40],['catchup',20],['hardcore',12],['spidey',10],['xmen',6],['newbie',12]];
const persona=()=>{let r=rnd()*100;for(const [p,w] of PERSONAS){if((r-=w)<0)return p}return 'casual'};

const log={assist:[],desc:[],sessions:0,actions:0,errors:[],search:[],invariant:[],backButton:0,backTotal:0,overflow:0,events:{},times:[]};
const bump=k=>log.events[k]=(log.events[k]||0)+1;

(async()=>{
const b=await chromium.launch();
const ctxs={phone:await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,permissions:['clipboard-read','clipboard-write']}),desk:await b.newContext({viewport:{width:1280,height:900},permissions:['clipboard-read','clipboard-write']})};
for(const k in ctxs){await ctxs[k].addInitScript(()=>{window.__SEED={progress:{f1:{n:'Sam',w:['im','thor','cap','av','iw','eg','ff'],t:'doomsday'},f2:{n:'Jo',w:['eg','loki','loki2','dp'],t:'doomsday'},f3:{n:'Ali',w:['nwh','ffh','hc','sm1','sm2'],t:'bnd'}},votes:{f1:{p:['ff','thun']},f2:{p:['loki2','ff']}}};window.__UID='me'});await ctxs[k].addInitScript({path:path.join(__dirname,'..','fakeclaude.js')});}
const pages={};
for(const k in ctxs){ctxs[k].setDefaultTimeout(2500);const p=await ctxs[k].newPage();p.on('pageerror',e=>log.errors.push(e.message));pages[k]=p;await p.goto(URL);}
const V5=!!(await pages.desk.$('#m-more'));MODES=V5?['ess','more','all']:['crash','ess','full'];SHORT=V5?'ess':'crash';DEFM='ess';
const V7=!!(await pages.desk.$('#ask'));console.log('version',!V5&&V7?'v8 (three levels: crash, ess, full)':V7?'v7 (assistant, retrieval, evals)':V5?'v5/v6 (direct essentials)':'v4 (chained essentials)');

async function check(p,dev,tag){
  const r=await p.evaluate(()=>{
    const S=JSON.parse(localStorage.getItem('mcu-road')||'{}');
    if(!S.t)return null;
    const L=MCU.plan(S.t,{}).filter(MCU.shown);
    const n=+document.getElementById('n').textContent;
    const shownCards=document.querySelectorAll('.st:not(.goal) h3').length;
    const visible=S.hide?L.filter(x=>!S.w[x.id]).length:L.length;
    const dates=L.map(x=>x.d);
    const sorted=S.o!=='rel'||dates.every((d,i)=>!i||dates[i-1]<=d);
    const hashOk=location.hash.slice(1).split('&')[0]===S.t;// 8.3.0: the link also carries non-default settings
    const over=document.documentElement.scrollWidth>innerWidth+1;
    const prog=document.getElementById('pl').textContent;
    const leftMode=!!S.hide&&/left to watch/.test(document.getElementById('nl').textContent); // v8: with seen hidden, the big number is what is left
    const done=L.filter(x=>S.w[x.id]).length;
    const mins=L.reduce((a,x)=>a+(x.ty==='s'?(x.len||6)*45:(x.len||130)),0);
    return {n,leftMode,len:L.length,shownCards,visible,sorted,hashOk,over,progOk:prog===`Watched ${done} of ${L.length}`,t:S.t,m:S.m,ess:L.filter(x=>x.ess).length,ids:L.map(x=>x.id),mins,full:S.tv&&S.ext};
  });
  if(!r)return {len:0};
  const G=GOLD[r.t];
  if(G&&r.full){const got=new Set(r.ids);const need=G.need.filter(i=>got.has(i)).length;const pad=r.ids.filter(i=>!G.need.includes(i)&&!G.nice.includes(i)).length;
    judged.push({t:r.t,m:r.m,def:r.m===DEFM,recall:need/G.need.length,pad,n:r.len,h:r.mins/60})}
  if(r.n!==(r.leftMode?r.visible:r.len))log.invariant.push(`${tag}: count ${r.n} vs list ${r.len}`);
  if(r.shownCards!==r.visible)log.invariant.push(`${tag}: cards ${r.shownCards} vs expected ${r.visible}`);
  if(!r.sorted)log.invariant.push(`${tag}: release order not sorted`);
  if(!r.hashOk)log.invariant.push(`${tag}: link out of sync`);
  if(!r.progOk)log.invariant.push(`${tag}: progress text wrong`);
  if(r.over){log.overflow++;}
  return r;
}

const NU=+process.argv[3]||1000;for(let u=0;u<NU;u++){
  if(u%100===0)console.log('progress',u,'errors',log.errors.length,new Date().toISOString().slice(11,19));
  const per=persona(),dev=rnd()<0.62?'phone':'desk',p=pages[dev];
  await p.evaluate(()=>{localStorage.clear();history.replaceState(null,'','#')});
  await p.goto(URL+(rnd()<0.3?'#'+pickR(['nwh','eg','bnd','sw','ws','rag','loki','hawk','thun','cabnw','wv','fws','iw']):''));
  log.sessions++;
  const steps=4+Math.floor(rnd()*8);const session={goal:null};
  if(rnd()<0.5){const n=await p.$('#road button[data-m]');if(n){const m=await n.getAttribute('data-m');await n.click();bump(m===SHORT?'took_shorter_list_nudge':'took_more_context_nudge')}}
  let looked=[];
  if(per==='newbie'&&rnd()<0.5){const nb=await p.$('#newb button');if(nb){await nb.click();bump('took_new_to_marvel_link')}else bump('no_new_to_marvel_link')}
  if(per==='hardcore'&&rnd()<0.4){const mm=await p.$('#m-more')||await p.$('#m-full');await mm.click();bump('hardcore_chose_more')}
  for(let s=0;s<steps;s++){
    log.actions++;
    const a=rnd();const tag=`u${u}/${per}/${dev}/s${s}`;
    const t0=Date.now();
    try{
      if(a<0.38){ // search
        const isDesc=rnd()<0.1,[qq,want]=isDesc?pickR(EVC.RETRIEVE):pickR(Q[rnd()<0.75?per:pickR(Object.keys(Q))]);
        await p.fill('#q','');await p.type('#q',qq,{delay:0});
        const hits=await p.$$eval('#sugg li[data-t]',l=>l.map(x=>x.dataset.t));
        const W=want==null?null:[].concat(want);const why=await p.$$eval('#sugg li.why',l=>l.map(x=>x.textContent).join(''));const res={q:qq,want:W&&W[0],top:hits[0]||null,okTop:W?W.includes(hits[0]):null,any:W?hits.some(h=>W.includes(h)):null,none:hits.length===0,why:!!why&&!why.startsWith('No match'),per};
        if(isDesc){log.desc.push({q:qq,want,top:hits[0]||null,ok:hits[0]===want});bump(hits[0]===want?'description_search_hit':'description_search_miss')}else log.search.push(res);
        if(hits.length){
          if(W&&!res.okTop&&res.any&&rnd()<0.7){await p.click(`#sugg li[data-t="${hits.find(h=>W.includes(h))}"]`)} // user scrolls to the right one
          else await p.keyboard.press('Enter');
          looked.push(await p.evaluate(()=>location.hash));
        }else{await p.keyboard.press('Escape');bump(res.why?'search_explained':'search_dead_end')}
        if(W){session.goal=W}
      }else if(false){}
      const hasNew=await p.$('#plan');
      if(hasNew&&rnd()<0.3){const f=rnd();
        const askOn=await p.$eval('#ask',x=>!x.hidden).catch(()=>false);
        if(askOn&&f<0.14){ // ask the planner, with questions like the eval set
          const c=pickR(EVC.ASSIST);
          await p.fill('#ai-q',c.q);await p.click('#ai-go');
          await p.waitForFunction(()=>!document.getElementById('ai-go').disabled&&document.getElementById('ai-reply').textContent!=='Thinking...',null,{timeout:5000});
          const st=await p.evaluate(()=>({t:location.hash.slice(1),how:document.getElementById('ai-how').textContent,reply:document.getElementById('ai-reply').textContent}));
          bump('asked_assistant');const want=c.expect.target;
          if(want===null)bump(/^Showing/.test(st.how)?'assistant_set_a_title_it_should_decline':'assistant_declined_correctly');
          else if(want)bump(st.t===want?'assistant_right_title':'assistant_wrong_title');
          if(/check stepped in/.test(st.how))bump('assistant_check_stepped_in');
          log.assist.push({id:c.id,tags:c.tags,want,got:st.t,how:st.how,reply:st.reply.slice(0,160)});
        }else if(f<0.35){ // plan my days
          if(!(await p.$eval('#plan',d=>d.open))){await p.click('#plan summary');bump('opened_plan')}else bump('plan_already_open')
          if(rnd()<0.4){await p.selectOption('#p-hpd',pickR(['1','2','3','4','5','6']));bump('changed_hours')}
          if(rnd()<0.3){await p.fill('#p-days',String(1+Math.floor(rnd()*14)));await p.press('#p-days','Tab');bump('changed_days')}
          if(await p.$('#pout .over')){bump('plan_over_capacity');const cb=await p.$('#pout .over button[data-m]');if(cb&&rnd()<0.6){await cb.click();bump('plan_switched_to_shorter');if(!(await p.$('#pout .over')))bump('plan_fits_after_switch')}}
          else bump('plan_fits');
          const cov=await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('mcu-road')||'{}');if(!S.t)return true;const L=MCU.plan(S.t,{}).filter(MCU.shown).filter(x=>!S.w[x.id]);const P=MCU.buildPlan(S.t,S.hpd||3);const ids=new Set(P.flat().map(o=>o.x.id));return L.every(x=>ids.has(x.id))});
          if(!cov)log.invariant.push(tag+': plan misses a title');
          if(rnd()<0.3){await p.evaluate(()=>document.getElementById('msg').textContent='');await p.click('#p-copy');await p.waitForFunction(()=>document.getElementById('msg').textContent.length>0,null,{timeout:2500}).catch(()=>{});const m=await p.textContent('#msg');bump(/copied/.test(m)?'plan_copied':'plan_copy_fallback')}
        }else if(f<0.5){ // key episodes
          const ke=await p.$('.ke summary');if(ke&&rnd()<0.7){await ke.click();bump('opened_key_episodes')}else{await p.click('#f-key');bump('toggled_key_episodes')}
        }else if(f<0.62){ // where to watch
          const n=await p.$$eval('.bx a[href^="https://www.justwatch.com/"]',a=>a.length);bump(n?'saw_where_to_watch':'no_where_to_watch');
        }else if(f<0.85){ // watch group
          const on=await p.$('#g-on');
          if(on){await p.evaluate(()=>document.getElementById('group').scrollIntoView());
            if(!(await on.isChecked())){await on.check();await p.fill('#g-nick',pickR(['Rob','Max','Lee','Kai','Dee']));bump('shared_progress')}
            const boxes=await p.$$('input[data-w]');if(boxes.length){await pickR(boxes).check().catch(()=>{})}
            await p.waitForTimeout(900);
            const saved=await p.evaluate(()=>!!(window.__STORE&&window.__STORE.progress.me));bump(saved?'share_saved':'share_not_saved');
            const sb=await p.$$eval('.seenby',x=>x.length);if(sb)bump('saw_friends_on_cards');
          }else bump('group_unavailable');
        }else{ // post-release vote
          await p.evaluate(()=>{window.__TODAY='2026-12-20T12:00:00'});
          await p.click('#chips button[data-t=doomsday]').catch(()=>{});await p.evaluate(()=>MCU.render());
          const vb=await p.$$('#votes input[data-v]');
          if(vb.length){await pickR(vb).check();await p.waitForTimeout(50);const ok=await p.evaluate(()=>!!(window.__STORE&&window.__STORE.votes.me));bump(ok?'voted':'vote_not_saved')}else bump('votes_closed');
        }
        await check(p,dev,tag);log.times.push(Date.now()-t0);continue;
      }
      if(a>=0.38&&await p.$eval('#sugg',u=>!u.hidden)){await p.mouse.click(5,5);bump('closed_dropdown_by_tapping_away')}
      if(a<0.38){}else if(a<0.48){await p.click('#m-'+pickR(MODES));bump('depth')}
      else if(a<0.56){await p.click(pickR(['#o-rel','#o-story']));bump('order')}
      else if(a<0.62){const f=pickR(['#f-tv','#f-ext','#f-seen']);await p.click(f);bump('filter '+f);if(await p.$('#showall')){bump('saw_hidden_warning');if(rnd()<0.5){await p.click('#showall');bump('used_show_all')}}}
      else if(a<0.72){const nud=await p.$('#road button[data-m]');if(nud&&rnd()<0.5){const m=await nud.getAttribute('data-m');await nud.click();bump(m===SHORT?'took_shorter_list_nudge':'took_more_context_nudge')}else{const boxes=await p.$$('input[data-w]');if(boxes.length){await pickR(boxes).click();bump('check_seen')}}}
      else if(a<0.77){const n=await p.$$eval('#thru option',o=>o.length);if(n>1){await p.selectOption('#thru',String(Math.floor(rnd()*(n-1))));bump('mark_through')}}
      else if(a<0.83){await p.click('#chips button >> nth='+Math.floor(rnd()*7));looked.push(await p.evaluate(()=>location.hash));bump('chip')}
      else if(a<0.87){await p.evaluate(()=>document.getElementById('msg').textContent='');await p.click('#copy');await p.waitForFunction(()=>document.getElementById('msg').textContent.length>0,null,{timeout:2500}).catch(()=>{});const m=await p.textContent('#msg');const fb=await p.$eval('#cpbox',x=>!x.hidden&&x.value.length>20).catch(()=>false);bump(m.includes('copied')?'copy_ok':fb?'copy_fallback_shown':'copy_fail')}
      else if(a<0.90){await p.reload();bump('reload')}
      else if(a<0.93){ // back button after looking at several roadmaps
        if(looked.length>=2){log.backTotal++;const before=await p.evaluate(()=>location.hash);await p.goBack().catch(()=>{});await p.waitForTimeout(30);const after=await p.evaluate(()=>location.href.startsWith('file:')?location.hash:'LEFT');if(after==='LEFT'||after===before||!after){log.backButton++;await p.goto(URL)}else bump('back_went_to_previous_roadmap')}
      }else if(a<0.96){await p.click('#clr');bump('clear')}
      else{const st=await check(p,dev,tag);if(st.len>40)bump('long_list_over_40');if(st.len===0)bump('empty_roadmap');}
      await check(p,dev,tag);
    }catch(e){log.errors.push(tag+' '+e.message.split('\n').filter(l=>/locator|element|waiting|intercept/.test(l)).slice(0,4).concat(e.message.split('\n')[0]).join(' | '));await p.keyboard.press('Escape').catch(()=>{})}
    log.times.push(Date.now()-t0);
  }
  if(session.goal){log.goalTotal=(log.goalTotal||0)+1;const t=await p.evaluate(()=>location.hash.slice(1));const seen=log.search.slice(-12).some(x=>x.okTop||x.any);if(seen)log.goalHit=(log.goalHit||0)+1}
}

// Whole-catalog sweep: list sizes for every title, depth and order
const sweep=await pages.desk.evaluate(MODES=>{
  const out=[];
  for(const id of Object.keys(MCU.by))for(const m of MODES){
    const L=MCU.plan(id,{m,o:'rel',tv:true,ext:true});
    const min=L.filter(x=>x.ty!=='s'&&x.len).reduce((a,x)=>a+x.len,0);
    out.push({id,t:MCU.by[id].t,m,n:L.length,h:Math.round(min/60),unk:L.filter(x=>x.len==null).length});
  }return out},MODES);
const extra=await pages.desk.evaluate(([SHORT,MODES])=>{if(!MCU.KE)return null;
  const r={};localStorage.clear();
  for(const t of ['ddba','vq','x972','mom','mz']){const L=MCU.plan(t,{m:'ess',tv:true,ext:true}).filter(MCU.shown);r[t]=L.filter(x=>MCU.KE[x.id]).map(x=>x.id)}
  const days={};for(const m of [...new Set([SHORT,'ess',MODES[1]])])for(const h of [2,3,4,6]){const P=MCU.E?MCU.E.buildPlan(MCU.E.plan('doomsday',{m}),h,{key:true}):MCU.buildPlan('doomsday',h,{m,tv:true,ext:true});days[m+'@'+h+'h']=P.length}
  return {keyTitles:r,doomsdayDays:days}},[SHORT,MODES]);
console.log('EXTRA',JSON.stringify(extra));
fs.writeFileSync(path.join(__dirname,'results-'+TAG+'.json'),JSON.stringify({log,sweep,judged},null,1));
// judge: how roadmaps for the 15 reference titles compare with outside guides
const agg=(L,lab)=>{if(!L.length)return;const n=L.length,avg=k=>(L.reduce((a,x)=>a+x[k],0)/n);
  console.log('JUDGE',lab,'views',n,'| all must-haves present',Math.round(L.filter(x=>x.recall===1).length/n*100)+'%','| avg padding titles',avg('pad').toFixed(1),'| views with 3+ padding',Math.round(L.filter(x=>x.pad>=3).length/n*100)+'%','| avg titles',avg('n').toFixed(1),'| avg hours',avg('h').toFixed(1))};
agg(judged.filter(x=>x.def),'default view');for(const m of MODES)agg(judged.filter(x=>x.m===m),'mode '+m);
const per={};for(const x of judged.filter(x=>x.def)){(per[x.t]=per[x.t]||[]).push(x)}
console.log('JUDGE per title (default view): title recall padding titles hours');for(const t in per){const x=per[t][0];console.log(' ',t,x.recall.toFixed(2),x.pad,x.n,x.h.toFixed(1))}
await b.close();
// summary
const S=log.search,tot=S.length;
const inCat=S.filter(x=>x.want),outCat=S.filter(x=>!x.want);
const topOk=inCat.filter(x=>x.okTop).length,anyOk=inCat.filter(x=>x.any).length;
console.log('sessions',log.sessions,'actions',log.actions,'errors',log.errors.length,'invariant fails',log.invariant.length,'overflow',log.overflow);
console.log('searches',tot,'in-catalog',inCat.length,'top hit right',topOk,'in list',anyOk,'out-of-catalog',outCat.length,'out-of-catalog showing a misleading hit',outCat.filter(x=>!x.none).length);
console.log('goal sessions found their title',log.goalHit,'of',log.goalTotal,'| out-of-catalog explained',outCat.filter(x=>x.why).length,'of',outCat.length);
console.log('back button broken',log.backButton,'of',log.backTotal);
const miss={};for(const x of inCat.filter(x=>!x.okTop)){const k=`${x.q} -> wanted ${x.want}, got ${x.top||'nothing'}${x.any?' (lower in list)':''}`;miss[k]=(miss[k]||0)+1}
console.log('MISSES');Object.entries(miss).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log(v,k));
const oc={};for(const x of outCat){const k=`${x.q} -> ${x.top||'no match'}`;oc[k]=(oc[k]||0)+1}
console.log('OUT OF CATALOG');Object.entries(oc).forEach(([k,v])=>console.log(v,k));
console.log('EVENTS',log.events);
if(log.assist.length){const A=log.assist,W=A.filter(x=>x.want),N=A.filter(x=>x.want===null);
  console.log('ASSISTANT asked',A.length,'| right title',W.filter(x=>x.got===x.want).length,'of',W.length,'| declined when it should',N.filter(x=>!/^Showing/.test(x.how)).length,'of',N.length,'| checks stepped in',A.filter(x=>/check stepped in/.test(x.how)).length);
  const miss={};for(const x of W.filter(x=>x.got!==x.want))miss[x.id]=(miss[x.id]||0)+1;console.log('ASSISTANT misses by case',miss)}
if(log.desc.length)console.log('DESCRIPTION SEARCH',log.desc.filter(x=>x.ok).length,'of',log.desc.length,'right first');
console.log('ERRORS',[...new Set(log.errors)].slice(0,15));
console.log('INVARIANTS',[...new Set(log.invariant.map(x=>x.split(': ')[1]))]);
const t=log.times.sort((a,b)=>a-b);console.log('action ms median',t[t.length>>1],'p95',t[Math.floor(t.length*.95)]);
const big=sweep.filter(x=>x.m===DEFM).sort((a,b)=>b.n-a.n).slice(0,8).map(x=>`${x.t}: ${x.n} titles, ${x.h}h`);console.log('BIGGEST ESSENTIALS',big);
console.log('ZERO-PREREQ TITLES',sweep.filter(x=>x.m===DEFM&&x.n===0).map(x=>x.t).join(', '));
})();
