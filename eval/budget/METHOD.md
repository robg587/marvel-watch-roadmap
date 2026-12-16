# Time budget planner: method

Branch `feature/time-budget`. Prototype, not live. This file says how the planner decides, what it assumes and where it can be wrong. Code is `src/budget.js`. The evaluation runner is `eval/budget/run.js`.

## What the person gets

They pick the time they have. The time is a limit, not a target. The plan comes in four groups.

1. **Recommended.** The titles that matter most for the target and fit in the time. Some may be key episodes instead of a full season. A title can also be here as the previous chapter of a pick (see below).
2. **Important context that didn't fit.** Story titles left out, each with a plain reason.
3. **Optional background.** Titles from Full context that fit in the time left. They are never added by the planner and never counted in the plan. The person can add one with a button. The time left then goes down, and the title count doesn't change.
4. **Time left.** Minutes not used. Nothing fills it.

## How titles are weighed

Every title comes from the engine's own lists. The planner never invents a link.

| Title's link to the target | Weight |
|---|---|
| Crash course pick | 100 |
| Other direct written link | 80 |
| Other Essentials | 50 |
| Background, in the plan only as a previous chapter | 1 |
| Background otherwise | not in the plan |
| Link that is a guess until the film is out | half |
| Key episodes instead of the full show | 80% of the full weight |

The plan is the set of titles with the highest total weight that fits. It is an exact multiple-choice knapsack over minutes, solved in the browser. Each title is either left out, watched in full, or (if a key-episode guide exists and saves time) watched as key episodes. Ties go to fewer titles, then to the earlier release. The weights are never shown.

## Next-chapter rule

A pair is a "next chapter" when the later title has a written story link to the earlier one, and both have exactly the same leads. Examples are Thor and Thor: The Dark World, Homecoming and Far From Home, Loki season 1 and season 2. There are 32 such pairs. Crossovers are not pairs. Civil War (Steve and the Avengers) and Age of Ultron (the Avengers) don't have the same leads.

- **A context pick (Essentials only) needs its previous chapter.** The planner keeps both or drops both. It never picks a middle chapter alone just because it fits.
- **A direct lead-in may stand alone.** If the target picks up straight from a title, that title can be in the plan without its own previous chapter. The plan then says so. Example: "Spider-Man: Far From Home follows Spider-Man: Homecoming, which didn't fit with the other picks. It stays in the plan because Spider-Man: No Way Home picks up straight from it."
- **A previous chapter that is background** counts 1. It goes in only when it is needed by a pick, or when time is left over and it belongs to a pick. It never displaces a story pick.
- **Other written links stay as notes.** A crossover a pick builds on is shown on its card ("It also builds on Age of Ultron, which didn't fit"). It is not forced.

The rule is enforced exactly. Titles joined by next-chapter links are solved as one group, with every valid combination as an option. The largest chain in the catalog is the seven X-Men films. All 95 titles at 48 hours still plan in under 0.1 seconds together.

## Why this rule and not a wider one

The feedback asked that the planner not give up the story just to meet the time. A wider rule (any written link where the titles share any lead) was tried on paper first. It makes Civil War need Age of Ultron. For Infinity War in 8 hours that drops Civil War entirely, which breaks the plan's main purpose. Same leads only keeps the rule to real sequels. Direct lead-ins are exempt because the engine already says the target starts from them. Making them wait on their own earlier chapters would push them out for tight times, as with No Way Home in 4 hours.

These choices are mine. They were made after seeing the planner's output on the development cases. They have not been tested with people.

## Changes from earlier versions

| Version | Change | When |
|---|---|---|
| v0 | All direct links 10, background fills leftover time | First run, 10 of 12 development cases |
| v1 | Crash course 10, other direct 8, story first | After v0, 12 of 12 |
| v2 | No background filler. Four groups. Next-chapter rule. Background weight 0, previous chapter 1 | After the review, 12 of 12 |

All three runs are kept: `results-v0.json`, `results.json` (v1) and `results-v2.json`.

## Where v2 changes plans

