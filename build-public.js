// Builds the public static site into docs/ for GitHub Pages, from the same sources as the claude.ai beta.
// What changes from the beta is listed in PUBLIC-SITE.md. In short: the assistant, the eval lab, group progress, votes
// and the in-app feedback form are removed, because they need Claude's platform. Fonts are served from the site itself,
// and a Content-Security-Policy stops the pages from contacting any other host.
const fs=require('fs'),path=require('path');
const R=__dirname,OUT=path.join(R,'docs'),BASE='https://robg587.github.io/marvel-watch-roadmap/';
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const E=require('./src/engine.js');
const UIV=(rd('src/feedback.js').match(/const UIV='([^']+)'/)||[])[1];if(!UIV)throw new Error('UIV not found');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const once=(s,a,b)=>{if(s.split(a).length!==2)throw new Error('expected once: '+a.slice(0,60));return s.replace(a,b)};
const cut=(s,start,end)=>{const i=s.indexOf(start);if(i<0||s.indexOf(start,i+1)>=0)throw new Error('cut start: '+start.slice(0,50));const j=s.indexOf(end,i);if(j<0)throw new Error('cut end: '+end);return s.slice(0,i)+s.slice(j+end.length)};
const CSP=`<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">`;
const fontsCss=pre=>rd('site-src/fonts/fonts.css').replace(/url\(fonts\//g,`url(${pre}fonts/`);
const yr=d=>d.slice(0,4);
const hrs=m=>m>=600?`${Math.round(m/60)} hours`:`${Math.round(m/6)/10} hours`;
const DEFO={o:'rel',tv:true,ext:true,key:true,hide:false,w:{}};
const list=(id,m)=>E.plan(id,{...DEFO,m}).filter(x=>x.kind!=='bg');
const NAV=pre=>`<nav class="nav"><a href="${pre}">Planner</a><a href="${pre}titles.html">All titles</a><a href="${pre}about.html">About and known issues</a><a href="${pre}feedback.html">Feedback</a></nav>`;
const DISC='Fan-made beta. Not affiliated with or endorsed by Marvel, Disney, Sony, Fox or Netflix.';

// ---------- the planner ----------
let app=rd('src/app.html');
const eng=rd('src/engine.js')+'\n'+rd('src/evalcases.js');
app=once(app,'/*@AI*/',`// public build: the assistant, eval lab and feedback modules are left out
const UIV='${UIV}';const AI=null,askAI=null,LAB=null,scoreCase=null,totals=null,engineScores=null,agreement=null,route=()=>{},connectAI=()=>{};
$('ver').textContent=\`Public site \${UIV}. Recommendation engine \${E.version}, the same as the beta.\`;`);
const mark='<script>\n{\nconst E=window.MCUE;';
app=once(app,mark,'<script>\n'+eng.replace(/<\/script/gi,'<\\/script')+'\n</script>\n'+mark);
// head: no Google Fonts, no claude.ai search tag; add a description, a canonical link and the CSP
app=app.replace(/<meta name="claude:search"[^>]*>\n/,'');
app=once(app,'<link rel="preconnect" href="https://fonts.googleapis.com">\n','');
app=app.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n/,'');
app=once(app,'<title>Marvel watch roadmap</title>',`<title>Marvel watch roadmap. What to watch before any Marvel movie or show</title>
${CSP}
<meta name="description" content="A free, fan-made Marvel watch planner. Pick a movie or series and see what to watch first, with a spoiler-free reason for each title.">
<link rel="canonical" href="${BASE}">
<style>${fontsCss('')}
.nav{display:flex;flex-wrap:wrap;gap:4px 18px;margin:8px 0}.nav a{color:inherit;font-weight:600;padding:10px 0;display:inline-block}</style>`);
// the footer promises votes, which need the platform
app=once(app,' Viewers can vote on what mattered most, and votes feed later updates.','');
// body: remove what needs Claude's platform
app=cut(app,'<section id="lab" class="lab" hidden>','</section>\n');
app=cut(app,'<section class="ask" id="ask" hidden aria-labelledby="ai-h">','</section>\n');
app=once(app,'<div id="votes"></div>\n','');
app=cut(app,'<div class="vote" id="group">','</p></div>\n');
app=cut(app,'<details class="vote" id="fb">','</details>\n');
app=once(app,'<ol class="road" id="road"></ol>\n',`<ol class="road" id="road"></ol>
    <p class="vote">Did this list work for you? <a href="feedback.html">Tell me in two minutes</a>. Nothing is sent from this site.</p>
`);
// script: drop the group, votes and storage code, and the calls into it
app=cut(app,'function renderGroup(L){','function pick(id){').replace(/(\n)(\{?if\(!by\[id\]\)return;S\.t=id;)/,'$1function pick(id){$2');
if(!app.includes('function pick(id){if(!by[id])return;'))throw new Error('pick lost');
app=app.replace('// ---- watch group (shared progress) ----\n','');
app=once(app,'renderGroup(L);renderVotes();syncMine();if(typeof fbSync===\'function\')fbSync();','');
app=once(app,'connect().then(()=>route());connectAI();route();','');
// footer: the beta paragraph describes features this site does not have
app=app.replace(/<p><b>Fan-made beta\.<\/b>[\s\S]*?<\/p>/,`<p><b>Fan-made beta.</b> Not affiliated with or endorsed by Marvel, Disney, Sony, Fox or Netflix. Your checkmarks stay in this browser. This site uses no cookies, no analytics and no outside services. Some recommendations are known to be wrong. <a href="about.html#issues">See known issues</a>.</p>
  ${NAV('')}`);
if(/claude\.use|window\.claude|fonts\.googleapis|feedback\/|collection\(/.test(app))throw new Error('platform code left in public build');

// ---------- shared shell for the static pages ----------
const page=(pre,title,desc,canon,body)=>`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${CSP}
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${canon}">
<style>${fontsCss(pre)}
:root{color-scheme:light dark;--bg:light-dark(#fff,#141012);--ink:light-dark(#151515,#f3eeee);--mute:light-dark(#5c5656,#b3a9a9);--red:#e62429;--line:light-dark(#e6e0e0,#33292b);--card:light-dark(#f6f3f3,#1e181a)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif}
.wrap{max-width:760px;margin:0 auto;padding:20px 18px 48px}
h1{font:400 clamp(32px,7vw,48px)/1.05 Anton,Impact,sans-serif;margin:8px 0 12px;letter-spacing:.3px}
h2{font:700 20px/1.3 Inter,sans-serif;margin:28px 0 8px}
a{color:var(--red);font-weight:600}a:focus-visible,button:focus-visible{outline:3px solid var(--red);outline-offset:2px}
.beta{display:inline-block;font-size:13px;font-weight:700;border:1px solid var(--line);border-radius:99px;padding:2px 10px;color:var(--mute)}
.meta{color:var(--mute);font-size:15px}.note{background:var(--card);border-radius:10px;padding:12px 14px;margin:14px 0}
ol.l{padding-left:22px}ol.l li{margin:0 0 12px}ol.l b{font-weight:700}ol.l span{display:block;color:var(--mute);font-size:15px}
.cta{display:inline-block;background:var(--red);color:#fff;border-radius:10px;padding:12px 16px;text-decoration:none;margin:6px 8px 6px 0;min-height:44px}
.nav{display:flex;flex-wrap:wrap;gap:4px 18px;margin:24px 0 0;font-size:15px}.nav a{padding:10px 0;display:inline-block}
ul.t{columns:2 260px;padding-left:18px}ul.t li{break-inside:avoid;margin:0 0 6px}
fieldset{border:1px solid var(--line);border-radius:10px;margin:14px 0;padding:10px 14px}legend{font-weight:700;padding:0 4px}
label{display:block;padding:6px 0;min-height:32px}textarea,input[type=text]{width:100%;font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
button{font:700 16px Inter,sans-serif;background:var(--red);color:#fff;border:0;border-radius:10px;padding:12px 16px;min-height:44px;cursor:pointer}
footer{border-top:1px solid var(--line);margin-top:32px;padding-top:12px;font-size:14px;color:var(--mute)}
</style>
</head>
<body><div class="wrap">
<span class="beta">Fan-made Beta</span>
${body}
<footer><p>${DISC} This site uses no cookies, no analytics and no outside services.</p>${NAV(pre)}</footer>
</div></body>
</html>
`;

// ---------- one page per title ----------
const ids=Object.keys(E.by);
const titlePage=id=>{
  const g=E.by[id],L=list(id,'ess'),C=list(id,'crash'),F=list(id,'full');
  const min=L.reduce((a,x)=>a+E.mins(x,true),0);
  const kind=`${yr(g.d)} ${E.TYPE[g.ty].toLowerCase()}${g.st!=='M'?', '+E.STUDIO[g.st]:''}`;
  const pn=E.PROVNOTE[id];
  const prov=E.unreleased(g)?`<div class="note"><p><b>Provisional.</b> ${esc(g.t)} is not out yet, so this list is a best guess.</p>${pn?`<p><b>Confirmed:</b> ${esc(pn.conf)}</p><p><b>Not known yet:</b> ${esc(pn.unk)}</p>`:''}</div>`:'';
  const items=L.map(x=>{const why=E.WHY[id+'>'+x.id]||x.reason;return `<li><b>${esc(x.t)}</b> (${yr(x.d)})${why?`<span>${esc(why)}</span>`:''}</li>`}).join('');
  const body=`<h1>What to watch before ${esc(g.t)}</h1>
<p class="meta">${esc(kind)}. ${esc(g.n)}</p>
${prov}
${L.length?`<h2>Essentials: ${L.length} ${L.length===1?'title':'titles'}, about ${hrs(min)}</h2>
<ol class="l">${items}</ol>
<p class="meta">In release order. Key episodes are used for long shows where a guide exists. The crash course has ${C.length} ${C.length===1?'title':'titles'}. Full context has ${F.length}.</p>`:`<p>${esc(g.t)} works on its own. You can go straight in.${F.length?` Full context adds ${F.length} ${F.length===1?'title':'titles'} for background.`:''}</p>`}
<p><a class="cta" href="../../#${id}">Open in the planner</a>${C.length&&C.length<L.length?`<a href="../../#${id}&m=crash">Crash course</a> · `:''}${F.length>L.length?`<a href="../../#${id}&m=full">Full context</a>`:''}</p>
<p class="meta">The planner lets you tick off what you have seen, switch to story order, leave out TV or Sony, Fox and Netflix titles, and plan your viewing day by day.</p>`;
  return page('../../',`What to watch before ${g.t} | Marvel watch roadmap`,`What to watch before ${g.t}, with a spoiler-free reason for each title. ${L.length} essential ${L.length===1?'title':'titles'}, about ${hrs(min)}. Fan-made.`,`t/${id}/`,body);
};

// ---------- title index ----------
const sorted=ids.map(i=>E.by[i]).sort((a,b)=>a.d<b.d?-1:1);
const grp=[['Movies',x=>x.ty==='m'],['Series',x=>x.ty==='s'],['Specials',x=>x.ty==='p']];
const titlesHtml=page('','All titles | Marvel watch roadmap','Every Marvel movie, series and special in the watch roadmap, each with what to watch first.','titles.html',
`<h1>All titles</h1><p class="meta">${ids.length} titles. Each page lists what to watch first.</p>`+
grp.map(([h,f])=>`<h2>${h}</h2><ul class="t">${sorted.filter(f).map(x=>`<li><a href="t/${x.id}/">${esc(x.t)}</a> <span class="meta">${yr(x.d)}</span></li>`).join('')}</ul>`).join(''));

// ---------- about and known issues ----------
const aboutHtml=page('','About and known issues | Marvel watch roadmap','What the Marvel watch roadmap is, how it picks titles, how it was tested and what it still gets wrong.','about.html',`
<h1>About this site</h1>
<p>This is a free, fan-made planner. Pick a Marvel movie or series and it lists what to watch first. Each pick has a short reason that avoids spoilers. One person built it, with help from an AI coding assistant. The code is on <a href="https://github.com/robg587/marvel-watch-roadmap">GitHub</a>.</p>
<h2>How it picks titles</h2>
<p>Each title has hand-entered story links and its main cast. The planner keeps the titles that set up the story or the lead characters, and drops ones that only share a cameo. It has three sizes. Crash course is the fewest titles. Essentials is the default. Full context adds wider history.</p>
<h2>How it was tested</h2>
<p>On a 50-case set I wrote while building it, it matched my reference lists 96% of the time. On 25 cases written by someone else, which it had never seen, it matched 80%. Those references are one person's judgment, not facts. It was also compared with three other free watch-order guides on 25 cases. It did well on my own references, but not on the independent ones, where another guide matched more often. I don't claim it is more accurate than other guides.</p>
<h2 id="issues">Known issues</h2>
<ul>
<li>When a story restarts a character in a new continuity, the planner can still list the older version. This affects some X-Men and Fantastic Four lists. It caused 6 of the 7 errors in the independent test.</li>
<li>Cast details were entered by one person and have not been checked by anyone else. A few lists include a title because of a cast link that may be wrong.</li>
<li>The Avengers: Doomsday list was updated after release from the directors' comments, Disney+'s official watch list and spoiler-free guides. Its runtime is estimated. The Secret Wars list is still a guess from what has been announced.</li>
<li>Key-episode guides exist for only four long shows. Other shows count every episode.</li>
<li>Where to watch is for the US as of December 2026 and changes often.</li>
<li>The spoiler-free note for The Winter Soldier hints at a reveal more than it should.</li>
</ul>
<h2>What this site does not do</h2>
<p>There is a beta of this app on claude.ai that can also share progress with friends, collect feedback and answer questions with an AI planner. Those parts need Claude's platform, so they are not here. The recommendations are the same. This site stores your checkmarks in your own browser and sends nothing anywhere.</p>
<h2>Privacy</h2>
<p>No cookies, no analytics, no ads, no sign-in. The pages load nothing from other sites. "Other options" links open JustWatch, a separate site with its own policies. GitHub hosts the site and may keep standard server logs.</p>
<p class="meta">Marvel and related names are trademarks of their owners. This site is not affiliated with or endorsed by Marvel, Disney, Sony, Fox or Netflix. Fonts are Anton and Inter, under the SIL Open Font License (<a href="fonts/OFL-Anton.txt">Anton</a>, <a href="fonts/OFL-Inter.txt">Inter</a>).</p>`);

// ---------- feedback (questionnaire, nothing is sent) ----------
const Q=[
 ['q1','Which movie or show were you getting ready for?',null],
 ['q2','Did the list feel like the right amount to watch?',['Far too much','A bit too much','About right','Too little']],
 ['q3','Compared with how you would normally prepare, did it save you time?',['A lot','Some','None','It took more time','I would not normally prepare']],
 ['q4','If you could type "I have 4 hours" and get the best plan for that time, how useful would that be?',['Very','Somewhat','Not really']],
 ['q5','If you could read a 3-minute catch-up instead of watching an older movie, would you?',['Yes, often','Sometimes','No, I would rather watch']],
 ['q6','Do you usually see these movies with other people?',['Yes, usually','Sometimes','No']],
 ['q7','Have you used another Marvel watch-order site or app? Which one, and was this better, worse or about the same?',null],
 ['q8','What one thing would make you use this again?',null]];
const fbHtml=page('','Feedback | Marvel watch roadmap','Two minutes of feedback on the Marvel watch roadmap. Nothing is sent from this page.','feedback.html',`
<h1>Feedback</h1>
<p>Every question is optional. <b>This page sends nothing.</b> When you are done, copy your answers and send them to the person who shared this site with you. You can also post them as an issue on <a href="https://github.com/robg587/marvel-watch-roadmap/issues">GitHub</a>, but anyone can read issues there.</p>
<form id="f" onsubmit="return false">
${Q.map(([id,q,o])=>o?`<fieldset><legend>${esc(q)}</legend>${o.map(v=>`<label><input type="radio" name="${id}" value="${esc(v)}"> ${esc(v)}</label>`).join('')}</fieldset>`:`<fieldset><legend><label for="${id}">${esc(q)}</label></legend><textarea id="${id}" name="${id}" rows="2" maxlength="600"></textarea></fieldset>`).join('\n')}
<p><button type="button" id="go">Copy my answers</button></p>
<p id="msg" aria-live="polite"></p>
<textarea id="out" rows="10" readonly hidden aria-label="Your answers, ready to copy"></textarea>
</form>
<script>
const Q=${JSON.stringify(Q.map(([id,q])=>[id,q]))};
document.getElementById('go').onclick=async()=>{
  const f=document.getElementById('f'),lines=['Marvel watch roadmap feedback (public site ${UIV})'];
  for(const [id,q] of Q){const el=f.elements[id];const v=(el&&el.value||'').trim();if(v)lines.push(q+'\\n  '+v)}
  const t=lines.join('\\n'),out=document.getElementById('out'),msg=document.getElementById('msg');
  if(lines.length===1){msg.textContent='Nothing to copy yet. Answer any question first.';return}
  try{await navigator.clipboard.writeText(t);out.hidden=true;msg.textContent='Copied. Paste it in a message to the person who shared this site.'}
  catch(e){out.value=t;out.hidden=false;out.focus();out.select();msg.textContent='Copying was blocked, so your answers are below, already selected.'}
};
</script>`);

const notFound=page('','Page not found | Marvel watch roadmap','Page not found.','404.html',`<h1>Page not found</h1><p><a href="${BASE}">Go to the planner</a> or <a href="${BASE}titles.html">see all titles</a>.</p>`)
  .replace(/@font-face\{[^}]*\}\n?/g,'').replace(/href="(fonts|titles|about|feedback)/g,`href="${BASE}$1`).replace(/<a href="">/g,`<a href="${BASE}">`);

// the 404 page is served at any depth, so it links by full address and uses system fonts
// ---------- write ----------
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'fonts'),{recursive:true});
const w=(f,s)=>{fs.mkdirSync(path.dirname(path.join(OUT,f)),{recursive:true});fs.writeFileSync(path.join(OUT,f),s)};
w('index.html',app);w('titles.html',titlesHtml);w('about.html',aboutHtml);w('feedback.html',fbHtml);w('404.html',notFound);w('.nojekyll','');
for(const f of ['anton.woff2','inter.woff2','OFL-Anton.txt','OFL-Inter.txt'])fs.copyFileSync(path.join(R,'site-src/fonts',f),path.join(OUT,'fonts',f));
for(const id of ids)w(`t/${id}/index.html`,titlePage(id));
const urls=['','titles.html','about.html','feedback.html',...ids.map(i=>`t/${i}/`)];
w('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${BASE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`built docs/: planner ${fs.statSync(path.join(OUT,'index.html')).size} bytes, ${ids.length} title pages, ${urls.length} sitemap URLs`);
