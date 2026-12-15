// Scores C01 list cases (C01-C20) for every product and variant, following METHODOLOGY.md. Writes scores.json.
const fs=require('fs'),path=require('path');
const E=require('../../../src/engine.js');const CASES=require('./C01_CASES.json');
const key=s=>{let k=String(s).toLowerCase().replace(/\(\s*(\d{4})\s*\)/g,' ').replace(/\(?\bseason\s*(\d+)\)?/g,' s$1').replace(/[’']/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
 k=k.replace(/^the /,'').replace(/ s1$/,'');
 const A={'x2 x men united':'x2','x men 2000':'x men','spider man 2002':'spider man','thunderbolts':'thunderbolts','what if':'what if','fantastic four 2005':'fantastic four'};return A[k]||k};
const CAT={};for(const x of Object.values(E.by))CAT[key(x.t)]={t:x.t,min:E.mins(x,false)};
const shownMin=s=>{if(!s)return null;const m=s.match(/^(\d+) h(?: (\d+))?$/);if(m)return +m[1]*60+(+m[2]||0);const n=s.match(/^(\d+) min$/);return n?+n[1]:null};
const raw=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'raw',f),'utf8'));
const ours=raw('ours/raw-results.json').results;const site={loom:raw('loom/results.json').results,comp:raw('comp/results.json').results,nic:raw('nic/results.json').results};
const extra=fs.existsSync(path.join(__dirname,'raw/competitor-extra-results.json'))?raw('competitor-extra-results.json'):{};
const seenOverride=fs.existsSync(path.join(__dirname,'judgments-c20.json'))?raw('../judgments-c20.json'):{};
function lists(product,c){ // returns {primary,strict,all} as arrays of {title,runtimeShown} or {unsupported:reason}
 if(product==='ours'){const r=ours.find(x=>x.id===c.id);const st=l=>(r.states.find(s=>s.label===l)||{}).cards;const m=a=>a?a.filter(x=>!x.seen).map(x=>({title:x.title})):null;
  if(c.seen)return {primary:m(st('essentials-seen-hidden')),strict:null,all:null};return {primary:m(st('essentials')),strict:m(st('crash')),all:m(st('full'))}}
 let r=site[product].find(x=>x.id===c.id);if(c.seen){const e=extra[product+'_C20'];if(!e||!e.primary)return {unsupported:product==='comp'?'tracking needs an account (sign-in)':'not collected'};
  const ov=seenOverride[product]||{};const items=e.primary.items.filter(x=>!(ov.excludeAsSeen||[]).includes(x.title));r={status:'collected',primary:{found:true,items}}}
 if(!r||r.status!=='collected')return {unsupported:r?(r.reason||r.status):'not collected'};
 const it=r.primary.items;const by=ts=>it.filter(x=>ts.includes(x.tier));
 if(product==='loom')return {primary:by(['required','recommended']),strict:by(['required']),all:it};
 if(product==='comp')return {primary:by(['required','recommended']),strict:by(['required']),all:it};
 if(product==='nic')return {primary:it,strict:r.variant_must&&r.variant_must.clicked?r.variant_must.parsed.items:null,all:r.variant_could&&r.variant_could.clicked?r.variant_could.parsed.items:null}}
