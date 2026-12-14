# v5 A/B report. Chained essentials (v4) vs direct essentials (v5)

1,000 simulated users on each version, same random seed. These are scripted bots, not people.

## What changed
- Essentials now lists only what your title itself needs. Before, it also pulled in everything those titles needed, down the chain.
- More context adds titles that directly help. Full backstory is the old chain, for people starting from zero.
- Every direct pick has a short, spoiler-free reason tied to the title you picked.
- 15 titles had their direct lists fixed. Ragnarok now needs The Dark World and Age of Ultron. Brave New World needs The Incredible Hulk. Hawkeye needs Black Widow. Falcon and Winter Soldier needs Civil War. WandaVision needs Age of Ultron and Infinity War.

## Judge results (15 reference titles, compared with outside watch guides)
| | v4 default | v5 default |
|---|---|---|
| All must-haves present | 94% | 100% |
| Titles that guides call unneeded, on average | 9.5 | 0 |
| Views with 3 or more unneeded titles | 83% | 0% |
| Average list size | 14 titles | 2.5 titles |
| Average watch time | 31.6 hours | 6.8 hours |

v4's crash course found every must-have only 79% of the time. It missed Age of Ultron for Ragnarok, Black Widow for Hawkeye and The Incredible Hulk for Brave New World.

Caveat. I wrote the reference lists from published guides, and I also wrote the new data. So the 100% is partly my own judgment agreeing with itself. The independent part is the size of the drop and the three misses the old data had.

## Doomsday
- Essentials is 6 titles, about 15.6 hours. It takes 4 nights at 4 hours, or 6 at 3 hours. Doomsday opens in 4 days. (Corrected in v7: the first version of this report said 3 nights, measured after simulated users had ticked titles as seen.)
- The old default was 25 titles and needed 15 nights at 4 hours.

## Behavior
- Plans that didn't fit the days left went from 235 to 134. Plans that fit went from 544 to 651.
- People who took the "shorter list" nudge went from 388 to 24, because the default is already short.
- Mode switches went up (395 to 482). The bots that wanted more had to click for it.

## Health
- 0 page errors in both. 0 failed checks in both.
- 100% of in-catalog searches found the right title first. All out-of-catalog searches explained.
- 1,851 automated tests pass.

## Risk to watch
Someone brand new to Marvel who picks Doomsday now gets 6 titles by default. Each card says why it matters, but they get less background unless they switch to Full backstory.

# v6 follow-up. "New to Marvel?" line

Added a line under the summary in Essentials. "New to Marvel? See the full backstory (N titles)". It only shows when the full backstory is longer than the list on screen.

Checks
- 1,855 automated tests pass, including 4 new ones for the line.
- Every title in every mode, order and filter combination (2,280 combinations, 285 page renders) gave a correct count, no duplicates and a reason on every direct pick. 0 page errors.
- Phone screenshot checked. No sideways scrolling.

New simulation. 1,000 different users (new seed 777, more newcomers and hardcore fans: 20% each), run on v5 and v6.
| | v5 | v6 |
|---|---|---|
| Errors and failed checks | 0 | 0 |
| Newcomers who looked for a way to more background and found it | 0 of 78 | 55 of 66 |
| Must-haves present, default view | 100% | 100% |
| Searches with right top hit | 100% | 100% |
| Out-of-catalog searches explained | 297 of 297 | 280 of 280 |

The 11 newcomers who saw no line had landed on a title where Essentials already is the whole backstory, or on a title that needs nothing first.
