# C01: how to reproduce

Run everything from the repository root. Node 22 and Playwright with Chromium are needed.

1. Check the frozen inputs.

   `sha256sum -c` doesn't accept the date line at the end of `FROZEN.sha256`, so use the first five lines.

   `head -5 eval/c01-competitive/FROZEN.sha256 | (cd eval/c01-competitive && sha256sum -c)`
2. Our app. The R04 blind runner is reused unchanged.

   `node eval/blind/run.js eval/c01-competitive/raw/ours/runner-cases.json eval/c01-competitive/raw/ours eval/c01-competitive/baseline/app-8.1.0-beta.1.html 84ff378`

   `node eval/c01-competitive/collect/ours-extra.js`, which runs the budget and phone checks.
3. Competitors. These are live sites, so results can differ on a later date.

   `node eval/c01-competitive/collect/collect.js loom`, then the same for `comp` and `nic`.

   `node eval/c01-competitive/collect/comp-extra.js`, which runs the seen-titles, budget, phone and timing checks.

   The Avengers Countdown planner and the phone font check were run from short scripts. Their outputs are in `raw/ac/` and `raw/competitor-extra-results.json` (`fontCheckC25`).
4. Score it.

   `node eval/c01-competitive/score.js` writes `scores.json`.

   `C01_RAW_RESULTS.csv` is exported from `scores.json`.

   `judgments.json` holds the budget, behavior and phone judgments, with the evidence for each.

Every competitor result was saved with the rendered page text and a screenshot. Those files contain the competitors' own writing and images, so they're not in this public repository. The owner holds them privately, and `PRIVATE-EVIDENCE.sha256` lists their hashes so they can be checked if shared. The public `results.json` files keep the extracted titles and tiers that the scores use. Rescoring from them gives identical results. Blocked third-party hosts (TMDB images, analytics, ads) didn't load during the run. That doesn't change the list content.

## Changes made after freezing

None to the cases, references, method or tier mapping.

These are clarifications of how the frozen rules were applied:
- **Loom.** Its default view is used, meaning step 1 with its tier labels. The "background steps" were saved but not scored.
- **MCU Companion.** The "Watch before" block is used, not the "Full prep list".
- **Nicolfo.** Its default threshold (Should or stronger) is the primary result. Its full upstream list is how the site presents itself, so it's scored as shown.
Screenshots over 300 KB were converted to JPEG (quality 78) to keep the repository small. Page text is unchanged.
