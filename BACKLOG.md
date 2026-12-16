# Product backlog

**Status.** Nothing here is being built yet. The v8.0.0 recommendation engine is frozen while a closed human beta runs. Real feedback decides the order of work after that. Items come from the independent R04 blind evaluation (scored externally, 20 of 25) and the R03 run.

**Rule for every fix.** Each fix must be general. It must be tested on cases the developer has not seen, not only the case that found it. Passing MW-58, MW-64, MW-65, MW-70 or MW-73 alone does not count as done.

| Priority | Item | Evidence | Type |
|---|---|---|---|
| P1 | B1. Continuity resets and the own-story rule | MW-64, MW-65 (6 of the 7 R04 list errors) | Recommendation rule |
| P1 | B2. Cast metadata accuracy and independent review | MW-58, MW-35, MW-06 | Data quality |
| P2 | B3. Ghost context for Thunderbolts* | MW-58 | Data (resolved through B2) |
| P2 | B4. Extra titles before revised X-Men timelines | MW-64, MW-65 | Acceptance tests for B1 |
| Done in 8.2.0 | B5. Replacement titles when TV series are turned off | MW-70 | Interface behavior |
| Done in 8.2.0 | B6. No disclosure when Key Episodes Only has no effect | MW-73 | Interface disclosure |

---

## B1. Continuity resets and the own-story rule (P1)

**Status. Built on branch engine/v9, not live.** Regression results in eval/v9/V9-REPORT.md. The acceptance criterion about an outside case set is still open (R05).

- **Observed.** X-Men: Apocalypse lists 5 titles, including X-Men, X2 and The Last Stand as essential. Dark Phoenix lists 6. The evaluator's key needs 2 and 3.
- **Suspected root cause.** The "own story" rule adds every earlier title whose lead matches the target's lead. All seven Fox X-Men films have the same lead in the cast table (the X-Men team). The rule has no idea that Days of Future Past reset the timeline, so it chains through the reset. This is the kind of earlier-entry carry-over the R03 brief warned about.
- **User impact.** About 5 hours 42 minutes of extra viewing on each affected list, presented as essential. People new to the films could skip the target or lose trust in the list.
- **Proposed solution.**
  - Add a continuity marker to the catalog, such as "original X-Men timeline" and "revised timeline after Days of Future Past".
  - The own-story chain stops at a reset. Titles before the reset move to Full context, with a reason like "Earlier timeline. Helpful background, not needed."
  - A direct story link written for that title still counts. Days of Future Past itself stays the bridge.
  - Review other franchises for resets of the same kind, such as the Hulk recast and Sony's separate Spider-Man series.
- **Acceptance criteria.**
  - No title from before a continuity reset appears in Crash course or Essentials unless a written story link puts it there.
  - Tested on a new outside case set that includes resets beyond the X-Men, not written by the developer.
  - No loss of recall on the R03 and R04 list cases. Any change to `ALL-LISTS-R03.md` is reviewed title by title.

## B2. Cast metadata accuracy and independent review (P1)

- **Observed.** Three failures trace to who the cast table counts as a co-lead.
  - MW-35: Kingpin is a co-lead of Hawkeye, which adds Daredevil.
  - MW-58: Ghost is missing from Thunderbolts*.
  - MW-06: Scott Lang counts as support in Civil War.
- **Suspected root cause.** The developer wrote the cast table in one pass, with no second reviewer. Lead and co-lead calls are judgment, and the rules lean on them heavily.
- **User impact.** Lists that are too long or too short in ways that feel random to the viewer.
- **Proposed solution.**
  - Export the cast table to a review sheet with clear definitions (lead, co-lead with a real arc, support, cameo).
  - At least two reviewers who are not the developer mark each of the 95 titles.
  - Adopt only changes the reviewers agree on, and log every disagreement and decision.