function score(c,L){if(!L)return null;const req=c.required.map(key),perm=c.permitted.map(key),tgt=key(c.target),seen=(c.seen||[]).map(key);const out={tp:[],fp:[],fn:[],neutral:[],aliasLog:[]};const listed=new Set();
 for(const x of L){const k=key(x.title);if(k===tgt||listed.has(k))continue;listed.add(k);if(k!==String(x.title).toLowerCase())out.aliasLog.push(x.title+' -> '+k);
  const m=CAT[k]?CAT[k].min:shownMin(x.runtimeShown);
  if(req.includes(k))out.tp.push({t:x.title,min:m});else if(perm.includes(k)||seen.includes(k))out.neutral.push({t:x.title,min:m});else out.fp.push({t:x.title,min:m,inCatalog:!!CAT[k]})}
 for(const k of req)if(!listed.has(k))out.fn.push(c.required[req.indexOf(k)]);
 const TP=out.tp.length,FP=out.fp.length,FN=out.fn.length;
 out.precision=TP+FP===0?(FN===0?1:0):TP/(TP+FP);out.recall=TP+FN===0?1:TP/(TP+FN);out.f1=2*TP+FP+FN===0?1:2*TP/(2*TP+FP+FN);out.strictPass=FP===0&&FN===0;
 const sum=a=>a.reduce((s,x)=>s+(x.min||0),0);out.totalMin=sum([...out.tp,...out.fp,...out.neutral]);out.unnecessaryMin=sum(out.fp);out.minutesUnknown=[...out.tp,...out.fp,...out.neutral].filter(x=>x.min==null).map(x=>x.t);
 out.listed=L.map(x=>x.title);return out}
const res={};for(const p of ['ours','loom','comp','nic']){res[p]={};for(const c of CASES.filter(c=>c.type==='List')){const L=lists(p,c);
 res[p][c.id]=L.unsupported?{unsupported:L.unsupported}:{primary:score(c,L.primary),strict:score(c,L.strict),all:score(c,L.all)}}}
const agg=(p,v,ids)=>{const rows=ids.map(id=>res[p][id]).filter(r=>r&&!r.unsupported&&r[v]).map(r=>r[v]);if(!rows.length)return null;
 const TP=rows.reduce((s,r)=>s+r.tp.length,0),FP=rows.reduce((s,r)=>s+r.fp.length,0),FN=rows.reduce((s,r)=>s+r.fn.length,0);
 return {cases:rows.length,strictPass:rows.filter(r=>r.strictPass).length,microPrecision:TP/(TP+FP||1),microRecall:TP/(TP+FN||1),microF1:2*TP/(2*TP+FP+FN||1),
  macroF1:rows.reduce((s,r)=>s+r.f1,0)/rows.length,totalHours:rows.reduce((s,r)=>s+r.totalMin,0)/60,unnecessaryHours:rows.reduce((s,r)=>s+r.unnecessaryMin,0)/60,tp:TP,fp:FP,fn:FN}};
const listIds=CASES.filter(c=>c.type==='List').map(c=>c.id);const r03=CASES.filter(c=>c.type==='List'&&/^R03/.test(c.refSource)).map(c=>c.id),r04=listIds.filter(id=>!r03.includes(id));
const summary={};for(const p of ['ours','loom','comp','nic']){summary[p]={coverage:listIds.filter(id=>!res[p][id].unsupported).length+'/'+listIds.length};
 for(const v of ['primary','strict','all']){summary[p][v]={all:agg(p,v,listIds),r03:agg(p,v,r03),r04:agg(p,v,r04)}}
 // common subset: cases every product supports
}
const common=listIds.filter(id=>['ours','loom','comp','nic'].every(p=>!res[p][id].unsupported));
for(const p of ['ours','loom','comp','nic'])summary[p].commonSubset=agg(p,'primary',common);
fs.writeFileSync(path.join(__dirname,'scores.json'),JSON.stringify({generatedAt:new Date().toISOString(),commonSubset:common,summary,cases:res},null,1));
const f=x=>x==null?'-':(typeof x==='number'?(x<=1&&x>0&&!Number.isInteger(x)?x.toFixed(2):Math.round(x*10)/10):x);
console.log('common subset',common.length,common.join(' '));
for(const p in summary){const s=summary[p];console.log(p.padEnd(5),'cov',s.coverage,'| primary all:',['strictPass','cases','microPrecision','microRecall','microF1','totalHours','unnecessaryHours'].map(k=>k+'='+f(s.primary.all&&s.primary.all[k])).join(' '),
 '| common:',s.commonSubset&&['strictPass','cases','microF1','totalHours','unnecessaryHours'].map(k=>k+'='+f(s.commonSubset[k])).join(' '))}
