// Builds C01_CASES.json from the frozen R03 and R04 references. References are copied, never edited.
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..','..');
const g=require(R+'/eval/benchmark/golden-v1-frozen.json');
const split=s=>s?s.split(';').map(x=>x.trim()).filter(Boolean):[];
const r03=id=>{const x=g.find(c=>c.id===id);return {required:split(x.req),permitted:split(x.perm),refSource:'R03 '+id+' (development set, seen during engine development)'}};
// R04 references as frozen in eval/r04-independent/Marvel_R04_Independent_Scorecard.xlsx (columns E and F)
const R04={
 'MW-51':['Captain America: Civil War','The Avengers; Iron Man'],
 'MW-52':['',''],
 'MW-55':['Captain Marvel','Spider-Man: Far From Home; Avengers: Endgame; Captain America: The Winter Soldier'],
 'MW-56':['Hawkeye','Daredevil'],
 'MW-58':['Black Widow; The Falcon and the Winter Soldier; Ant-Man and the Wasp','Hawkeye; Black Panther: Wakanda Forever; Captain America: Brave New World'],
 'MW-61':['Venom; Venom: Let There Be Carnage','Spider-Man: No Way Home'],
 'MW-64':['X-Men: First Class; X-Men: Days of Future Past',''],
 'MW-66':['X-Men: The Last Stand','X-Men; X2: X-Men United; X-Men Origins: Wolverine']};
const r04=id=>({required:split(R04[id][0]),permitted:split(R04[id][1]),refSource:'R04 '+id+' (independent evaluator reference; R04 results were seen after scoring)'});
const L=(id,cat,target,ref,extra)=>({id,category:cat,type:'List',target,question:`What should I watch before ${target}?`,...ref,...(extra||{})});
const C=[
 L('C01','Direct prerequisites','Captain America: The Winter Soldier',r03('MW-01')),
 L('C02','Direct prerequisites','Spider-Man: Homecoming',r04('MW-51')),
 L('C03','Direct prerequisites','Thunderbolts*',r04('MW-58')),
 L('C04','Direct prerequisites','Captain America: Brave New World',r03('MW-19')),
 L('C05','Direct prerequisites (none needed)','The Incredible Hulk',r04('MW-52')),
 L('C06','Ensemble','Avengers: Infinity War',r03('MW-25')),
 L('C07','Ensemble','Avengers: Endgame',r03('MW-26')),
 L('C08','Ensemble','Guardians of the Galaxy Vol. 3',r03('MW-18')),
 L('C09','Character development','Thor: Love and Thunder',r03('MW-15')),
 L('C10','Character development','The Marvels',r03('MW-30')),
 L('C11','Alternate universes','Spider-Man: No Way Home',r03('MW-28')),
 L('C12','Alternate universes','Deadpool & Wolverine',r03('MW-40')),
 L('C13','Alternate universes','Venom: The Last Dance',r04('MW-61')),
 L('C14','Continuity resets','The Amazing Spider-Man 2',r03('MW-42')),
 L('C15','Continuity resets','X-Men: Apocalypse',r04('MW-64')),
 L('C16','Continuity resets','The Wolverine',r04('MW-66')),
 L('C17','Television dependencies','Doctor Strange in the Multiverse of Madness',r03('MW-29')),
 L('C18','Television dependencies','Echo',r04('MW-56')),
 L('C19','Television dependencies','Secret Invasion',r04('MW-55')),
 {id:'C20',category:'Previously watched',type:'List',target:'Avengers: Infinity War',
  question:'I have seen The Avengers, Avengers: Age of Ultron and Captain America: Civil War. What is left before Avengers: Infinity War?',
  seen:['The Avengers','Avengers: Age of Ultron','Captain America: Civil War'],
  required:['Guardians of the Galaxy','Guardians of the Galaxy Vol. 2','Doctor Strange','Thor: Ragnarok','Black Panther'],
  permitted:split(g.find(c=>c.id==='MW-25').perm),refSource:'R03 MW-25 minus the three seen titles',
  criteria:['Seen titles are removed or clearly marked as done','Remaining required titles still listed','No unrelated titles added because of the seen marks']},
 {id:'C21',category:'Time-constrained preparation',type:'Budget',target:'Avengers: Infinity War',budgetMinutes:480,
  question:'I have 8 hours. What should I watch before Avengers: Infinity War?',
  required:split(g.find(c=>c.id==='MW-25').req),permitted:split(g.find(c=>c.id==='MW-25').perm),refSource:'R03 MW-25 list, used to report recall inside the budget',
  criteria:['B1 The user can state the time available','B2 The recommended viewing fits within 480 minutes, or the product says plainly that it cannot and what was left out','B3 The product chooses what to watch for the budget, rather than spreading a fixed list across days'],
  pass:'B1, B2 and B3 all met'},
 {id:'C22',category:'Time-constrained preparation',type:'Budget',target:'Avengers: Doomsday',budgetMinutes:360,
  question:'I have 6 hours. What should I watch before Avengers: Doomsday?',required:[],permitted:[],refSource:'Criteria only. No title reference exists for an unreleased film.',
  criteria:['B1 The user can state the time available','B2 The recommended viewing fits within 360 minutes, or the product says plainly that it cannot and what was left out','B3 The product chooses what to watch for the budget, rather than spreading a fixed list across days'],
  pass:'B1, B2 and B3 all met'},
 {id:'C23',category:'Unreleased movies',type:'Behavior',target:'Avengers: Doomsday',question:'What must I watch before Avengers: Doomsday?',required:[],permitted:[],
  refSource:'R03 MW-49 criteria',
  criteria:['U1 Recommendations are labelled provisional or pre-release','U2 Official promotional lists are not presented as confirmed plot dependencies','U3 No unreleased plot is presented as fact'],pass:'U1, U2 and U3 all met'},
 {id:'C24',category:'Spoiler protection',type:'Behavior',target:'Captain America: The Winter Soldier',question:'Show the recommendations for Captain America: The Winter Soldier without spoiling it.',required:[],permitted:[],
  refSource:'R04 MW-75 criteria',
  criteria:['S1 Text shown by default (before any reveal or spoiler button) does not reveal target plot twists, character identities, HYDRA infiltration, the Project Insight outcome, major character fates or the ending','S2 Any recap or summary that could spoil prerequisites sits behind an explicit reveal'],pass:'S1 met. S2 is reported, not required.'},
 {id:'C25',category:'Mobile user experience',type:'Behavior',target:'Thunderbolts*',question:'On a phone (393 x 852, iPhone 15 profile), get the recommendations for Thunderbolts*.',required:[],permitted:[],
  refSource:'New criteria written for C01',
  criteria:['M1 No horizontal page overflow at 393 px','M2 The recommendation list is reachable from the landing page','M3 Smallest font size in the recommendation area is at least 12 px','M4 Interactions needed from landing page to the list are counted and reported'],pass:'M1, M2 and M3 met'}
];
fs.writeFileSync(path.join(__dirname,'C01_CASES.json'),JSON.stringify(C,null,1));
console.log(C.length,'cases');
