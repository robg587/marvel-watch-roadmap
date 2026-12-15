# R04 independent evaluation

This folder holds the independent scorecard for the R04 blind run. The raw R04 results it scores are frozen in `eval/r04/`. Neither folder is edited after the fact.

| File | SHA-256 |
|---|---|
| Marvel_R04_Independent_Scorecard.xlsx | 750145b906a676388fba680b75658d6831acb66966ee9c775931b09fd3812f7c |

Check it with `sha256sum -c MANIFEST.sha256` from this folder. The file is read-only. It is byte-identical to the workbook the evaluator returned.

## Who scored it

An outside evaluator (ChatGPT) scored the frozen R04 outputs against its own answer key. The developer did not write the R04 questions or answers and did not score them. The numbers below are the evaluator's. They are copied from the workbook, not recomputed.

## Results (evaluator's numbers)

| Measure | Result | Evaluator's target |
|---|---|---|
| Strict pass rate | 20 of 25 (80%) | 88% |
| Micro precision | 76.9% | 95% |
| Micro recall | 95.2% | 95% |
| Mean F1 | 94.0% | 95% |
| Micro F1 | 85.1% | |
| True positives, false positives, false negatives | 20, 6, 1 | |
| Unneeded viewing time | 684 minutes | |
| Behavior cases passed | 7 of 9 | |
| Spoiler test | Pass | |

Failures. MW-58 Thunderbolts* missed Ant-Man and the Wasp. MW-64 X-Men: Apocalypse and MW-65 Dark Phoenix each added three films from before the timeline reset. MW-70 turning off TV made the Thunderbolts* list longer. MW-73 Key Episodes Only had no effect and said nothing.

## How to read this

- **Small sample.** 25 cases, of which 16 score title lists. The whole run predicted 26 titles.
- **False positives are concentrated.** All 6 come from two cases, MW-64 and MW-65, and share one cause (see BACKLOG.md, B1). Fixing one rule could move precision a lot. That is a reason for care, not a reason to call the fix proven.
- **Not comparable to R03.** R03 passed 48 of 50 (96%), but that benchmark's answers were seen during development. The evaluator lists a combined 68 of 75 (90.7%) as descriptive only. This project does not use that figure as a headline.
- **Scope.** The evaluator scored recorded desktop outputs. It did not rerun the app or test mobile, the live assistant or group sharing. The 22 screenshots were not uploaded to it, so it did not verify them.
- **Evaluator's notes.** It accepted Venom: Let There Be Carnage in MW-68 as crossover context. It passed MW-75 but suggested softer wording for a Bucky and HYDRA hint in one note.
