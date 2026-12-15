# Beta launch checklist, 8.1.0-beta.1

**Live app.** https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL
**Live version.** 1797298677-0db8. The served file's SHA-256 is 3ed4c2085e6256d1d76f563704d9ab87a57eaead924012dfff939487d790fd96, matching the tested build.

## Done and verified

- [x] Recommendation engine unchanged. `src/engine.js` is byte-identical to v8.0.0 (commit c64804d), and 2,280 lists plus 285 rendered roadmaps match the evaluated build exactly.
- [x] Frozen evaluation files intact. R04 is 28 of 28, the independent scorecard 1 of 1, and the R02 and R03 benchmark files are untouched.
- [x] Independent R04 scorecard saved with its hash in `eval/r04-independent/`.
- [x] Case study updated. The 96% development result and the 80% blind result are shown separately, with sample size, exposed holdout and false-positive concentration.
- [x] Prioritized backlog written (`BACKLOG.md`). No fixes made.
- [x] "Fan-made Beta" label, disclaimer and version line on the page.
- [x] Regression passes. App tests 1,906 of 1,906, MCP 14 of 14, beta 32 of 32. The dev scorecard is unchanged.
- [x] Mobile checks pass at six emulated phone sizes. Six small layout issues were fixed with CSS.
- [x] Feedback storage rules declared and **tested on the live database**, not only the stub:
  - A Contributor can write their own feedback doc.
  - A Contributor cannot write someone else's doc (refused).
  - A Contributor or Editor listing feedback sees only their own doc.
  - A Contributor cannot read a doc the owner wrote.
  - The owner sees every doc.
  - The test docs were deleted afterward.
- [x] Export goes through the viewer's downloads feature, with a copy box as backup.

## Do before inviting people (needs you)

- [ ] Open the live link yourself on a phone and a computer. Check that the label, footer and feedback form show.
- [ ] Send one test feedback from your own account. Then open `#feedback` at the end of the link and check that it appears and exports to CSV.
- [ ] Ask one friend to open the link from **their** account and send feedback. Then check that it shows in your `#feedback` view, and that **they** see only their own at `#feedback`.
- [ ] Try the page in Safari on an iPhone and in Chrome on an Android phone (emulation only so far).
- [ ] Decide whether to delete your own test feedback before the beta starts. The data tools can do it, or ask me.
- [ ] Optional. Create the GitHub release for v8.0.0 on commit c64804d (Releases, then Draft a new release). The tag push was blocked from here.

## During the beta

- [ ] Check `#feedback` every few days. Export CSV once a week as a backup.
- [ ] Don't change recommendation rules during the beta. Log ideas against `BACKLOG.md`.
- [ ] After about 10 to 20 people, or when Doomsday is out, compare the feedback with the backlog order.

## Known limits to tell testers

- Lists come from rules, not opinions, and some are long. Crash course is the short option.
- Doomsday and Secret Wars lists are provisional until the films are out.
- Feedback needs Contributor access and a signed-in Claude account. Anyone else gets a copy box to send it by message.
- Feedback is not anonymous to the owner.

## Needs manual verification (not testable from here)

- Real phones (Safari, Chrome, Samsung Internet), the claude.ai mobile app and large text settings.
- A real second account submitting feedback through the page (the rules were tested through the data tools as a lower role, not through a second person's browser).
- The viewer's download prompt.
- Screen readers on the feedback form.
- Whether "Share my progress" and votes still behave as before for friends at Contributor level. The tests cover this in the stub, but it hasn't been checked live with friends.
