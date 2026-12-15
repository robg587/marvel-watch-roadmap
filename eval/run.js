// Eval suite, command-line half. Scores the engine against fixed test sets and compares every saved version of the page.
// The live-model half (the assistant's 40 test questions with an AI judge) runs inside the app at #eval, on the
// viewer's own Claude account, and saves its results to the page's storage.
// Run: node eval/run.js     Writes eval/scorecard.md and appends to eval/history.json
const fs=require('fs'),path=require('path');
const E=require('../src/engine.js'),C=require('../src/evalcases.js'),Q=require('../sim/queries.js');
const out={at:new Date().toISOString(),version:E.version,engine:{},versions:{}};
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;

// 1. Roadmaps vs the reference lists from published guides
function roadScore(planFn){
  let need=0,needN=0,pad=0,full=0,titles=0,niceHit=0,niceN=0;
  for(const [t,r] of Object.entries(C.REF)){
    const L=planFn(t,'default'),M=planFn(t,'full');
    const n=r.need.filter(i=>L.includes(i)).length;need+=n;needN+=r.need.length;if(n===r.need.length)full++;
    pad+=L.filter(i=>!r.need.includes(i)&&!r.nice.includes(i)).length;titles+=L.length;
    if(M){niceHit+=r.nice.filter(i=>M.includes(i)).length;niceN+=r.nice.length}
  }
  const n=Object.keys(C.REF).length;
  return {must_have_recall:pct(need,needN),titles_complete:`${full}/${n}`,avg_padding:Math.round(pad/n*10)/10,avg_titles:Math.round(titles/n*10)/10,nice_in_more_context:niceN?pct(niceHit,niceN):null};
}
out.engine.roadmap=roadScore((t,m)=>E.plan(t,{m:m==='default'?'ess':m}).map(x=>x.id));

// 2. Search: does the top hit match what the person meant? Out-of-catalog: is it explained?
let sIn=0,sOk=0,sOut=0,sWhy=0;
for(const k of Object.keys(Q)){if(!Array.isArray(Q[k]))continue;for(const [q,want] of Q[k]){
  const r=E.search(q),W=want==null?null:[].concat(want);
  if(W){sIn++;if(r.hits[0]&&W.includes(r.hits[0].id))sOk++}else{sOut++;if(r.why)sWhy++}}}
out.engine.search={top_hit:pct(sOk,sIn),cases:sIn,out_of_catalog_explained:pct(sWhy,sOut),out_cases:sOut};

// 3. Retrieval: descriptions to titles
let r1=0,r3=0,mrr=0;const rmiss=[];
for(const [q,id] of C.RETRIEVE){const r=E.retrieveTitles(q,5).map(x=>x.id),i=r.indexOf(id);if(i===0)r1++;if(i>=0&&i<3)r3++;if(i>=0)mrr+=1/(i+1);else rmiss.push(q)}
out.engine.retrieval={top1:pct(r1,C.RETRIEVE.length),top3:pct(r3,C.RETRIEVE.length),mrr:Math.round(mrr/C.RETRIEVE.length*1000)/1000,cases:C.RETRIEVE.length,misses:rmiss};

// 4. Guardrails: spoiler filter on known spoilers and clean lines, plus every note and reason shipped in the app
const shipped=[...E.D.map(r=>r[9]),...Object.values(E.WHY)];
out.engine.guardrails={spoilers_blocked:`${C.SPOILERS.filter(s=>E.SPOIL.test(s)).length}/${C.SPOILERS.length}`,clean_passed:`${C.CLEAN.filter(s=>!E.SPOIL.test(s)).length}/${C.CLEAN.length}`,
  shipped_text_flagged:shipped.filter(s=>E.SPOIL.test(s)).length,shipped_text:shipped.length,
  title_matching:`${C.NAMES.filter(([t,w])=>E.titlesIn(t).sort().join()===w.split(',').filter(Boolean).sort().join()).length}/${C.NAMES.length}`};

// 5. Coverage: every direct link explained, every assistant test points at a real title
let links=0,why=0;for(const x of Object.values(E.by))for(const p of x.e.concat(x.h)){links++;if(E.WHY[x.id+'>'+p])why++}
out.engine.coverage={titles:E.D.length,links,links_with_reason:why,assistant_cases:C.ASSIST.length,bad_case_ids:C.ASSIST.filter(c=>c.expect.target&&!E.by[c.expect.target]).length};

