// Builds the observed-results section of R04_EXECUTION_REPORT.md from out/raw-results.json.
// Text from the page is quoted exactly. Derived facts (differences, counts, date checks) are labelled as derived.
// No scoring: nothing here compares output with expected answers.
const fs=require('fs'),path=require('path');
const {meta,results}=JSON.parse(fs.readFileSync(path.join(__dirname,'out','raw-results.json'),'utf8'));
const E=require('../../src/engine.js');
const h=m=>`${m} min (${(m/60).toFixed(1)} h)`;
const q=s=>s==null||s===''?'(none)':'"'+String(s).replace(/\n+/g,' / ')+'"';
const ids=s=>s.cards.map(c=>c.id);
const L=[];
const stateBlock=(s,full)=>{
  L.push(`**State: ${s.label}**`,'');
  L.push(`- Settings: level ${s.settings.level}, order ${s.settings.order}, TV and specials ${s.settings.tv?'on':'off'}, Sony/Fox/Netflix ${s.settings.ext?'on':'off'}, hide seen ${s.settings.hide?'on':'off'}, key episodes only ${s.settings.key?'on':'off'}, seen: ${s.settings.seen.join(', ')||'none'}`);
  L.push(`- Counter: ${q(s.counter.number+' '+s.counter.label)} · Progress: ${q(s.progress.text)} (bar ${s.progress.barPercent}) · Time left shown: ${q(s.timeLeftDisplayed)}`);
  L.push(`- Totals (derived from catalog runtimes): ${s.totals.listTitles} titles on the list, ${s.totals.displayedCards} cards displayed, ${s.totals.remainingTitles} not yet seen; list runtime ${h(s.totals.listMinutes)}, remaining ${h(s.totals.remainingMinutes)}${s.totals.estimatedRuntimes.length?`; runtimes estimated for: ${s.totals.estimatedRuntimes.join(', ')}`:''}`);
  L.push(`- Summary line: ${q(s.summary)}`);
  if(s.newcomerLine)L.push(`- Newcomer line: ${q(s.newcomerLine)}`);
  L.push(`- Warning: ${q(s.warning)}`);
  if(s.provisionalBanner)L.push(`- Provisional banner: ${q(s.provisionalBanner)}`);
  if(s.emptyState)L.push(`- Notice in list: ${q(s.emptyState)}`);
  if(s.screenshot)L.push(`- Screenshot: \`${s.screenshot}\``);
  L.push('');
  if(!s.cards.length){L.push('No titles displayed.','');}
  else{
    L.push('| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |','|---|---|---|---|---|---|---|---|---|---|');
    for(const c of s.cards)L.push(`| ${c.position} | ${c.title} | ${c.releaseDate} | ${c.type} | ${c.universe} | ${c.classification||''} | ${c.basis||''} | ${c.runtimeDisplayed||''} | ${c.runtimeMinutes} | ${c.seen?'yes':'no'} |`);
    L.push('');
    for(const c of s.cards){
      L.push(`- **${c.position}. ${c.title}**`);
      L.push(`  - Reason: ${q(c.explanation)}`);
      if(c.provisionalBasis)L.push(`  - Basis line: ${q(c.provisionalBasis)}`);
      L.push(`  - Description: ${q(c.description)}`);
      if(c.connection)L.push(`  - Connection: ${q(c.connection)}`);
      L.push(`  - Watch line: ${q(c.watch)}`);
      if(c.keyEpisodes.length)L.push(`  - Key episodes shown: ${c.keyEpisodes.map(q).join('; ')}`);
      if(c.type==='Series')L.push(`  - Key episode data in catalog: ${c.keyEpisodesAvailable?'yes':'no'}`);
    }
    L.push('');
  }
  if(full)L.push(`- Target card: ${q(s.goalCard)}`,'');
};
for(const r of results){
  L.push(`### ${r.id}: ${r.target}`,'');
  L.push(`- Category: ${r.category}`,`- Status: **${r.status}**`,`- Actions: ${r.actions.map(a=>a.do+(a.value!==undefined?'='+a.value:'')+(a.title?' "'+a.title+'"':'')+(a.n?` n=${a.n} ${a.type}`:'')+(a.label?' "'+a.label+'"':'')+(a.markedIds?` (marked: ${a.markedIds.map(i=>E.by[i].t).join(', ')})`:'')+(a.markedId?` (marked: ${E.by[a.markedId].t})`:'')).join(' → ')}`);
  L.push(`- Observed errors: ${r.errors.length?r.errors.join('; '):'none'} · Unsupported: ${r.unsupported.length?r.unsupported.join('; '):'none'}`,'');
  for(const s of r.states)stateBlock(s,r.id==='MW-75'||r.states.length===1);
  // derived comparisons, observation only
  const S=r.states,nm=i=>E.by[i]?E.by[i].t:i;
  const diff=(a,b,la,lb)=>{const A=ids(a),B=ids(b);L.push(`- Derived, ${la} → ${lb}: added ${B.filter(i=>!A.includes(i)).map(nm).join(', ')||'none'}; removed ${A.filter(i=>!B.includes(i)).map(nm).join(', ')||'none'}; displayed count ${A.length} → ${B.length}; list runtime ${a.totals.listMinutes} → ${b.totals.listMinutes} min.`)};
  if(['MW-67','MW-74'].includes(r.id)){L.push('**Derived comparison**','');diff(S[0],S[1],'Crash course','Essentials');diff(S[1],S[2],'Essentials','Full context');diff(S[0],S[2],'Crash course','Full context');L.push('')}
  if(r.id==='MW-69'){const A=ids(S[0]),B=ids(S[1]);L.push('**Derived comparison**','',`- Same titles in both: ${A.length===B.length&&A.every(i=>B.includes(i))?'yes':'no'}. Count ${A.length} vs ${B.length}. Runtime ${S[0].totals.listMinutes} vs ${S[1].totals.listMinutes} min.`,`- Release order sequence: ${A.map(nm).join(' → ')}`,`- Story timeline sequence: ${B.map(nm).join(' → ')}`,'')}
  if(r.id==='MW-70'){L.push('**Derived comparison**','');diff(S[0],S[1],'TV on','TV off');L.push(`- Card classifications with TV off: ${S[1].cards.map(c=>c.title+' ('+c.classification+')').join(', ')}`,'')}
  if(r.id==='MW-71'){const m=r.actions.find(a=>a.do==='seenFirst');L.push('**Derived**','',`- Marked as watched: ${m.markedIds.map(i=>{const c=S[0].cards.find(x=>x.id===i);return `${c.title} (${c.runtimeDisplayed}, ${c.runtimeMinutes} min)`}).join('; ')}`,'')}
  if(r.id==='MW-72'){L.push('**Derived**','');for(const s of S)L.push(`- ${s.label}: Infinity War in saved seen list: ${s.settings.seen.includes('iw')?'yes':'no'}; Infinity War card displayed: ${s.cards.some(c=>c.id==='iw')?'yes':'no'}; progress ${q(s.progress.text)}; time left ${q(s.timeLeftDisplayed)}`);L.push('')}
  if(r.id==='MW-73'){L.push('**Derived**','',`- Runtime with key episodes off / on / off: ${S.map(s=>s.totals.listMinutes).join(' / ')} min. Time left shown: ${S.map(s=>q(s.timeLeftDisplayed)).join(' / ')}.`,`- Series on the list and key episode data: ${[...new Set(S.flatMap(s=>s.cards.filter(c=>c.type==='Series').map(c=>c.title+': '+(c.keyEpisodesAvailable?'available':'not available'))))].join('; ')||'no series'}`,'')}
  if(r.id==='MW-74'){const t=E.by[r.targetId];L.push('**Derived integrity checks**','');for(const s of S){const A=ids(s);L.push(`- ${s.label}: duplicates ${A.length-new Set(A).size}; target listed ${A.includes(r.targetId)?'yes':'no'}; titles released after the target (${t.d}): ${s.cards.filter(c=>c.releaseDate>t.d).map(c=>c.title).join(', ')||'none'}; ids not in catalog: ${A.filter(i=>!E.by[i]).join(', ')||'none'}; release dates: ${s.cards.map(c=>c.title+' '+c.releaseDate).join('; ')||'none'}; count ${A.length}; runtime ${s.totals.listMinutes} min`)};L.push('')}
}
fs.writeFileSync(path.join(__dirname,'observed.md'),L.join('\n')+'\n');console.log('lines',L.length);
