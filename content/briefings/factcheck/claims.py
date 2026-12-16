# One row per factual claim in cards-draft.json. Written from the card text, not checked against any source.
# "where" is a hint for the reviewer, written from memory: it can be wrong, which is part of what they check.
# "flag" is where I am least sure of the wording. Empty means no specific doubt, not "verified".
C = [
# thun-01 Yelena
('thun-01','Yelena was taken as a child and trained in the Red Room.','bw','Opening sequence and title montage',''),
('thun-01','The Red Room is a secret Soviet program that trains girls as spies and killers.','bw','Opening and the Red Room scenes',"Check \"Soviet\": the program continues after the Soviet Union ends. Is \"Soviet program\" fair?"),
('thun-01','As a child Yelena lived undercover in Ohio with Natasha as her pretend sister.','bw','Opening flashback in Ohio',''),
('thun-01','The bond between Yelena and Natasha stayed real.','bw','Their reunion and later scenes','Judgment, not fact. Is it fair to the film?'),
('thun-01','In Black Widow the two free the other trained women from the Red Room\'s control.','bw','Final act','Check: who frees them, and how (the antidote). "The two of them" may oversimplify.'),
# thun-02
('thun-02','Natasha dies during the events of Avengers: Endgame.','eg','Vormir scene',''),
('thun-02','Yelena is told that Clint Barton is to blame for Natasha\'s death.','bw, hawk','Black Widow post-credits scene','Black Widow post-credits sets this up. Check that it is in bw, as the card implies by listing it.'),
('thun-02','In Hawkeye, Yelena hunts Clint.','hawk','Episodes 4 to 6',''),
('thun-02','By the end Yelena learns Natasha chose her own fate.','hawk','Episode 6, the rooftop or tree scene','Check the wording: Clint tells her, does she accept it?'),
('thun-02','Yelena lets Clint go.','hawk','Episode 6',''),
# thun-03 Alexei
('thun-03','Alexei Shostakov is the Red Guardian.','bw','His first scene',''),
('thun-03','Red Guardian was the Soviet answer to Captain America.','bw','His prison scene and the dinner scene',''),
('thun-03','Alexei played Yelena\'s father in their cover family.','bw','Opening flashback',''),
('thun-03','When Black Widow starts, he is in a Russian prison.','bw','Present-day story, prison break','The film opens in 1995 Ohio, so "when Black Widow starts" is loose. Suggest "When we meet him as an adult".'),
('thun-03','His glory days were mostly exaggerated.','bw','His stories about fighting Captain America','Judgment. Check that the film supports "mostly".'),
# thun-04 Valentina
('thun-04','Valentina is a secretive official who recruits people with skills and no one to answer to.','fws, bw, wf','All her scenes','Characterization. Fair summary?'),
('thun-04','Valentina first appears in The Falcon and the Winter Soldier.','fws','Episode 5, with John Walker','Release order or story order? Check that no earlier release shows her.'),
('thun-04','She hires John Walker.','fws','Episodes 5 and 6',''),
('thun-04','She is the one who points Yelena at Clint.','bw','Black Widow post-credits scene','Same scene as thun-02 claim 2.'),
('thun-04','In Black Panther: Wakanda Forever she is revealed as the director of the CIA.','wf','Scene with Everett Ross',''),
# thun-05 Bucky
('thun-05','Bucky spent decades as the Winter Soldier.','ws, cw','The Winter Soldier, reveal of his identity',''),
('thun-05','The Winter Soldier was a brainwashed Hydra assassin.','ws, cw','The Winter Soldier and Civil War',''),
('thun-05','After he was freed of that programming he fought beside the Avengers.','iw, eg','Infinity War Wakanda battle, Endgame final battle','The card lists ws, cw and fws only. The fighting is in iw and eg. Add them to "from" or reword.'),
('thun-05','In FWS Bucky is trying to make amends for what he did.','fws','Episode 1, his list',''),
('thun-05','Bucky backs Sam as the new Captain America.','fws','Episodes 5 and 6',''),
# thun-06 Walker
('thun-06','John Walker is a decorated soldier.','fws','Episode 1 or 2, his introduction','Check "decorated": the show mentions his medals.'),
('thun-06','The government names him as the new Captain America.','fws','End of episode 1',''),
('thun-06','He takes a version of the super-soldier serum.','fws','Episode 4',''),
('thun-06','In a rage he kills a man who had already given up, in public, with the shield.','fws','End of episode 4','Check "already given up". The man stopped fighting, but did he surrender? Wording matters.'),
('thun-06','He loses the title.','fws','Episode 5, the hearing',''),
('thun-06','Valentina gives him a new suit and the name U.S. Agent.','fws','Episode 6, mid or post scene',''),
# thun-07 Ghost
('thun-07','Ava Starr was caught in a lab accident.','aw','Her flashback',''),
('thun-07','The accident left her body slipping in and out of solid matter, letting her pass through walls.','aw','Her flashback and fights',"Check \"solid matter\". The film calls it quantum phasing."),
('thun-07','Her condition is painful and slowly killing her.','aw','Her scenes with Bill Foster',''),
('thun-07','She was used as an agent for hire.','aw','Her flashback','Check who used her (S.H.I.E.L.D.) and whether "for hire" is accurate.'),
('thun-07','She fights Scott and Hope while hunting for a cure.','aw','Throughout',''),
('thun-07','By the end her pain is eased.','aw','Final act, Janet','Check: eased, not cured.'),
# thun-08 Taskmaster
('thun-08','Taskmaster can copy any fighting style after seeing it once.','bw','Fight scenes','"After seeing it once" may be stronger than the film. Check.'),
('thun-08','Taskmaster is Antonia Dreykov, the daughter of the Red Room\'s leader.','bw','The reveal in the Red Room',''),
('thun-08','Antonia was kept under his control.','bw','Same scene',''),
('thun-08','Natasha frees Antonia at the end.','bw','Final act',''),
# marvels-01 Carol
('marvels-01','Carol was an Air Force test pilot.','cm','Flashbacks',''),
('marvels-01','This was in the late 1980s.','cm','Flashbacks to the crash','The crash year. Check the film gives it.'),
('marvels-01','An experimental engine exploded and she absorbed its energy.','cm','The crash scene',''),
('marvels-01','She became one of the most powerful beings in the universe.','cm','—','Characterization. Does the film say this, or is it a later description?'),
('marvels-01','The Kree took her, wiped her memory and trained her as a soldier.','cm','Opening and middle','"Wiped" versus "she lost it": check how the film puts it.'),
('marvels-01','Captain Marvel is set in 1995.','cm','Opening',''),
('marvels-01','She gets her memories back and turns against the Kree.','cm','Final act',''),
# marvels-02
('marvels-02','At the end of CM, Carol leaves Earth to help the Skrulls find a new home.','cm','Final scenes',''),
('marvels-02','The Skrulls are shape-shifting refugees the Kree were hunting.','cm','Middle of the film',''),
('marvels-02','Carol spends most of the next decades in space.','cm, eg','Endgame, her scenes','Inference across films. Is it stated anywhere?'),
('marvels-02','She comes back to Earth rarely, as in Avengers: Endgame.','eg','Her return in Endgame',''),
# marvels-03 Monica young
('marvels-03','Monica is the daughter of Maria Rambeau.','cm','Maria\'s house scenes',''),
('marvels-03','Maria was Carol\'s best friend and a fellow pilot.','cm','Same',''),
('marvels-03','In CM Monica is a young girl who adores Carol.','cm','Same',''),
# marvels-04 Monica later
('marvels-04','Monica vanished in the Blip.','wv','Episode 4 opening',''),
('marvels-04','In the Blip half of all life disappeared for five years.','iw, eg','End of iw, start of eg',"\"Half of all life\" versus \"half of all living things\". Fine either way?"),
('marvels-04','She came back to learn her mother had died of cancer while she was gone.','wv','Episode 4 opening',''),
('marvels-04','In WandaVision she is an agent of S.W.O.R.D.','wv','Episode 4',''),
('marvels-04','She passes through the energy field around Westview several times.','wv','Episodes 4 to 8',"Check \"several\". Three times, if memory serves."),
('marvels-04','The field changes her. She can now see and absorb energy.','wv','Episodes 7 to 9',"Check \"absorb\". The show clearly has her see energy. Absorbing it may be stretching."),
# marvels-05 Kamala
('marvels-05','Kamala is a teenager from Jersey City.','msm','Episode 1',''),
('marvels-05','She is Captain Marvel\'s biggest fan.','msm','Episode 1',''),
('marvels-05','A bangle passed down in her family gives her powers.','msm','Episodes 1 and 2',''),
('marvels-05','She makes shapes out of solid light.','msm','Episodes 1 to 6','The show describes it in other words. Check the wording.'),
('marvels-05','Her powers are linked to her family history.','msm','Episodes 4 and 5',''),
('marvels-05','In Ms. Marvel she learns to use her powers and be a hero in her neighborhood.','msm','Throughout',''),
# marvels-06
('marvels-06','In the very last scene of Ms. Marvel, the bangle glows and Kamala vanishes from her bedroom.','msm','Episode 6, end scene',''),
('marvels-06','Carol Danvers appears in her place.','msm','Same','This is the most important claim for The Marvels. Check it carefully.'),
# marvels-07 Fury
('marvels-07','Fury met Carol in 1995, long before the Avengers.','cm','Throughout',''),
('marvels-07','She gave him a way to call her in an emergency.','cm','End of film, the pager',''),
('marvels-07','Since FFH, Fury has been working with the Skrulls from a station in space.','ffh','FFH post-credits scene',"Check \"station\". FFH shows him on a Skrull ship. A station may only be named in later titles."),
# marvels-08 Goose
('marvels-08','Goose looks like an orange cat but is a Flerken.','cm','Middle of the film',''),
('marvels-08','A Flerken can open its mouth into tentacles and swallow things whole.','cm','The ship scene',''),
('marvels-08','Goose swallows a powerful cosmic object.','cm','Same, the Tesseract',''),
('marvels-08','Goose is the one who scratched Nick Fury\'s eye.','cm','End of film',''),
# nwh-01 Peter
('nwh-01','Peter is a high schooler in Queens who lives with Aunt May.','hc','Throughout',''),
('nwh-01','Tony Stark recruits him in Captain America: Civil War.','cw','Peter\'s first scene',''),
('nwh-01','Tony becomes his mentor.','hc','Throughout',''),
('nwh-01','Tony dies in Avengers: Endgame.','eg','Final battle',''),
('nwh-01','After that, Peter struggles with being expected to fill Tony\'s shoes.','ffh','Throughout','Theme, not a single fact. Fair?'),
# nwh-02
('nwh-02','Ned is Peter\'s best friend and helps him from behind a computer.','hc','"Guy in the chair" scenes',''),
('nwh-02','MJ is a sharp, dry-humored classmate.','hc, ffh','Throughout','Characterization.'),
('nwh-02','By the end of FFH, both Ned and MJ know Peter is Spider-Man.','hc, ffh','Ned finds out in hc. MJ in ffh',''),
('nwh-02','By the end of FFH, Peter and MJ are a couple.','ffh','Final act',''),
# nwh-03
('nwh-03','Quentin Beck, called Mysterio, posed as a hero using drones and illusions.','ffh','Middle of the film',''),
('nwh-03','Peter beats him, and Beck dies.','ffh','Final act',''),
('nwh-03','In the final scene a doctored video from Beck goes public.','ffh','Mid-credits scene','It is a mid-credits scene, not the final scene of the film proper. Reword?'),
('nwh-03','The video blames Spider-Man for the attack.','ffh','Same',''),
('nwh-03','It reveals to the world that Spider-Man is Peter Parker.','ffh','Same',''),
# nwh-04 Strange
('nwh-04','Doctor Strange is a sorcerer who fought beside Peter against Thanos.','iw, eg','Titan, final battle',''),
('nwh-04','His magic can open doorways across the world.','ds','Sling ring scenes',''),
('nwh-04','His magic can bend reality.','ds','Mirror dimension scenes',''),
('nwh-04','Big spells can go wrong.','ds','Warnings about forbidden spells','This sets up the target. Check it doesn\'t hint at the target\'s plot.'),
('nwh-04','Earlier films have shown that other universes exist alongside ours.','ds','The Ancient One\'s sequence',"The card lists ds, iw and eg. Is \"shown\" fair for ds? Avoid citing FFH, where it was Beck's lie."),
# nwh-05 Goblin
('nwh-05','In Spider-Man (2002), Norman Osborn is a scientist and businessman.','sm1','Opening',''),
('nwh-05','He tests a strength formula on himself.','sm1','Lab scene',"\"Strength formula\" versus \"performance enhancer\". Check wording."),
('nwh-05','It splits his mind, creating a cruel second personality, the Green Goblin.','sm1','Mirror scene',''),
('nwh-05','The Goblin torments a different Peter Parker.','sm1','Throughout',''),
('nwh-05','He dies in their final fight.','sm1','Final act',''),
# nwh-06 Doc Ock
('nwh-06','In Spider-Man 2, Otto Octavius is a kind scientist building a fusion reactor.','sm2','Demonstration scene',''),
('nwh-06','An accident fuses a harness of four mechanical arms to his spine.','sm2','Same',''),
('nwh-06','The accident destroys the chip that kept the arms in check.','sm2','Same','"Inhibitor chip". Check it is destroyed in the accident, not later.'),
('nwh-06','The arms start to drive his choices.','sm2','Hospital and pier scenes',''),
('nwh-06','At the end he takes back control and stops his reactor, going down with it.','sm2','Final act',''),
# nwh-07 Electro
('nwh-07','In TASM2, Max Dillon is an overlooked electrical engineer.','tasm2','Opening',''),
('nwh-07','He falls into a tank of electric eels and becomes living electricity.','tasm2','Oscorp accident',''),
('nwh-07','He idolized Spider-Man.','tasm2','Early scenes',''),
('nwh-07','He turned on Spider-Man after feeling betrayed.','tasm2','Times Square scene',''),
# nwh-08 Sandman, Lizard
('nwh-08','Flint Marko, the Sandman, is from Spider-Man 3.','sm3','—',''),
('nwh-08','He is an escaped convict.','sm3','His introduction',''),
('nwh-08','He was turned into living sand.','sm3','Particle test site',''),
('nwh-08','He stole to pay for his sick daughter\'s care.','sm3','His scenes with his daughter',''),
('nwh-08','Curt Connors, the Lizard, is from The Amazing Spider-Man.','tasm','—',''),
('nwh-08','Connors is a scientist who tried to regrow his missing arm with reptile DNA.','tasm','Lab scenes',''),
('nwh-08','He became a giant lizard.','tasm','Middle of the film',''),
]
