# How the 1,000-user simulation works

**These are scripted bots, not people.** Nothing in this simulation is real user feedback or real satisfaction. It is a robustness and behavior test. It is kept separate from the accuracy benchmark in `eval/benchmark/`.

Script: `sim/simulate.js`. Run: `node sim/simulate.js <page.html> 1000 4242`.

## What it measures

- **Breakage.** Page errors, controls that time out, and layouts wider than the screen.
- **Consistency checks after every action.**
  - The count matches the list. With seen titles hidden, it must match what is left.
  - The cards on screen match the list.
  - Release order is sorted.
  - The link matches the title shown.
  - The progress text is right.
  - The day plan covers every unseen title.
- **Search.** Whether the right title comes first for typos, nicknames and descriptions, and whether titles outside the catalog get an explanation instead of a wrong match.
- **Feature paths.** Whether the day plan, key episodes, where-to-watch links, group sharing, post-release votes, copy and back button work when used in random order.
- **List quality against outside guides.** For 15 reference titles (`src/evalcases.js`, `REF`), each roadmap a bot sees is compared with the "need" and "nice" lists compiled from outside viewing guides. It reports whether every must-have title is present, plus how many titles are padding (on neither list). This reference is separate from the 50-case benchmark.

## What it does not measure

- Whether anyone likes the app, understands it or would recommend it.
- Real reading time, real search wording or real choices. The bots pick from fixed lists with fixed odds.
- Model quality. The assistant answers come from a rule-based stand-in (`fakeclaude.js`), not Claude. It shows the tool calls and guardrails are wired up. It says nothing about how a real model would answer.

## How the bots are generated

A seeded random number generator (seed 4242, the same as earlier runs) drives every choice, so a run can be repeated exactly. Each bot gets:

| Choice | Odds |
|---|---|
| Persona | casual 40%, catching up 20%, hardcore 12%, Spider-Man fan 10%, X-Men fan 6%, new to Marvel 12% |
| Device | phone 62% (390 by 844), desktop 38% |
| Arrives on a shared link | 30% (one of 13 popular titles) |
| Steps in the session | 4 to 11 |
| Clicks a "shorter list" or "more context" nudge on arrival, if shown | 50% |
| New to Marvel: clicks "New to Marvel?" | 50% |
| Hardcore: switches to Full context | 40% |

Each step is one action.
- Search is 38% of steps. Nine in ten searches use persona-specific wording, about 150 phrases including typos and nicknames. One in ten is a plain description.
- In 30% of steps the bot also uses one feature. The split is assistant 14%, day plan 21%, key episodes 15%, where to watch 12%, watch group 23% and post-release vote 15%.
- The other steps change level, order or filters, tick titles as seen, mark everything through a title, tap a popular chip, copy the list, reload, press back, or clear checks.

## Assumptions

- The persona mix and odds are guesses. No real usage data exists to set them.
- Bots act at once and never misread. Real people are slower and make different mistakes.
- Starting each bot with cleared storage means "returning user" paths are only covered within a session.
- The same seed keeps runs comparable across versions. A different seed would give somewhat different counts.

## How to read the results

- Errors, failed checks and overflow should be zero. Anything else is a bug to fix.
- Search and list-quality numbers are useful to compare between versions, as long as the seed and mix stay the same.
- Event counts (for example "took the more context nudge") show what the bots did by design. They are not evidence of what people would do.
