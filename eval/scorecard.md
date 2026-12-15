# Eval scorecard

Generated 2026-12-15 01:30 UTC by `node eval/run.js`, engine v8.

## Engine checks (deterministic, run here)
| Check | Result |
|---|---|
| Must-have titles found (15 reference titles) | 100% |
| Reference titles with every must-have | 15/15 |
| Unneeded titles per roadmap | 0.2 |
| Average roadmap size | 3.7 titles |
| Helpful titles covered by Full context | 93.2% |
| Search top hit right (268 queries) | 100% |
| Out-of-catalog searches explained (32) | 100% |
| Retrieval, right title first (30 descriptions) | 96.7% |
| Retrieval, right title in top 3 | 100% |
| Retrieval mean reciprocal rank | 0.983 |
| Spoiler filter blocks known spoilers | 8/8 |
| Spoiler filter passes clean lines | 8/8 |
| Shipped notes and reasons flagged | 0 of 307 |
| Title matching for the grounding check | 5/5 |
| Links with a written reason | 212 of 212 |
| Doomsday essentials, nights at 2h / 3h / 4h | 7 / 6 / 4 |

## Roadmap quality by version (default view vs published guides)
| Version | Must-haves found | Complete titles | Unneeded per roadmap | Avg titles |
|---|---|---|---|---|
| v4 | 88.6% | 12/15 | 8.9 | 12.7 |
| v5 | 100% | 15/15 | 0 | 2.3 |
| v6 | 100% | 15/15 | 0 | 2.3 |
| v7 | 100% | 15/15 | 0 | 2.3 |
| v8 | 100% | 15/15 | 0.2 | 3.7 |

## Live model (run in the app)
Open the page with `#eval` at the end of the link and press Run. It sends the 40 assistant test questions
through the real model, has a second Claude call grade each answer, and saves the run. People's labels from `#label`
are compared with the app and with the AI judge on the same page.

## Caveats
- The reference lists come from published guides, and the same person who wrote them also curated the data. Human labels from `#label` are the independent check.
- Retrieval is keyword based (BM25) over 311 small chunks. It scores high because the catalog is small and the descriptions use its words.
