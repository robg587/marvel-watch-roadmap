# 1,000-user rerun, old vs new

Same simulated users, same seed, run on v2 and v3 at the same time. Scripted bots, not real people.

| Measure | v2 | v3 |
|---|---|---|
| Right title on top (in-catalog searches) | 80% (2,111 of 2,636) | 100% (2,726 of 2,726) |
| Searches that hit a dead end | 566 | 0 |
| Missing titles explained | 0 of 239 | 239 of 239 |
| Back button went to previous roadmap | 0 of 89 | 88 of 90 (the other 2 had nothing to go back to) |
| Errors | 25 | 0 |
| Wrong counts or layout breaks | 0 | 0 |
| Median response | 56 ms | 53 ms |

Ambiguous searches count as right when the top result is a fair reading. "spider man" giving the 2002 film called Spider-Man is one example.

## Found during the rerun
- In the simulation, copying could hang when the window had no focus. Added a 1.5 second safety net that shows the list to copy by hand.
- "mcu" shows Iron Man under a hint to type a title. That reads as a helpful starting point, so it was kept.

## What helped users
- The crash course suggestion appeared on every large essentials list. For Doomsday it cuts 25 titles (about 47 hours) to 6.
- Depth was switched 745 times and story order picked 607 times. People explore, so both controls earn their space.
- "Mark everything through" was used 274 times. Catch-up viewers lean on it.
- The hidden-filter warning showed 120 times. About half chose "Show everything" and half kept their filter. The warning informs without forcing.
- Standalone titles now offer their helpful extras instead of a dead end.

## Ideas from the sessions (not built)
1. A day-by-day plan that splits a roadmap over the days left before a release.
2. Key episodes only for long shows like Agents of S.H.I.E.L.D. (136 episodes) and X-Men: The Animated Series (76).
3. Shared progress for watch groups. Checkmarks are per browser today.
4. Where to stream each title. Left out for now because it changes often.
5. A post-release review of the Doomsday and Secret Wars picks.
