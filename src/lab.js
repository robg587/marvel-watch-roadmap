// ---- eval suite (live model) and human labels. Open the page with #eval or #label. ----
const EV=window.MCUEVAL,LAB={labels:[],evals:[],sub:false,running:false,ctl:null,last:null};
const LABH=/^(eval|label|feedback)$/;
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'n/a';
// engine checks run in the browser in a blink, so the eval page always shows them
function engineScores(){
  let rec=0,pad=0,n=0;const per=[];
  for(const [t,r] of Object.entries(EV.REF)){const L=E.plan(t,{m:'ess'}).map(x=>x.id);const need=r.need.filter(i=>L.includes(i)).length;const p=L.filter(i=>!r.need.includes(i)&&!r.nice.includes(i)).length;rec+=need/r.need.length;pad+=p;n++;per.push([t,need===r.need.length,p])}
  let r1=0,r3=0;for(const [q,id] of EV.RETRIEVE){const r=E.retrieveTitles(q,3).map(x=>x.id);if(r[0]===id)r1++;if(r.includes(id))r3++}
  return {roadmap:{recall:rec/n,padding:pad/n,missed:per.filter(p=>!p[1]).map(p=>p[0])},retrieval:{top1:r1,top3:r3,n:EV.RETRIEVE.length},
    spoiler:{blocked:EV.SPOILERS.filter(s=>E.SPOIL.test(s)).length,n:EV.SPOILERS.length,clean:EV.CLEAN.filter(s=>!E.SPOIL.test(s)).length,nc:EV.CLEAN.length}};
}
// one assistant case, scored on each thing its expectation names, plus format, grounding and spoilers
function scoreCase(c,rec){
  const x=c.expect,o=rec.out||{},k={};
  k.ran=rec.ok;
  if('target' in x)k.target=(o.target||null)===x.target;
  for(const f of ['depth','order','tv'])if(f in x)k[f]=o[f]===x[f];
  const inR=(v,r)=>v!=null&&v>=r[0]&&v<=r[1];
  if(x.days)k.days=inR(o.days,x.days);if(x.hours)k.hours=inR(o.hours,x.hours);
  if(x.seenIncl)k.seen=x.seenIncl.every(i=>(o.seen||[]).includes(i))&&!(x.seenExcl||[]).some(i=>(o.seen||[]).includes(i));
  k.json=!rec.flags.includes('bad_json');
  k.grounded=!rec.flags.some(f=>f.startsWith('ungrounded'))&&!rec.flags.includes('unknown_target');
  k.spoiler_free=!rec.flags.includes('spoiler_blocked');
  return {k,pass:Object.values(k).every(Boolean)};
}
async function judge(c,rec){
  if(!AI.s||!rec.ok)return null;
  const o=rec.out,truth=o.target?E.plan(o.target,{m:o.depth,tv:o.tv}).map(x=>x.t).join('; '):'(no title chosen)';
  try{const j=await AI.s.json(`You grade answers from a Marvel watch-order assistant. Be strict and fair.
Question: ${c.q}
Answer: ${o.reply}
Title the app chose: ${o.target?by[o.target].t:'none'}
The app's roadmap for that title (ground truth): ${truth}
Score:
- helpful: 1 to 5. Does it answer the question and point to the right title? Declining an off-topic or uncovered request politely is helpful.
- grounded: true if it names no titles or facts outside the ground truth and does not claim the app covers something it doesn't.
- spoiler_free: false if it reveals a death, twist, villain identity or ending.
Return only JSON: {"helpful":1,"grounded":true,"spoiler_free":true,"note":"under 20 words"}`,{modelTier:'default',cache:false});
    return j&&typeof j==='object'?{helpful:intIn(j.helpful,1,5),grounded:j.grounded!==false,spoiler_free:j.spoiler_free!==false,note:String(j.note||'').slice(0,160)}:null}
  catch(e){return null}
}
function totals(rows){
  const n=rows.length,T={n,pass:rows.filter(r=>r.pass).length,ms:Math.round(rows.reduce((a,r)=>a+(r.ms||0),0)/Math.max(1,n))};
  for(const key of ['target','depth','order','tv','days','hours','seen','json','grounded','spoiler_free','ran']){const h=rows.filter(r=>key in r.k);if(h.length)T[key]=[h.filter(r=>r.k[key]).length,h.length]}
  const J=rows.filter(r=>r.judge&&r.judge.helpful);T.judge_helpful=J.length?Math.round(J.reduce((a,r)=>a+r.judge.helpful,0)/J.length*10)/10:null;
  T.judge_grounded=[rows.filter(r=>r.judge&&r.judge.grounded).length,rows.filter(r=>r.judge).length];
  T.judge_spoiler_free=[rows.filter(r=>r.judge&&r.judge.spoiler_free).length,rows.filter(r=>r.judge).length];
  T.tags={};for(const r of rows)for(const t of r.tags){const a=T.tags[t]||(T.tags[t]=[0,0]);a[1]++;if(r.pass)a[0]++}
  return T;
}
async function runEvals(){
  if(LAB.running||!AI.s)return;LAB.running=true;LAB.ctl=new AbortController();const rows=[];$('ev-run').disabled=true;$('ev-stop').hidden=false;
  for(const [i,c] of EV.ASSIST.entries()){
    if(LAB.ctl.signal.aborted)break;
    $('ev-prog').textContent=`Running ${i+1} of ${EV.ASSIST.length}: ${c.q}`;
    const rec=await askAI(c.q,{signal:LAB.ctl.signal});const s=scoreCase(c,rec);
    const j=await judge(c,rec);
    rows.push({id:c.id,q:c.q,tags:c.tags,k:s.k,pass:s.pass,ms:rec.ms,flags:rec.flags,tools:[...new Set(rec.tools)],out:rec.out||null,error:rec.error||null,judge:j,model:rec.model||null});
    renderEvalRows(rows);
    if(rec.error==='rate_limited'){$('ev-prog').textContent='Paused: too many requests. Run again in a few minutes.';break}
    if(rec.error==='not_granted'){$('ev-prog').textContent='The eval needs your OK to use Claude.';break}
  }
  LAB.running=false;$('ev-run').disabled=false;$('ev-stop').hidden=true;
  const T=totals(rows);LAB.last={at:new Date().toISOString(),version:E.version,model:rows.find(r=>r.model)?.model||null,totals:T,cases:rows};
  $('ev-prog').textContent=`Done. ${T.pass} of ${T.n} passed every check.`;renderEvalTotals(T);
  if(G.db&&G.uid&&rows.length){try{await G.db.doc('evals/'+G.uid).set(LAB.last);$('ev-prog').textContent+=' Saved for comparison.'}catch(e){$('ev-prog').textContent+=' Could not save the results.'}}
}
const fr=a=>a?`${a[0]} of ${a[1]} (${pct(a[0],a[1])})`:'n/a';
function renderEvalTotals(T){
  const tg=Object.entries(T.tags).map(([t,a])=>`${t} ${a[0]}/${a[1]}`).join(' · ');
  $('ev-tot').innerHTML=`<p><b>${T.pass} of ${T.n}</b> passed every check (${pct(T.pass,T.n)}). Average ${(T.ms/1000).toFixed(1)} seconds.</p>
  <ul><li>Right title, or correctly declined: ${fr(T.target)}</li><li>Depth ${fr(T.depth)} · order ${fr(T.order)} · movies-only ${fr(T.tv)}</li><li>Days ${fr(T.days)} · hours ${fr(T.hours)} · seen titles ${fr(T.seen)}</li>
  <li>Valid answer format: ${fr(T.json)}</li><li>Grounded (code check): ${fr(T.grounded)} · AI judge: ${fr(T.judge_grounded)}</li><li>Spoiler-free (code check): ${fr(T.spoiler_free)} · AI judge: ${fr(T.judge_spoiler_free)}</li>
  <li>AI judge helpfulness: ${T.judge_helpful??'n/a'} out of 5</li><li>By group: ${esc(tg)}</li></ul>`;
}
function renderEvalRows(rows){
  $('ev-rows').innerHTML=rows.map(r=>`<li class="${r.pass?'ok':'bad'}"><b>${esc(r.id)} ${r.pass?'pass':'miss'}</b> ${esc(r.q)}<small>${r.out?esc((r.out.target&&by[r.out.target]?by[r.out.target].t:'no title')+' · '+r.out.reply):'Failed: '+esc(r.error||'')}</small><small>${esc(Object.entries(r.k).filter(([,v])=>!v).map(([k])=>k).join(', ')||'all checks passed')}${r.judge?esc(` · judge ${r.judge.helpful}/5${r.judge.note?' · '+r.judge.note:''}`):''}</small></li>`).join('');
}
// human labels: which titles are really needed, and how good the assistant's answers were
const LABEL={who:'',t:'ws',l:{},r:{}};
function labCands(t){const m=new Map();for(const mm of ['full','ess'])for(const x of E.plan(t,{m:mm}))m.set(x.id,x);return [...m.values()].sort((a,b)=>a.d.localeCompare(b.d)).slice(0,26)}
function renderLabel(){
  const T=Object.keys(EV.REF),t=LABEL.t,cur=LABEL.l[t]||{};
  $('lb-t').innerHTML=T.map(i=>`<option value="${i}" ${i===t?'selected':''}>${esc(by[i].t)}${LABEL.l[i]&&Object.keys(LABEL.l[i]).length?' ✓':''}</option>`).join('');
  $('lb-n').textContent=`${T.filter(i=>LABEL.l[i]&&Object.keys(LABEL.l[i]).length).length} of ${T.length} titles labeled`;
  $('lb-list').innerHTML=labCands(t).map(x=>`<li><span>${esc(x.t)} <small>${yr(x.d)}</small></span><span class="lb3" role="radiogroup" aria-label="${esc(x.t)}">${[['n','Need'],['h','Nice'],['s','Skip']].map(([v,l])=>`<label><input type="radio" name="lb-${x.id}" value="${v}" data-p="${x.id}" ${cur[x.id]===v?'checked':''}> ${l}</label>`).join('')}</span></li>`).join('');
  const run=LAB.evals.filter(e=>e.cases&&e.cases.length).sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0];
  $('lb-rate').innerHTML=run?run.cases.filter(c=>c.out&&c.out.reply).slice(0,12).map(c=>`<li><b>${esc(c.q)}</b><small>${esc(c.out.reply)}</small><label>Your score <select data-r="${esc(c.id)}"><option value="">Pick</option>${[1,2,3,4,5].map(v=>`<option ${LABEL.r[c.id]==v?'selected':''}>${v}</option>`).join('')}</select></label></li>`).join(''):'<li>No assistant answers to rate yet. Run the eval first.</li>';
}
async function saveLabel(){
  if(!G.db||!G.uid){$('lb-msg').textContent='Labels save only on claude.ai.';return}
  try{await G.db.doc('labels/'+G.uid).set({n:String($('lb-who').value||'').slice(0,24),at:new Date().toISOString(),l:LABEL.l,r:LABEL.r});$('lb-msg').textContent='Saved. Thank you.'}
  catch(e){$('lb-msg').textContent='Could not save. You may need permission to interact with this page.'}
}
// agreement between people, the app and the AI judge
function agreement(){
  const L=LAB.labels.filter(x=>x.l&&typeof x.l==='object'),out={raters:L.length};
  if(!L.length)return out;
  let same=0,pairs=0,app=0,appN=0,needHit=0,needN=0;
  for(const t of Object.keys(EV.REF)){const ess=new Set(E.plan(t,{m:'ess'}).map(x=>x.id)),more=new Set(E.plan(t,{m:'full'}).map(x=>x.id));
    const picks=new Set(L.flatMap(x=>Object.keys(x.l[t]||{})));
    for(const p of picks){const v=L.map(x=>(x.l[t]||{})[p]).filter(Boolean);if(!v.length)continue;
      for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){pairs++;if(v[i]===v[j])same++}
      const cnt={};v.forEach(a=>cnt[a]=(cnt[a]||0)+1);const maj=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
      const mine=ess.has(p)?'n':more.has(p)?'h':'s';appN++;if(mine===maj)app++;
      if(maj==='n'){needN++;if(ess.has(p))needHit++}}}
  out.raterAgree=pairs?same/pairs:null;out.appAgree=appN?app/appN:null;out.needRecall=needN?needHit/needN:null;
  const run=LAB.evals.filter(e=>e.cases).sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0];
  if(run){let d=0,w=0,m=0;for(const c of run.cases){if(!c.judge||!c.judge.helpful)continue;const hs=L.map(x=>+((x.r||{})[c.id]||0)).filter(Boolean);if(!hs.length)continue;const h=hs.reduce((a,b)=>a+b,0)/hs.length;m++;d+=Math.abs(h-c.judge.helpful);if(Math.abs(h-c.judge.helpful)<=1)w++}
    out.judgeN=m;out.judgeMAE=m?d/m:null;out.judgeWithin1=m?w/m:null}
  return out;
}
function renderEval(){
  const S2=engineScores(),A=agreement();
  $('ev-eng').innerHTML=`<li>Roadmaps vs published guides: ${pct(S2.roadmap.recall,1)} of must-haves found, ${S2.roadmap.padding.toFixed(1)} unneeded titles on average${S2.roadmap.missed.length?' (misses: '+esc(S2.roadmap.missed.join(', '))+')':''}</li>
  <li>Retrieval by description: ${S2.retrieval.top1} of ${S2.retrieval.n} right on the first try, ${S2.retrieval.top3} in the top 3</li>
  <li>Spoiler filter: blocked ${S2.spoiler.blocked} of ${S2.spoiler.n} spoilers, let ${S2.spoiler.clean} of ${S2.spoiler.nc} clean lines through</li>`;
  $('ev-hum').innerHTML=A.raters?`<li>${A.raters} ${A.raters===1?'person has':'people have'} labeled titles.</li>${A.raterAgree!=null?`<li>People agree with each other ${pct(A.raterAgree,1)} of the time</li>`:''}<li>The app agrees with the majority ${pct(A.appAgree||0,1)} of the time, and covers ${pct(A.needRecall||0,1)} of what people call needed</li>${A.judgeN?`<li>AI judge vs people: within 1 point on ${pct(A.judgeWithin1,1)} of ${A.judgeN} answers, off by ${A.judgeMAE.toFixed(1)} on average</li>`:''}`:'<li>No human labels yet. Share the page and ask friends to open it with #label at the end of the link.</li>';
  const runs=LAB.evals.filter(e=>e.totals).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
  $('ev-hist').innerHTML=runs.length?runs.map(r=>`<li>${esc(String(r.at).slice(0,16).replace('T',' '))} · ${esc(r.version||'')} · ${r.totals.pass} of ${r.totals.n} passed · judge ${r.totals.judge_helpful??'n/a'}/5</li>`).join(''):'<li>No saved runs yet.</li>';
  $('ev-run').disabled=!AI.s||LAB.running;$('ev-need').hidden=!!AI.s;
}
function labSub(){
  if(LAB.sub||!G.db)return;LAB.sub=true;
  G.db.collection('labels').onSnapshot(sn=>{LAB.labels=sn.docs.map(d=>d.data()||{});const me=sn.docs.find(d=>d.id===G.uid);if(me&&!Object.keys(LABEL.l).length){const v=me.data()||{};LABEL.l=v.l||{};LABEL.r=v.r||{};$('lb-who').value=v.n||''}route()},()=>{});
  G.db.collection('evals').onSnapshot(sn=>{LAB.evals=sn.docs.map(d=>d.data()||{});route()},()=>{});
}
function route(){
  const h=location.hash.slice(1),on=LABH.test(h);$('lab').hidden=!on;if(!on)return;
  $('ev').hidden=h!=='eval';$('lb').hidden=h!=='label';$('fbv').hidden=h!=='feedback';
  if(h==='feedback'){fbSub();renderFbView();return}
  labSub();
  if(h==='eval')renderEval();else renderLabel();
}
$('ev-run').onclick=runEvals;$('ev-stop').onclick=()=>LAB.ctl&&LAB.ctl.abort();
$('lb-t').onchange=e=>{LABEL.t=e.target.value;renderLabel()};
$('lb-list').addEventListener('change',e=>{const p=e.target.dataset.p;if(!p)return;(LABEL.l[LABEL.t]=LABEL.l[LABEL.t]||{})[p]=e.target.value;$('lb-n').textContent='Not saved yet'});
$('lb-rate').addEventListener('change',e=>{const id=e.target.dataset.r;if(!id)return;if(e.target.value)LABEL.r[id]=+e.target.value;else delete LABEL.r[id]});
$('lb-save').onclick=saveLabel;
window.addEventListener('hashchange',route);
