# R05: guide for the case author

Thank you for doing this. You'll write test questions for a Marvel watch-order app, and the answers you think are right. You don't need to open the app or know how it works. Please don't look at it until you've finished and sent your answers away (step 4).

## What you're making

About 30 test cases in the spreadsheet `R05-CASES-blank.xlsx`. Most are "what should someone watch before X?" with your answer. A few test how the app behaves.

Write the answer **you** think is right, from your own knowledge of the films and shows. If you're unsure, say so in the notes. A case with an honest "unsure" is more useful than a confident guess.

## The tabs

| Tab | What goes in it | Send to the developer? |
|---|---|---|
| Cases | The question for each case: target title and settings. No answers | Yes |
| Answers | Your answer for each case | **No.** Keep it. See step 4 |
| Coverage | Counts itself as you fill in Cases | Yes |

Every case has an ID (R05-01, R05-02 ...). Use the same ID on both tabs.

## What to cover

Aim for these. More is fine. Fewer is fine if you can't think of good ones.

| Area | About | Kind | What a case looks like |
|---|---|---|---|
| Continuity resets | 5 | List | A film in a series that was rebooted or recast. Which earlier films still count? Think Spider-Man's three film series, the Fantastic Four eras, the Hulk, X-Men timelines, Deadpool & Wolverine, Logan |
| Ensemble casts | 4 | List | Team-up films where many characters return. Whose earlier films are really needed? |
| Story links | 5 | List | A show that leads into a film or a film into a show, a direct sequel, a character's own earlier story |
| Efficiency | 3 | List | Targets where most people would over-prepare. Your answer is the smallest set that still works |
| Time budget | 4 | Time | "I have N hours before X." What must be in the plan, and what must not |
| Filters | 3 | Behavior | Turning off TV, turning off other studios' films, hiding what's been seen |
| Key episodes | 2 | Behavior | A long show in the list with "key episodes" on. Does the app say what it can and can't shorten? |
| Spoilers | 3 | Spoiler | Things the page for X must never give away about X itself |
| Unreleased titles | 2 | List | A title not out yet. The right answer may be "this is a guess" |

## How to fill in a case

**Cases tab** (send this):
- **Target.** The film or show, written as its official title.
- **Kind.** List, Behavior, Time or Spoiler.
- **Level.** The app has three: Crash course (the minimum), Essentials (the default), Full context (everything related). Pick the one your answer is about.
- **TV, Other studios, Key episodes, Hide seen.** On or off. Leave blank for the default (on, on, off, off).
- **Already seen.** Titles the viewer has seen, separated by semicolons.
- **Then change.** For Behavior cases: up to three changes made after the first look, like "TV off" or "Mark seen: Black Widow". Pick from the list.
- **Hours** (Time cases only). How much time the viewer has.

**Answers tab** (keep this):
- **Must include.** Titles that must be in the answer. Separate with semicolons. Write "None" if the right answer is that nothing is needed.
- **Fine either way.** Titles that are OK in the answer but not needed.
- **Must not include.** Titles that would be wrong to recommend.
- **Must not reveal** (Spoiler cases). In plain words, what the page must not give away.
- **Expected behavior** (Behavior cases). What should happen after each change.
- **Why.** One line. Your reason.
- **How sure.** Sure, fairly sure, or unsure.

## Steps

1. Fill in both tabs. Don't open the app or its pages.
2. Read your answers once more. Change anything you want now. After step 4 you can't.
3. Make a copy of the file. In the copy, delete the Answers tab. Send the copy to the developer.
4. Email the full file, with answers, to a neutral person you both trust (not the developer). Ask them to keep the email. Its timestamp is the freeze: it proves the answers were set before anyone ran the app.
5. The developer runs the app on your cases and sends you the raw output. Nothing in it will be scored or explained.
6. Score the output against your frozen answers, using the scoring sheet the developer sends with it. The neutral person sends the developer your frozen file at the same time, so both sides can check it matches.

## What not to do

- Don't ask the developer which cases the app gets wrong.
- Don't look at the app, the code or the repository before step 4.
- Don't change an answer after step 4, even if you spot a mistake. Note it instead. A note is reported next to the score.
