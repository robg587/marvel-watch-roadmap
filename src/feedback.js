// Beta feedback. Interface only: it reads the current list from the app and never changes the engine.
// Storage: one doc per person at feedback/{account id}, holding up to 20 submissions.
// Rules: feedback is read:owner, feedback/{self} is read/write:interact, so only the owner reads everyone's.
const UIV='8.1.0-beta.1';
const FB={un:new Set(),rows:[],docs:0,sub:false,state:'idle'};
const FBCOLS=['respondent','submitted_at','app_version','engine_version','target_id','target_title','viewing_mode','order','tv_series','sony_fox_netflix','key_episodes','hide_seen','recommendation_list','relevance_1to5','ease_1to5','missing','unnecessary_from_list','unnecessary_other','use_again','comment'];
const MODEN={crash:'Crash course',ess:'Essentials',full:'Full context'};
const fbList=()=>plan(S.t).filter(shown);
// the "unnecessary" checkboxes follow the list on screen; ticks survive a re-render
function fbSync(){
  const box=$('fb-un');if(!box)return;
  const L=fbList(),ids=new Set(L.map(x=>x.id));
  for(const i of [...FB.un])if(!ids.has(i))FB.un.delete(i);
  $('fb-for').textContent=`About: ${by[S.t].t}, ${MODEN[S.m]}, ${S.o==='story'?'story timeline':'release'} order, ${L.length} ${L.length===1?'title':'titles'} listed.`;
  if(box.contains(document.activeElement))return;
  box.innerHTML=L.length?L.map(x=>`<li><label><input type="checkbox" data-fu="${x.id}" ${FB.un.has(x.id)?'checked':''}> ${esc(x.t)}</label></li>`).join(''):'<li class="gn">No titles are listed right now.</li>';
}
const radio=n=>{const r=document.querySelector(`input[name="${n}"]:checked`);return r?r.value:''};
const clip=(s,n)=>String(s||'').trim().slice(0,n);
function fbRecord(){
  const L=fbList();
  return {at:new Date().toISOString(),app:UIV,engine:E.version,target:S.t,title:by[S.t].t,mode:S.m,order:S.o,tv:!!S.tv,ext:!!S.ext,key:!!S.key,hide:!!S.hide,
    list:L.map(x=>x.id),rel:+radio('fb-rel')||null,ease:+radio('fb-ease')||null,missing:clip($('fb-miss').value,500),
    unneeded:L.map(x=>x.id).filter(i=>FB.un.has(i)),other:clip($('fb-oth').value,500),again:radio('fb-again'),comment:clip($('fb-com').value,1000)};
}
const fbEmpty=r=>!r.rel&&!r.ease&&!r.missing&&!r.unneeded.length&&!r.other&&!r.again&&!r.comment;
function fbText(r){
  return [`Feedback for ${r.title} (${MODEN[r.mode]}, ${r.order==='story'?'story':'release'} order), app ${r.app}, engine ${r.engine}`,
    `List: ${r.list.map(i=>by[i]?by[i].t:i).join('; ')||'none'}`,`Relevance: ${r.rel||'-'} of 5. Ease of use: ${r.ease||'-'} of 5. Use again: ${r.again||'-'}`,
    `Missing: ${r.missing||'-'}`,`Not needed: ${[...r.unneeded.map(i=>by[i]?by[i].t:i),r.other].filter(Boolean).join('; ')||'-'}`,`Comments: ${r.comment||'-'}`].join('\n');
}
function fbReset(){
  for(const id of ['fb-miss','fb-oth','fb-com'])$(id).value='';
  document.querySelectorAll('#fb input[type=radio]').forEach(r=>r.checked=false);
  FB.un.clear();fbSync();
}
async function fbSend(){
  const r=fbRecord(),msg=$('fb-msg'),box=$('fb-copy');box.hidden=true;
  if(fbEmpty(r)){msg.textContent='Answer at least one question first.';return}
  const fallback=why=>{msg.textContent=why;box.value=fbText(r);box.hidden=false;box.focus();box.select()};
  if(!G.db||!G.uid){fallback('Feedback can only be saved when this page is open on claude.ai while signed in. Your answers are below. Copy them and send them to the person who shared this page.');return}
  const btn=$('fb-send');btn.disabled=true;msg.textContent='Saving...';
  try{
    const ref=G.db.doc('feedback/'+G.uid);
    // read first, so an earlier submission is kept rather than replaced
    const s=await ref.get();
    const prev=s&&s.exists&&Array.isArray((s.data()||{}).items)?s.data().items.slice(-19):[];
    await ref.set({items:[...prev,r]});
    msg.textContent='Thanks. Your feedback was saved.';fbReset();
  }catch(e){fallback('It could not be saved. You may not have permission to save here. Your answers are below. Copy them and send them to the person who shared this page.')}
  btn.disabled=false;
}
// owner review
function fbFlat(){
  const out=[];let n=0;
  for(const d of FB.docs||[]){n++;const items=Array.isArray(d.items)?d.items:[];
    for(const r of items){if(!r||typeof r!=='object')continue;const list=Array.isArray(r.list)?r.list.map(String):[],un=Array.isArray(r.unneeded)?r.unneeded.map(String):[];
      const t=i=>by[i]?by[i].t:i;
      out.push({respondent:'R'+n,submitted_at:String(r.at||''),app_version:String(r.app||''),engine_version:String(r.engine||''),target_id:String(r.target||''),target_title:String(r.title||''),
        viewing_mode:MODEN[r.mode]||String(r.mode||''),order:String(r.order||''),tv_series:!!r.tv,sony_fox_netflix:!!r.ext,key_episodes:!!r.key,hide_seen:!!r.hide,
        recommendation_list:list.map(t).join('; '),relevance_1to5:r.rel??'',ease_1to5:r.ease??'',missing:String(r.missing||''),unnecessary_from_list:un.map(t).join('; '),
        unnecessary_other:String(r.other||''),use_again:String(r.again||''),comment:String(r.comment||'')})}}
  return out.sort((a,b)=>a.submitted_at.localeCompare(b.submitted_at));
}
// spreadsheet apps run cells that start with = + - @ as formulas, so those get a leading quote
const csvCell=v=>{let s=String(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const fbCSV=rows=>[FBCOLS.join(','),...rows.map(r=>FBCOLS.map(c=>csvCell(r[c])).join(','))].join('\r\n');
// inside the claude.ai viewer, files go through its downloads capability (the viewer asks to confirm);
// opened as a plain file, a normal link download is used. The text is always shown too, ready to copy.
async function fbDownload(name,text,type){
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){await dl.save({filename:name,data:text});return 'saved'}}catch(e){return e&&e.code==='declined'?'declined':'failed'}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);return 'link'}catch(e){return 'failed'}
}
async function fbExport(kind){
  const rows=fbFlat(),text=kind==='csv'?fbCSV(rows):JSON.stringify(rows,null,2);
  const name=`marvel-roadmap-feedback-${new Date().toISOString().slice(0,10)}.${kind}`;
  const box=$('fbv-out');box.value=text;box.hidden=false;$('fbv-msg').textContent='Preparing the file...';
  const r=await fbDownload(name,text,kind==='csv'?'text/csv':'application/json');
  $('fbv-msg').textContent=(r==='saved'?`Saved ${name}.`:r==='declined'?'Download cancelled.':r==='link'?`${kind.toUpperCase()} download started as ${name}.`:'The file could not be downloaded here.')+' The same text is in the box below if you want to copy it.';
}
function renderFbView(){
  const el=$('fbv-sum');
  if(!G.db){el.innerHTML='<li>Open this page on claude.ai while signed in to see feedback.</li>';$('fbv-rows').innerHTML='';return}
  if(FB.state==='error'){el.innerHTML='<li>Only the app owner can see everyone\'s feedback.</li>';$('fbv-rows').innerHTML='';return}
  const rows=fbFlat(),n=rows.length,avg=k=>{const v=rows.map(r=>+r[k]).filter(Boolean);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1)+' of 5 ('+v.length+(v.length===1?' answer)':' answers)'):'no answers'};
  const ag={};rows.forEach(r=>{if(r.use_again)ag[r.use_again]=(ag[r.use_again]||0)+1});
  el.innerHTML=n?`<li>${n} ${n===1?'submission':'submissions'} from ${FB.docs.length} ${FB.docs.length===1?'person':'people'}</li><li>Relevance: ${avg('relevance_1to5')}</li><li>Ease of use: ${avg('ease_1to5')}</li><li>Use again: ${['yes','maybe','no'].map(k=>`${k} ${ag[k]||0}`).join(', ')}</li>`:'<li>No feedback yet.</li>';
  $('fbv-rows').innerHTML=rows.slice().reverse().map(r=>`<li><b>${esc(r.target_title)}</b> · ${esc(r.viewing_mode)} · relevance ${esc(r.relevance_1to5||'-')} · ease ${esc(r.ease_1to5||'-')} · again ${esc(r.use_again||'-')}<small>${esc(r.respondent)} · ${esc(r.submitted_at.slice(0,16).replace('T',' '))} · app ${esc(r.app_version)}</small>${r.missing?`<small>Missing: ${esc(r.missing)}</small>`:''}${r.unnecessary_from_list||r.unnecessary_other?`<small>Not needed: ${esc([r.unnecessary_from_list,r.unnecessary_other].filter(Boolean).join('; '))}</small>`:''}${r.comment?`<small>Comment: ${esc(r.comment)}</small>`:''}</li>`).join('');
  $('fbv-note').textContent='Only the app owner can see everyone\'s feedback. Anyone else who opens this view sees only their own.';
}
function fbSub(){
  if(FB.sub||!G.db)return;FB.sub=true;FB.state='loading';
  G.db.collection('feedback').onSnapshot(sn=>{FB.state='on';FB.docs=sn.docs.map(d=>d.data()||{});if(location.hash==='#feedback')renderFbView()},()=>{FB.state='error';if(location.hash==='#feedback')renderFbView()});
}
$('fb-send').onclick=fbSend;
$('fb-un').addEventListener('change',e=>{const id=e.target.dataset.fu;if(!id)return;if(e.target.checked)FB.un.add(id);else FB.un.delete(id)});
$('fb').addEventListener('toggle',fbSync);
$('fbv-csv').onclick=()=>fbExport('csv');$('fbv-json').onclick=()=>fbExport('json');
$('ver').textContent=`Beta ${UIV}. Recommendation engine ${E.version}, unchanged since its evaluation.`;
