# Briefings: proof of concept (draft)

**Status.** 24 draft cards for three targets. Not reviewed, not in the app. Secret Wars cards wait until Avengers: Doomsday is out, so nothing unreleased is guessed.

| Target | Cards | Reading time | Covers setup from | Those titles' viewing time |
|---|---|---|---|---|
| Thunderbolts* | 8 | about 2 min | Black Widow, FATWS, Ant-Man and the Wasp, Hawkeye | about 13 h |
| The Marvels | 8 | about 2 min | Captain Marvel, WandaVision, Ms. Marvel | about 13 h |
| Spider-Man: No Way Home | 8 | about 2 min | Homecoming, Far From Home, Spider-Man, Spider-Man 2, The Amazing Spider-Man 2 | about 11 h |

A briefing isn't the same as watching, and nothing here claims it replaces those hours. The question is whether it gives enough setup to enjoy the target. Only people can answer that, in the comprehension study (`../../study/`).

## Files

| File | What it is |
|---|---|
| `QUESTIONS.json` | 5 comprehension questions per target, frozen before the cards were written (hash in `QUESTIONS.sha256`) |
| `cards-draft.json` | The cards. Each names its sources and what it spoils |
| `PREVIEW.md` | Readable version, generated |
| `check.js` | Format checks: length, no dashes or quotes, doesn't name its target, sources exist, names its spoilers |
| `BRIEFING-REVIEW-blank.xlsx` | Sheet for two reviewers: accurate, spoils the target, clear |
| `factcheck/` | The same cards split into 116 single claims, each with where to check it. Use this for accuracy |

## Choices to review

- **Left out on purpose.** No card on the earlier Spider-Men for No Way Home, because it would give away a surprise the film's marketing kept hidden.
- **Thunderbolts\* includes Ghost.** The card covers her without adding Ant-Man and the Wasp to the watch list. That's the "fix the Ghost miss without adding a film" idea from the plan.
- **No Way Home names its villains.** They were shown in the trailers.
- I wrote these from memory of the titles. **Accuracy is the main risk.** Two reviewers check every card before any use.

## How to test it (small and honest)

1. Find 6 to 9 people who haven't seen the titles a briefing replaces.
2. Split them into three groups: watch the titles, read the briefing, or neither.
3. Each person answers the 5 frozen questions for the target, then watches the target and says whether they could follow it.
4. Compare the groups. With this few people it's a signal, not proof.

## Next, after review

Show a "Read instead" option in the time budget (the design weighs a briefing at half a title), and on title pages. Briefings never mark a title as seen.