// 6. Doomsday day plan, essentials
out.engine.doomsday_nights={};for(const h of [2,3,4])out.engine.doomsday_nights[h+'h']=E.buildPlan(E.plan('doomsday',{m:'ess'}),h,{key:true}).length;

// 7. Earlier versions of the page, same roadmap test, default view
(async()=>{
  const files=[['v4','v4'],['v5','v5'],['v6','v6'],['v7','v7-final']].map(([v,f])=>[v,path.join(__dirname,'..','sim',f+'.html')]).filter(([,f])=>fs.existsSync(f));
  if(files.length){const {chromium}=require('playwright');const b=await chromium.launch();
    for(const [v,f] of files){const p=await b.newPage();await p.goto('file://'+f);
      const R=await p.evaluate(ref=>{const has=!!document.getElementById('m-more');const o={}; // v4 default was a chained "ess"
        for(const t in ref){o[t]={d:MCU.plan(t,{m:'ess',o:'rel',tv:true,ext:true}).map(x=>x.id),m:MCU.plan(t,{m:has?'more':'full',o:'rel',tv:true,ext:true}).map(x=>x.id)}}return o},C.REF);
      out.versions[v]=roadScore((t,m)=>m==='default'?R[t].d:R[t].m);await p.close()}
    await b.close()}
  out.versions[E.version]=out.engine.roadmap;
  // history and scorecard
  const hf=path.join(__dirname,'history.json');let H=[];try{H=JSON.parse(fs.readFileSync(hf,'utf8'))}catch(e){}
  H.push(out);fs.writeFileSync(hf,JSON.stringify(H,null,1));
  const g=out.engine;
  const md=`# Eval scorecard

Generated ${out.at.slice(0,16).replace('T',' ')} UTC by \`node eval/run.js\`, engine ${out.version}.

## Engine checks (deterministic, run here)
| Check | Result |
|---|---|
| Must-have titles found (15 reference titles) | ${g.roadmap.must_have_recall}% |
| Reference titles with every must-have | ${g.roadmap.titles_complete} |
| Unneeded titles per roadmap | ${g.roadmap.avg_padding} |
| Average roadmap size | ${g.roadmap.avg_titles} titles |
| Helpful titles covered by Full context | ${g.roadmap.nice_in_more_context}% |
| Search top hit right (${g.search.cases} queries) | ${g.search.top_hit}% |
| Out-of-catalog searches explained (${g.search.out_cases}) | ${g.search.out_of_catalog_explained}% |
| Retrieval, right title first (${g.retrieval.cases} descriptions) | ${g.retrieval.top1}% |
| Retrieval, right title in top 3 | ${g.retrieval.top3}% |
| Retrieval mean reciprocal rank | ${g.retrieval.mrr} |
| Spoiler filter blocks known spoilers | ${g.guardrails.spoilers_blocked} |
| Spoiler filter passes clean lines | ${g.guardrails.clean_passed} |
| Shipped notes and reasons flagged | ${g.guardrails.shipped_text_flagged} of ${g.guardrails.shipped_text} |
| Title matching for the grounding check | ${g.guardrails.title_matching} |
| Links with a written reason | ${g.coverage.links_with_reason} of ${g.coverage.links} |
| Doomsday essentials, nights at 2h / 3h / 4h | ${g.doomsday_nights['2h']} / ${g.doomsday_nights['3h']} / ${g.doomsday_nights['4h']} |

## Roadmap quality by version (default view vs published guides)
| Version | Must-haves found | Complete titles | Unneeded per roadmap | Avg titles |
|---|---|---|---|---|
${Object.entries(out.versions).map(([v,r])=>`| ${v} | ${r.must_have_recall}% | ${r.titles_complete} | ${r.avg_padding} | ${r.avg_titles} |`).join('\n')}

## Live model (run in the app)
Open the page with \`#eval\` at the end of the link and press Run. It sends the ${g.coverage.assistant_cases} assistant test questions
through the real model, has a second Claude call grade each answer, and saves the run. People's labels from \`#label\`
are compared with the app and with the AI judge on the same page.

## Caveats
- The reference lists come from published guides, and the same person who wrote them also curated the data. Human labels from \`#label\` are the independent check.
- Retrieval is keyword based (BM25) over ${E.chunks.length} small chunks. It scores high because the catalog is small and the descriptions use its words.
`;
  fs.writeFileSync(path.join(__dirname,'scorecard.md'),md);
  console.log(JSON.stringify(out,null,1));
})();
