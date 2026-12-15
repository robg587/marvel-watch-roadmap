// Dumps every engine list (95 titles x 3 levels x 2 orders x TV on/off x other studios on/off = 2,280) for a v8/v9 diff.
// Run: node eval/v9/dump-lists.js <label>   writes eval/v9/lists-<label>.json
const fs=require('fs'),path=require('path');const E=require('../../src/engine.js');const label=process.argv[2]||E.version;
const out={engine:E.version,lists:{}};
for(const id of Object.keys(E.by))for(const m of ['crash','ess','full'])for(const o of ['rel','story'])for(const tv of [true,false])for(const ext of [true,false]){
  let v;try{v=E.plan(id,{m,o,tv,ext}).map(x=>[x.id,x.kind,x.basis].join(':'))}catch(e){v=['ERR:'+e.message]}
  out.lists[[id,m,o,tv,ext].join('|')]=v}
fs.writeFileSync(path.join(__dirname,`lists-${label}.json`),JSON.stringify(out));console.log(label,Object.keys(out.lists).length,'lists');
