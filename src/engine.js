// engine.js: the single source of truth for the Marvel watch roadmap.
// Data, roadmap logic, day plans, search and retrieval. No DOM. Used by the page, the MCP server and the eval suite.
(function(root){
'use strict';
// [id, title, release date, type (m movie, s series, p special), studio, universe group, story position, essential, helpful, spoiler-free note, minutes or episodes, search aliases]
const D=[
['eow','Eyes of Wakanda','2025-08-01','s','M','main',1,[],['bp'],'Wakandan warriors on missions across history. Animated.',4,''],
['cap','Captain America: The First Avenger','2011-07-22','m','M','main',2,[],[],'Steve Rogers becomes the first Avenger in World War II. Meet Bucky, Peggy Carter and Hydra.',124,'first avenger cap 1 steve rogers peggy'],
['cm','Captain Marvel','2019-03-08','m','M','main',3,[],['av'],'Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls.',123,'carol danvers'],
['im','Iron Man','2008-05-02','m','M','main',4,[],[],'Tony Stark builds a suit of armor and becomes Iron Man.',126,'iron man 1 tony stark first marvel movie mcu start'],
['im2','Iron Man 2','2010-05-07','m','M','main',5,['im'],[],'Tony under pressure. Introduces Black Widow and War Machine.',124,''],
['ih','The Incredible Hulk','2008-06-13','m','M','main',6,[],[],'Bruce Banner on the run from General Ross.',112,'hulk'],
['thor','Thor','2011-05-06','m','M','main',7,[],[],'Thor is banished to Earth. Meet Loki, Odin and Asgard.',115,'thor 1'],
['av','The Avengers','2012-05-04','m','M','main',8,['im','thor','cap'],['ih','im2'],'Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos.',143,'avengers 1 avengers assemble'],
['aos','Agents of S.H.I.E.L.D.','2013-09-24','s','A','main',8.5,['av'],[],'Agent Coulson\'s team on S.H.I.E.L.D. missions. Optional, and only loosely tied to the movies.',136,'shield agents of shield'],
['im3','Iron Man 3','2013-05-03','m','M','main',9,['av'],['im','im2'],'Tony struggles after the Battle of New York and faces the Mandarin.',130,''],
['td','Thor: The Dark World','2013-11-08','m','M','main',10,['thor','av'],[],'Thor and Loki against the Dark Elves and the Aether, an Infinity Stone.',112,'thor 2'],
['ws','Captain America: The Winter Soldier','2014-04-04','m','M','main',11,['cap','av'],['im2'],'Steve uncovers a conspiracy inside S.H.I.E.L.D. Sam Wilson joins him.',136,'cap 2 winter soldier'],
['gotg','Guardians of the Galaxy','2014-08-01','m','M','main',12,[],[],'Peter Quill and a band of outlaws protect an Infinity Stone. Meet Gamora and Nebula.',121,'gotg guardians 1 star lord quill'],
['gotg2','Guardians of the Galaxy Vol. 2','2017-05-05','m','M','main',13,['gotg'],[],'Quill meets his father. Gamora and Nebula face their past.',136,'gotg 2 guardians 2'],
['aou','Avengers: Age of Ultron','2015-05-01','m','M','main',14,['av'],['ws','im3','td'],'Tony\'s AI Ultron turns on the team. Wanda and Vision arrive.',141,'ultron avengers 2'],
['dd','Daredevil','2015-04-10','s','N','main',14.5,[],[],'Matt Murdock, a blind lawyer, fights Wilson Fisk in Hell\'s Kitchen. Seasons 1 to 3.',39,'netflix daredevil matt murdock kingpin'],
['jj','Jessica Jones','2015-11-20','s','N','main',14.6,[],[],'A private investigator with powers hunts the man who controlled her. Seasons 1 to 3.',39,'netflix'],
['antman','Ant-Man','2015-07-17','m','M','main',15,[],['aou'],'Scott Lang takes on the shrinking suit. Introduces the Quantum Realm.',117,'antman 1'],
['lc','Luke Cage','2016-09-30','s','N','main',15.5,[],['jj'],'An unbreakable man protects Harlem. Seasons 1 and 2.',26,'netflix'],
['cw','Captain America: Civil War','2016-05-06','m','M','main',16,['ws','aou'],['antman'],'The Avengers split over government control. Black Panther and Spider-Man debut.',147,'civil war cap 3'],
['if','Iron Fist','2017-03-17','s','N','main',16.5,[],[],'Danny Rand returns to New York with a mystic power. Seasons 1 and 2.',23,'netflix'],
['bw','Black Widow','2021-07-09','m','M','main',17,['cw'],[],'Natasha, on the run, reunites with her old "family", Yelena and Red Guardian.',134,'natasha yelena romanoff'],
['bp','Black Panther','2018-02-16','m','M','main',18,['cw'],[],'T\'Challa becomes king of Wakanda. Meet Shuri and M\'Baku.',134,'black panther 1 wakanda tchalla'],
['def','The Defenders','2017-08-18','s','N','main',18.5,['dd','jj','lc','if'],[],'Daredevil, Jessica Jones, Luke Cage and Iron Fist team up.',8,'netflix defenders'],
['hc','Spider-Man: Homecoming','2017-07-07','m','M','main',19,['cw'],[],'Peter Parker juggles high school, Tony\'s mentoring and the Vulture.',133,'spiderman homecoming peter parker tom holland vulture'],
['pun','The Punisher','2017-11-17','s','N','main',19.5,[],['dd'],'Frank Castle hunts the people behind his family\'s murder. Seasons 1 and 2.',26,'netflix punisher frank castle'],
['ds','Doctor Strange','2016-11-04','m','M','main',20,[],[],'A surgeon learns magic. Introduces the Time Stone and the multiverse.',115,'strange 1 stephen'],
['rag','Thor: Ragnarok','2017-11-03','m','M','main',21,['td','aou'],['thor','ds'],'Thor and Hulk fight their way off a junk planet to save Asgard.',130,'thor 3'],
['aw','Ant-Man and the Wasp','2018-07-06','m','M','main',22,['antman'],['cw'],'Scott and Hope search the Quantum Realm for Janet. Meet Ghost.',118,'antman 2'],
['iw','Avengers: Infinity War','2018-04-27','m','M','main',23,['cw','gotg','ds','rag'],['av','aou','td','gotg2','bp','hc'],'Thanos comes for every Infinity Stone.',149,'infinity war avengers 3 thanos'],
['eg','Avengers: Endgame','2019-04-26','m','M','main',24,['iw','aw','cm'],['av','td','gotg','gotg2','ws','im3','hc','bp'],'The Avengers\' final stand against Thanos. The end of the Infinity Saga.',181,'endgame avengers 4 thanos'],
['loki','Loki (season 1)','2021-06-09','s','M','main',25,['av','eg'],['thor','td','rag'],'A Loki from 2012 is caught by the Time Variance Authority.',6,'loki 1 tva'],
['wv','WandaVision','2021-01-15','s','M','main',26,['aou','iw','eg'],['cw','cm'],'Wanda and Vision live a strange sitcom life in a small town.',9,'wanda vision scarlet witch'],
['fws','The Falcon and the Winter Soldier','2021-03-19','s','M','main',27,['ws','cw','eg'],['cap'],'Sam and Bucky wrestle with who should carry Captain America\'s shield.',6,'falcon winter soldier fws'],
['sc','Shang-Chi and the Legend of the Ten Rings','2021-09-03','m','M','main',28,[],['im3','eg'],'Shang-Chi is pulled back into his father\'s world of the Ten Rings.',132,'shang chi'],
['eter','Eternals','2021-11-05','m','M','main',29,[],['eg'],'Ancient immortal heroes reunite to protect Earth.',156,''],
['ffh','Spider-Man: Far From Home','2019-07-02','m','M','main',30,['eg','hc'],[],'Peter\'s school trip to Europe runs into Mysterio.',129,'far from home spiderman ffh'],
['nwh','Spider-Man: No Way Home','2021-12-17','m','M','main',31,['ffh','sm1','sm2','tasm2'],['ds','tasm','sm3','venom2'],'With his identity exposed, Peter asks Doctor Strange for help, and other universes spill in.',148,'no way home nwh spiderman 3 multiverse'],
['hawk','Hawkeye','2021-11-24','s','M','main',32,['bw','eg'],['av','dd'],'Clint Barton and Kate Bishop spend Christmas in New York.',6,'kate bishop clint'],
['mom','Doctor Strange in the Multiverse of Madness','2022-05-06','m','M','main',33,['ds','wv'],['nwh','loki','whatif','xm'],'Strange protects America Chavez, a girl who travels between universes.',126,'multiverse of madness doctor strange 2'],
['mk','Moon Knight','2022-03-30','s','M','main',34,[],[],'Steven Grant and Marc Spector share a body and a god. Standalone.',6,''],
['wf','Black Panther: Wakanda Forever','2022-11-11','m','M','main',35,['bp'],['eg'],'Wakanda faces a new world power, Namor and Talokan.',161,'black panther 2 wakanda forever'],
['echo','Echo','2024-01-09','s','M','main',36,['hawk'],['dd'],'Maya Lopez returns home to Oklahoma.',5,''],
['shh','She-Hulk: Attorney at Law','2022-08-18','s','M','main',37,[],['ih','eg','dd'],'Bruce\'s cousin Jennifer Walters becomes a lawyer with powers. A comedy.',9,'she hulk'],
['msm','Ms. Marvel','2022-06-08','s','M','main',38,[],['cm'],'Kamala Khan, a Captain Marvel superfan, gets powers of her own.',6,'ms marvel kamala'],
['tlt','Thor: Love and Thunder','2022-07-08','m','M','main',39,['rag','eg'],['thor','gotg2'],'Thor and Jane Foster take on Gorr the God Butcher.',119,'thor 4 love thunder'],
['wbn','Werewolf by Night','2022-10-07','p','M','main',40,[],[],'Monster hunters compete for a powerful relic. A black and white horror special.',53,''],
['hol','The Guardians of the Galaxy Holiday Special','2022-11-25','p','M','main',41,['gotg2'],['eg'],'Mantis and Drax try to give Quill the perfect Christmas.',44,'holiday special'],
['qm','Ant-Man and the Wasp: Quantumania','2023-02-17','m','M','main',42,['aw'],['loki','eg'],'Scott\'s family is pulled into the Quantum Realm, where they meet Kang.',125,'quantumania antman 3 kang'],
['gotg3','Guardians of the Galaxy Vol. 3','2023-05-05','m','M','main',43,['gotg2','eg'],['iw','hol'],'The Guardians fight to save Rocket\'s life.',150,'guardians 3 gotg 3'],
['si','Secret Invasion','2023-06-21','s','M','main',44,['cm'],['eg','ffh'],'Nick Fury uncovers Skrulls hidden on Earth.',6,''],
['marvels','The Marvels','2023-11-10','m','M','main',45,['cm','msm'],['wv'],'Carol, Kamala and Monica swap places whenever they use their powers.',105,'captain marvel 2'],
['loki2','Loki (season 2)','2023-10-05','s','M','main',46,['loki'],['qm'],'Loki and the TVA race to keep the timelines from falling apart.',6,'loki 2'],
['agatha','Agatha All Along','2024-09-18','s','M','main',47,['wv'],[],'Agatha Harkness and a coven of witches walk the Witches\' Road.',9,''],
['ddba','Daredevil: Born Again (season 1)','2025-03-04','s','M','main',48,['dd'],['pun','def','echo','hawk'],'Matt Murdock is back, while Wilson Fisk runs for mayor of New York.',9,'born again daredevil'],
['cabnw','Captain America: Brave New World','2025-02-14','m','M','main',49,['fws','ih'],['cw','eter'],'Sam Wilson\'s first big mission as Captain America. President Ross has a secret.',118,'brave new world cap 4'],
['thun','Thunderbolts*','2025-05-02','m','M','main',50,['bw'],['fws','cabnw','aw','hawk'],'Yelena, Bucky and a crew of antiheroes are forced to work together.',127,'thunderbolts sentry yelena'],
['ironheart','Ironheart','2025-06-24','s','M','main',51,['wf'],[],'Riri Williams builds her own armor in Chicago.',6,'riri'],
['wonderman','Wonder Man','2026-01-27','s','M','main',52,[],['im3','sc'],'Simon Williams, an actor with powers, chases a superhero movie role. Mostly standalone.',8,''],
['ddba2','Daredevil: Born Again (season 2)','2026-03-04','s','M','main',53,['ddba'],['dd','jj'],'Matt fights back against Mayor Fisk, and Jessica Jones returns.',null,'born again 2'],
['olk','The Punisher: One Last Kill','2026-05-12','p','M','main',54,['ddba'],['pun','ddba2'],'An hour-long Frank Castle special set during Born Again season 2.',null,'punisher special'],
['vq','VisionQuest','2026-10-14','s','M','main',55,['wv','agatha'],['aou'],'Vision searches for who he really is. Closes the story WandaVision began.',8,'vision quest'],
['bnd','Spider-Man: Brand New Day','2026-07-31','m','M','main',56,['nwh'],['hc','ffh','ih','olk'],'Peter, now on his own, deals with strange changes to his body. The Hulk and the Punisher appear.',null,'spiderman 4 brand new day bnd'],
['doomsday','Avengers: Doomsday','2026-12-18','m','M','main',57,['eg','ff','thun','cabnw','dp','loki2'],['wf','sc','qm','tlt','marvels','bnd','xm','x2','xm3','dofp'],'Announced: Robert Downey Jr. plays Doctor Doom, with heroes from several universes. Story details are not confirmed.',null,'doomsday avengers 5 doctor doom next avengers new avengers movie latest'],
['sw','Avengers: Secret Wars','2027-12-17','m','M','main',58,['doomsday'],['nwh','mom','loki2'],'The planned finale of the Multiverse Saga. Not out yet.',null,'secret wars avengers 6'],
['whatif','What If...?','2021-08-11','s','M','multi',0,['eg'],['loki'],'Animated stories that change one moment in Marvel history. Seasons 1 to 3.',26,'what if'],
['mz','Marvel Zombies','2025-09-24','s','M','multi',0,['whatif'],[],'Surviving heroes in a universe overrun by zombies. Animated.',4,'zombies'],
['ff','The Fantastic Four: First Steps','2025-07-25','m','M','828',0,[],[],'Marvel\'s First Family protects their own Earth from Galactus.',115,'fantastic four f4 fantastic 4 first steps galactus reed richards 2025'],
['dp','Deadpool & Wolverine','2024-07-26','m','M','fox',0,['dp1','dp2'],['loki','logan','xo','xm','ff05','elektra','blade'],'The TVA pulls Deadpool into the bigger Marvel story, and he recruits a reluctant Wolverine.',128,'deadpool 3 deadpool and wolverine'],
['sm1','Spider-Man','2002-05-03','m','S','sony',0,[],[],'Tobey Maguire\'s Peter Parker against the Green Goblin.',121,'spiderman 2002 tobey raimi'],
['sm2','Spider-Man 2','2004-06-30','m','S','sony',0,['sm1'],[],'Tobey\'s Peter faces Doctor Octopus.',127,'tobey raimi'],
['sm3','Spider-Man 3','2007-05-04','m','S','sony',0,['sm2'],[],'Tobey\'s Peter faces Sandman, Venom and his own dark side.',139,'tobey raimi'],
['tasm','The Amazing Spider-Man','2012-07-03','m','S','sony',0,[],[],'Andrew Garfield\'s Peter Parker, Gwen Stacy and the Lizard.',136,'tasm andrew garfield amazing 1'],
['tasm2','The Amazing Spider-Man 2','2014-05-02','m','S','sony',0,['tasm'],[],'Andrew\'s Peter and Gwen face Electro.',142,'tasm2 andrew garfield amazing 2'],
['venom','Venom','2018-10-05','m','S','ssu',0,[],[],'Eddie Brock bonds with an alien symbiote.',112,'venom 1'],
['venom2','Venom: Let There Be Carnage','2021-10-01','m','S','ssu',0,['venom'],[],'Eddie and Venom face Carnage. Its end scene leads into No Way Home.',97,'venom 2 carnage'],
['venom3','Venom: The Last Dance','2024-10-25','m','S','ssu',0,['venom2'],['nwh'],'Eddie and Venom on the run after their brief trip to the MCU.',109,'venom 3'],
['blade','Blade','1998-08-21','m','L','fox',0,[],[],'Wesley Snipes as the half-vampire hunter.',120,''],
['xm','X-Men','2000-07-14','m','F','fox',0,[],[],'Professor X, Magneto, Wolverine and the first X-Men team.',104,'xmen 1 2000'],
['x2','X2: X-Men United','2003-05-02','m','F','fox',0,['xm'],[],'The X-Men and Magneto face a common enemy. Nightcrawler joins.',134,'xmen 2 x2'],
['elektra','Elektra','2005-01-14','m','F','fox',0,[],[],'Jennifer Garner\'s assassin from the 2003 Daredevil film gets her own story.',97,''],
['ff05','Fantastic Four','2005-07-08','m','F','fox',0,[],[],'Chris Evans plays Johnny Storm, the Human Torch, years before Captain America.',106,'fantastic four 2005 human torch johnny storm'],
['xm3','X-Men: The Last Stand','2006-05-26','m','F','fox',0,['x2'],[],'A cure for mutants divides the X-Men. Beast joins the team.',104,'xmen 3 last stand'],
['xo','X-Men Origins: Wolverine','2009-05-01','m','F','fox',0,[],['xm'],'Logan\'s past, and Ryan Reynolds\' first try at Deadpool.',107,'origins wolverine'],
['fc','X-Men: First Class','2011-06-03','m','F','fox',0,[],[],'Young Charles and Erik in the 1960s.',132,'xmen first class'],
['tw','The Wolverine','2013-07-26','m','F','fox',0,['xm3'],[],'Logan in Japan, haunted by his past.',126,'wolverine 2'],
['dofp','X-Men: Days of Future Past','2014-05-23','m','F','fox',0,['fc','xm3'],[],'The original and young casts join forces to change history.',132,'xmen days of future past dofp'],
['dp1','Deadpool','2016-02-12','m','F','fox',0,[],['xo'],'Wade Wilson becomes Deadpool and talks straight to the audience.',108,'deadpool 1'],
['apo','X-Men: Apocalypse','2016-05-27','m','F','fox',0,['dofp'],[],'The young X-Men face the first mutant.',144,'xmen apocalypse'],
['logan','Logan','2017-03-03','m','F','fox',0,[],['xm','x2'],'An aging Logan protects a young mutant named Laura.',137,'wolverine 3 laura x 23 hugh jackman'],
['dp2','Deadpool 2','2018-05-18','m','F','fox',0,['dp1'],[],'Deadpool protects a young mutant from the time traveler Cable.',119,''],
['dph','Dark Phoenix','2019-06-07','m','F','fox',0,['apo'],[],'Jean Grey gains a cosmic power she cannot control.',113,'xmen dark phoenix'],
['xtas','X-Men: The Animated Series','1992-10-31','s','K','x97',0,[],[],'The 1990s cartoon that introduced a generation to the X-Men. Five seasons.',76,'xmen animated series 90s cartoon tas'],
['x97','X-Men \'97 (season 1)','2024-03-20','s','M','x97',0,[],['xtas'],'Picks up right where the 1990s cartoon left off, in the same animated universe.',10,'xmen 97 ninety seven animated'],
['x972','X-Men \'97 (season 2)','2026-07-01','s','M','x97',0,['x97'],[],'The X-Men\'s story continues after the season 1 finale.',null,'xmen 97 animated']
];
const STUDIO={M:'Marvel Studios',S:'Sony',F:'20th Century Fox',N:'Netflix',A:'ABC',L:'New Line',K:'Fox Kids'};
const TYPE={m:'Movie',s:'Series',p:'Special'};
const GRP={sony:1,ssu:2,fox:3,'828':4,multi:5,x97:6};
const by={};
for(const r of D)by[r[0]]={id:r[0],t:r[1],d:r[2],ty:r[3],st:r[4],g:r[5],c:r[6],e:r[7],h:r[8],n:r[9],len:r[10],al:r[11]};
const vis=(x,o)=>(o.tv||x.ty==='m')&&(o.ext||x.st==='M');
const links=x=>x.e.concat(x.h);

// Unreleased titles: what each link rests on. Confirmed = announced by Marvel. Inferred = our reading of it.
const PROV={
 'doomsday>ff':['confirmed','The Fantastic Four are in the announced cast.'],
 'doomsday>thun':['confirmed','Thunderbolts cast members are in the announced cast.'],
 'doomsday>cabnw':['confirmed','Sam Wilson is in the announced cast.'],
 'doomsday>loki2':['confirmed','Loki is in the announced cast.'],
 'doomsday>dp':['inferred','The original Fox X-Men are in the announced cast. This film is where the Fox heroes last met the main timeline.'],
 'doomsday>eg':['inferred','Many announced characters were last together here.'],
 'sw>doomsday':['confirmed','Marvel announced Secret Wars as the Avengers film that follows Doomsday.']};
const PROVNOTE={
 doomsday:{conf:'Opens December 18, 2026. Announced cast includes Robert Downey Jr. as Doctor Doom, Steve Rogers, Thor, Loki, Sam Wilson, the Thunderbolts, Shuri, the Fantastic Four and the original Fox X-Men.',
   unk:'The story. Which earlier titles matter most will only be clear after release.'},
 sw:{conf:'Opens December 17, 2027, and follows Avengers: Doomsday.',
   unk:'The cast and the story. Beyond the Doomsday link, anything here would be a guess, so nothing else is listed.'}};

// ---- v8 recommendation rules -------------------------------------------------------------
// Who each story is about. P = the character or team the title is about. C = co-leads: characters with a
// real story arc in this title, not cameos or support. One pass over the whole catalog, same definitions
// everywhere; character keys are per continuity (peter = MCU, peterT = Raimi, peterA = Webb).
// Unreleased titles list only their announced cast, and only as co-leads.
const CAST={
 eow:'|',cap:'steve|bucky peggy',cm:'carol|fury',im:'tony|pepper rhodey',im2:'tony|natasha rhodey pepper',ih:'bruce|ross',
 thor:'thor|loki jane',av:'avengers|loki fury',aos:'coulson|',im3:'tony|pepper rhodey',td:'thor|loki jane',
 ws:'steve|natasha bucky sam fury',gotg:'guardians|',gotg2:'guardians|',aou:'avengers|wanda vision',dd:'matt|fisk',jj:'jessica|',
 antman:'scott|hope',lc:'luke|',cw:'steve avengers|tony bucky tchalla',if:'danny|',bw:'natasha|yelena',bp:'tchalla|shuri',
 def:'defenders|',hc:'peter|tony',pun:'frank|',ds:'strange|',rag:'thor|bruce loki valkyrie',aw:'scott hope|',
 iw:'avengers guardians|strange tchalla peter wanda vision thanos',eg:'avengers|scott carol guardians thanos',loki:'loki|',
 wv:'wanda vision|monica agatha',fws:'sam bucky|zemo',sc:'shang|',eter:'eternals|',ffh:'peter|fury',nwh:'peter|strange',
 hawk:'clint|kate yelena fisk',mom:'strange|wanda',mk:'marc|',wf:'shuri|ramonda',echo:'maya|fisk',shh:'jen|bruce',msm:'kamala|',
 tlt:'thor|jane valkyrie',wbn:'jack|',hol:'guardians|',qm:'scott hope|cassie',gotg3:'guardians|',si:'fury|talos',
 marvels:'carol monica kamala|',loki2:'loki|',agatha:'agatha|',ddba:'matt|fisk',cabnw:'sam|ross',thun:'thunderbolts|',
 ironheart:'riri|',wonderman:'simon|',ddba2:'matt|fisk jessica',olk:'frank|',vq:'vision|',bnd:'peter|bruce frank',
 doomsday:'|doom thor loki sam steve thunderbolts shuri fantastic xmen',sw:'|',
 whatif:'|',mz:'|',ff:'fantastic|',dp:'deadpool|logan',sm1:'peterT|',sm2:'peterT|',sm3:'peterT|',tasm:'peterA|',tasm2:'peterA|',
 venom:'eddie|',venom2:'eddie|',venom3:'eddie|',blade:'blade|',xm:'xmen|',x2:'xmen|',elektra:'elektra|',ff05:'fantastic05|',
 xm3:'xmen|',xo:'logan|',fc:'xmen|',tw:'logan|',dofp:'xmen|',dp1:'deadpool|',apo:'xmen|',logan:'logan|',dp2:'deadpool|',
 dph:'xmen|',xtas:'xmenA|',x97:'xmenA|',x972:'xmenA|'};
// Teams: core members whose own films count as the team's history.
// Core team members missing from a team film (Thor and Bruce sit out Civil War).
const ABSENT={cw:['thor','bruce']};
const TEAM={avengers:['tony','steve','thor','bruce','natasha','clint'],xmen:[],defenders:['matt','jessica','luke','danny'],
 thunderbolts:['yelena','bucky'],guardians:[],fantastic:[],xmenA:[],eternals:[]};
const CHN={avengers:'The Avengers',guardians:'The Guardians',xmen:'The X-Men',xmenA:'The X-Men',defenders:'The Defenders',thunderbolts:'The Thunderbolts',
 fantastic:'The Fantastic Four',fantastic05:'The Fantastic Four',eternals:'The Eternals',tony:'Tony Stark',steve:'Steve Rogers',thor:'Thor',
 bruce:'Bruce Banner',natasha:'Natasha',clint:'Clint Barton',peter:'Peter Parker',peterT:'Peter Parker',peterA:'Peter Parker',
 scott:'Scott Lang',hope:'Hope van Dyne',carol:'Carol Danvers',monica:'Monica Rambeau',kamala:'Kamala Khan',wanda:'Wanda',vision:'Vision',
 tchalla:"T'Challa",shuri:'Shuri',strange:'Doctor Strange',loki:'Loki',sam:'Sam Wilson',bucky:'Bucky',fury:'Nick Fury',
 jane:'Jane Foster',valkyrie:'Valkyrie',yelena:'Yelena',ross:'Thaddeus Ross',fisk:'Wilson Fisk',matt:'Matt Murdock',
 deadpool:'Deadpool',logan:'Wolverine',agatha:'Agatha',kate:'Kate Bishop',pepper:'Pepper Potts',rhodey:'Rhodey',zemo:'Zemo',
 thanos:'Thanos',cassie:'Cassie Lang',jessica:'Jessica Jones',frank:'Frank Castle',ramonda:'Ramonda',eddie:'Eddie Brock',talos:'Talos'};
for(const id in by){const [p,c]=(CAST[id]||'|').split('|');by[id].P=p.split(' ').filter(Boolean);by[id].C=c.split(' ').filter(Boolean)}
const TODAY=new Date().toISOString().slice(0,10);
const unreleased=x=>!x.d||x.d>TODAY;
// story order inside the main timeline, release order elsewhere
const before=(x,t)=>x.id!==t.id&&x.d<=t.d&&(x.g==='main'&&t.g==='main'?x.c<t.c:x.d<t.d);
const rank=x=>x.g==='main'?x.c:Date.parse(x.d)/1e12;
const ALL=Object.values(by);
// v9: continuity lines. A title only counts as a character's earlier story if it belongs to a line the target can see.
// A line sees itself and the lines listed for it. Only resets that happen on screen are marked. Titles with no line
// (everything else, including Logan, whose place is disputed) are not limited.
//  foxPre:    X-Men: First Class, set before the timelines split in 1973.
//  foxA:      the original timeline (X-Men, X2, The Last Stand, Origins: Wolverine, The Wolverine).
//  foxBridge: Days of Future Past, which joins the original future to the past and then rewrites it.
//  foxB:      the revised timeline after Days of Future Past (Apocalypse, Dark Phoenix).
const LINE={fc:'foxPre',xm:'foxA',x2:'foxA',xm3:'foxA',xo:'foxA',tw:'foxA',dofp:'foxBridge',apo:'foxB',dph:'foxB'};
const SEES={foxPre:[],foxA:['foxPre'],foxBridge:['foxA','foxPre'],foxB:['foxBridge','foxPre']};
const sameLine=(x,t)=>{const a=LINE[x.id],b=LINE[t.id];return !a||!b||a===b||(SEES[b]||[]).includes(a)};
const own=(k,t,any)=>ALL.filter(x=>x.P.includes(k)&&before(x,t)&&(any||sameLine(x,t)));                 // the character's own stories
const big=(k,t,any)=>ALL.filter(x=>before(x,t)&&(any||sameLine(x,t))&&!x.P.includes(k)&&(x.C.includes(k)||(!(ABSENT[x.id]||[]).includes(k)&&x.P.some(p=>(TEAM[p]||[]).includes(k))))); // co-lead or core team member
const last=(xs,n)=>xs.slice().sort((a,b)=>rank(b)-rank(a)).slice(0,n);
const fullEntry=x=>x.ty!=='p';                                                  // a special doesn't close a story chapter
const nm=k=>CHN[k]||k;
// Rules, in order. Each returns [id, basis, reason].
//  E1 plot: the curated direct prerequisites (each has a written reason).
//  E2 own: the primary lead's own earlier stories (character development). Teams: the team's films, plus core
//     members' own films made since the team's last film (a member's older solo films are covered by the team film).
//  E3 arc: where the primary lead has been since their own last story: the last two big appearances after it
//     (unresolved arcs, emotional weight). No own story yet: their single latest big appearance.
//  E4 co: each co-lead's latest big appearance (recurring characters).
//  Redundancy: an E4 ensemble appearance older than the target's newest primary-lead story is covered by that story.
function picks(tid,force){
  const t=by[tid],out=new Map(),add=(id,b,r)=>{if(id!==tid&&by[id]&&!out.has(id))out.set(id,[b,r])};
  for(const p of t.e)add(p,'plot',null);
  if(unreleased(t)&&!force)return out;                                          // unreleased: only curated, labelled links in Essentials
  const latestOwn=[];
  for(const k of t.P){
    const o=own(k,t);
    if(TEAM[k]){
      for(const x of o)add(x.id,'own',`An earlier ${nm(k)} story.`);
      const since=last(o,1)[0];
      for(const m of TEAM[k])for(const x of own(m,t))if(!since||rank(x)>rank(since))add(x.id,'own',`${nm(m)}'s own story since the last ${nm(k)} film.`);
    }else for(const x of o)add(x.id,'own',`${nm(k)}'s own story so far.`);
    const lo=last(o.filter(fullEntry),1)[0];if(lo)latestOwn.push(lo);
    const b=big(k,t);
    if(lo)for(const x of last(b.filter(x=>rank(x)>rank(lo)),2))add(x.id,'arc',`Where ${nm(k)} has been since their own last story.`);
    else for(const x of last(b,1))add(x.id,'arc',`${nm(k)}'s last big appearance before this.`);
  }
  const floor=latestOwn.length?Math.min(...latestOwn.map(rank)):-Infinity;
  // an ensemble appearance older than the lead's newest story is covered by it; a co-lead's own film is not
  for(const k of t.C){const x=last(own(k,t).concat(big(k,t)),1)[0];if(x&&(x.P.includes(k)||rank(x)>=floor))add(x.id,'co',`Where ${nm(k)} was last seen in a big role.`)}
  return out;
}
// Crash course: the curated direct prerequisites, minus any that only repeat a lead's story that another pick covers
// better (a pick where the target's lead is the main character beats one where they are part of an ensemble).
function crashPicks(tid){
  const t=by[tid],e=t.e.filter(p=>by[p]);
  return e.filter(p=>!(t.P.length&&!by[p].P.some(k=>t.P.includes(k))&&e.some(q=>q!==p&&by[q].P.some(k=>t.P.includes(k)))));
}

// Essentials: only what the target itself needs. Each title is judged against the target, not inherited
// from the titles in between (Winter Soldier needs The First Avenger and The Avengers, not Iron Man and Thor).
// More context: adds what directly helps the target. Full backstory: also walks down the chain of essentials.
// A hidden essential (a series, with series off) is still walked through, so what it builds on is not lost.
function plan(tid,o){
  o={m:'ess',o:'rel',tv:true,ext:true,...(o||{})};
  const M={more:'full',all:'full'}[o.m]||(['crash','ess','full'].includes(o.m)?o.m:'ess');  // older names still work
  const t=by[tid],kind=new Map(),basis=new Map();
  const core=M==='crash'?new Map(crashPicks(tid).map(p=>[p,['plot',null]])):picks(tid);
  for(const [p,[b,r]] of core){kind.set(p,'ess');basis.set(p,[b,r])}
  // a hidden essential (a series, with series off) is walked through, so what it builds on is not lost
  const walk=id=>{for(const p of by[id].e){if(!by[p]||p===tid||kind.has(p))continue;kind.set(p,'bg');if(!vis(by[p],o))walk(p)}};
  for(const p of [...core.keys()])if(!vis(by[p],o))walk(p);
  if(M==='full'){
    const add=(p,b,r)=>{if(by[p]&&p!==tid&&!kind.has(p)){kind.set(p,'hlp');basis.set(p,[b,r])}};
    for(const p of t.h)add(p,'help',null);
    // v9: a lead's stories from an earlier continuity line are background, not essential
    for(const k of t.P)for(const x of own(k,t,true))if(!sameLine(x,t))add(x.id,'cont',(SEES[LINE[x.id]]||[]).includes(LINE[t.id])?'Made earlier but set later. Helpful background, not needed.':'From the earlier timeline. Helpful background, not needed.');
    if(unreleased(t))for(const [p,[b,r]] of picks(tid,true))add(p,'cast',r);
    for(const p of [...core.keys()])for(const q of by[p].e)add(q,'layer',`Sets up ${by[p].t}.`);
  }
  let items=[...kind].map(([i,k])=>{const [b,r]=basis.get(i)||['bg',null];return {...by[i],kind:k,ess:k!=='hlp',basis:b,reason:r,prov:unreleased(t)?(PROV[tid+'>'+i]||['inferred','Inferred from the announced cast.']):null}});
  // who each title leads into (within this roadmap)
  const pool=new Set([...kind.keys(),tid]);
  for(const x of items)x.into=[...pool].filter(y=>links(by[y]).includes(x.id)).map(y=>by[y]);
  if(o.o==='story'){
    // ancestors of each main-timeline title, used to anchor other-universe titles
    const anc={};
    const up=(id,acc)=>{for(const p of links(by[id])){if(!pool.has(p)||acc.has(p))continue;acc.add(p);up(p,acc)}return acc};
    const mains=[...pool].filter(i=>by[i].g==='main');
    for(const m of mains)anc[m]=up(m,new Set());
    const tc=by[tid].g==='main'?by[tid].c:Infinity;
    for(const x of items){
      if(x.g==='main'){x.k=[x.c,1,0,x.d];continue}
      let a=tc;for(const m of mains)if(anc[m].has(x.id)&&by[m].c<a)a=by[m].c;
      x.k=[a,0,GRP[x.g]||9,x.d];
    }
    items.sort((a,b)=>{for(let i=0;i<4;i++){if(a.k[i]<b.k[i])return -1;if(a.k[i]>b.k[i])return 1}return 0});
  }else items.sort((a,b)=>a.d.localeCompare(b.d)||a.t.localeCompare(b.t));
  return items;
}
// Key episodes for long shows, picked where several viewing guides agree. n counts every part.
const KE={
 aos:{n:3,l:['Season 1, "Pilot"','Season 1, "The Well" (ties into Thor: The Dark World)','Season 1, "Turn, Turn, Turn" (ties into The Winter Soldier)']},
 dd:{n:6,l:['Season 1, "Into the Ring"','Season 1, "Cut Man"','Season 1, "Shadows in the Glass"','Season 1, "Daredevil" (season finale)','Season 2, "Penny and Dime"','Season 3, "A New Napkin" (series finale)']},
 xtas:{n:15,l:['Season 1, "Night of the Sentinels" (2 parts)','Season 1, "Enter Magneto"','Season 1, "Days of Future Past" (2 parts)','Season 3, "The Phoenix Saga" (5 parts)','Season 3, "The Dark Phoenix Saga" (4 parts)','"Graduation Day" (series finale)']},
 whatif:{n:4,l:['Season 1, "What If... Captain Carter Were the First Avenger?"','Season 1, "What If... Doctor Strange Lost His Heart Instead of His Hands?"','Season 1, "What If... Zombies?!"','Season 1, "What If... the Watcher Broke His Oath?"']}
};
// Why each direct pick matters to the title it leads into. Key is target>pick. Spoiler-free for both.
const WHY={
'eow>bp':'Shows Wakanda and its warriors, the world this series explores.',
'cm>av':'Meet Nick Fury and Coulson as most fans first knew them.',
'im2>im':'Picks up right after Tony goes public as Iron Man.',
'av>im':'Tony Stark, Nick Fury and S.H.I.E.L.D. all start here.',
'av>thor':'Introduces Thor and Loki, the villain of this film.',
'av>cap':'Steve\'s origin, and where the Tesseract comes from.',
'av>ih':'Bruce Banner\'s story before he joins the team.',
'av>im2':'Black Widow\'s first appearance, and more of Fury.',
'aos>av':'The show starts soon after this, with Coulson leading a new team.',
'im3>av':'Tony\'s struggles here come straight out of the Battle of New York.',
'im3>im':'Tony, Pepper and Happy, from the start.',
'im3>im2':'Rhodey as War Machine, and more of Tony and Pepper.',
'td>thor':'Thor, Jane, Loki and Asgard all come from here.',
'td>av':'Explains why Loki is locked up when this starts.',
'ws>cap':'Steve\'s past with Bucky, Peggy and Hydra comes back in a big way.',
'ws>av':'Steve and Natasha team up after this, working for S.H.I.E.L.D.',
'ws>im2':'Black Widow\'s first appearance.',
'gotg2>gotg':'Same team, picking up a few months later.',
'aou>av':'The same team back together, and the start of Tony\'s worries.',
'aou>ws':'Shows the state of S.H.I.E.L.D. and Hydra, and sets up the twins.',
'aou>im3':'Where Tony\'s head is before he builds Ultron.',
'aou>td':'Thor\'s side quest here makes more sense after this.',
'antman>aou':'Explains the new Avengers base Scott stumbles into.',
'lc>jj':'Luke Cage is introduced in Jessica Jones season 1.',
'cw>ws':'The hunt for Bucky continues straight from here.',
'cw>aou':'The damage from this fight is why governments step in.',
'cw>antman':'Scott joins the fight, so it helps to know who he is.',
'bw>cw':'Set right after Civil War, with Natasha on the run.',
'bp>cw':'T\'Challa\'s first appearance, and why he comes home to be king.',
'def>dd':'Matt Murdock\'s story continues here.',
'def>jj':'Jessica\'s story continues here.',
'def>lc':'Luke\'s story continues here.',
'def>if':'Danny Rand\'s story continues, along with the Hand.',
'hc>cw':'Peter\'s first mission with Tony happens here.',
'pun>dd':'Frank Castle is introduced in Daredevil season 2.',
'rag>td':'Picks up where Thor and Loki were left at the end of this one.',
'rag>aou':'Explains where the Hulk went.',
'rag>thor':'Thor\'s family and Asgard, from the start.',
'rag>ds':'Doctor Strange makes an appearance.',
'aw>antman':'Scott, Hope and Hank pick up their story.',
'aw>cw':'Explains why Scott is under house arrest.',
'iw>cw':'Where the Avengers stand when this starts comes from here.',
'iw>gotg':'Thanos, Gamora and the Guardians, who are central here.',
'iw>ds':'Doctor Strange and the Time Stone.',
'iw>rag':'Picks up right after this one ends.',
'iw>av':'The first glimpse of Thanos, and the Tesseract.',
'iw>aou':'Vision, Wanda and the Mind Stone.',
'iw>td':'Introduces the Reality Stone.',
'iw>gotg2':'Gamora and Nebula\'s bond, and more of the Guardians.',
'iw>bp':'Wakanda becomes a key location.',
'iw>hc':'Peter\'s bond with Tony.',
'eg>iw':'This picks up right after Infinity War.',
'eg>aw':'Its mid-credits scene leads straight into this.',
'eg>cm':'Carol Danvers is introduced here.',
'eg>av':'A few big scenes lean on this film.',
'eg>td':'A few scenes lean on this film.',
'eg>gotg':'A few scenes lean on this film.',
'eg>gotg2':'Nebula and the Guardians\' story.',
'eg>ws':'Steve and Bucky\'s story.',
'eg>im3':'Tony and Pepper\'s life together.',
'eg>hc':'Peter\'s bond with Tony.',
'eg>bp':'Wakanda and T\'Challa.',
'loki>av':'This Loki comes from the 2012 Battle of New York.',
'loki>eg':'A scene in Endgame sets this series up.',
'loki>thor':'Loki\'s family and his past.',
'loki>td':'More of Loki and his mother, Frigga.',
'loki>rag':'Shows how Loki changed in later films, for contrast.',
'wv>aou':'Wanda and Vision\'s start, and Wanda\'s past.',
'wv>iw':'Wanda and Vision\'s last big story before this.',
'wv>eg':'The show is set in the world after Endgame.',
'wv>cw':'Wanda and Vision grow close here.',
'wv>cm':'Monica Rambeau first appears as a child.',
'fws>ws':'Bucky\'s past as the Winter Soldier.',
'fws>cw':'A villain from here returns.',
'fws>eg':'Sam and Bucky\'s story picks up after Endgame.',
'fws>cap':'Steve and Bucky\'s early years.',
'sc>im3':'A character from this film returns.',
'sc>eg':'Set in the world after Endgame.',
'eter>eg':'Set in the world after Endgame.',
'ffh>eg':'Set right after Endgame, with Peter still dealing with it.',
'ffh>hc':'Peter\'s friends, school and first solo adventure.',
'nwh>ffh':'Starts right where this one ends.',
'nwh>sm1':'Tobey Maguire\'s Spider-Man and his villains matter here.',
'nwh>sm2':'Doctor Octopus returns.',
'nwh>tasm2':'Andrew Garfield\'s Spider-Man and Electro matter here.',
'nwh>ds':'Doctor Strange and his magic.',
'nwh>tasm':'Andrew Garfield\'s Spider-Man and the Lizard.',
'nwh>sm3':'Sandman returns, along with a bit of Tobey\'s past.',
'nwh>venom2':'Its end scene ties into this.',
'hawk>bw':'Yelena\'s story picks up here.',
'hawk>eg':'Clint\'s story continues after Endgame.',
'hawk>av':'Clint\'s start with the Avengers.',
'hawk>dd':'Adds background on New York\'s crime world.',
'mom>ds':'Strange\'s own story continues.',
'mom>wv':'Wanda\'s story continues straight from this show.',
'mom>nwh':'Strange\'s last adventure, and the multiverse trouble it starts.',
'mom>loki':'Explains how the multiverse opened up.',
'mom>whatif':'A version of Strange from this show is referenced.',
'mom>xm':'Look out for a familiar face.',
'wf>bp':'T\'Challa\'s family and Wakanda.',
'wf>eg':'Set in the world after Endgame.',
'echo>hawk':'Maya Lopez is introduced in Hawkeye.',
'echo>dd':'A familiar Netflix face appears.',
'shh>ih':'Bruce Banner and the Abomination.',
'shh>eg':'Bruce\'s new look and the world after Endgame.',
'shh>dd':'A familiar Netflix face appears.',
'msm>cm':'Kamala\'s hero is Captain Marvel.',
'tlt>rag':'Thor\'s story continues.',
'tlt>eg':'Where Thor ended up after Endgame.',
'tlt>thor':'Jane Foster\'s first appearance.',
'tlt>gotg2':'Thor travels with the Guardians at the start.',
'hol>gotg2':'Guardians history you\'ll want for the jokes.',
'hol>eg':'Where the team is now.',
'qm>aw':'Janet and the Quantum Realm come from here.',
'qm>loki':'Introduces a version of Kang.',
'qm>eg':'Scott\'s life after Endgame.',
'gotg3>gotg2':'Picks up the Guardians\' story.',
'gotg3>eg':'Where the team stands after Endgame.',
'gotg3>iw':'Gamora\'s story here matters.',
'gotg3>hol':'Set shortly after, with a few callbacks.',
'si>cm':'Fury and the Skrulls first meet here.',
'si>eg':'Set in the world after Endgame.',
'si>ffh':'Its end scene sets this show up.',
'marvels>cm':'Carol\'s story continues.',
'marvels>msm':'Kamala\'s story continues straight from this show.',
'marvels>wv':'Monica Rambeau\'s powers come from here.',
'loki2>loki':'Picks up right after season 1.',
'loki2>qm':'Kang\'s story ties in.',
'agatha>wv':'Agatha first appears in WandaVision.',
'ddba>dd':'Matt and Fisk\'s history comes from here.',
'ddba>pun':'Frank Castle returns.',
'ddba>def':'The other Netflix heroes.',
'ddba>echo':'Fisk\'s story just before this.',
'ddba>hawk':'Fisk\'s return to the MCU.',
'cabnw>fws':'Sam becomes Captain America in this show.',
'cabnw>ih':'Ross, Betty and a villain from this film return.',
'cabnw>cw':'Ross\'s history with the Avengers.',
'cabnw>eter':'Something from this film shapes the plot.',
'thun>bw':'Yelena, Red Guardian and Valentina come from here.',
'thun>fws':'Bucky and John Walker\'s stories continue.',
'thun>cabnw':'Set around the same time, with a few shared threads.',
'thun>aw':'Ghost is introduced here.',
'thun>hawk':'Yelena\'s story continues here first.',
'ironheart>wf':'Riri Williams is introduced here.',
'wonderman>im3':'A character from this film returns.',
'wonderman>sc':'That same character shows up here too.',
'ddba2>ddba':'Picks up right after season 1.',
'ddba2>dd':'Matt and Fisk\'s history.',
'ddba2>jj':'Jessica Jones returns.',
'olk>ddba':'Frank\'s story continues from here.',
'olk>pun':'Frank\'s own show.',
'olk>ddba2':'Set during this season.',
'vq>wv':'Vision\'s story continues from here.',
'vq>agatha':'The witch side of the story ties in.',
'vq>aou':'Ultron and Vision\'s beginnings.',
'bnd>nwh':'Picks up after the ending of this film.',
'bnd>hc':'Peter\'s first MCU solo film.',
'bnd>ffh':'Peter\'s second MCU solo film.',
'bnd>ih':'The Hulk appears.',
'bnd>olk':'The Punisher appears.',
'doomsday>eg':'Many heroes here were last together in Endgame.',
'doomsday>ff':'The Fantastic Four join from their own universe.',
'doomsday>thun':'This new team plays a part.',
'doomsday>cabnw':'Sam leads as Captain America.',
'doomsday>dp':'The rules of the multiverse, and the Fox heroes\' place in it.',
'doomsday>loki2':'The state of the timelines comes from here.',
'doomsday>wf':'Shuri and Wakanda.',
'doomsday>sc':'Shang-Chi appears.',
'doomsday>qm':'Kang and the multiverse.',
'doomsday>tlt':'Thor\'s latest story.',
'doomsday>marvels':'Carol and the multiverse.',
'doomsday>bnd':'Peter\'s latest story.',
'doomsday>xm':'The original Fox X-Men return.',
'doomsday>x2':'The Fox X-Men\'s story.',
'doomsday>xm3':'The Fox X-Men\'s story.',
'doomsday>dofp':'Brings both Fox X-Men casts together.',
'sw>doomsday':'The direct lead-in.',
'sw>nwh':'The multiverse cracks open here.',
'sw>mom':'More multiverse rules.',
'sw>loki2':'The state of the timelines.',
'whatif>eg':'Each episode bends a story from the Infinity Saga.',
'whatif>loki':'An event in this series sets up the show.',
'mz>whatif':'Grows out of one What If episode.',
'dp>dp1':'Wade\'s story, from the start.',
'dp>dp2':'Wade\'s story continues from here.',
'dp>loki':'The TVA comes from Loki.',
'dp>logan':'Wolverine\'s story, and why this one is different.',
'dp>xo':'Fuels a few running jokes.',
'dp>xm':'Look out for faces from older Marvel films.',
'dp>ff05':'Look out for faces from older Marvel films.',
'dp>elektra':'Look out for faces from older Marvel films.',
'dp>blade':'Look out for faces from older Marvel films.',
'sm2>sm1':'Peter\'s story continues.',
'sm3>sm2':'Peter\'s story continues.',
'tasm2>tasm':'Peter and Gwen\'s story continues.',
'venom2>venom':'Eddie and Venom\'s story continues.',
'venom3>venom2':'Picks up right after this one.',
'venom3>nwh':'Explains Eddie\'s brief trip to another universe.',
'x2>xm':'The team\'s story continues.',
'xm3>x2':'The team\'s story continues.',
'xo>xm':'Logan as most fans first met him.',
'tw>xm3':'Logan\'s state of mind comes from here.',
'dofp>fc':'The young cast\'s story.',
'dofp>xm3':'The original cast\'s story.',
'dp1>xo':'Ryan Reynolds\' first go at Deadpool.',
'apo>dofp':'Picks up from the new timeline set here.',
'logan>xm':'Logan and Charles, from the start.',
'logan>x2':'More of Logan\'s past.',
'dp2>dp1':'Wade\'s story continues.',
'dph>apo':'The young X-Men\'s story continues.',
'x97>xtas':'Picks up right where this cartoon ended.',
'x972>x97':'Picks up after the season 1 finale.'
};
const ANIM=new Set(['whatif','eow','mz','x97','x972']);
const epMin=x=>x.id==='xtas'?22:ANIM.has(x.id)?30:x.st==='N'?55:x.st==='A'?43:45;
const epsOf=(x,key)=>key&&KE[x.id]?KE[x.id].n:(x.len??6);
const mins=(x,key)=>x.ty==='s'?epsOf(x,key)*epMin(x):(x.len??130);
// US streaming as of December 2026. Changes often, so every card also links out.
const WATCH={doomsday:'In theaters from December 18',sw:'Not out yet',bnd:'Rent or buy digitally',venom:'Varies by service',venom2:'Varies by service',venom3:'Varies by service',blade:'Varies by service',hc:'Disney+ or Netflix'};
const where=x=>WATCH[x.id]||'Disney+';
const jw=x=>'https://www.justwatch.com/us/search?q='+encodeURIComponent(x.t.replace(/\s*\(season \d\)/,''));
function buildPlan(L,hpd,opt){
  const key=!!(opt&&opt.key),seen=(opt&&opt.seen)||{};
  // a night can run a little long (a quarter of the time, at least 30 minutes) so a show or movie isn't pushed to the next day for a few minutes
  const cap=hpd*60,flex=Math.max(30,cap/4),out=[[]];let used=0;
  const next=()=>{out.push([]);used=0};
  for(const x of L){
    if(seen[x.id])continue;
    if(x.ty==='s'){
      const e=epsOf(x,key),em=epMin(x);let i=0;
      while(i<e){let room=Math.floor((cap+flex-used)/em);if(room<1){if(used>0){next();continue}room=1}
        const k=Math.min(room,e-i);out[out.length-1].push({x,a:i+1,b:i+k,of:e});used+=k*em;i+=k}
    }else{const m=mins(x,key);if(used>0&&used+m>cap+flex)next();out[out.length-1].push({x});used+=m}
  }
  return out[0].length?out:[];
}
const SYN={dr:'doctor',doc:'doctor',s1:'season 1',s2:'season 2',s3:'season 3',pt:'part',ffh:'far from home',nwh:'no way home',bnd:'brand new day',gotg:'guardians of the galaxy',spiderman:'spider man',xmen:'x men',antman:'ant man',ii:'2',iii:'3',iv:'4',one:'1',two:'2',three:'3',four:'four',vol:'',volume:'',the:'',movie:'',film:'',show:'',series:''};
const words=s=>s.toLowerCase().replace(/&/g,' and ').replace(/'/g,'').split(/[^a-z0-9]+/).filter(Boolean).flatMap(w=>w in SYN?SYN[w].split(' ').filter(Boolean):[w]);
const norm=s=>words(s).join('');
// typo distance with swaps (Damerau)
function dist(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:9):j}return d[a.length][b.length]}
const near=(w,z)=>z.startsWith(w)||(w.length>=4&&!/^\d+$/.test(w)&&(dist(w,z)<=(w.length>=7?2:1)||(z.length>w.length&&dist(w,z.slice(0,w.length))<=1)));
for(const x of Object.values(by)){x.tw=words(x.t);x.aw=words(x.t+' '+x.al);x.tn=x.tw.join('');x.an=words(x.al).join('')}
function score(x,v,vw){
  if(x.tn===v)return 0;if(x.tn.startsWith(v))return 1;
  if(x.an&&(x.an.includes(v)||words(x.al).join(' ').includes(vw.join(' '))))return 2;
  if(x.tn.includes(v))return 3;
  if(vw.every(w=>x.aw.some(z=>z.startsWith(w))))return 4;
  if(vw.every(w=>x.aw.some(z=>near(w,z))))return 5;
  return -1;
}
const NOT=[
 [['spider verse','spiderverse','miles morales','beyond the spider'],'The Spider-Verse films are Sony\'s animated movies in their own universe. No roadmap here needs them.'],
 [['morbius','madame web','kraven'],'A Sony spin-off that doesn\'t feed into the main Marvel story, so no roadmap needs it.'],
 [['new mutants'],'Fox\'s last X-Men spin-off. It stands alone and doesn\'t connect to the newer films.'],
 [['agent carter','inhumans','runaways','cloak and dagger','cloak dagger','helstrom'],'An older Marvel TV series the movies never call back to, so it\'s left out.'],
 [['ghost rider','hulk 2003','punisher 2004','punisher war zone','daredevil 2003','blade 2','blade ii','blade trinity','fant4stic','fantastic four 2015','rise of the silver surfer','man thing'],'An older Marvel movie that later films don\'t build on, so it\'s left out.'],
 [['friendly neighborhood','spectacular spider'],'An animated Spider-Man series in its own universe. No roadmap needs it.'],
 [['batman','superman','justice league','wonder woman','aquaman','the flash','joker','dc '],'That\'s DC, not Marvel.'],
];
const VAGUE=new Set(['mcu','marvel','everything','all','movies','movie','marvel movies','the mcu']);
function notIn(raw){if(VAGUE.has(raw.toLowerCase().trim()))return 'Type a specific title, like Iron Man or Avengers: Doomsday.';const v=' '+raw.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';for(const [keys,why] of NOT)for(const k of keys)if(v.includes(' '+k.trim()+' ')||v.replace(/ /g,'').includes(k.replace(/ /g,''))&&k.length>5)return why;return ''}
// Title search, as typed in the box: exact and nickname matches first, typos forgiven, ties to the earliest release.
function search(raw,k){
  const v=norm(raw),vw=words(raw),why=notIn(raw);
  let hits=v?Object.values(by).map(x=>[score(x,v,vw),x]).filter(p=>p[0]>=0).sort((a,b)=>a[0]-b[0]||a[1].d.localeCompare(b[1].d)).slice(0,k||8).map(p=>p[1]):[];
  if(why&&hits.length&&!hits.some(x=>score(x,v,vw)<=2))hits=[];
  return {hits,why};
}

// ---- retrieval (the R in RAG) ----
// Keyword retrieval with BM25 over small chunks: each title's card, each "why" reason, and key episode lists.
// The whole catalog would fit in one prompt today, so this is about grounding and scale: answers cite the chunks
// they came from, and the same code keeps working if episode guides or reviews are added later.
const STOP=new Set('a an and are as at be but by for from has have he her his in into is it its me my of on or our she so than that the their them then there they this to up was we were what when where which who why will with you your i ive im do does did need watch before after first one movie show series season'.split(' '));
const stem=w=>w.length>4?w.replace(/(ing|ed|es|s)$/,''):w;
const toks=s=>String(s).toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'').split(/[^a-z0-9]+/).filter(w=>w&&!STOP.has(w)).map(stem);
const CH=[];
for(const x of Object.values(by)){
  CH.push({id:x.id,kind:'title',text:`${x.t} (${x.d.slice(0,4)}, ${TYPE[x.ty]}${x.st!=='M'?', '+STUDIO[x.st]:''}). ${x.n} Also known as ${x.al||x.t}.`});
  if(KE[x.id])CH.push({id:x.id,kind:'episodes',text:`${x.t} key episodes: ${KE[x.id].l.join('; ')}.`});
}
for(const [k,v] of Object.entries(WHY)){const [t,p]=k.split('>');if(by[t]&&by[p])CH.push({id:p,for:t,kind:'why',text:`${by[p].t} matters for ${by[t].t}: ${v}`})}
const DF={},TF=CH.map(c=>{const f={};for(const w of toks(c.text)){f[w]=(f[w]||0)+1}for(const w in f)DF[w]=(DF[w]||0)+1;c.len=Object.values(f).reduce((a,b)=>a+b,0);return f});
const AVG=CH.reduce((a,c)=>a+c.len,0)/CH.length;
function retrieve(query,k){
  const q=[...new Set(toks(query))],N=CH.length,k1=1.2,b=0.75;
  return CH.map((c,i)=>{let s=0;for(const w of q){const f=TF[i][w];if(!f)continue;const idf=Math.log(1+(N-DF[w]+0.5)/(DF[w]+0.5));s+=idf*f*(k1+1)/(f+k1*(1-b+b*c.len/AVG))}return {c,s}})
    .filter(r=>r.s>0).sort((a,b)=>b.s-a.s).slice(0,k||6).map(r=>({id:r.c.id,for:r.c.for,kind:r.c.kind,text:r.c.text,score:+r.s.toFixed(2)}));
}
// best titles for a description, like "Thor and Hulk on a junk planet"
function retrieveTitles(query,k){const seen=new Map();for(const r of retrieve(query,40)){if(r.kind!=='title'&&r.kind!=='episodes')continue;if(!seen.has(r.id))seen.set(r.id,r.score)}return [...seen].slice(0,k||5).map(([id,score])=>({...by[id],score}))}

// ---- guardrails ----
const SPOIL=/\b(dies|died|death of|killed|kills|snap(ped)?|sacrific\w*|turns out|reveal(s|ed)? (that|his|her)|is dead|the villain is|secretly)\b/i;
// catalog titles named in a piece of text. Full names win over shorter ones ("Iron Man 2" over "Iron Man").
// A bare name shared by seasons, like "Loki", refers to any of them, so titleRefs returns groups of ids.
const NAMES=(()=>{const m=new Map();for(const x of Object.values(by)){const full=x.t.toLowerCase(),bare=full.replace(/\s*\(season \d\)/,'');
  for(const n of new Set([full,bare])){if(!m.has(n))m.set(n,[]);m.get(n).push(x.id)}}
  return [...m].sort((a,b)=>b[0].length-a[0].length)})();
// Names that are also characters or teams. "Thor teams up with Hulk" is about the character, not the 2011 movie,
// so the grounding check skips these unless asked to count them.
const CHARS=new Set(['iron man','thor','loki','hawkeye','daredevil','venom','logan','deadpool','blade','elektra','spider-man','ant-man','black widow','black panther','captain marvel','doctor strange','moon knight','echo','ironheart','wonder man','ms. marvel','jessica jones','luke cage','iron fist','the punisher','x-men','eternals','the defenders','the avengers','thunderbolts*','what if...?','wandavision']);
function titleRefs(text,opt){const skip=opt&&opt.skipCharacters;let s=' '+String(text).toLowerCase().replace(/[’]/g,"'")+' ';const out=[];
  for(const [n,ids] of NAMES){let i=s.indexOf(n);let hit=false;
    while(i>=0){if(!/[a-z0-9]/.test(s[i-1]||' ')&&!/[a-z0-9]/.test(s[i+n.length]||' ')){hit=true;s=s.slice(0,i)+' '.repeat(n.length)+s.slice(i+n.length)}i=s.indexOf(n,i+1)}
    if(hit&&!(skip&&CHARS.has(n)))out.push(ids)}
  return out}
const titlesIn=text=>[...new Set(titleRefs(text).map(g=>g[0]))];
const E={D,by,CAST,TEAM,ABSENT,CHN,PROV,PROVNOTE,picks,crashPicks,unreleased,STUDIO,TYPE,GRP,KE,WHY,WATCH,NOT,VAGUE,SYN,ANIM,words,norm,score,notIn,search,vis,links,plan,epMin,epsOf,mins,where,jw,buildPlan,retrieve,retrieveTitles,chunks:CH,toks,SPOIL,titlesIn,titleRefs,LINE,SEES,sameLine,version:'v9'};
if(typeof module==='object'&&module.exports)module.exports=E;else root.MCUE=E;
})(typeof window!=='undefined'?window:globalThis);
