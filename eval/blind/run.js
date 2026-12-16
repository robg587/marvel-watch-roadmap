// Blind-evaluation runner. Executes externally written cases against a frozen build and records raw output only.
// It never scores and never reads expected answers. Run:
//   node eval/blind/run.js <cases.json> <out-dir> [page.html] [commit]
// cases.json: [{id, category, target:"<exact catalog title>", settings:{...}, steps:[...], screenshots:bool}]
//   settings (defaults): {level:"ess", order:"rel", tv:true, ext:true, hide:false, key:false, seen:[]}
//   steps, run in order: {do:"record", label} · {do:"level", value:"crash"|"ess"|"full"} · {do:"order", value:"rel"|"story"}
//     {do:"tv"|"ext"|"hide"|"key", value:true|false} · {do:"seenTitle", title} · {do:"seenFirst", n, type:"movie"|"any"}
//     {do:"fit", minutes} opens "Fit it to my time" and sets the time (builds without the panel report Unsupported feature)
//   With no steps, the case records one state, labelled "result".
// Each case starts in a new browser context (empty storage), so nothing carries over between cases.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [casesFile,outDir,pageArg,commit]=process.argv.slice(2);
if(!casesFile||!outDir){console.error('usage: node eval/blind/run.js <cases.json> <out-dir> [page.html] [commit]');process.exit(2)}
const ROOT=path.join(__dirname,'..','..');
const PAGE=path.resolve(pageArg||path.join(ROOT,'index.html'));
const CASES=JSON.parse(fs.readFileSync(casesFile,'utf8'));
fs.mkdirSync(path.join(outDir,'screenshots'),{recursive:true});
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const DEF={level:'ess',order:'rel',tv:true,ext:true,hide:false,key:false,seen:[]};
const BTN={level:{crash:'#m-crash',ess:'#m-ess',full:'#m-full'},order:{rel:'#o-rel',story:'#o-story'}};
const BOX={tv:'#f-tv',ext:'#f-ext',hide:'#f-seen',key:'#f-key'};
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');

