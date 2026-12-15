# Sharing the beta

**There is also a public site** that works without a Claude account, once GitHub Pages is switched on: https://robg587.github.io/marvel-watch-roadmap/ . It has the same lists but no AI planner, group or in-app feedback. See PUBLIC-SITE.md. Use it for friends who don't have Claude.

The app is a claude.ai artifact. Only you can change who sees it, from the artifact's **Share** menu on claude.ai. Claude can't change sharing.

**Link.** https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL

## Pick the access level

Friends need a Claude account and must be signed in.

| What a friend can do | Viewer | Contributor | Editor |
|---|---|---|---|
| See roadmaps, tick titles (kept in their browser) | Yes | Yes | Yes |
| Use Ask the planner (on their own Claude account) | Yes | Yes | Yes |
| Send feedback | No, they get a copy box | Yes | Yes |
| Share progress in the watch group, vote after Doomsday | No | Yes | Yes |
| Read other people's feedback | No | No | No (tested) |
| Change the page or its rules | No | No | Yes |

**Give beta testers Contributor access.** Don't make them Editors. An Editor can publish new code or rules, and new rules could expose feedback. The labels in the Share menu may be worded a little differently.

If you share a public link, people outside your list can view the page, but they can't save anything, including feedback. They get the copy box. This was checked on 15 Dec 2026, when a view-level save was refused.

**The link is public right now.** That's fine to keep. Add the friends you most want feedback from as Contributors too, and send everyone the follow-up questions in QUESTIONNAIRE.md. That way feedback works whichever way people open the page.

## What to send friends

> I'm testing a fan-made Marvel watch-order app before Doomsday. Pick any Marvel movie or show and it tells you what to watch first. It's a beta, so lists can be off. If you have two minutes, open "Give feedback on this list" under your roadmap and tell me what's missing or not needed. Feedback is optional, and only I can read it. It isn't anonymous to me. You'll need to be signed in to Claude.
>
> https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL

A link that ends in a title, such as `#doomsday` or `#thun`, opens that roadmap.

## Reading feedback

Open the link with `#feedback` at the end: https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL#feedback

You see the totals, every submission and buttons to export CSV or JSON. The viewer asks you to confirm each download. If a download doesn't work, the same text is in the box below the buttons to copy. Exports number people R1, R2 and so on, not by account.

You can also ask Claude to list the `feedback` collection with the artifact data tools.

## Privacy, in short

- Saved: the title, settings and list on screen, the answers, the app version and the time.
- Not saved: names, and what someone marked as seen.
- Each person's feedback is stored under their Claude account ID. Only the owner can read the collection. Other users, Editors included, see only their own.
- The rules are enforced by the platform, but they're not encryption. Whoever can edit the page could change them later.
