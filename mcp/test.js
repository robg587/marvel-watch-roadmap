// End-to-end test: starts the server as a real MCP client would, over stdio, and calls every tool.
const {Client}=require('@modelcontextprotocol/sdk/client/index.js');
const {StdioClientTransport}=require('@modelcontextprotocol/sdk/client/stdio.js');
const path=require('path');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
(async()=>{
  const c=new Client({name:'test',version:'1.0.0'});
  await c.connect(new StdioClientTransport({command:process.execPath,args:[path.join(__dirname,'server.js')]}));
  const call=async(name,args)=>{const r=await c.callTool({name,arguments:args});return {err:!!r.isError,v:r.structuredContent,text:r.content[0].text}};
  const tools=(await c.listTools()).tools.map(t=>t.name).sort();
  ok(tools.join()==='build_plan,explain,find_title,get_roadmap,lookup','tools listed: '+tools);
  let r=await call('find_title',{query:'winter soldier'});ok(r.v.matches[0].id==='ws','find_title by name');
  r=await call('find_title',{query:'the batman'});ok(r.v.not_in_catalog&&!r.v.matches.length,'find_title explains out-of-catalog');
  r=await call('find_title',{query:'thor and hulk on a junk planet'});ok(r.v.matched_by==='description'&&r.v.matches[0].id==='rag','find_title falls back to description');
  r=await call('lookup',{query:'wanda sitcom',k:3});ok(r.v.passages.length===3&&r.v.passages[0].id==='wv','lookup retrieves passages');
  r=await call('get_roadmap',{target:'ws'});ok(r.v.titles.map(x=>x.id).sort().join()==='av,cap'&&r.v.titles.every(x=>x.why),'get_roadmap essentials with reasons');
  r=await call('get_roadmap',{target:'ws',depth:'full',order:'story'});ok(r.v.titles.length===5&&r.v.titles[0].id==='cap','full backstory in story order');
  r=await call('get_roadmap',{target:'doomsday',seen:['eg','dp'],movies_only:true});ok(!r.v.titles.some(x=>x.id==='loki2')&&r.v.titles.find(x=>x.id==='eg').seen,'seen and movies only');
  r=await call('get_roadmap',{target:'nope'});ok(r.err,'unknown id is an error, not a guess');
  r=await call('build_plan',{target:'doomsday',days:4,hours_per_day:4});ok(r.v.days_needed===4&&r.v.fits,'Doomsday essentials fit in 4 nights at 4 hours');
  r=await call('build_plan',{target:'doomsday',days:2,hours_per_day:2});ok(!r.v.fits,'too little time is reported');
  r=await call('explain',{target:'ws',pick:'im'});ok(r.v.kind==='background','Iron Man is background for Winter Soldier');
  r=await call('explain',{target:'rag',pick:'aou'});ok(r.v.kind==='essential'&&/Hulk/.test(r.v.why),'explain gives the reason');
  const res=await c.readResource({uri:'roadmap://catalog'});ok(JSON.parse(res.contents[0].text).length===95,'catalog resource');
  await c.close();console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
