// Side-by-side of two ui-bench runs. Run: node eval/benchmark/compare.js R02-verify R03
const fs=require('fs'),path=require('path');
const [A,B]=[process.argv[2]||'R02-verify',process.argv[3]||'R03'].map(l=>require(path.join(__dirname,`ui-${l}.json`)));
const pa=new Map(A.cases.map(c=>[c.id,c])),out={a:A.label,b:B.label,newlyPassing:[],newlyFailing:[],unresolved:[],stillPassing:0};
for(const c of B.cases){const o=pa.get(c.id);
  if(c.pass&&!o.pass)out.newlyPassing.push(c.id);else if(!c.pass&&o.pass)out.newlyFailing.push(c.id);else if(!c.pass)out.unresolved.push(c.id);else out.stillPassing++}
const prevPass=A.cases.filter(c=>c.pass).length;
out.regressionRate=+(out.newlyFailing.length/prevPass).toFixed(3);
out.rows=[['Strict pass',`${A.all.pass}/50`,`${B.all.pass}/50`],['Strict pass rate',A.all.strict,B.all.strict],
 ['Micro precision',A.all.microP,B.all.microP],['Micro recall',A.all.microR,B.all.microR],['Micro F1',A.all.microF1,B.all.microF1],
 ['Mean F1 (44 list cases)',A.all.meanF1,B.all.meanF1],['False positives',A.all.fp,B.all.fp],['False negatives',A.all.fn,B.all.fn],
 ['Development pass',`${A.dev.pass}/${A.dev.cases}`,`${B.dev.pass}/${B.dev.cases}`],['Development mean F1',A.dev.meanF1,B.dev.meanF1],
 ['Holdout pass',`${A.holdout.pass}/${A.holdout.cases}`,`${B.holdout.pass}/${B.holdout.cases}`],['Holdout mean F1',A.holdout.meanF1,B.holdout.meanF1]];
for(const k of Object.keys(B.byCat))out.rows.push([`${k} pass`,`${A.byCat[k].pass}/${A.byCat[k].cases}`,`${B.byCat[k].pass}/${B.byCat[k].cases}`]);
fs.writeFileSync(path.join(__dirname,`compare-${A.label}-${B.label}.json`),JSON.stringify(out,null,1));
for(const r of out.rows)console.log(r[0].padEnd(30),String(r[1]).padEnd(10),r[2]);
console.log('newly passing',out.newlyPassing.length,out.newlyPassing.join(' '));console.log('newly failing',out.newlyFailing.join(' ')||'none');
console.log('unresolved',out.unresolved.join(' '));console.log('regression rate',out.regressionRate);
