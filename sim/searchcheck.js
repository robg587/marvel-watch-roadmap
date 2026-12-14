// Runs every simulated query once against a page version and reports top-hit accuracy.
const {chromium}=require('playwright');const path=require('path');
const file=process.argv[2];
const Q=require('./queries.js');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+path.resolve(file));
let right=0,listed=0,none=0,n=0,outNote=0,outN=0;const miss=[];
for(const [qq,want] of Q.all){
  await p.fill('#q','');await p.fill('#q',qq);
  const hits=await p.$$eval('#sugg li[data-t]',l=>l.map(x=>x.dataset.t));
  const why=await p.$$eval('#sugg li.why',l=>l.map(x=>x.textContent).join(''));
  const ok=Array.isArray(want)?want:[want];
  if(want===null){outN++;if(why&&!why.startsWith('No match'))outNote++;else miss.push(`${qq}: no explanation (${hits[0]||'none'})`);continue}
  n++;if(ok.includes(hits[0]))right++;else miss.push(`${qq}: wanted ${ok}, top ${hits[0]||'none'}`);
  if(hits.some(h=>ok.includes(h)))listed++;if(!hits.length)none++;
}
console.log(path.basename(file),`top hit right ${right}/${n}, in list ${listed}/${n}, nothing ${none}, not-in-catalog explained ${outNote}/${outN}`);
miss.forEach(m=>console.log('  ',m));await b.close()})();