`compare-v1-v2.js` runs both versions for every title at 9 times (30 minutes to 24 hours), 855 plans in all. Raw output is in `compare-v1-v2.json`.

| Result | Plans |
|---|---|
| Same | 620 |
| Only background changed (filler removed, or a previous chapter added) | 226 |
| Story picks changed | 9 |

The 9 story changes, in plain words:

| Target, time | v1 | v2 | My read |
|---|---|---|---|
| Age of Ultron, 2 h | The Dark World | Nothing | Worse for the person. Dark World needs Thor and both don't fit |
| Age of Ultron, 8 h | Avengers, Iron Man 3, Dark World | Thor, Avengers, Dark World | Fine. A sequel with its first film |
| Age of Ultron, 12 h | Iron Man, Avengers, Iron Man 3, Dark World, Winter Soldier | Thor, First Avenger, Avengers, Dark World, Winter Soldier | Fine. Iron Man 3 drops for two first films |
| Loki, 8 h | Avengers, Ragnarok, Endgame | Avengers, Endgame | Debatable. Ragnarok needs Dark World |
| Multiverse of Madness, 8 h | Doctor Strange, Infinity War, No Way Home | Doctor Strange, Far From Home, No Way Home | Fine |
| GotG Vol. 3, 1 h and 2 h | Holiday Special | Nothing | Worse for the person. The Special needs Vol. 2 |
| Secret Invasion, 6 h | Captain Marvel, Far From Home | Captain Marvel | Debatable. Far From Home needs Homecoming |
| Dark Phoenix, 8 h | First Class, Days of Future Past, Apocalypse | First Class, Apocalypse | Debatable. Days of Future Past needs The Last Stand |

Three of these leave a short plan empty or thin. That is the cost of the rule. It is a question for people, not for more tuning.

## Development cases, not an evaluation

The 12 cases in `T-CASES.json` are **development cases**. I wrote them, and I changed the rules twice after seeing results on them. Passing them shows the planner does what I meant. It does not show it is good for people. The file is frozen and unchanged (checked by hash on every run). A future independent test must be written by someone else, before they see the planner's output.

All 12 still pass under v2. Four of them now show a different plan:

- **T02** (Infinity War, 24 h). Iron Man is gone (it was filler). The Dark World stays as Ragnarok's previous chapter. Time left went from 2 minutes to 128.
- **T07** (Doomsday, 12 h). Same picks. A warning now says Loki season 2 follows season 1.
- **T08** (No Way Home, 4 h). Venom: Let There Be Carnage is gone (it was filler). A warning says Far From Home follows Homecoming.
- **T10** (Multiverse of Madness, 4 h). X-Men is gone (it was filler). Plan is Doctor Strange alone, 2 hours left. X-Men and others now show as optional.

## Checks on every run

`run.js` checks all 12 cases, then 1,900 property runs (every title, 5 times, filters on and off):

- P1 never over the time.
- P2 a higher-weight title is never left out for a lower one when swapping fits (titles in next-chapter pairs are covered by P8 instead).
- P3 more time never lowers the plan's weight.
- P4 no reason or warning gives away a plot point.
- P5 same input, same plan.
- P6 at least as good as taking Essentials in release order until one doesn't fit, with the same next-chapter rule.
- P7 filters and seen titles are respected.
- P8 no context pick without its previous chapter. A direct lead-in without one always has a warning.
- P9 no background filler.
- P10 time left is exact, and every optional title fits in it.

v2 result: 12 of 12 cases, 12,205 checks, 0 failures.

## Assumptions and limits

- The engine's lists and written links are taken as correct. Any error there carries into the plan.
- "Same leads" uses the catalog's lead field. A sequel with a changed lead set (Ant-Man to Ant-Man and the Wasp) is not a pair.
- Runtimes are the catalog's. Key episodes exist for only 4 shows, so most series can only be all or nothing.
- The weights are judgment, not data. Nobody outside this project has used the planner yet.
- The planner doesn't know what the person has seen unless they mark it.
- Optional additions are kept only while the page is open.
