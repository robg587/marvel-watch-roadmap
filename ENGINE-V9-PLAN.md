# Engine v9: proposed changes (plan only)

**Status.** Nothing here is built. Engine v8 stays frozen until you review this plan. The C01 competitive baseline is captured and hashed (eval/c01-competitive/).

## Goal

Make the lists more trustworthy, not longer. C01 showed that Loom Timeline and MCU Companion list nothing unneeded on the independent references. Our R04 errors were one missing film and three unneeded films. v9 should fix those kinds of errors in general, not case by case.

## Proposed changes, in order

| # | Change | Fixes | Size | Risk |
|---|---|---|---|---|
| 1 | **Continuity boundaries.** Each title gets a continuity tag (for example "Fox X-Men original timeline", "revised timeline", "Raimi", "Amazing", "MCU"). The own-story chain stops at a reset unless a written story link crosses it | B1, B4 (X-Men: Apocalypse, Dark Phoenix) | Medium. Data on 95 titles plus one rule | Could drop titles that do matter across a reset. A written link overrides it |
| 2 | **Own-story rule respects continuity.** "Same lead" is matched per continuity, not across all films with that character | B1 | Small, after #1 | Same as #1 |
| 3 | **Cast review by two outside reviewers.** Lead, co-lead with an arc, support, cameo. Only changes the reviewers agree on are adopted | B2, B3 (Ghost) | Medium. Mostly reviewer time | Reviewer disagreement. Report the agreement rate |
| 4 | **Character importance classes.** Replace the single lead or co-lead flag with a short scale tied to the cast review | B2, and future briefings | Small, after #3 | More judgment calls in the data |
| 5 | **Redundancy check.** If two candidate titles cover the same story need (for example two films for one character's last state), keep the later or shorter one in Essentials and move the other to Full context | Precision. Also needed for the time budget | Medium | Might cut a title a reviewer wanted. Every cut gets a reason |
| 6 | **Evidence fields on each link.** Kind of evidence (direct sequel, character arc, plot event, official statement, inference) and a short source note. Shown on each card | Trust. Also groundwork for the time budget and briefings | Medium. Data work | None to accuracy. Wording must avoid spoilers |
| 7 | **TV filter no longer adds titles by default.** An opt-in button offers the background films instead | B5 (R04 MW-70) | Small. Interface only | None to lists |
| 8 | **Key Episodes disclosure.** Mark each series that has no key-episode data while the toggle is on | B6 (R04 MW-73) | Small. Interface only | None |

Changes 7 and 8 don't touch the recommendation rules. They could ship first, as 8.1.x, if you want them out during the beta.

## What v9 will not do

- No rule written for a single title to pass a case.
- No changes to R01 to R04 or C01 references.
- No new titles in the catalog, and no changes to the default level, unless beta feedback asks for them.

## How v9 will be tested

1. **Full regression.** All 75 R03 and R04 cases, plus the 2,280-list output diff against the R03 build. Every changed list is reviewed title by title, and every change needs a reason.
2. **R04 is no longer blind.** Its results have informed this plan, so a v9 score on R04 is a regression score. It must be reported apart from the original independent score (20 of 25).
3. **New blind set R05.** About 25 cases written by someone who hasn't seen v8 or v9 output. It should include continuity resets outside the X-Men (for example the Hulk recast and Sony's Spider-Man series), TV links and ensemble films. This is the only fair measure of v9.
4. **C01 rerun.** The same cases and the same tier mapping, plus fresh competitor captures on the same day.
5. **Beta feedback.** Recurring "missing" or "unneeded" titles from real users get reviewed. They don't get fixed automatically.

## Effort and dependencies

| Item | Rough effort | Depends on |
|---|---|---|
| Changes 7 and 8 | Half a day | Nothing |
| Continuity tags and rule (1, 2) | 1 to 2 days | Nothing |
| Cast review (3, 4) | 1 day to build the review sheet, plus reviewer time | Two outside reviewers |
| Redundancy check (5) | 1 to 2 days | 1 to 4 |
| Evidence fields (6) | 2 to 3 days, mostly data | 3 |
| R05 cases | Reviewer time | An outside author |

The cast review and R05 both need people other than the developer. Those are the real schedule risks.
