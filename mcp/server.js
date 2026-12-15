#!/usr/bin/env node
// MCP server for the Marvel watch roadmap. It exposes the same engine the web page uses (src/engine.js) as tools,
// so any MCP client (Claude Desktop, Claude Code) can answer "what should I watch before X?" from the app's data.
// Run: node mcp/server.js  (speaks MCP over stdio)
const {McpServer}=require('@modelcontextprotocol/sdk/server/mcp.js');
const {StdioServerTransport}=require('@modelcontextprotocol/sdk/server/stdio.js');
const {z}=require('zod');
const E=require('../src/engine.js');

const server=new McpServer({name:'marvel-watch-roadmap',version:'1.0.0'});
const json=v=>({content:[{type:'text',text:JSON.stringify(v,null,1)}],structuredContent:v});
const fail=msg=>({content:[{type:'text',text:msg}],isError:true});
const ids=a=>(a||[]).filter(i=>E.by[i]);
const depthS=z.enum(['crash','ess','full']).default('ess').describe('crash = the minimum, ess = story, characters and stakes, full = wider history and crossovers');
const common={target:z.string().describe('title id from find_title, like "doomsday" or "ws"'),depth:depthS,
  seen:z.array(z.string()).default([]).describe('title ids already watched'),movies_only:z.boolean().default(false)};
const opts=a=>({m:a.depth||'ess',o:a.order||'rel',tv:!a.movies_only,ext:true});

server.registerTool('find_title',{title:'Find a title',
  description:'Turn a name, nickname or typo into catalog title ids. Says when a title is not covered by this app (DC films, Sony spin-offs that do not feed the story, and so on). Falls back to matching by description.',
  inputSchema:{query:z.string()}},
  async({query})=>{const r=E.search(query);let hits=r.hits,by='name';if(!hits.length&&!r.why){hits=E.retrieveTitles(query,3);by='description'}
    return json({matched_by:hits.length?by:null,matches:hits.slice(0,5).map(x=>({id:x.id,title:x.t,released:x.d})),not_in_catalog:r.why||null})});

server.registerTool('lookup',{title:'Search the catalog',
  description:'Retrieve short passages (title notes, reasons one title matters to another, key episode lists) that match a description or topic. Each passage names the title id it is about. Use it to ground answers.',
  inputSchema:{query:z.string(),k:z.number().int().min(1).max(12).default(6)}},
  async({query,k})=>json({passages:E.retrieve(query,k)}));

server.registerTool('get_roadmap',{title:'Get a roadmap',
  description:'What to watch before a target, in release or story order, each with whether it is essential, background or helpful, and a spoiler-free reason it matters to the target.',
  inputSchema:{...common,order:z.enum(['rel','story']).default('rel')}},
  async a=>{if(!E.by[a.target])return fail(`Unknown title id "${a.target}". Call find_title first.`);
    const o=opts(a),sn=new Set(ids(a.seen)),L=E.plan(a.target,o).filter(x=>E.vis(x,o));
    return json({target:{id:a.target,title:E.by[a.target].t,released:E.by[a.target].d},depth:o.m,order:o.o,
      titles:L.map(x=>({id:x.id,title:x.t,released:x.d,kind:x.kind,why:E.WHY[a.target+'>'+x.id]||x.reason||null,basis:x.basis,provisional:x.prov?{status:x.prov[0],basis:x.prov[1]}:null,seen:sn.has(x.id),where_to_watch_us:E.where(x)})),
      hours_left:Math.round(L.filter(x=>!sn.has(x.id)).reduce((s,x)=>s+E.mins(x,true),0)/6)/10})});

server.registerTool('build_plan',{title:'Plan by day',
  description:'Split the unseen part of a roadmap across days at a given number of hours a day. Long shows use key episodes. Says whether it fits.',
  inputSchema:{...common,days:z.number().int().min(1).max(60),hours_per_day:z.number().min(1).max(12)}},
  async a=>{if(!E.by[a.target])return fail(`Unknown title id "${a.target}". Call find_title first.`);
    const o=opts(a),seen={};ids(a.seen).forEach(i=>seen[i]=1);
    const P=E.buildPlan(E.plan(a.target,o).filter(x=>E.vis(x,o)),Math.round(a.hours_per_day),{key:true,seen});
    return json({days_needed:P.length,days_available:a.days,fits:P.length<=a.days,
      plan:P.map((d,i)=>({day:i+1,watch:d.map(it=>it.a?`${it.x.t}, episodes ${it.a} to ${it.b}`:it.x.t)}))})});

server.registerTool('explain',{title:'Why does one title matter to another',
  description:'The spoiler-free reason a title is on another title\'s roadmap, or a note that it is not a direct pick.',
  inputSchema:{target:z.string(),pick:z.string()}},
  async({target,pick})=>{if(!E.by[target]||!E.by[pick])return fail('Unknown title id. Call find_title first.');
    const t=E.by[target],kind=t.e.includes(pick)?'essential':t.h.includes(pick)?'helpful':null;
    const inChain=E.plan(target,{m:'full'}).some(x=>x.id===pick);
    return json({target:t.t,pick:E.by[pick].t,kind:kind||(inChain?'background':'not on the roadmap'),why:E.WHY[target+'>'+pick]||null})});

server.registerResource('catalog','roadmap://catalog',{title:'Catalog',description:'Every title with its id, release date, type and studio.',mimeType:'application/json'},
  async uri=>({contents:[{uri:uri.href,mimeType:'application/json',text:JSON.stringify(E.D.map(r=>({id:r[0],title:r[1],released:r[2],type:E.TYPE[r[3]],studio:E.STUDIO[r[4]]})))}]}));

if(require.main===module)server.connect(new StdioServerTransport()).catch(e=>{console.error(e);process.exit(1)});
module.exports={server};