- **Acceptance criteria.**
  - All 95 titles reviewed by at least two outside reviewers.
  - Agreement reported (for example, percent agreement and Cohen's kappa).
  - Each change has a written reason.
  - Lists for all 95 titles are regenerated and reviewed before release.

## B3. Ghost context for Thunderbolts* (P2)

- **Observed.** Thunderbolts* lists The Falcon and the Winter Soldier and Black Widow. The evaluator's key also needs Ant-Man and the Wasp, where Ghost is introduced.
- **Suspected root cause.** Ghost appears in neither title's cast entry. Thunderbolts* lists the team as its lead with no co-leads, and the team's core members are Yelena and Bucky only. No rule can reach Ghost's first film.
- **User impact.** Viewers meet Ghost without her background. The evaluator calls it a meaningful character link but an editorial call.
- **Proposed solution.** Decide through the B2 review, not by a one-off edit. If reviewers agree Ghost is a Thunderbolts* co-lead or core member, the existing co-star rule should add her last big appearance.
- **Acceptance criteria.** Decided by the B2 review. Whatever the outcome, the reason is recorded, and the same standard is applied to every Thunderbolts* member.

## B4. Extra titles before revised X-Men timelines (P2)

**Status. Passes on branch engine/v9.** Apocalypse and Dark Phoenix match the R04 key.

- **Observed.** Same as B1, for the two Fox films after Days of Future Past.
- **Root cause.** B1.
- **Proposed solution.** Keep these as named acceptance tests for B1. They are not a separate fix.
- **Acceptance criteria.**
  - After B1, Apocalypse and Dark Phoenix Essentials hold no pre-reset films without a written story link.
  - B1's broader tests also pass. Passing these two alone does not close B1.

## B5. Replacement titles when TV series are turned off (P2)

**Status. Fixed in 8.2.0.** Background titles now need an opt-in button. See CHANGELOG.

- **Observed.** For Thunderbolts*, turning off TV and specials hid The Falcon and the Winter Soldier but added three background films. Viewing time went from 6 hours 44 minutes to 9 hours 58 minutes (up 48%). A warning names the hidden series.
- **Suspected root cause.** A v5 design choice. When a filter hides an essential title, the engine "walks through" it and adds what it builds on, so the story is not lost. It does this without asking.
- **User impact.** A filter people use to save time can make the list longer. That works against what the user just asked for.
- **Proposed solution.**
  - Do not add background titles automatically.
  - Keep the warning, and add an opt-in button, like "Add the 3 films this series builds on (+3.2 hours)".
  - The hidden-essential warning stays.
- **Acceptance criteria.**
  - For every title, turning off a filter never makes the displayed runtime longer unless the user opts in.
  - The warning still names each hidden essential.
  - Tests cover the opt-in path and the default path.

## B6. No disclosure when Key Episodes Only has no effect (P3)

**Status. Fixed in 8.2.0.** Cards and the toggle now say when no guide exists. See CHANGELOG.

- **Observed.** For Doctor Strange in the Multiverse of Madness, Key Episodes Only changed nothing. WandaVision, the only series on the list, has no key-episode data. Runtime stayed at 817 minutes.
- **Suspected root cause.** Key-episode data exists for only 4 series (Agents of S.H.I.E.L.D., Daredevil, X-Men: The Animated Series, What If...?). The toggle is global, and nothing tells the user which series lack data.
- **User impact.** The setting looks broken.
- **Proposed solution.**
  - When the toggle is on, mark each series card without data, for example "Key episodes not available. Showing the full season."
  - If no listed series has data, say so next to the toggle.
  - Separately, decide whether to add curated key episodes for more series, starting with the ones that appear on the most lists.
- **Acceptance criteria.**
  - For every list containing a series with no key-episode data, the disclosure is visible while the toggle is on.
  - The runtime shown matches the full season for those series.
  - Tests cover a list with data and a list without.

---

## Also noted by the evaluator

- MW-75 passed, but the evaluator suggested softer wording for a Bucky and HYDRA hint in one spoiler-free note. That's a content review to do with B2, not a rule change.

## Not in this backlog until beta feedback arrives

- New rules for unreleased titles beyond what Marvel confirms.
- More titles in the catalog.
- Changes to the default level.

Beta feedback may reorder everything above.

---

## Added after the C01 competitive benchmark (15 Dec 2026)

C01 compared us with Loom Timeline, MCU Companion, Nicolfo and Avengers Countdown. See eval/c01-competitive/C01_REPORT.md. It doesn't change the order above. It adds these items:

| Priority | Item | Evidence | Type |
|---|---|---|---|
| P1 | B7. Works without a Claude account (standalone site) | Every competitor works without sign-in. Public-link visitors here can't save anything | Platform. See SITE-FEASIBILITY.md |
| P1 | B8. Hard time budget | No product tested picks titles to fit a time limit (C21, C22) | New feature. See TIME-BUDGET-DESIGN.md |
| P2 | B9. Evidence on each recommendation | Loom names its sources for unreleased films. Trust matters more than list length | Data and interface. Part of ENGINE-V9-PLAN.md |
| P2 | B10. Target-specific briefings | Recaps exist elsewhere. Target-scoped ones don't | Content. See FACT-CARDS-PLAN.md |
| Done on engine/v9 | B11. Soften the Bucky hint in the Winter Soldier spoiler-free note | C24 borderline. Loom hides even the actor. Now reads "Steve's origin, plus Peggy Carter and Hydra from his war years." | Content |

Claims to stop making, based on C01:
- "More accurate than other guides." It isn't shown on independent references.
- "Sony and Fox in one place" as a unique feature. Loom covers them too.

## Status, 16 Dec 2026

No new features until people have used what's built. Next is evidence, in this order: beta feedback, cast review, R05, time budget usability, briefing fact check, briefing comprehension. REVIEW-QUEUE.md has the files and who they go to.
