# 1,000-bot simulation, v8 vs v7

**These are scripted bots, not people.** The numbers below are not user feedback or satisfaction. They measure whether the page breaks, whether its checks hold, and how its lists compare with outside guides. Method and assumptions are in `SIMULATION-METHOD.md`. The accuracy benchmark is reported separately in `eval/benchmark/R03-REPORT.md`.

Both runs used seed 4242, 1,000 bots and the same persona mix. v7 is the published v7 build (`ab7-final.log`). v8 is this build (`run-v8.log`).

## Breakage

| Measure | v7 | v8 |
|---|---|---|
| Actions | 7,476 | 7,458 |
| Page errors | 0 | 0 |
| Failed consistency checks | 0 | 0 |
| Layout wider than screen | 0 | 0 |
| Back button broken | 0 of 62 | 0 of 63 |
| Median / 95th percentile action time | 50 / 982 ms | 59 / 1,000 ms |

The counter check was updated for v8. With seen titles hidden, the number must now equal what is left, not the full list.

## Lists compared with 15 outside-guide reference titles

| View | Must-haves all present | Titles outside both guide lists | Avg titles | Avg hours |
|---|---|---|---|---|
| v7 default (Essentials) | 100% | 0.0 | 2.4 | 6.3 |
| v8 default (Essentials) | 100% | 0.3 | 4.1 | 12.3 |
| v8 Crash course | 45% | 0.0 | 1.6 | 4.4 |
| v7 Full backstory | 100% | 9.5 | 16.7 | 39.8 |
| v8 Full context | 100% | 3.5 | 10.1 | 25.5 |

What this shows:
- **The default got longer.** v8 Essentials averages 4.1 titles and 12.3 hours on the views the bots saw, up from 2.4 and 6.3. That is the cost of the higher benchmark recall. It is still far below the old chained default (31.6 hours).
- **Crash course is a real minimum.** It misses must-haves from the outside guides more than half the time, by design. It suits people who accept gaps. The level's summary says so ("The fewest titles you need").
- **Full context is tighter than v7's Full backstory.** It has fewer titles and less padding.
- Doomsday still fits in 4 nights at 4 hours at both Crash course and Essentials.

## Search and the assistant

| Measure | v7 | v8 |
|---|---|---|
| Name searches, right title first | 2,357 of 2,357 | 2,362 of 2,362 |
| Out-of-catalog searches explained | 214 of 214 | 205 of 205 |
| Description searches, right title first | 295 of 308 | 281 of 287 |
| Assistant set the right title (stand-in model) | 206 of 249 | 219 of 260 |
| Assistant declined when it should | 46 of 46 | 44 of 44 |

The search engine did not change in v8, so these numbers mostly confirm nothing broke. The assistant numbers come from a rule-based stand-in, not Claude. They test the wiring, not answer quality.

## Not measured

Whether real people prefer the longer Essentials list, understand the provisional labels, or use Crash course. Only real users, or a study with real people, can answer that.
