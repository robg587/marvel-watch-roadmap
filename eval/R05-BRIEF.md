# R05: brief for an outside case author

**Status.** Not started. Needs someone who hasn't seen v8 or v9 output. The full package for the author, with the time budget, filters, key episodes and spoilers added, is in `eval/r05/`.

R04 can't judge v9 any more, because its failures shaped v9. R05 is the fair test. It needs a new author, new cases and a key frozen before anyone runs the app.

## What to ask the author for

About 25 cases in the same format as R04 (see `eval/blind/README.md`). About 16 list cases and 9 behavior cases. For each list case, the required titles, any permitted extras, and a one-line reason.

Please include:
- **Continuity resets and recasts outside the X-Men.** For example The Incredible Hulk and later Bruce Banner films, the three Spider-Man film series, the two Fantastic Four eras, Deadpool & Wolverine, and Logan.
- **TV links.** Series that lead into films and films that lead into series, including Netflix shows.
- **Ensemble films.** Where it's unclear whose story matters most.
- **A few unreleased titles,** where the right answer is "this is a guess".
- **Behavior.** Filters, seen titles, story order, phones, and anything the author thinks people would trip on.

## Rules

1. The author writes cases and the key without opening the app or the repo.
2. The key is frozen and hashed before the run, the same way R04 was.
3. The run uses `eval/blind/run.js` on a named, hashed build.
4. Raw outputs are frozen before the key is shared.
5. The author scores, not the developer.
6. Results are reported apart from R03 and R04, with the sample size up front.

## Suggested message

> Would you write about 25 test questions for a Marvel watch-order app? Each is "what should I watch before X?" with the titles you think are needed and any that are fine but optional. Please don't look at the app first. I'll run it, freeze the outputs, then send them to you to score. It takes an hour or two.
