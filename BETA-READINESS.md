# Beta readiness, 15 Dec 2026

Live app: https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL (version 1797298677-0db8, the same file as the frozen baseline). Sharing is set to **public**. No feedback or group progress had been saved when this was checked.

| Check | Status | Evidence |
|---|---|---|
| External access | **Partly verified.** The link is public, so anyone with it can open the page. Opening it from a real second account hasn't been tested | Sharing settings read through the artifact tools |
| Feedback from friends | **Works only for people added as Contributors.** Public-link visitors are view-only, and their save is refused. They see a box with their answers to copy and send instead | Write as a Contributor accepted (earlier test). Write as a view-level visitor refused today |
| Group progress | **Same limit.** Only Contributors can share progress. Anyone who can open the page can read it, which now includes anyone with the public link who is signed in | Database rules: progress is readable at view level and writable by each person for their own record |
| Feedback privacy | **Verified.** Each person can write only their own record. Only the owner can read all feedback | Earlier tests on the live database |
| Phone use | **Verified in emulation** on 6 phone sizes and in C25. Real phones not yet tested | eval/beta-mobile/, C01 C25 |
| AI assistant in production | **Not verified.** It runs on the visitor's Claude account inside the viewer. I can't test that from here, and it may not work for public-link visitors | Needs a manual test |
| Recommendation engine | Unchanged, v8. The output matches the R03 build on all 2,280 lists | eval/BETA-REGRESSION.md |
| Data handling disclosure | **In place.** The form says what is saved, that it's tied to the Claude account ID and isn't anonymous, and that only the owner can read it | src/app.html feedback section |

## The decision this needs

The public link is easy to share, but feedback inside the app won't save for your friends. There are two ways to handle it.

1. **Add each tester by name with Contributor access** (recommended). In-app feedback and group progress then work. You can keep the public link as well.
2. **Keep the public link only.** Collect feedback with the questionnaire in QUESTIONNAIRE.md, sent as a message or a form. Friends can still use the app, but they'll see the copy-and-send box if they try the in-app feedback.

Either way, the extra questions in QUESTIONNAIRE.md should go out as a short follow-up, so the beta doesn't wait on an app change.

## Before inviting people (about 15 minutes)

1. Open the link from a second Claude account, or ask one friend to. Check that the page loads, the list shows and the feedback box behaves as described above.
2. On your phone, open the app and ask the planner one question, like "I have 4 hours before Doomsday". Note whether it answers. This is the only way to check the AI assistant in production.
3. Send yourself one feedback response, then open `#feedback` and check that it appears and exports.
4. If you choose option 1, add testers as Contributors, not Editors. Editors can change the app.
