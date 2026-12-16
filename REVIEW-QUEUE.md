# Waiting for review

Work that's built and tested but not live. Nothing here changes the claude.ai beta (8.3.1, engine v8) or the public site until you say so. No new features are planned until people have used what's here.

## Branches

Each branch builds on the one above it.

| Branch | What it adds | Evidence | Your decision |
|---|---|---|---|
| `engine/v9` | Continuity lines for the X-Men timeline reset. Softer Winter Soldier hint (B11) | eval/v9/V9-REPORT.md. R04 lists 13→15 of 16, as regression only. C01 18→19 of 20. 48 of 2,280 lists change, all reviewed | Wait for R05. Don't merge before it |
| `feature/time-budget` | "Fit it to my time" panel, v2: no filler, four groups, a film kept with its previous chapter | eval/budget/METHOD.md. 12 of 12 development cases. 9 of 855 plans change story picks from v1, each listed. Key-episode inventory in eval/key-episodes/ | Try it, then run the usability study |
| `feature/briefings` | 24 draft briefing cards, a claim-by-claim fact-check sheet, and both study kits. Cards not shown in the app | content/briefings/README.md, content/briefings/factcheck/, study/ | Find two fact checkers |

**Private preview** of v9 plus the time budget v2, as the public site would show it: https://claude.ai/artifact/3yZBxuqPMbmjZTBjRaMR51 (only you can see it).

## Needs other people

| What | File to send | Who | Depends on |
|---|---|---|---|
| Beta feedback | The beta link and QUESTIONNAIRE.md | Friends | Nothing |
| Cast review | review/CAST-REVIEW-blank.xlsx | Two Marvel fans, on their own | Nothing |
| R05 cases | eval/r05/AUTHOR-GUIDE.md and R05-CASES-blank.xlsx | One person who hasn't seen the app, plus a neutral person to hold the answers | Nothing |
| Time budget usability | study/TIME-BUDGET-USABILITY.md, run by you | Five people | Nothing |
| Briefing fact check | content/briefings/factcheck/FACTCHECK-blank.xlsx | Two people who know the titles, working apart | Nothing |
| Briefing comprehension | study/COMPREHENSION.md, run by you | 9 to 15 people | Fact check passed |
| Key-episode picks | eval/key-episodes/PICKS-TEMPLATE.csv | Two people who know WandaVision or Falcon and the Winter Soldier | Only if you want guides |

## Needs you, once

- Turn on GitHub Pages: Settings, Pages, branch main, folder /docs. See PUBLIC-SITE.md. It publishes the stable 8.3.1 build, not the branches.

## Decisions I made that you may want to undo

- **Next-chapter rule.** A context pick needs its previous chapter only when both have exactly the same leads. Direct lead-ins can stand alone with a warning. This leaves some short plans empty, like Age of Ultron in 2 hours. METHOD.md has all 9 changes.
- **Optional background** can be added by the person, and is then counted in the time left but not in the title count.
- **Briefing README** no longer says the cards "stand in for" 11 to 13 hours.

## Suggested order

1. Turn on Pages. Send the beta link and questionnaire to friends before Doomsday opens on December 18.
2. Send the cast review, the R05 package and the fact-check sheet. They take the longest to come back.
3. Run the time budget usability study with five people on the preview.
4. When the fact check passes, run the comprehension study on one target.
5. Merge v9 only after R05 is scored. Then decide on the time budget from the usability results.
6. After December 18, revisit the Doomsday list against the real film. Secret Wars briefings wait until then.
