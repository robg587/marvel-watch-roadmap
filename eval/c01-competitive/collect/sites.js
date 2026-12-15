// Per-site slugs and parsers for C01. Text parsing of the rendered page; the raw text is saved next to every result.
const lines=t=>t.split('\n').map(s=>s.trim()).filter(Boolean);
const between=(L,startRe,endRe)=>{const i=L.findIndex(l=>startRe.test(l));if(i<0)return null;const rest=L.slice(i+1);const j=rest.findIndex(l=>endRe.test(l));return j<0?rest:rest.slice(0,j)};
const SLUG={
 loom:{'Captain America: The Winter Soldier':'captain-america-the-winter-soldier-2014','Spider-Man: Homecoming':'spider-man-homecoming-2017','Thunderbolts*':'thunderbolts-2025',
  'Captain America: Brave New World':'captain-america-brave-new-world-2025','The Incredible Hulk':'the-incredible-hulk-2008','Avengers: Infinity War':'avengers-infinity-war-2018',
  'Avengers: Endgame':'avengers-endgame-2019','Guardians of the Galaxy Vol. 3':'guardians-of-the-galaxy-vol-3-2023','Thor: Love and Thunder':'thor-love-and-thunder-2022',
  'The Marvels':'the-marvels-2023','Spider-Man: No Way Home':'spider-man-no-way-home-2021','Deadpool & Wolverine':'deadpool-and-wolverine-2024','Venom: The Last Dance':'venom-the-last-dance-2024',
  'The Amazing Spider-Man 2':'the-amazing-spider-man-2-2014','X-Men: Apocalypse':'x-men-apocalypse-2016','The Wolverine':'the-wolverine-2013',
  'Doctor Strange in the Multiverse of Madness':'doctor-strange-in-the-multiverse-of-madness-2022','Echo':'echo-2024-s1','Secret Invasion':'secret-invasion-2023-s1','Avengers: Doomsday':'avengers-doomsday-2026'},
 comp:{'Captain America: The Winter Soldier':'captain-america-the-winter-soldier','Spider-Man: Homecoming':'spider-man-homecoming','Thunderbolts*':'thunderbolts',
  'Captain America: Brave New World':'captain-america-brave-new-world','The Incredible Hulk':'the-incredible-hulk','Avengers: Infinity War':'avengers-infinity-war',
  'Avengers: Endgame':'avengers-endgame','Guardians of the Galaxy Vol. 3':'guardians-of-the-galaxy-vol-3','Thor: Love and Thunder':'thor-love-and-thunder','The Marvels':'the-marvels',
  'Spider-Man: No Way Home':'spider-man-no-way-home','Deadpool & Wolverine':'deadpool-and-wolverine','Doctor Strange in the Multiverse of Madness':'doctor-strange-in-the-multiverse-of-madness',
  'Echo':'echo','Secret Invasion':'secret-invasion','Avengers: Doomsday':'avengers-doomsday'},
 nic:{'Captain America: The Winter Soldier':'captain-america-the-winter-soldier','Spider-Man: Homecoming':'spider-man-homecoming','Thunderbolts*':'thunderbolts',
  'Captain America: Brave New World':'captain-america-brave-new-world','The Incredible Hulk':'the-incredible-hulk','Avengers: Infinity War':'avengers-infinity-war',
  'Avengers: Endgame':'avengers-endgame','Guardians of the Galaxy Vol. 3':'guardians-of-the-galaxy-vol-3','Thor: Love and Thunder':'thor-love-and-thunder','The Marvels':'the-marvels',
  'Spider-Man: No Way Home':'spider-man-no-way-home','Deadpool & Wolverine':'deadpool-and-wolverine','Doctor Strange in the Multiverse of Madness':'doctor-strange-in-the-multiverse-of-madness',
  'Echo':'echo','Secret Invasion':'secret-invasion','Avengers: Doomsday':'avengers-doomsday'}};
const URL={loom:s=>'https://loom-timeline.specy.app/titles/'+s,comp:s=>'https://marvel.martinkova.dev/en/titles/'+s,nic:s=>'https://marvel.nicolfo.it/en/title/'+s};
const READY={loom:'WHAT TO WATCH FIRST',comp:'WATCH BEFORE',nic:/to watch first|No prerequisites|Nothing to watch first/i};
function parseLoom(t){const L=between(lines(t),/^WHAT TO WATCH FIRST$/,/^(SHOW BACKGROUND STEPS|HIDE BACKGROUND STEPS|PARTICULARS)$/);if(!L)return {found:false,items:[]};
 let tier=null;const items=[];for(let i=0;i<L.length;i++){if(/^(REQUIRED|RECOMMENDED|BONUS)$/.test(L[i])){tier=L[i].toLowerCase();continue}
  if(L[i+1]&&/^\d{4}, [A-Z][A-Z ]+$/.test(L[i+1])&&tier){const rt=L.slice(i+2,i+9).find(x=>/^(\d+ h( \d+)?|\d+ min)$/.test(x));items.push({title:L[i],tier,kind:L[i+1].split(', ')[1],reason:L[i+2]||null,runtimeShown:rt||null})}}
 return {found:true,items,header:L.slice(0,8).join(' | ')}}
function parseComp(t){const L=between(lines(t),/^WATCH BEFORE$/,/^(Full prep list|No time to watch|WHY IT MATTERS|OFFICIAL SYNOPSIS)/);if(!L)return {found:false,items:[]};
 const items=[];let blk=[];for(const l of L){if(/^(REQUIRED|RECOMMENDED|HELPFUL)$/.test(l)){if(blk.length)items.push({title:blk[0],tier:l.toLowerCase(),reason:blk.slice(1).join(' ')||null});blk=[]}else blk.push(l)}
 return {found:true,items}}
function parseNic(t){const all=lines(t);const L=between(all,/titles? to watch first$/i,/^(POINTS INTO THIS|WATCHING THIS UNLOCKS|ADJUST WHAT COUNTS)/);if(!L)return {found:false,items:[],note:all.find(l=>/prerequisite/i.test(l))||null};
 const items=[];let cur=null;for(let i=0;i<L.length;i++){if(L[i+1]&&/^[A-Za-z-]+( [A-Za-z-]+)? · \d{4}/.test(L[i+1])){cur={title:L[i],kind:L[i+1],direct:false,tier:null};items.push(cur);continue}
  if(cur&&L[i]==='Direct')cur.direct=true;if(cur&&/^(Must|Should|Could) watch$/.test(L[i]))cur.tier=L[i].split(' ')[0].toLowerCase()}
 return {found:true,items,header:all.find(l=>/titles? to watch first$/i.test(l))}}
module.exports={SLUG,URL,READY,parse:{loom:parseLoom,comp:parseComp,nic:parseNic},lines,between};
