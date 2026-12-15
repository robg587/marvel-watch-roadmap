// Checks the draft briefing cards: structure, length, style, no target title in card text, sources exist,
// reading time versus the viewing time it would replace. Writes PREVIEW.md for reviewers.
// Run: node content/briefings/check.js
const fs=require('fs'),path=require('path');const E=require('../../src/engine.js');
const D=JSON.parse(fs.readFileSync(path.join(__dirname,'cards-draft.json'),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const WPM=200,seen=new Set();let md=`# Briefing cards: draft preview\n\n**Status.** Draft. Not reviewed. Not in the app. Generated from cards-draft.json by check.js.\n\nEach card may reveal the titles it comes from. None should reveal anything about its target.\n`;
const summary=[];
for(const [tid,t] of Object.entries(D.targets)){
  ok(E.by[tid]&&E.by[tid].t===t.title,'target '+tid);
  let words=0;md+=`\n## Before ${t.title}\n`;
  for(const c of t.cards){
    ok(!seen.has(c.id),'unique id '+c.id);seen.add(c.id);
    const w=c.text.split(/\s+/).length,sent=c.text.split(/(?<=\.)\s+/).length;words+=w;
    ok(w<=80&&sent>=1&&sent<=4,`${c.id} length ${w} words, ${sent} sentences`);
    ok(!/[—–"“”]/.test(c.text),c.id+' no dashes or quotes');
    ok(!c.text.includes(t.title.replace('*','')),c.id+' does not name its target');
    ok(c.from.length&&c.from.every(i=>E.by[i]&&i!==tid),c.id+' sources exist');
    ok(c.spoils&&c.spoils.length,c.id+' names what it spoils');
    md+=`\n**${c.need}**\n\n${c.text}\n\n_From ${c.from.map(i=>E.by[i].t).join(', ')}. Reveals ${c.spoils.join(', ')}._\n`;
  }
  for(const l of t.leftOut||[])md+=`\n> Left out: ${l.need}. ${l.why}\n`;
  const readMin=Math.max(1,Math.round(words/WPM*10)/10),viewMin=t.replaces.reduce((a,i)=>a+E.mins(E.by[i],true),0);
  summary.push({target:t.title,cards:t.cards.length,words,readMin,replaces:t.replaces.map(i=>E.by[i].t),viewMin});
  md+=`\n_About ${readMin} minutes to read. The titles it stands in for take about ${Math.round(viewMin/6)/10} hours._\n`;
}
fs.writeFileSync(path.join(__dirname,'PREVIEW.md'),md);
console.log(JSON.stringify(summary,null,1));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
