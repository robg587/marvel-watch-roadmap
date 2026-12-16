# Hard time budget: design (before implementation)

**Status.** Prototype built on branch feature/time-budget. Not live. See eval/budget/BUDGET-REPORT.md, which lists three changes from this design. C01 confirmed that none of the five products tested picks titles to fit a time limit. v2 (no filler, four groups, next-chapter rule) is described in eval/budget/METHOD.md.

## The problem

A person knows the movie and the time they have. They want the most useful plan that fits. Today we, and Avengers Countdown, spread a fixed list across days. If it doesn't fit, the person is told to find more time.

## Requirements

**Must**
1. The user picks a target and a total time (presets for 30 minutes, 2, 6, 12 and 24 hours, plus a custom value).
2. The plan never goes over the time chosen.
3. The plan says what was cut, and why, in plain words.
4. If the time is too short for the essentials, it says so plainly. Then it gives the best partial plan and the time the essentials would need.
5. It respects what's already seen, the TV and other-universe filters, and spoilers.
6. It's deterministic. The same inputs always give the same plan.
7. No readiness percentage, and no score shown to the user.

**Should**
8. For series, it can choose key episodes instead of a whole season, where curated episodes exist.
9. It can choose a reviewed briefing instead of a title, once briefings exist and the user allows them.
10. It shows the next thing it would add with 1 or 2 more hours.

**Won't, in the first version**
- Calendars or reminders.
- Briefings written by AI at runtime.

## Method

The planner works as a multiple-choice knapsack over the candidate titles. It runs in the browser, needs no server, and makes no AI call.

1. **Candidates.** Titles from the target's Full context list after the user's filters and seen marks.
2. **Options per title.** Skip it, watch it in full, watch key episodes (series with curated data), or read a briefing (once one exists and is allowed). Each option has a cost in minutes.
3. **Value per title.** Value comes from the engine's own levels. The weights below are a starting point, to be checked in evaluation:
   - Crash course link: 10.
   - Essentials link: 5.
   - Full context only: 1.
   - A low-confidence or inferred link (for example on unreleased films) counts half.
   - Redundant titles share their value. The redundancy check comes from engine v9.
4. **Value per option.**
   - Full watch: 100% of the title's value.
   - Key episodes: 80%.
   - Briefing: 50%.
   These are assumptions to test, not facts.
5. **Order constraint.** If a title is chosen, a title it directly depends on is chosen too, or briefed.
6. **Solve.** Dynamic programming over minutes. At most about 40 candidates and a 48-hour cap means at most 2,880 minutes, which is instant in a browser.
7. **Ties.** Prefer fewer items, then the earlier release.
8. **Explain.** Every skipped or swapped item gets a reason from its level and its link, for example: "Skipped. Helpful background on Ghost, but the film doesn't depend on it."

The weights stay internal and are never shown as a percentage.

## Interface sketch

- A time chooser next to the level buttons: "How much time do you have?"
- The result groups the plan into **Watch**, **Watch key episodes**, **Read instead** (later) and **Skipped for time**, each with its reason.
- When even the essentials don't fit, a line says: "Six hours isn't enough for the essentials (about 16 hours). Here's the best use of six."

## Acceptance criteria

1. Over budget: zero plans, across every target and preset.
2. Crash-course titles are chosen before any lower level whenever they fit.
3. Value never goes down as the budget goes up, and titles drop out only when a better combination fits.
4. Every skipped title has a reason, and the reasons contain no spoilers. The spoiler check from MW-75 is reused.
5. The same inputs give the same plan.
6. At least 5 real people look at plans for their own target and time and say whether the cuts make sense. At least 4 of 5 must say yes before release.
7. Compared with simply cutting the Essentials list in order at the same budget, the planner keeps at least as many reference titles in every evaluation case.

## Evaluation cases (to be frozen before implementation)

| Case | Target | Budget | What it checks |
|---|---|---|---|
| T01 | Avengers: Infinity War | 8 h | Big ensemble. Must pick among 8 required titles |
| T02 | Avengers: Infinity War | 24 h | Everything required fits |
| T03 | Thunderbolts\* | 3 h | Essentials don't fit. Must say so |
| T04 | Thunderbolts\* | 8 h | FATWS key episodes versus the whole season |
| T05 | Avengers: Doomsday | 2 h | Unreleased. Inferred links count half |
| T06 | Avengers: Doomsday | 6 h | Same as C22, so it compares directly with C01 |
| T07 | Avengers: Doomsday | 12 h | Mid budget |
| T08 | Spider-Man: No Way Home | 4 h | Other-universe films compete with MCU films |
| T09 | Deadpool & Wolverine | 5 h | Fox films only |
| T10 | Doctor Strange in the Multiverse of Madness | 4 h | Series versus film trade-off (WandaVision) |
| T11 | The Marvels | 4 h | Three needs, three different media |
| T12 | Avengers: Endgame, with Infinity War seen | 3 h | Seen titles are removed before planning |

Each case gets written expectations before any code exists. For example, T03 must report that the essentials need more than 3 hours, and it must not drop Black Widow before lower-value items.

## Risks

- The weights are judgment. They're tested with people, and they stay visible in the code and docs.
- Key-episode data exists for only 4 series. More curation helps, but it's a separate piece of work.
- Briefings must not count as "seen" in other parts of the app.

## Effort

About 3 to 4 days after engine v9, plus the human check. It depends on v9's redundancy check and evidence fields.
