# Waiting for review

Work that's built and tested but not live. Nothing here changes the claude.ai beta (8.3.1, engine v8) or the public site until you say so.

## Branches

Each branch builds on the one above it.

| Branch | What it adds | Evidence | Your decision |
|---|---|---|---|
| `engine/v9` | Continuity lines for the X-Men timeline reset. Softer Winter Soldier hint (B11) | eval/v9/V9-REPORT.md. R04 lists 13→15 of 16 as regression. C01 18→19 of 20. 48 of 2,280 lists change, all reviewed | Merge to main and publish, or wait for R05 |
| `feature/time-budget` | "Fit it to my time" panel | eval/budget/BUDGET-REPORT.md. 12 of 12 frozen cases (10 of 12 on the first run). Meets C01's budget criteria, which no product tested met | Try it, then get 5 people to try it. Decide on background filler |
| `feature/briefings` | 24 draft briefing cards for Thunderbolts*, The Marvels and No Way Home. Not shown in the app | content/briefings/README.md, PREVIEW.md | Find two reviewers. Agree or not with the one card left out |

**Private preview** of v9 plus the time budget, as the public site would show it: https://claude.ai/artifact/3yZBxuqPMbmjZTBjRaMR51 (only you can see it).

## Needs other people

| What | File to send | Who |
|---|---|---|
| Cast review | review/CAST-REVIEW-blank.xlsx | Two Marvel fans, on their own |
| Briefing review | content/briefings/BRIEFING-REVIEW-blank.xlsx | Two people, ideally not the cast reviewers |
| R05 blind cases | eval/R05-BRIEF.md | One person who hasn't seen the app |
| Time budget check | The preview link | Five people, with their own target and time |
| Beta feedback | QUESTIONNAIRE.md | Beta friends |

## Needs you, once

- Turn on GitHub Pages: Settings, Pages, branch main, folder /docs. See PUBLIC-SITE.md.

## Suggested order

1. Turn on Pages, and send the beta link and questionnaire to friends before Doomsday opens on December 18.
2. Send the cast review and the R05 brief. Both take the longest to come back.
3. Try the preview. If the time budget feels right, find the five testers.
4. Merge v9 after R05, or sooner if you're comfortable with regression results alone.
5. After December 18, write the Secret Wars briefing and revisit the Doomsday list against the real film.
