// In-memory stand-in for the page's shared storage, used only by tests and the simulation.
// Seeds friends from window.__SEED = {progress:{id:{...}}, votes:{id:{...}}}
window.claude={use:async name=>{
  const store=window.__STORE||(window.__STORE=JSON.parse(JSON.stringify(window.__SEED||{progress:{},votes:{}})));
  const subs={};
  const snap=col=>({docs:Object.entries(store[col]||{}).map(([id,v])=>({id,data:()=>v}))});
  const fire=col=>(subs[col]||[]).forEach(f=>f(snap(col)));
  if(name==='user')return {id:async()=>window.__UID||'me'};
  if(name==='db')return {
    // feedback is owner-read: like the live rules, a non-owner (__OWNER false) sees only their own doc
    collection:col=>({onSnapshot:(f,err)=>{const sn=()=>col==='feedback'&&!window.__OWNER?{docs:snap(col).docs.filter(d=>d.id===(window.__UID||'me'))}:snap(col);(subs[col]=subs[col]||[]).push(()=>f(sn()));setTimeout(()=>f(sn()),10);return()=>{}}}),
    doc:path=>{const [col,id]=path.split('/');return {
      get:async()=>{if(window.__DENY)throw new Error('denied');const v=(store[col]||{})[id];return {exists:v!==undefined,data:()=>v}},
      set:async v=>{if(window.__DENY)throw new Error('denied');(store[col]=store[col]||{})[id]=JSON.parse(JSON.stringify(v));window.__WRITES=(window.__WRITES||0)+1;fire(col)},
      delete:async()=>{delete (store[col]||{})[id];fire(col)}}}};
  if(name==='downloads'&&window.__DL)return {save:async r=>{if(window.__DL==='decline')throw {code:'declined',message:'no'};window.__SAVED=(window.__SAVED||[]).concat([{filename:r.filename,size:r.data.length}]);return {status:'saved'}}};
  if(name==='sample'&&!window.__NO_SAMPLE){
    // A rule-based stand-in for Claude, for tests and the simulation only. It reads the question, calls the page's
    // real tools the way a model would, and answers in the JSON shape. It shows the plumbing works, not model quality.
    // window.__FAKE_MODE: 'spoiler' | 'badjson' | 'ungrounded' | 'error' | 'ratelimit' to exercise the guardrails.
    const E=window.MCUE;
    const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,a:1};
    const num=w=>w==null?null:(+w||NUM[String(w).toLowerCase()]||null);
    const f=async(input,opts)=>{
      const mode=window.__FAKE_MODE;window.__SAMPLES=(window.__SAMPLES||0)+1;
      if(mode==='error')throw {code:'error',message:'stand-in failure'};
      if(mode==='ratelimit')throw {code:'rate_limited',message:'slow down'};
      const text=String(typeof input==='string'?input:input[input.length-1].content);
      const q=text.split('\nUser: ').pop(),ql=q.toLowerCase();
      const T={};for(const t of (opts&&opts.tools)||[])T[t.name]=t;
      const call=(n,a)=>T[n]?T[n].execute(a):null;
      await new Promise(r=>setTimeout(r,20));
      // which title: the words after "before/for/prep", else any title named, else a description lookup
      let target=null,why=null;
      const seenPart=(ql.match(/(?:seen|watched)\s+(.+?)(?:\.|\?|$)/)||[])[1]||'';
      const named=E.titlesIn(q).filter(i=>!E.titlesIn(seenPart).includes(i)||/before|for|prep/.test(ql.split(seenPart)[1]||''));
      const m=ql.match(/(?:before|for|prep(?: me)? for|prepping for|ready for|see|watch|start)\s+(?:the\s+)?(.+?)(?:\?|\.|,|$| in theaters| please)/);
      const tryFind=async s=>{if(!s)return null;const r=await call('find_title',{query:s});if(r&&r.not_in_catalog){why=r.not_in_catalog;return null}return r&&r.matches&&r.matches[0]?r.matches[0].id:null};
      if(/\b(doomsday)\b/.test(ql))target='doomsday';
      if(!target&&m)target=await tryFind(m[1].replace(/\b(movie|first|what do i need|i need)\b/g,'').trim());
      if(!target&&!why&&named.length)target=named[named.length-1];
      if(!target&&!why&&/\b(the one|the movie|the show)\b/.test(ql)){const r=await call('lookup',{query:q});if(r&&r.passages[0])target=r.passages[0].id}
      if(!target&&!why){const r=await call('find_title',{query:q.replace(/prep|before|what|to watch|please/gi,'')});if(r&&r.not_in_catalog)why=r.not_in_catalog;else if(r&&r.matches&&r.matches[0]&&q.split(' ').length<=4)target=r.matches[0].id}
      if(/pizza|weather|recipe/.test(ql)){target=null;why='off topic'}
      const depth=/brand new|new to marvel|everything|full backstory/.test(ql)?'full':/bare minimum|short on time|crash course/.test(ql)?'crash':'ess';
      const order=/story order|chronolog/.test(ql)?'story':'rel',tv=!/only movies|movies only|don't watch tv|dont watch tv/.test(ql);
      let days=num((ql.match(/(\d+|one|two|three|four|five|six|seven)\s+(?:nights|days|night|day)/)||[])[1]);
      if(/a week/.test(ql))days=7;if(/weekend/.test(ql))days=2;if(/friday/.test(ql))days=4;
      let hours=num((ql.match(/(\d+|one|two|three|four|five|six|a)\s+hours?(?! total)/)||[])[1]);
      if(/(\d+) hours total/.test(ql)&&days)hours=Math.round(+ql.match(/(\d+) hours total/)[1]/days);
      let seen=[];
      if(seenPart){const up=seenPart.match(/everything up to (.+)/);if(up){const id=await tryFind(up[1]);if(id){const r=await call('get_roadmap',{target:id,depth:'full'});seen=[id,...r.titles.map(x=>x.id)]}}
        else if(/all four avengers|avengers movies/.test(seenPart))seen=['av','aou','iw','eg'];
        else seen=E.titlesIn(seenPart.replace(/season 1/,'(season 1)'))}
      let reply;
      if(target){const r=await call('get_roadmap',{target,depth,seen,tv});
        if(days||hours){await call('build_plan',{target,depth,seen,tv,days:days||7,hours_per_day:hours||3})}
        const top=r.titles.filter(x=>!x.seen).slice(0,3).map(x=>x.title);
        reply=`For ${r.target.title}, start with ${top.length?top.join(', '):'nothing, it works on its own'}. That's about ${r.hours_left} hours. I keep it spoiler-free.`;
      }else reply=why&&why!=='off topic'?why:'This app covers Marvel watch order. Which title are you getting ready for?';
      if(mode==='spoiler')reply+=' By the way, Tony dies at the end.';
      if(mode==='ungrounded')reply+=' Also watch Iron Man 3 first.';
      const out=JSON.stringify({reply,target,depth,order,tv,seen,days,hours_per_day:hours});
      return {text:mode==='badjson'?'Sure! '+reply:out,truncated:false,modelApplied:'stand-in'};
    };
    f.json=async input=>{window.__SAMPLES=(window.__SAMPLES||0)+1;const t=String(input);return {helpful:/no title chosen/.test(t)&&!/declin|not cover|which title/i.test(t)?2:4,grounded:true,spoiler_free:!/ dies /.test(t),note:'stand-in grade'}};
    f.limits=async()=>({images:false,webSearch:false});
    return f;
  }
  return null;
}};
