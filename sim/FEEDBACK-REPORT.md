# 1,000-user simulation, findings

Run on December 14, 2026 against the live page file. Scripted bots, not real people. 62% phone, 38% desktop.
Personas: casual 40%, catching up on shows 20%, hardcore 12%, newcomer 12%, Spider-Man fan 10%, X-Men fan 6%.

## Numbers
- 1,000 sessions, 7,535 actions, 3,014 searches.
- 0 wrong counts, 0 broken progress bars, 0 sideways scrolling, 0 script errors.
- Median response 46 ms per action.
- Search, title in catalog (2,729): right title on top 76%, somewhere in list 89%, nothing found 11%.
- Search, title not in catalog (285): all got "No match", none got a misleading result.
- Back button: 73 of 73 tries left the app instead of going to the previous roadmap.
- Copy list: 41 worked, 277 failed. Partly a test-setup limit (local file, headless browser). Needs a real phone check and a fallback.
- 58 click errors: the open search dropdown covers the quick picks and options below it.

## Search failures
Typos with no result: doomsdya (30), infinty war (31), endgmae (26), ragnarock (10).
Shorthand with no result: dr strange 2 (28), dr strange (19), loki s2 (22), born again s2 (24), fantastic 4 (20).
Characters and plain words: thanos (22), tony stark (20), new avengers movie (27), first marvel movie (18).
Wrong title ranked first: captain america gives Brave New World, loki gives season 2, guardians gives Vol. 3,
avengers gives Secret Wars, wolverine gives Deadpool & Wolverine, hulk gives She-Hulk, andrew garfield gives TASM 2.

Most wanted titles not in the catalog: X-Men '97 (45), The New Mutants (21), Spider-Verse films (28),
Morbius, Madame Web and Kraven (41), Agent Carter, Runaways, Inhumans, Cloak and Dagger (57), Ghost Rider (17).

## Fixes, ranked
1. Typo-tolerant search plus shorthand (dr, s2, 4, part 2) and character names.
2. Tie-break by original or first entry, so "loki" gives season 1 and "captain america" gives The First Avenger.
3. Back button returns to the previous roadmap.
4. "Not in the roadmap" answers for known titles, saying why (X-Men '97 is animated and separate, Spider-Verse is its own universe).
5. Copy fallback that shows the list to select by hand.
6. Close the search dropdown when you tap the quick picks or scroll.
7. When essentials is empty but full context is not, say so ("She-Hulk works alone. Full context adds 3 helpful titles.").
8. Consider X-Men '97 as an optional extra for X-Men fans.
