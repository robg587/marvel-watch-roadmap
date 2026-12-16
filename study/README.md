# Studies with people

Two small studies. Both measure whether the new features help real people. Neither has run yet. Both are directional: with 5 to 15 people the results are a signal, not proof.

| Study | Tests | People | Kit |
|---|---|---|---|
| Time budget usability | "Fit it to my time" on 5 set tasks | 5 | `TIME-BUDGET-USABILITY.md`, `TIME-BUDGET-RESULTS-blank.xlsx` |
| Briefing comprehension | Whether reading a briefing gives the setup a target assumes | 9 to 15 | `COMPREHENSION.md`, `COMPREHENSION-RESULTS-blank.xlsx` |

Run `python3 study/make-study-sheets.py` to rebuild the blank sheets.

## Rules for both

- **Consent first.** Say what you're testing, that it's the app being tested and not them, that they can stop any time, and what you'll write down.
- **No names in the sheets.** Use P01, P02 and so on. Keep any name list apart, and delete it after.
- **No recordings** unless the person agrees out loud. Notes are enough.
- **Don't help during a task.** If they ask, say "What would you try?" Help only once the task is over.
- **Results stay out of the repo** until you've decided what to share. Returned sheets go in `review/returned/`, which git ignores.
- **Report every result,** including the bad ones. Don't drop a person because their answers look odd.

## Order

1. Time budget usability. It needs nothing else.
2. The briefing fact check (`content/briefings/factcheck/`). Two reviewers.
3. Briefing comprehension, **only after** every card's claims pass the fact check. A study on wrong cards would measure the wrong thing.
