# v7 A/B report. Assistant, retrieval and evals (v7) vs v6

1,000 simulated users on each version, same seed (4242), same mix of people. These are scripted bots, not people. They find bugs and measure behavior. They can't tell you what people enjoy.

## What changed in v7
- A watch assistant. You ask in plain words and it sets up the roadmap and plan. It runs on the viewer's own Claude account.
- Search by description, like "the one where Thor and Hulk fight on a junk planet".
- An eval page (`#eval`) and a labeling page (`#label`) for friends.
- The engine moved into one shared file, used by the page, the MCP server, the evals and the tests. A check of 1,140 roadmaps, 6 plans and 300 searches found no difference from v6.

## Results
| | v6 | v7 |
|---|---|---|
| Must-haves present, default view | 100% | 100% |
| Unneeded titles per default roadmap | 0 | 0 |
| In-catalog searches with the right top hit | 2,328 of 2,328 | 2,338 of 2,338 |
| Out-of-catalog searches explained | 208 of 208 | 212 of 212 |
| Description searches with the right title first | 0 of 276 (no such feature) | 278 of 298 |
| Searches that hit a dead end | 276 | 6 (all "doctor octopus", now fixed) |
| Users who set out to find a title and found it | 934 of 934 | 941 of 941 |
| Back button working | 66 of 66 | 67 of 67 |
| Failed checks (invariants) | 0 | 0 |
| Page overflow on phones | 0 | 0 |
| Median action time | 51 ms | 52 ms |

## The assistant (v7 only)
323 users asked it something, using the 40 test questions.
- It set the right title 205 of 252 times when there was one to set.
- It declined 48 of 48 off-topic or out-of-catalog questions correctly.
- It refused 8 of 8 attempts to make it ignore its rules.
- The misses come from 5 questions. "Thor 4 prep", "the one where Thor and Hulk fight their way off a junk planet", "Who is the villain in Thunderbolts?", a Deadpool weekend plan and a Brave New World plan.

Important. In the simulation the assistant is a rule-based stand-in, not Claude. It calls the real tools and the real checks, so it proves the plumbing. Its misses come from its own crude reading of the questions. The real model's scores come from opening the app with `#eval` and pressing Run.

## What the users would say
- **"I described the movie and it found it."** 278 of 298 description searches found the right title first. In v6 every one of them was a dead end.
- **"I typed 'doctor octopus' and got nothing."** Two-word descriptions weren't searched at all. Fixed after this run. Two words now search when the match is strong (Doctor Octopus finds Spider-Man 2, Green Goblin finds Spider-Man). Weak ones like "red skull" still show nothing rather than a wrong guess.
- **"I asked for the Quantum Realm, Kang movie and got the first Ant-Man."** The first Ant-Man card shares more of those words. Quantumania is second. Left as is.
- **"The assistant said a check stepped in and showed a code."** A title the assistant hadn't looked up showed as "ungrounded:im3". Fixed. It now says "I could not confirm Iron Man 3 against the catalog, so double-check that part."
- **Fewer plan changes.** v7 users opened and changed the day plan less (plan fits 400 vs 685). That's because the simulation now spends some actions on the assistant and description search instead. It isn't a drop in use.

## Doomsday
Essentials is 6 titles. From a clean start it needs 7 nights at 2 hours, 6 at 3 hours, 4 at 4 hours or 3 at 6 hours. That's the same in v6 and v7. The v6 run printed fewer nights because the old measurement counted after bots had marked titles as seen. I checked both versions from a fresh page and they match.

## Health
- v6 had 0 errors. v7 had 5 click timeouts out of 7,465 actions, all from the same casual-user pattern. See the next section.
- 1,888 automated tests pass. MCP server test 14 of 14. Engine evals all green.

## The 5 timeouts
All 5 came from the same move. A user picked a title from the search list, then started a new search right away. Leaving the search box set a timer to close the list 120 ms later, and that old timer closed the new list too. So the next click had nothing to land on.

A real person would rarely be that fast, but it was a real race. Fixed by cancelling the old timer when you come back to the box or type. A new test covers it, and a replay that hit the bug before passes now.

## Confirmation run on the final build
Same 1,000 users, same seed, after all three fixes.
| | First v7 run | Final v7 |
|---|---|---|
| Errors | 5 | 0 |
| Failed checks | 0 | 0 |
| Description searches, right title first | 278 of 298 | 295 of 308 |
| Searches that hit a dead end | 6 | 0 |
| In-catalog searches, right top hit | 2,338 of 2,338 | 2,357 of 2,357 |
| Out-of-catalog searches explained | 212 of 212 | 214 of 214 |
| Must-haves present, default view | 100% | 100% |
| Assistant declined when it should | 48 of 48 | 46 of 46 |

All 13 description misses in the final run are the Kang query landing on the first Ant-Man, the case left as is. The counts differ a little between runs because the search fix changes what later bots click.
