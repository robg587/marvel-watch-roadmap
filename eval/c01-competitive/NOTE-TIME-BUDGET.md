# Note added after C01: the time budget prototype on C21 and C22

C01's report, cases and scores are frozen and unchanged. This note sits beside them.

## What happened

C01 had two time-budget cases. All five products tested, including this app, failed both. None picks titles to fit a time limit.

After C01 I built a time budget prototype (branch `feature/time-budget`). Run on the same two cases:

| Case | Prototype result | B1 time input | B2 fits, or says what was left out | B3 picks titles for the time |
|---|---|---|---|---|
| C21 Infinity War, 8 h | Guardians of the Galaxy, Civil War, Doctor Strange. 6.4 hours. Says the essentials need about 20 hours and lists what didn't fit | Met | Met | Met |
| C22 Doomsday, 6 h | Brave New World, Thunderbolts*, The Fantastic Four: First Steps. 6 hours | Met | Met | Met |

Both v1 and v2 of the prototype give these plans. v2 removed background filler and added the next-chapter rule. It didn't change either plan.

## What this does and doesn't show

- It shows the prototype has a capability the products tested on December 15, 2026 didn't have. That's all.
- I wrote both cases, and I built the prototype after seeing them. So passing them is expected, not a finding.
- B1 to B3 test whether a product fits a plan to a time at all. They don't test whether the plan is good. On C21, only 3 of the 8 reference titles fit, which is what 8 hours allows. Whether those are the right 3 is a question for people.
- Two cases is not a sample. The other products may add a feature like this, or have changed since the test.

So there's no claim here that the app is better than the others overall, or more accurate. The fair tests are the usability study (`study/TIME-BUDGET-USABILITY.md`, on the briefings branch) and R05's time cases (`eval/r05/`), written by someone else.
