// Time budget planner (prototype). Picks the most useful titles that fit a hard time limit.
// Multiple-choice knapsack over the target's Full context list: for each title, skip it, watch it in full, or watch
// key episodes where a guide exists. Exact dynamic programming over minutes. Deterministic. No AI, no server.
// Design: TIME-BUDGET-DESIGN.md. Deviations, all listed in eval/budget/BUDGET-REPORT.md:
//  (1) direct written links that the crash course drops still count high (8), so they come back once the title
//      that covered them is seen; crash course 10, other Essentials 5, Full context 1.
//  (2) prerequisites are not forced; a skipped one is noted on the card instead.
//  (3) story titles come first: background (Full context only) is used only to fill leftover time and can never
//      change which story titles are picked. (2 and the first draft of 1 were set before any results; 1 as written
//      and 3 came after run v0 failed T01 and T08.)
// Values are internal and never shown as a score.
(function(root){
const W={crash:10,direct:8,ess:5,full:1},STORY=1000,KEYSHARE=0.8,MAXMIN=2880;
function budgetPlan(E,tid,opt){
  opt={tv:true,ext:true,key:true,seen:{},...(opt||{})};
  const t=E.by[tid];if(!t)throw new Error('unknown title '+tid);
  const minutes=Math.max(0,Math.min(MAXMIN,Math.floor(+opt.minutes||0)));
  const seen=opt.seen||{},vis=x=>(opt.tv||x.ty==='m')&&(opt.ext||x.st==='M');
  const base={o:'rel',tv:opt.tv,ext:opt.ext};
  const list=m=>E.plan(tid,{...base,m}).filter(x=>x.kind!=='bg'&&vis(x)&&!seen[x.id]);
  const ess=list('ess'),essIds=new Set(ess.map(x=>x.id)),crash=new Set(E.crashPicks(tid));
  const cands=list('full');
  const items=cands.map(x=>{
    const tier=crash.has(x.id)?'crash':t.e.includes(x.id)?'direct':essIds.has(x.id)?'ess':'full';
    const guess=!!(x.prov&&x.prov[0]!=='confirmed');
    const v=W[tier]*10/(guess?2:1)*(tier==='full'?1:STORY);
    const opts=[{kind:'full',min:E.mins(x,false),val:v}];
    if(opt.key&&E.KE[x.id]){const km=E.mins(x,true);if(km<opts[0].min)opts.push({kind:'key',min:km,val:Math.round(v*KEYSHARE),n:E.KE[x.id].n})}
    return {x,tier,guess,opts};
  });
  // suffix DP: best[i][m] = [value, -count] for items i..n-1 within m minutes
  const n=items.length,better=(a,b)=>a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1]);
  const best=Array.from({length:n+1},()=>null);best[n]=Array.from({length:minutes+1},()=>[0,0]);
  for(let i=n-1;i>=0;i--){const row=new Array(minutes+1),nx=best[i+1];
    for(let m=0;m<=minutes;m++){let b=nx[m];for(const o of items[i].opts)if(o.min<=m){const r=nx[m-o.min],c=[r[0]+o.val,r[1]-1];if(better(c,b))b=c}row[m]=b}
    best[i]=row}
  // forward pass: on a tie, take the earlier title (items are in release order)
  const pick=new Map();let m=minutes;
  for(let i=0;i<n;i++){const target=best[i][m];let chosen=null;
    for(const o of items[i].opts)if(o.min<=m){const r=best[i+1][m-o.min];if(r[0]+o.val===target[0]&&r[1]-1===target[1]&&(!chosen||o.val>chosen.val))chosen=o}
    if(chosen){pick.set(items[i].x.id,chosen);m-=chosen.min}}
  const used=minutes-m;
  const essMin=ess.reduce((a,x)=>a+E.mins(x,opt.key),0);
  const name=id=>E.by[id].t;
  const out={target:tid,minutes,used,essentialsMinutes:essMin,essentialsFit:essMin<=minutes,watch:[],key:[],skipped:[]};
  for(const it of items){const o=pick.get(it.x.id),x=it.x;
    const why=(E.WHY[tid+'>'+x.id])||x.reason||null;
    if(o){const missing=x.e.filter(p=>essIds.has(p)&&!pick.has(p)&&!seen[p]&&cands.some(c=>c.id===p)).map(name);
      const row={id:x.id,title:x.t,min:o.min,tier:it.tier,guess:it.guess,why,needsSkipped:missing};
      if(o.kind==='key'){row.keyEpisodes=o.n;row.fullMin=it.opts[0].min;out.key.push(row)}else out.watch.push(row)}
    else{const tooBig=it.opts.every(p=>p.min>minutes);
      const r=it.tier==='direct'||it.tier==='crash'?(tooBig?'Skipped for time. It leads straight into this, but on its own it needs more time than you have.':'Skipped for time. It leads straight into this, but it didn\'t fit with the other picks.')
        :it.tier==='ess'?'Skipped for time. It helps with the story, but other picks mattered more for the time you have.'
        :'Skipped. Background only, not needed for the story.';
      out.skipped.push({id:x.id,title:x.t,min:it.opts[0].min,tier:it.tier,guess:it.guess,reason:r+(it.guess?' Its link is a guess until the film is out.':'')})}}
  out.value=best[0][minutes][0];
  return out;
}
// what 1 and 2 more hours would add
function moreTime(E,tid,opt){const now=budgetPlan(E,tid,opt),ids=p=>new Set([...p.watch,...p.key].map(x=>x.id));
  return [60,120].map(extra=>{if(now.minutes+extra>MAXMIN)return null;const p=budgetPlan(E,tid,{...opt,minutes:now.minutes+extra}),a=ids(now),b=ids(p);
    const all=[...now.watch,...now.key,...p.watch,...p.key],story=id=>all.find(x=>x.id===id).tier!=='full';
    return {extra,adds:[...p.watch,...p.key].filter(x=>!a.has(x.id)&&x.tier!=='full').map(x=>x.title),drops:[...a].filter(i=>!b.has(i)&&story(i)).map(i=>E.by[i].t)}}).filter(Boolean)}
const B={budgetPlan,moreTime,W,KEYSHARE,MAXMIN,STORY};
if(typeof module!=='undefined'&&module.exports)module.exports=B;else root.MCUB=B;
})(typeof window!=='undefined'?window:globalThis);
