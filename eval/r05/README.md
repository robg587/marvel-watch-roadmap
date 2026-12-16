# R05: independent evaluation package

**Status.** Ready to send. No author yet. Nothing has run.

R05 replaces R04 as the fair test of engine v9 and the time budget. R04's failures shaped v9, so it's now regression only. The 12 time-budget cases are my own development cases. R05 is written by someone else, before they see any output.

## Files

| File | For | What |
|---|---|---|
| `AUTHOR-GUIDE.md` | Author | What to write, how, and the freeze steps. Stands alone: the author doesn't need the repo |
| `R05-CASES-blank.xlsx` | Author | Cases, Answers and Coverage tabs |
| `make-r05-sheet.py` | Developer | Builds the blank sheet |
| `cases-from-sheet.py` | Developer | Turns the author's Cases tab into `cases.json` for the runner. Refuses a file that still has an Answers tab |
| `score-r05.py` | Author or neutral scorer | Scores frozen raw output against the frozen answers. Not run by the developer before the freeze |

## Coverage asked for

Continuity resets, ensemble casts, story links (narrative dependencies), efficiency, time budget, filtering, key episodes, spoiler prevention and unreleased titles. About 31 cases in all. The author can change the mix.

## Steps for the developer

1. Send the author `AUTHOR-GUIDE.md` and `R05-CASES-blank.xlsx`. Nothing else.
2. **Don't change the engine, catalog, budget or briefings once the author starts.** Don't tune anything toward the kinds of cases in the guide either. The point is to measure what's there now.
3. Receive the Cases-only copy. Run `python3 eval/r05/cases-from-sheet.py <file> eval/r05/run/cases.json`.
4. Build and hash the builds under test. Suggested: the live 8.3.1 build (from `main`) and the preview build (from `feature/briefings`: v9 plus time budget). Record each build's sha256 and commit.
5. Run each build:
   ```
   node eval/blind/run.js eval/r05/run/cases.json eval/r05/run/<build> <page.html> <commit>
   ```
   Time cases on the 8.3.1 build will show "Unsupported feature". That's expected.
6. Freeze: make the outputs read-only and write a sha256 manifest, as for R04. Commit and push before any answer is shared.
7. Send the author the raw outputs and `score-r05.py` (or a scoring sheet built from it). The neutral person sends the developer the frozen answers file. Hash it and record the hash.
8. Report R05 on its own: case count up front, every case's result, the author's notes, and no merging with R03 or R04 numbers.

## Rules that stay in force

- Reference answers are never edited, and no title-specific exception is added to pass a case.
- R01 to R04 files are never overwritten.
- Raw outputs are frozen before any later development.
- If v9 or the time budget do badly on R05, that result is reported as it is, and fixes go through a new version with a new test.