(async()=>{
  const b=await chromium.launch();
  const meta={runner:'eval/blind/run.js',runnerSha256:sha(__filename),page:path.basename(PAGE),pageSha256:sha(PAGE),commit:commit||null,
    executedAt:new Date().toISOString(),browser:'Chromium '+b.version(),viewport:'1200x900, deviceScaleFactor 1',storage:'fresh context per case',
    stubs:'fakeclaude.js (in-memory shared storage and a rule-based stand-in model; recommendations do not use it)'};
  const results=[];
  for(const c of CASES){
    const ctx=await b.newContext({viewport:{width:1200,height:900}});
    await ctx.addInitScript({path:path.join(ROOT,'fakeclaude.js')});
    const p=await ctx.newPage();const errs=[];
    p.on('pageerror',e=>errs.push('pageerror: '+String(e.message||e)));
    p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    const r={id:c.id,category:c.category,target:c.target,requestedSettings:{...DEF,...(c.settings||{})},actions:[],states:[],errors:errs,unsupported:[],status:null};
    try{
      await p.goto('file://'+PAGE);await p.waitForTimeout(250);
      meta.appVersion=meta.appVersion||await p.evaluate(()=>MCU.E.version);
      const cat=await p.evaluate(()=>Object.values(MCU.E.by).map(x=>({id:x.id,t:x.t})));
      const tgt=cat.find(x=>norm(x.t)===norm(c.target));
      if(!tgt){r.status='Unsupported title';r.unsupported.push(`"${c.target}" is not in the catalog`);results.push(r);await ctx.close();console.log(r.id,r.status);continue}
      r.targetId=tgt.id;
      await p.goto('file://'+PAGE+'#'+tgt.id);await p.waitForTimeout(250);
      // apply settings through the page's own controls
      const setLevel=async v=>{const s=BTN.level[v];if(!s||!(await p.$(s))){r.unsupported.push('level '+v);return false}await p.click(s);await p.waitForTimeout(120);return true};
      const setOrder=async v=>{const s=BTN.order[v];if(!(await p.$(s))){r.unsupported.push('order '+v);return false}await p.click(s);await p.waitForTimeout(120);return true};
      const setBox=async(k,v)=>{const s=BOX[k];if(!(await p.$(s))){r.unsupported.push('control '+k);return false}if((await p.isChecked(s))!==v)await p.click(s);await p.waitForTimeout(120);return true};
      const S=r.requestedSettings;
      await setLevel(S.level);await setOrder(S.order);for(const k of ['tv','ext','key','hide'])await setBox(k,S[k]);
      for(const t of S.seen||[])await seenTitle(t);
      async function seenTitle(title){const id=(cat.find(x=>norm(x.t)===norm(title))||{}).id;
        const box=id&&await p.$(`#road input[data-w="${id}"]`);
        if(!box){r.unsupported.push(`cannot mark "${title}" seen: not on the displayed list`);return null}
        if(!(await box.isChecked()))await box.click();await p.waitForTimeout(120);return id}
      const record=async label=>{
        const st=await p.evaluate(()=>{
          const T=s=>{const e=document.querySelector(s);return e?e.innerText.trim():null};
          const S=JSON.parse(localStorage.getItem('mcu-road')||'{}');const E=MCU.E;
          const cards=[...document.querySelectorAll('#road li.st:not(.goal)')].map(li=>{
            const id=li.querySelector('input[data-w]')?.dataset.w;const x=E.by[id]||{};
            const tags=[...li.querySelectorAll('.meta span')].map(s=>s.innerText.trim());
            return {position:+li.querySelector('.dot').innerText.trim(),id,title:li.querySelector('h3').innerText.trim(),
              classification:(li.querySelector('.meta .tag.ess,.meta .tag.hlp,.meta .tag.bgk')||{}).innerText||null,
              basis:(li.querySelector('.meta .tag.bas')||{}).innerText||null,metaTags:tags,
              universe:tags.includes('Other universe')?'Other universe':'Main timeline',notOutYet:tags.includes('Not out yet'),
              explanation:(li.querySelector('.why')||{}).innerText||null,
              provisionalBasis:(li.querySelector('.pv')||{}).innerText||null,description:(li.querySelector('.nt')||{}).innerText||null,
              connection:[...li.querySelectorAll('.lead')].map(e=>e.innerText).find(t=>!t.startsWith('Watch:'))||null,
              watch:[...li.querySelectorAll('.lead')].map(e=>e.innerText).find(t=>t.startsWith('Watch:'))||null,
              keyEpisodes:[...li.querySelectorAll('.ke li')].map(e=>e.innerText),seen:li.querySelector('input[data-w]').checked,
              releaseDate:x.d,type:{m:'Movie',s:'Series',p:'Special'}[x.ty]||x.ty,studioGroup:x.g,
              runtimeDisplayed:tags.find(t=>/min$|episodes/.test(t))||null,runtimeMinutes:E.mins(x,!!S.key),keyEpisodesAvailable:!!E.KE[id]}});
          const goal=document.querySelector('#road li.goal');const all=E.plan(S.t,S).filter(MCU.shown);
          return {settings:{level:S.m,order:S.o,tv:S.tv,ext:S.ext,hide:S.hide,key:S.key,seen:Object.keys(S.w||{}).filter(k=>S.w[k])},
            pressed:[...document.querySelectorAll('[aria-pressed=true]')].map(e=>e.id).filter(Boolean),
            summary:T('#rs'),newcomerLine:T('#newb'),provisionalBanner:T('#prov'),warning:T('#warn'),
            counter:{number:T('#n'),label:T('#nl')},progress:{text:T('#pl'),barPercent:(document.getElementById('pb')||{}).style?.width||null},
            timeLeftDisplayed:T('#tl'),nextUp:T('#nx'),emptyState:T('#road li.empty'),
            cards,goalCard:goal?goal.innerText:null,
            totals:{listTitles:all.length,displayedCards:cards.length,remainingTitles:all.filter(x=>!S.w[x.id]).length,
              listMinutes:all.reduce((a,x)=>a+E.mins(x,!!S.key),0),remainingMinutes:all.filter(x=>!S.w[x.id]).reduce((a,x)=>a+E.mins(x,!!S.key),0),
              estimatedRuntimes:all.filter(x=>x.len==null).map(x=>x.t)},
            dayPlanSummary:T('#psum'),
            fit:(document.getElementById('fit')||{}).open&&S.fit?{minutes:S.fit,summary:T('#fsum'),text:T('#fout'),
              plan:window.MCUB?(p=>({recommended:[...p.watch,...p.key].map(x=>({id:x.id,title:x.title,minutes:x.min,keyEpisodes:x.keyEpisodes||null,previousChapterFor:x.previousChapterFor||[]})),
                didNotFit:(p.notFit||p.skipped||[]).map(x=>({id:x.id,title:x.title,reason:x.reason})),optional:(p.optional||[]).map(x=>x.title),
                warnings:p.warnings||[],minutesUsed:p.used,minutesLeft:p.left??(S.fit-p.used)}))(MCUB.budgetPlan(E,S.t,{minutes:S.fit,tv:S.tv,ext:S.ext,key:S.key,seen:S.w})):null}:null}});
        if(c.screenshots){const f=`${c.id}-${r.states.length+1}-${label.replace(/[^a-z0-9]+/gi,'-')}.png`;
          await p.screenshot({path:path.join(outDir,'screenshots',f),fullPage:true});st.screenshot='screenshots/'+f}
        r.states.push({label,...st})};
      const steps=c.steps&&c.steps.length?c.steps:[{do:'record',label:'result'}];
      for(const s of steps){
        r.actions.push(s);
        if(s.do==='record')await record(s.label||'state');
        else if(s.do==='level')await setLevel(s.value);
        else if(s.do==='order')await setOrder(s.value);
        else if(BOX[s.do])await setBox(s.do,s.value);
        else if(s.do==='seenTitle')s.markedId=await seenTitle(s.title);
        else if(s.do==='seenFirst'){const ids=await p.$$eval('#road li.st:not(.goal)',(ls,ty)=>ls.map(li=>({id:li.querySelector('input[data-w]').dataset.w,ty:MCU.E.by[li.querySelector('input[data-w]').dataset.w].ty})).filter(x=>ty!=='movie'||x.ty==='m').map(x=>x.id),s.type||'any');
          s.markedIds=ids.slice(0,s.n);if(s.markedIds.length<s.n)r.unsupported.push(`only ${s.markedIds.length} matching titles to mark`);
          for(const id of s.markedIds){await p.click(`#road input[data-w="${id}"]`);await p.waitForTimeout(120)}}
        else if(s.do==='fit'){if(!(await p.$('#f-min'))){r.unsupported.push('control fit');continue}
          await p.evaluate(()=>{document.getElementById('fit').open=true});const v=String(s.minutes);
          if(await p.$(`#f-min option[value="${v}"]`))await p.selectOption('#f-min',v);else{await p.selectOption('#f-min','c');await p.fill('#f-hrs',String(s.minutes/60))}
          await p.waitForTimeout(150)}
        else r.unsupported.push('unknown step '+s.do);
      }
      r.status=errs.some(e=>e.startsWith('pageerror'))?'Application error':r.unsupported.some(u=>/^(level|order|control|unknown)/.test(u))?'Unsupported feature':'Successfully executed';
    }catch(e){r.status='Test harness error';r.harnessError=String(e.stack||e).split('\n').slice(0,4).join(' | ')}
    results.push(r);await ctx.close();
    console.log(r.id,r.status,r.states.map(s=>`${s.label}:${s.cards.length}`).join(' '));
  }
  await b.close();
  fs.writeFileSync(path.join(outDir,'raw-results.json'),JSON.stringify({meta,results},null,1));
  console.log('wrote',path.join(outDir,'raw-results.json'));
})();
