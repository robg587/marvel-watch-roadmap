# Case study: Marvel watch roadmap

A web app that tells you what to watch before any Marvel title. It has a deterministic recommendation engine, an optional AI assistant, retrieval-based search, an MCP server and a formal evaluation process.

## The problem

Marvel now has 95 films and shows across Marvel Studios, Sony, Fox, Netflix and Marvel Animation. Friends wanted to see Avengers: Doomsday (December 18, 2026) without watching everything. Most guides either list everything in order or give one fixed list.

## What it does

- Pick a title and get what to watch first, at three levels: Crash course, Essentials or Full context.
- Each title on the list says why it is there and which rule picked it.
- Release or story order, a day-by-day plan, key episodes for long shows, and where to stream.
- Shared progress with friends.
- Unreleased titles are labeled provisional, with confirmed facts set apart from inference.

How it works under the hood is in `ARCHITECTURE.md`. In short, recommendations come from deterministic rules. AI runs at runtime only in the optional assistant, which picks settings and cannot change the list.

## Measured results

v8 has two benchmark results. They measure different things, and the second one is the more honest one.

| Benchmark | Who scored it | Answers seen during development? | Cases | Strict pass |
|---|---|---|---|---|
| Development benchmark (R03) | Developer's harness | Yes, including the 15 holdout cases | 50 | **96%** (48) |
| Independent blind benchmark (R04) | Outside evaluator | No | 25 | **80%** (20) |

The 96% is a development result. The rules were written after the answers were known, so it shows the rules fit those cases. The 80% is the better estimate of how v8 does on titles it was not tuned for.

### Independent blind benchmark (R04)

An outside evaluator wrote 25 new cases, ran them against the frozen v8.0.0 build through a fixed harness and scored the raw outputs against its own key. The developer did not see the questions before the run and did not score them.

- Strict pass rate **80%** (20 of 25), against the evaluator's 88% target.
- Micro precision **76.9%**, micro recall **95.2%**, micro F1 **85.1%**, mean F1 **94.0%**.
- 20 correct titles, **6 unneeded** and **1 missing**. That's 684 minutes of unneeded viewing.
- 7 of 9 behavior cases passed. The spoiler case passed.

What to keep in mind:

- **Small sample.** 25 cases, 16 of them title lists, 26 predicted titles in all. One or two cases move every percentage a lot.
- **The false positives are concentrated.** All 6 come from two X-Men films after the Days of Future Past reset. The rule that adds a lead's earlier films doesn't know about timeline resets. One fix could lift precision sharply, so a better number after a fix would need new blind cases to mean anything.
- **The other three failures.** Thunderbolts* missed Ghost's introduction. Turning off TV made a list longer. Key Episodes Only did nothing for a show with no key-episode data, and said nothing.
- **Precision dropped from development to blind (98.8% to 76.9%) and recall held (98.8% to 95.2%).** v8's rules lean toward including titles, and that shows up on unseen cases.
- The evaluator gave a combined R03 and R04 figure (68 of 75) as descriptive only. It mixes an exposed benchmark with a blind one, so it isn't used here.

Each failure is in `BACKLOG.md` with a suspected root cause and acceptance criteria. None is fixed yet. The next priorities come from real beta feedback, not from another tuning round.

### Development benchmark (R03)

On a 50-case benchmark written outside the project, run against v7 (R02) and v8 (R03):

- Strict pass rate improved from **64% to 96%** (32 to 48 of 50).
- Recall improved from **69.8% to 98.8%**.
- Mean F1 improved from **87.9% to 98.8%**.
- Missing recommendations declined from **26 to 1**.
- Precision stayed above 98% (98.4% in R02, 98.8% in R03).
- All 50 cases ran through a reproducible browser-based harness, with a fresh browser profile per case. Re-running the saved R02 build gives the same R02 result.
- A separate 1,000-session scripted simulation completed with no detected errors, failed checks or layout issues.

### The trade-off

Better recall made the default list longer. In the simulation, the average Essentials view went from 6.3 to 12.3 hours of viewing (2.4 to 4.1 titles). That is still far below the early version that chained everything (31.6 hours), and Crash course gives a short option for people who accept gaps. Whether people prefer the longer default is untested with real users.

### What these numbers are not

- The benchmark measures agreement with reference answers. It is not customer satisfaction.
- The simulation uses scripted bots. They are not users, and their results are not feedback.
- The 15 holdout cases were seen before the v8 rules were written. They are exposed, not a blind test, so the holdout score is not evidence of generalization. R04 is the blind test.
- Two R03 cases still fail (Ant-Man and the Wasp misses Civil War, and Hawkeye adds Daredevil). Both are documented with no case-specific fix.

