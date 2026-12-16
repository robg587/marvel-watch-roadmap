# Briefing comprehension study

**Question.** Does reading a target's briefing give people the setup that target assumes, close to having seen the older titles, without spoiling the target?

**Run this only after** every card for the target passes the fact check (`content/briefings/factcheck/`). Don't run it on draft cards.

**What it can't show.** That a briefing replaces watching. With this few people, the result is a direction. Even a good result only supports a careful line like "a short briefing helped people answer setup questions."

## Groups

| Group | Who | Prep |
|---|---|---|
| A. No prep | Hasn't seen the titles the briefing covers | Nothing |
| B. Briefing | Hasn't seen those titles | Reads the briefing cards for the target |
| C. Familiar | Has seen most of those titles (self-reported, checked with the screener) | Nothing |

People who qualify for A or B are put in one or the other by a coin flip. Group C can't be random, since it depends on what people have seen. Say so in the write-up.

**How many.** At least 3 per group for one target, so 9 people. 5 per group (15) is better. Pick one target first. Thunderbolts\* is a good start, since its setup is spread over the most titles.

## Steps

1. **Screener.** Which of these have you seen, and how long ago? List the titles the cards come from (the "Full cards" tab of the fact-check sheet). Also ask whether they have seen the target. If they have, they can't take part for that target.
2. **Consent.** As in `README.md`.
3. **Prep.** Group B reads the cards on paper or a screen. Time it. They hand it back before the questions. A and C go straight on.
4. **Questions.** The 5 frozen questions for the target from `content/briefings/QUESTIONS.json`, in that order, written answers. Check the hash first (`sha256sum content/briefings/QUESTIONS.json` must match `QUESTIONS.sha256`). After each answer, ask: "How sure are you?" 1 (guessing) to 5 (certain).
5. **Spoiler check, before the target.** "From what you read or already knew, do you think you know anything about what happens in [target] itself?" Yes or no, and what.
6. **Watch the target** (optional, same day or later, on their own time).
7. **After the target.** "How easy was it to follow?" 1 to 5. "Was anything spoiled for you before you watched?" Yes or no, and what. "Were you confused at any point? When?" Group B also: "Would you rather have watched the older titles?"

## Scoring

- **Two scorers** who have seen the titles score every answer, without knowing the group. Give them the answers with IDs only, in shuffled order.
- Each answer scores 0 (wrong or blank), 1 (partly right), 2 (right and complete). Scorers agree on a short note of what a 2 needs before they start, written from the titles themselves, not from the cards.
- Each scorer also counts **factual errors**: statements that are wrong, even inside an otherwise good answer. This catches a briefing that teaches something false.
- Where the scorers differ by 2 points, they talk it through and settle on one score. Record both first scores too.

## Measures

| Measure | From | Per group |
|---|---|---|
| Comprehension | Sum of 5 answer scores, 0 to 10 | Median and range |
| Confidence | Mean of the 5 "how sure" answers | Median |
| Factual errors | Count from the scorers | Total and per person |
| Unwanted spoilers | Steps 5 and 7: said yes, and the scorer agrees it's about the target | Count of people |
| Followability | Step 7 | Median, only for people who watched |
| Reading time | Step 3 | Median, group B only |

## Reading the result

Set before the study:

- **Promising:** B's median comprehension is closer to C's than to A's, B has no more factual errors than C, and no one in B reports a spoiler of the target.
- **Not working:** B's median is no better than A's, or anyone in B picked up a false fact from a card, or a card spoiled the target.
- **Also look at confidence.** If B is confident but scores low, the briefing gives false confidence. That's worse than no briefing.

No significance tests. With 3 to 5 per group they would mislead. Report every person's scores in an appendix table, with IDs only.

## What the app may say afterwards

Only what the result supports. "Promising" allows a line like "A two-minute catch-up for people who haven't seen the older titles. In a small test it helped people answer setup questions." It doesn't allow "replaces 13 hours" or "as good as watching."
