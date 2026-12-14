# Marvel watch roadmap, build report

## 1. Requirements
- Type any Marvel title and get what to watch first.
- Release order and story timeline order.
- Include Sony, Fox and Netflix titles when they matter to the story.
- Easy to share with friends. Works well on phones.

## 2. Research
Checked by web search on December 14, 2026.
- Avengers: Doomsday opens December 18, 2026. Secret Wars moved to December 17, 2027.
- The Doomsday cast was published December 8. It includes Doctor Doom (Robert Downey Jr.), Steve Rogers (Chris Evans), Thor, Loki, Sam Wilson, the Thunderbolts, Shuri, the Fantastic Four, the original Fox X-Men cast and Gambit. Sources differ on the total count. Elizabeth Olsen's return is disputed, so Wanda's shows were not made essential for Doomsday.
- 2026 titles added: Wonder Man (Jan 27), Daredevil: Born Again season 2 (Mar 4, with Jessica Jones), The Punisher: One Last Kill (May 12), Spider-Man: Brand New Day (Jul 31), VisionQuest (Oct 14).
- Brand New Day: Banner and Hulk appear, Scorpion comes from Homecoming, and the Punisher has a role. No Way Home is the key prep.
- Eyes of Wakanda is now first in Disney+'s timeline order. Marvel Zombies sits outside the main timeline.
- No Way Home pulls in villains from the Raimi and Webb films. Deadpool & Wolverine pulls in Logan, Elektra, Blade, Johnny Storm (2005) and X-Men Origins.
- Limit: the official Disney+ timeline page could not be opened from this environment. Story order uses Marvel's published timeline as fans know it. Disputed spots are noted on the page.

## 3. Design
- The data is a dependency graph of 93 titles. Each title has essential and helpful prerequisites.
- Crash course shows only direct essential prerequisites. Essentials follows essential links all the way down. Full context adds helpful links.
- Hidden filters still walk through hidden titles, so a movie behind a skipped series still shows. The page warns when a filter hides something essential.
- In story order, titles from other universes (Sony, Fox, Earth-828, What If) sit just before the first main-timeline title that needs them.
- Each title shows "Leads into" so you can see why it is on the list.

## 4. Testing
`node tests.js` runs 1,475 automated checks. All pass.
- Data: unique ids, valid dates, no broken links, no cycles, no prerequisite released after the title that needs it, unique story positions, and a spoiler word check on every note.
- Logic: expected essentials for Doomsday, No Way Home, Born Again and VisionQuest. Release order is sorted. Story order puts First Avenger and Captain Marvel before Iron Man, and the Sony films just before No Way Home. Both orders list the same titles.
- UI: search with nicknames (nwh, tobey, doom, x men), keyboard picking, link routing, filter warnings, seen tracking that survives a reload, no sideways scroll at 360px, 44px touch targets, dark mode, and no script errors.

Bugs the tests caught and fixed:
- Agents of S.H.I.E.L.D. listed two movies that came out after it started.
- One note used wording the spoiler check flagged.

## 5. UAT (simulated fans on an iPhone 13 screen)
| Fan | Feedback | Change |
|---|---|---|
| Casual friend, Doomsday in 4 days | The popular buttons fill the first screen | One swipeable row on phones |
| Casual friend | 47 hours for essentials is too much right now | Added a Crash course mode (6 titles for Doomsday) |
| Caught up through Endgame | Ticking 15 boxes is tedious | Added "Mark everything through" |
| Hardcore fan | "47.3 hours" reads oddly | Whole hours above 10 |
| Everyone | Notes in v1 gave away endings | Rewrote every note to be spoiler-free and added a test for it |
| Phone user | Search placeholder cut off | Shortened it |

## 6. Known limits
- Doomsday and Secret Wars picks are based on the cast, since the plots are unknown. Review them after release.
- Runtimes for Brand New Day, Born Again season 2 and One Last Kill are not counted.
- Checkmarks are saved per browser, not shared between friends.