## Compared with other free guides (C01)

A 25-case benchmark compared the frozen beta with four free fan-made guides: Loom Timeline, MCU Companion, Nicolfo's Marvel Watchlist and Avengers Countdown. The cases, reference answers and method were committed before any result was collected. The full report is in `eval/c01-competitive/C01_REPORT.md`.

- **Not more accurate.** On the 8 cases with independent references, Loom Timeline passed 7 (8 counting its bonus tier) and this app passed 6. The app's 12 of 12 on its own development references isn't a fair comparison, because those answers were visible while it was built.
- **Sony and Fox coverage isn't unique.** Loom Timeline covers every target in the test.
- **No guide fits a hard time limit.** All five failed both time-budget cases. This app and Avengers Countdown take a time input, but both spread a fixed list over days.
- **No guide writes briefings for the movie you're about to see.** Other sites' recaps cover whole earlier titles.
- **Its biggest weakness is access.** Every competitor works without an account. This app runs inside Claude.

These results set the direction. The two features nobody offers, a hard time budget and target-specific briefings, are the planned differentiators. A standalone site that works without an account comes first.

## How it got here

1. **v4.** Followed every link back. Doomsday needed 25 titles, about 15 nights at 4 hours.
2. **v5 to v7.** After outside review, Essentials kept only direct prerequisites. Doomsday dropped to 6 titles. AI features came in v7.
3. **R02 benchmark.** A formal 50-case benchmark showed v7 now missed too much: 26 missing titles, mostly in ensemble films.
4. **v8.** A cast table and five general rules (story links, the lead's own films, recent arc, co-stars, redundancy), three redefined levels, provisional labels and a clearer counter. No reference answers changed and no title-specific fixes.
5. **R04 blind benchmark.** 80% on 25 unseen cases, below the 96% development result. The gap mostly traces to one rule.
6. **Beta 8.1.0-beta.1.** Interface changes only: a Fan-made Beta label, a disclaimer, an optional private feedback form with owner export, and mobile fixes. The v8 engine is unchanged, confirmed by comparing all 2,280 lists to the evaluated build.

## Testing

- About 1,900 automated browser checks.
- Engine evaluations against 15 outside-guide reference titles, 268 search queries and 30 description searches.
- The 50-case benchmark with its browser harness, workbook and disputed-answer list.
- The 25-case independent blind benchmark (R04), scored outside the project.
- A 25-case competitive benchmark (C01) against four other free guides, frozen before collection.
- Beta checks: 32 tests for the beta interface, a full output comparison against the evaluated build, and mobile checks at six phone sizes (emulated, not real devices).
- The 1,000-session simulation, with its method written down.
- An in-app evaluation of the assistant against the real model, graded by a second model call.

## Next

Done since the competitive benchmark:
- **8.2.0 to 8.3.1.** Turning TV off no longer makes a list longer. Key Episodes says when a show has no guide. Links carry the view settings, so a shared link shows the same list.
- **Public site.** A static version for GitHub Pages, built from the same code, with 95 title pages and no account needed. The AI planner, group features and in-app feedback are left out, because they need Claude's platform. See PUBLIC-SITE.md.
- **Engine v9, on a branch.** Continuity lines stop the X-Men films after Days of Future Past from pulling in the original trilogy. 48 of 2,280 lists change. R04, rescored as a regression set, goes from 13 to 15 of 16 list cases with no unneeded titles. It isn't live yet. See eval/v9/V9-REPORT.md.

- **Time budget, on a branch.** Pick the time you have, and it picks the titles that matter most, never goes over and says what didn't fit. The time is a limit, not a target, so it never adds filler. It passed C01's two budget cases, which every product tested failed. I wrote those cases and built it after, so that shows the feature exists, not that it's good. See eval/budget/METHOD.md.
- **Briefings, draft.** Short catch-ups written for one movie. Not in the app. Split into 116 claims for two people to fact-check before anyone uses them.

Still to come, and all of it needs other people: the closed beta with friends, a cast review, a fact check of the briefings, a usability study of the time budget with five people, a comprehension study of the briefings, and a new blind set, R05, written by someone else (eval/r05/). R05 is the only fair test of v9 and the time budget. No new features until those are back.

## Roles

A person set the goals and requirements, chose what to keep and cut, brought in outside review, and made the product calls. Claude, through Claude Code, wrote most of the code, tests, simulations and data drafts under that direction. This is AI-assisted development. The recommendations themselves are not generated by AI at runtime.
