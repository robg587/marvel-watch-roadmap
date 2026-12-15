# Cast review (backlog B2)

**Status.** Ready to send. Nothing is adopted until two outside reviewers have returned their sheets and you have reviewed the proposals.

## Files

| File | What it is | Send to reviewers? |
|---|---|---|
| `CAST-REVIEW-blank.xlsx` | The sheet. 95 titles, 174 character rows, 12 team rows, a "missing" row per title | **Yes** |
| `cast-current.json` | How the app rates each character now. The scoring key | No |
| `make-cast-sheet.py` | Rebuilds the blank sheet from the key | No |
| `score-review.py` | Scores two returned sheets | No |

The sheet doesn't show the app's current roles, so reviewers aren't anchored to them. The roles are public in `src/engine.js`, so ask reviewers not to look at the repo first.

## Who to ask

Two people who aren't you and who know Marvel films and shows reasonably well. A mix of a regular viewer and a deep fan is good. They don't need to know the app.

## Message to send

> Could you help me check a Marvel fan project? It's a spreadsheet: for each movie or show, pick how big a role each listed character has (lead, co-lead, support, cameo, not in it, or not sure). It takes 45 to 60 minutes and you can do it in parts. "Not sure" is a fine answer. Please do it on your own and don't compare with anyone. Instructions are on the first tab. Send it back with your name in the file name. Thanks.

## When both sheets are back

```bash
python3 review/score-review.py review/returned/Name1.xlsx review/returned/Name2.xlsx review/R
```

This writes:
- `R-agreement.json`: percent agreement, Cohen's kappa, how many rows were "not sure", how often both reviewers disagree with the app, team agreement, and every "missing" suggestion.
- `R-proposals.csv`: only rows where **both** reviewers agree with each other and **not** with the app.

Then:
1. Fill in `decision` and `reason` for every proposal. A proposal with no reason isn't adopted.
2. Treat "missing" suggestions the same way. One reviewer naming someone (for example Ghost in Thunderbolts*) is a lead to discuss, not a change.
3. Apply the same standard to every member of a team, not just the one that came up in a test (B3).
4. Regenerate all 2,280 lists and review every change title by title, as for v9.
5. Report agreement alongside any accuracy change. Low agreement (kappa under about 0.6) means the roles are a judgment call, and the rules shouldn't lean on them as hard.

Keep returned sheets out of the public repo if reviewers would rather their names not appear. `review/returned/` is in `.gitignore`.
