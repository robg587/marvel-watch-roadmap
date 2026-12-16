// Time budget planner (prototype, v2). Picks the most useful titles that fit a time limit. The limit is a maximum,
// not a target: leftover time stays unused unless the viewer adds optional background themselves.
// Multiple-choice knapsack over minutes, exact, deterministic, in the browser. No AI, no server.
// Method, weights, deviations and limits: eval/budget/METHOD.md.
(function(root){
const W={crash:10,direct:8,ess:5,full:0},KEYSHARE=0.8,MAXMIN=2880,MAXGROUP=10,CHAPTER=1;
// "Next chapter" prerequisite: a written story link from y back to z where both have exactly the same leads.
const sameLeads=(a,b)=>a.P.length&&a.P.length===b.P.length&&a.P.every(p=>b.P.includes(p));
const prevChapters=(E,x)=>x.e.filter(d=>E.by[d]&&sameLeads(x,E.by[d]));
function budgetPlan(E,tid,opt){
  opt={tv:true,ext:true,key:true,seen:{},...(opt||{})};
  const t=E.by[tid];if(!t)throw new Error('unknown title '+tid);
  const minutes=Math.max(0,Math.min(MAXMIN,Math.floor(+opt.minutes||0)));
  const seen=opt.seen||{},vis=x=>(opt.tv||x.ty==='m')&&(opt.ext||x.st==='M');
  const base={o:'rel',tv:opt.tv,ext:opt.ext};
  const raw=m=>E.plan(tid,{...base,m}).filter(x=>x.kind!=='bg');
  const ess=raw('ess').filter(x=>vis(x)&&!seen[x.id]),essIds=new Set(ess.map(x=>x.id)),crash=new Set(E.crashPicks(tid));
  const full=raw('full'),cands=full.filter(x=>vis(x)&&!seen[x.id]),candIds=new Set(cands.map(x=>x.id));
  const info=new Map(cands.map(x=>{
    const tier=crash.has(x.id)?'crash':t.e.includes(x.id)?'direct':essIds.has(x.id)?'ess':'full';
    const guess=!!(x.prov&&x.prov[0]!=='confirmed');
    const v=W[tier]*10/(guess?2:1);
    const opts=[{kind:'full',min:E.mins(x,false),val:v}];
    if(opt.key&&E.KE[x.id]){const km=E.mins(x,true);if(km<opts[0].min)opts.push({kind:'key',min:km,val:Math.round(v*KEYSHARE),n:E.KE[x.id].n})}
    return [x.id,{x,tier,guess,opts,prev:prevChapters(E,x).filter(d=>candIds.has(d))}]}));
  const story=cands.filter(x=>info.get(x.id).tier!=='full');
  // members of the knapsack: story titles, plus background titles that are a story title's previous chapter
  const members=new Set(story.map(x=>x.id));for(const x of story)for(const d of info.get(x.id).prev)members.add(d);
  // groups: titles joined by next-chapter links, solved together so a chapter never appears without the one before
  const par=new Map([...members].map(i=>[i,i])),find=i=>par.get(i)===i?i:(par.set(i,find(par.get(i))),par.get(i));
  for(const i of members)for(const d of info.get(i).prev)if(members.has(d))par.set(find(i),find(d));
  const groups=new Map();for(const i of members){const r=find(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i)}
  // group order (used for ties): by the earliest story pick in the group, so a background chapter doesn't move its group up
  const rel=i=>E.by[i].d,first=g=>g.filter(i=>info.get(i).tier!=='full').map(rel).sort()[0];
  const G=[...groups.values()].map(g=>g.sort((a,b)=>rel(a).localeCompare(rel(b))||a.localeCompare(b))).sort((a,b)=>first(a).localeCompare(first(b))||a[0].localeCompare(b[0]));
  // each group's options: every valid subset, with each member watched in full or as key episodes.
  // Valid: a background member is only there as a previous chapter; every member chosen in its own right has its
  // previous chapters in the plan. A background title that is only someone's previous chapter doesn't pull in its own.
  const gopts=G.map(g=>{
    if(g.length>MAXGROUP)throw new Error('group too large '+g.join());
    const out=[],k=g.length,choice=new Array(k).fill(-1);
    const rec=j=>{
      if(j===k){const on=new Set(g.filter((_,i)=>choice[i]>=0));if(!on.size)return;
        const pulled=new Set();for(const i of on)for(const d of info.get(i).prev)if(on.has(d))pulled.add(d);
        for(const i of on){const it=info.get(i),own=it.tier!=='full';
          if(!own&&!pulled.has(i))return;                // no background filler: background only as a previous chapter
          if(it.tier==='ess'&&!it.prev.every(d=>on.has(d)))return; // a context pick needs its previous chapter
        }
        // a background chapter counts 1, far below any story pick (25 or more), so it goes in only when time is left over
        let min=0,val=0;const pick=[];g.forEach((id,i)=>{if(choice[i]>=0){const o=info.get(id).opts[choice[i]];min+=o.min;val+=info.get(id).tier==='full'?CHAPTER:o.val;pick.push([id,o])}});
        out.push({min,val,n:pick.length,pick});return}
      for(let c=-1;c<info.get(g[j]).opts.length;c++){choice[j]=c;rec(j+1)}};
    rec(0);
    // deterministic order: more value, fewer titles, then the earlier titles
    return out.sort((a,b)=>b.val-a.val||a.n-b.n||a.pick.map(p=>rel(p[0])).join().localeCompare(b.pick.map(p=>rel(p[0])).join()));
  });
  // suffix DP over groups: best[i][m] = [value, -count]
  const n=G.length,better=(a,b)=>a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1]);
  const best=Array.from({length:n+1},()=>null);best[n]=Array.from({length:minutes+1},()=>[0,0]);
  for(let i=n-1;i>=0;i--){const row=new Array(minutes+1),nx=best[i+1];
    for(let m=0;m<=minutes;m++){let b=nx[m];for(const o of gopts[i])if(o.min<=m){const r=nx[m-o.min],c=[r[0]+o.val,r[1]-o.n];if(better(c,b))b=c}row[m]=b}
    best[i]=row}
  // forward pass: on a tie, take the earlier group (groups are in release order), then its first listed option
  const pick=new Map();let m=minutes;
  for(let i=0;i<n;i++){const target=best[i][m];
    const o=gopts[i].find(o=>o.min<=m&&(r=>r[0]+o.val===target[0]&&r[1]-o.n===target[1])(best[i+1][m-o.min]));
    if(o){for(const [id,op] of o.pick)pick.set(id,op);m-=o.min}}
  const used=minutes-m,name=id=>E.by[id].t;
  const essMin=ess.reduce((a,x)=>a+E.mins(x,opt.key),0);
  const out={target:tid,minutes,used,left:minutes-used,essentialsMinutes:essMin,essentialsFit:essMin<=minutes,
    watch:[],key:[],notFit:[],optional:[],warnings:[]};
  for(const x of cands){const it=info.get(x.id),o=pick.get(x.id);
    const why=(E.WHY[tid+'>'+x.id])||x.reason||null;
    if(o){
      const forOf=[...pick.keys()].filter(y=>info.get(y).prev.includes(x.id)).map(name);
      // soft prerequisites: written links to other leads (crossovers) that are in the Essentials but not in the plan
      const soft=x.e.filter(p=>!info.get(x.id).prev.includes(p)&&essIds.has(p)&&!pick.has(p)&&!seen[p]).map(name);
      // previous chapters that can't be in the plan because a filter hides them
      const hidden=prevChapters(E,x).filter(d=>!seen[d]&&!candIds.has(d)&&full.some(f=>f.id===d)).map(name);
      const row={id:x.id,title:x.t,min:o.min,tier:it.tier,guess:it.guess,why,previousChapterFor:forOf,buildsOnSkipped:soft,hiddenByFilter:hidden};
      if(o.kind==='key'){row.keyEpisodes=o.n;row.fullMin=it.opts[0].min;out.key.push(row)}else out.watch.push(row);
      if(hidden.length)out.warnings.push(`${x.t} follows ${hidden.join(', ')}, which your filters hide.`);
      const missed=it.prev.filter(d=>!pick.has(d)).map(name);
      if(missed.length&&it.tier!=='full')out.warnings.push(`${x.t} follows ${missed.join(', ')}, which didn't fit with the other picks. It stays in the plan because ${t.t} picks up straight from it.`);
    }else if(it.tier!=='full'){
      const tooBig=it.opts.every(p=>p.min>minutes),needs=it.tier==='ess'?it.prev.filter(d=>!pick.has(d)).map(name):[];
      const r=tooBig?'On its own it needs more time than you have.'
        :needs.length?`It follows ${needs.join(', ')}, and the two together didn't fit.`
        :it.tier==='ess'?'It helps with the story, but other picks mattered more for the time you have.'
        :'It leads straight into this, but it didn\'t fit with the other picks.';
      out.notFit.push({id:x.id,title:x.t,min:it.opts[0].min,tier:it.tier,guess:it.guess,reason:r+(it.guess?' Its link is a guess until the film is out.':'')});
    }}
  // optional background: never added by the planner; listed only if it would fit in the time left
  for(const x of cands){const it=info.get(x.id);if(it.tier==='full'&&!pick.has(x.id)&&it.opts[0].min<=out.left)
    out.optional.push({id:x.id,title:x.t,min:it.opts[0].min,guess:it.guess})}
  out.skippedBackground=cands.filter(x=>info.get(x.id).tier==='full'&&!pick.has(x.id)).length;
  out.value=best[0][minutes][0];
  return out;
}
// what 1 and 2 more hours would add to the recommended plan
function moreTime(E,tid,opt){const now=budgetPlan(E,tid,opt),ids=p=>new Set([...p.watch,...p.key].map(x=>x.id));
  return [60,120].map(extra=>{if(now.minutes+extra>MAXMIN)return null;const p=budgetPlan(E,tid,{...opt,minutes:now.minutes+extra}),a=ids(now),b=ids(p);
    return {extra,adds:[...p.watch,...p.key].filter(x=>!a.has(x.id)).map(x=>x.title),drops:[...a].filter(i=>!b.has(i)).map(i=>E.by[i].t)}}).filter(Boolean)}
const B={budgetPlan,moreTime,prevChapters,W,KEYSHARE,MAXMIN};
if(typeof module!=='undefined'&&module.exports)module.exports=B;else root.MCUB=B;
})(typeof window!=='undefined'?window:globalThis);
