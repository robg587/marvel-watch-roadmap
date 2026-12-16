# Time budget: usability study

**Question.** When someone has a fixed amount of time before a new release, does "Fit it to my time" get them to a plan they'd follow, faster and with more confidence than the lists they already have?

**What it can't show.** Whether the plan is the best one. That's for people who know the titles. This study is about whether people can use it and would trust it.

## Setup

- **People.** 5. Mixed: at least 2 who have seen fewer than 10 Marvel films, at least 1 who has seen most. Not people who helped build the app.
- **Build.** The preview build with the time budget (private preview link, or the `feature/briefings` build opened on your own screen). Start each person on a fresh page with nothing marked as seen.
- **Time.** About 30 minutes each.
- **You need.** A stopwatch, the results sheet, and this page.

## Script

Read this at the start, in your own words:

> I'm testing a watch-order app, not you. There are no wrong answers. I'll give you five short situations. For each one, use the app to make a plan you'd actually use. Think out loud if you can. Tell me when you have a plan you'd follow. I can't help during a task, but I'll answer anything after.

Then for each scenario: read it aloud, hand them the device, start the stopwatch. Stop it when they say they have a plan, or at 5 minutes. Then ask the follow-up questions.

## The five scenarios

Give them in this order. The panel is closed at the start of each one.

| # | Read aloud | Target and setting | What it tests |
|---|---|---|---|
| S1 | "Avengers: Doomsday opens Friday. You have about 6 hours free before then. What will you watch?" | Doomsday, 6 hours | Finding the panel. Reading the plan when the essentials don't fit |
| S2 | "Friends invited you to Thunderbolts* tomorrow night. You haven't kept up since Endgame. You have 3 hours tonight." | Thunderbolts*, 3 hours | A one-title plan. Does "Important context that didn't fit" help or worry them? |
| S3 | "You saw Infinity War when it came out but nothing else. Endgame is on tonight and you have 4 hours this afternoon." | Endgame, 4 hours, Infinity War marked as seen | Marking a title as seen, unprompted. Time left and optional background |
| S4 | "You want to watch Spider-Man: No Way Home with someone who has seen no Spider-Man films. You have 4 hours before it." | No Way Home, 4 hours | The warning that Far From Home follows Homecoming. Do they understand it? |
| S5 | "Deadpool & Wolverine, one evening, 2 hours. You don't want to watch any TV." | Deadpool & Wolverine, 2 hours, TV off | Filters together with the time limit |

Don't tell them where the panel is, how to mark a title as seen, or how to turn TV off. Whether they find these is part of the test.

## After each scenario, ask

1. **Relevance.** "How useful are these picks for this movie?" 1 (not at all) to 5 (very).
2. **Ease.** "How easy or hard was that?" 1 (very hard) to 7 (very easy).
3. **Confidence.** "If you watched only this plan, how sure are you that you'd follow the movie?" 1 (not at all) to 5 (very).
4. **Would you follow it?** Yes, mostly, or no. If not, what would you change?
5. **Time saved.** "Without this, how would you have decided, and how long would that take?" Write down their answer in minutes, plus 1 (saves no time) to 5 (saves a lot).

Also write down, without asking:

- **Time to a plan** in seconds, or "gave up".
- **Found the panel** without help: yes or no.
- **Used it right:** picked the time, marked seen (S3), turned TV off (S5).
- **Read the groups:** did they look at "didn't fit", "optional" or "time left"?
- **Anything that confused them,** in their words.

## At the end

6. **Preference.** Show them the Crash course and Essentials lists for S1. "If you had 6 hours, which would you use: the time plan, the Crash course, Essentials, or something else?" Write down which and why.
7. **One thing to change.**

## What counts as success

Set before the study, so the results can't move the line:

| Measure | Good enough to keep building | Rethink |
|---|---|---|
| Time to a plan, median | Under 90 seconds | Over 3 minutes |
| Relevance, median | 4 or 5 | 3 or less |
| Ease, median | 5 or more | 4 or less |
| Would follow (yes or mostly) | 4 of 5 people on most scenarios | 2 of 5 or fewer |
| Preference over the existing lists | 3 of 5 | 1 of 5 or fewer |
| S4 warning understood | 3 of 5 | 1 of 5 or fewer |

Results in between mean fix and test again. With 5 people, one person moves a result a lot. Report every number with the count.

## Writing it up

One page: the table above with each result, the counts, the top three confusions in people's own words, and what you'll change. No averages to decimals.
