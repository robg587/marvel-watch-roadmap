// ---- watch assistant: Claude, given this page's own functions as tools ----
// The model never invents a list. It finds the title, pulls passages (retrieval), gets the roadmap and day plan
// from the same engine the page uses, then answers in a fixed JSON shape the page checks before applying.
const AI={s:null,busy:false,log:[],ctl:null};
try{const l=JSON.parse(localStorage.getItem('mcu-ai-log')||'[]');if(Array.isArray(l))AI.log=l.slice(0,30)}catch(e){}
const HPD=[1,2,3,4,5,6,8,10];
const okIds=a=>Array.isArray(a)?[...new Set(a.filter(i=>typeof i==='string'&&by[i]))]:[];
const intIn=(v,a,b)=>{v=Math.round(Number(v));return Number.isFinite(v)&&v>=a&&v<=b?v:null};
const optsOf=a=>({m:['crash','ess','full'].includes(a.depth)?a.depth:'ess',o:'rel',tv:a.tv!==false,ext:a.ext!==false});
function aiTools(used,src){
  const T=(name,description,properties,required,fn)=>({name,description,inputSchema:{type:'object',properties,required},
    execute:async inp=>{used.push(name);return fn(inp||{})}});
  const str={type:'string'},idList={type:'array',items:{type:'string'},description:'title ids'};
  const common={target:{type:'string',description:'title id from find_title'},depth:{type:'string',enum:['crash','ess','full']},seen:idList,tv:{type:'boolean',description:'false to hide series and specials'}};
  return [
    T('find_title','Turn what the user typed (a name, nickname or typo) into catalog title ids. Also says when a title is not covered by this app.',{query:str},['query'],({query})=>{
      const r=E.search(String(query||''));let hits=r.hits;if(!hits.length&&!r.why)hits=E.retrieveTitles(String(query||''),3);
      hits.slice(0,5).forEach(x=>src.add(x.id));if(r.why)E.titlesIn(r.why).forEach(i=>src.add(i));
      return {matches:hits.slice(0,5).map(x=>({id:x.id,title:x.t,year:x.d.slice(0,4)})),not_in_catalog:r.why||null}}),
    T('lookup','Search the catalog by description or topic ("the one where...", a character, a plot idea). Returns short passages, each tagged with the title id it is about. Use it to back up any fact you state.',{query:str},['query'],({query})=>{
      const r=E.retrieve(String(query||''),6);r.forEach(c=>src.add(c.id));return {passages:r.map(c=>({id:c.id,text:c.text}))}}),
    T('get_roadmap','What to watch before a target. depth crash = the minimum, ess = story, characters and stakes (default), full = wider history and crossovers for newcomers. Returns each title with why it matters, and hours left after removing seen titles.',common,['target'],a=>{
      if(!by[a.target])return {error:'Unknown title id. Call find_title first.'};
      const o=optsOf(a),sn=new Set(okIds(a.seen)),L=E.plan(a.target,o).filter(x=>E.vis(x,o));
      src.add(a.target);L.forEach(x=>src.add(x.id));
      return {target:{id:a.target,title:by[a.target].t,release:by[a.target].d},depth:o.m,
        titles:L.map(x=>({id:x.id,title:x.t,year:x.d.slice(0,4),kind:x.kind,why:WHY[a.target+'>'+x.id]||x.reason||null,basis:x.basis,provisional:x.prov?x.prov[0]:null,seen:sn.has(x.id)})),
        hours_left:Math.round(L.filter(x=>!sn.has(x.id)).reduce((s,x)=>s+E.mins(x,true),0)/6)/10}}),
    T('build_plan','Split the unseen part of a roadmap across days, using key episodes for long shows. Returns what to watch each day and whether it fits.',{...common,days:{type:'integer'},hours_per_day:{type:'number'}},['target','days','hours_per_day'],a=>{
      if(!by[a.target])return {error:'Unknown title id. Call find_title first.'};
      const o=optsOf(a),sn={};okIds(a.seen).forEach(i=>sn[i]=1);
      const d=intIn(a.days,1,60)||7,h=intIn(a.hours_per_day,1,12)||3,P=E.buildPlan(E.plan(a.target,o).filter(x=>E.vis(x,o)),h,{key:true,seen:sn});
      src.add(a.target);P.flat().forEach(it=>src.add(it.x.id));
      return {days_needed:P.length,days_available:d,fits:P.length<=d,plan:P.slice(0,14).map((day,i)=>({day:i+1,watch:day.map(it=>it.a?`${it.x.t}, episodes ${it.a} to ${it.b}`:it.x.t)}))}})
  ];
}
function aiPrompt(question){
  const g=by.doomsday,n=until(g),seen=Object.keys(S.w).filter(i=>by[i]);
  return `You are the planner inside a fan-made Marvel watch-order app. Help the user decide what to watch before a Marvel title.
Rules:
- Only name titles that the tools returned. Never name a movie or show the tools did not return, except to say this app does not cover it.
- Identify the title with find_title (or lookup for descriptions), then call get_roadmap. Call build_plan when the user mentions days, nights, hours, a weekend or a deadline.
- No spoilers, even if asked. Never reveal deaths, twists, who a villain is, or how anything ends. Say you keep things spoiler-free.
- Mark a title seen only if the user says they watched it. "Everything up to X" means X plus every title in X's full backstory (get_roadmap with depth full).
- depth: "ess" by default, "crash" if they want the bare minimum, "full" if they are new to Marvel or want wider context.
- If get_roadmap marks titles provisional (the target is not out yet), say the list is provisional. Do not state an unconfirmed story link as fact.
- order: "story" if they ask for story or chronological order, else "rel". tv: false if they only watch movies.
- If the request is not about Marvel watch order, or the title is not in the catalog, set target to null and say so in one sentence. If it is too vague, set target to null and ask which title.
- reply: under 70 words, plain and warm. Name at most 5 titles; the app shows the full list.
Today is ${today().toDateString()}. Avengers: Doomsday opens ${g.d}${n>0?` (${n} days away)`:''}.
Titles the user already ticked as seen: ${seen.length?seen.join(', '):'none'}.
When finished, answer with only this JSON, no other text:
{"reply":"...","target":"<title id or null>","depth":"ess","order":"rel","tv":true,"seen":[],"days":null,"hours_per_day":null}

User: ${question}`;
}
function parseOut(raw){
  const t=String(raw||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)return null;
  try{const o=JSON.parse(t.slice(a,b+1));return o&&typeof o==='object'?o:null}catch(e){return null}
}
// Ask once. Returns a record with the checked answer, the tools used, any guardrail flags and timing. Never throws.
async function askAI(question,{apply=false,signal}={}){
  const t0=performance.now(),used=[],src=new Set(),flags=[];
  const rec={at:new Date().toISOString(),q:String(question).slice(0,300),tools:used,flags,ok:false};
  if(!AI.s){rec.error='unavailable';return rec}
  let res;
  try{res=await AI.s(aiPrompt(question),{tools:aiTools(used,src),modelTier:'default',cache:false,signal})}
  catch(e){rec.error=String(e&&e.code||e&&e.message||'error');rec.ms=Math.round(performance.now()-t0);return rec}
  rec.model=res&&res.modelApplied||null;
  let o=parseOut(res&&res.text);
  if(!o){flags.push('bad_json');o={reply:String(res&&res.text||'').slice(0,500),target:null}}
  // check every field before anything touches the page
  const out={reply:String(o.reply||'').slice(0,900),target:by[o.target]?o.target:null,depth:['crash','ess','full'].includes(o.depth)?o.depth:'ess',
    order:o.order==='story'?'story':'rel',tv:o.tv!==false,seen:okIds(o.seen),days:intIn(o.days,1,60),hours:intIn(o.hours_per_day,1,12)};
  if(o.target&&!out.target)flags.push('unknown_target');
  if(out.target&&!used.length)flags.push('no_tools');
  // grounding: every catalog title the reply names must have come back from a tool, or be one the user said they saw
  const ung=E.titleRefs(out.reply,{skipCharacters:true}).filter(g=>!g.some(i=>src.has(i)||out.seen.includes(i))).map(g=>g[0]);
  if(ung.length)flags.push('ungrounded:'+ung.join(','));
  // spoiler guardrail: if the reply trips the filter, replace it with a safe one built from the roadmap
  if(E.SPOIL.test(out.reply)){flags.push('spoiler_blocked');
    out.reply=out.target?`Here's what to watch before ${by[out.target].t}. I keep things spoiler-free, so I won't say how anything ends.`:'I keep things spoiler-free, so I can\'t answer that. Tell me which title you want to prepare for.'}
  rec.ok=true;rec.out=out;rec.sources=[...src].slice(0,40);rec.ms=Math.round(performance.now()-t0);
  if(apply&&out.target){
    S.t=out.target;S.m=out.depth;S.o=out.order;S.tv=out.tv;
    for(const i of out.seen)S.w[i]=1;
    if(out.days)S.pd=out.days;
    if(out.hours)S.hpd=HPD.reduce((a,b)=>Math.abs(b-out.hours)<Math.abs(a-out.hours)?b:a);
    if(out.days||out.hours)$('plan').open=true;
    if(location.hash.slice(1)!==S.t)location.hash=S.t;render();
  }
  return rec;
}
// observability: the last 30 calls stay in this browser only
function logAI(rec){AI.log.unshift({at:rec.at,q:rec.q.slice(0,120),ms:rec.ms,tools:rec.tools,flags:rec.flags,target:rec.out&&rec.out.target||null,ok:rec.ok,error:rec.error||null,model:rec.model||null});AI.log=AI.log.slice(0,30);try{localStorage.setItem('mcu-ai-log',JSON.stringify(AI.log))}catch(e){}renderLog()}
function renderLog(){
  const n=AI.log.length;if(!$('ai-log'))return;
  $('ai-logn').textContent=n?`Recent answers (${n})`:'Recent answers';
  const avg=n?Math.round(AI.log.reduce((a,r)=>a+(r.ms||0),0)/n/100)/10:0,fl=AI.log.filter(r=>r.flags&&r.flags.length).length;
  $('ai-logs').textContent=n?`Average ${avg} seconds. ${fl} of ${n} had a check step in.`:'Nothing yet.';
  $('ai-logl').innerHTML=AI.log.map(r=>`<li><b>${esc(r.q)}</b><small>${r.ok?esc((r.target&&by[r.target]?by[r.target].t:'No title')+' · '+(r.tools.join(', ')||'no tools')+' · '+(r.ms/1000).toFixed(1)+'s'+(r.flags.length?' · checks: '+r.flags.join(', '):'')):'Failed: '+esc(r.error||'unknown')}</small></li>`).join('');
}
// plain words for each check, shown under the answer (the raw flag names stay in the log)
function flagText(f){
  if(f==='spoiler_blocked')return 'The first answer gave away plot, so it was replaced.';
  if(f==='bad_json')return 'The answer came back in the wrong shape, so the page did not change.';
  if(f==='unknown_target')return 'It named a title that is not in the catalog, so the page did not change.';
  if(f==='no_tools')return 'It answered without checking the catalog.';
  if(f.startsWith('ungrounded:'))return 'I could not confirm '+f.slice(11).split(',').map(i=>by[i]?by[i].t:i).join(', ')+' against the catalog, so double-check that part.';
  return f+'.';
}
async function onAsk(){
  const qv=$('ai-q').value.trim();if(!qv||AI.busy)return;
  AI.busy=true;$('ai-go').disabled=true;$('ai-out').hidden=false;$('ai-reply').textContent='Thinking...';$('ai-how').textContent='';
  const rec=await askAI(qv,{apply:true});AI.busy=false;$('ai-go').disabled=false;logAI(rec);
  if(!rec.ok){$('ai-reply').textContent=rec.error==='rate_limited'?'Too many questions right now. Try again in a minute.':rec.error==='not_granted'?'The assistant needs your OK to use Claude. Try again and allow it.':'Something went wrong. Try again, or use the search above.';return}
  $('ai-reply').textContent=rec.out.reply||'Done.';
  const T=rec.out.target?by[rec.out.target].t:null;
  $('ai-how').textContent=`${T?`Showing the roadmap for ${T}. `:''}Used ${rec.tools.length?[...new Set(rec.tools)].join(', '):'no tools'}. ${(rec.ms/1000).toFixed(1)} seconds.${rec.flags.length?' A check stepped in. '+rec.flags.map(flagText).join(' '):' All checks passed.'}`;
  $('ai-how').dataset.flags=rec.flags.join(',');
}
async function connectAI(){
  if(!window.claude||!window.claude.use)return;
  try{const s=await window.claude.use('sample');if(!s)return;AI.s=s;$('ask').hidden=false;renderLog()}catch(e){}
}
$('ai-go').onclick=onAsk;
$('ai-q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();onAsk()}});
