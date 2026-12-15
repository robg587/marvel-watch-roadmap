# How it works, in plain words

## The map

Every Marvel title is a dot. When one title needs another, there's an arrow between them, with a short note saying why. Civil War needs Winter Soldier because Bucky's story picks up from there. There are 95 dots and 212 arrows, and every arrow has a note.

Some arrows are marked "you need this" and some are marked "nice to have". When you pick a title, the app follows the arrows back and lists what's behind it.

The default is strict. It shows only the titles your pick needs directly. An earlier version followed every arrow all the way back, so Doomsday asked for 25 titles, about 15 nights at 4 hours a night. Outside feedback pointed this out. The fix brought it down to 6 titles, about 4 nights, with nothing important missing.

That strict version then missed too much. A 50-case benchmark showed it leaving out titles like Iron Man 2 before Iron Man 3. So version 8 adds a small cast table, saying who leads each title and who has a real story in it, and a few rules that work the same way for every title.

- Keep the title's direct story links.
- Add the lead's own earlier films. For a team film, add the team's films and the members' own films since the last one.
- Add the lead's last two big appearances.
- Add each co-star's last big appearance, unless a newer story already covers it.

Every pick names the rule behind it, and each card shows that reason. There are three levels. Crash course keeps only the direct story links, Essentials applies the rules, and Full context adds helpful titles and one more layer back.

For titles that are not out yet, the app only uses links Marvel has confirmed, and labels everything else as a guess.

## Search

Search tries three things in order. The exact name, then nicknames and typos ("nwh", "tobey", "x men"), then a description.

Description search works like a library card catalog. Each title, each arrow note and each key episode is a small card. When you type "the one with the multiverse villains", the app scores every card by how many rare words it shares with what you typed. This scoring method is called BM25, and it's the same idea search engines started with. The best cards point to the title.

## The assistant

You can ask a question in plain English. Behind the scenes the app sends your question to Claude with a list of tools it may use. The tools are the app's own functions. Find a title, look up its notes, get its roadmap, build a day plan.

Claude can't make up a roadmap. It has to call the tools, and the tools return the same answers the page would show. Then Claude writes back in a fixed format with a reply, the title, the depth, and the number of days. The app checks that format before it touches the screen.

Three checks run on every reply.

1. Every title it names must have come from a tool or from your own watched list. If not, you see a plain warning under the answer, like "I could not confirm Iron Man 3 against the catalog."
2. A spoiler filter looks for words like "dies" or "turns out". If it finds one, the reply is replaced with a safe message.
3. If the reply is broken or the service says slow down, you get a plain message and the rest of the app keeps working.

The assistant uses your own Claude account. The page holds no keys.

## Testing it

There are four kinds of checks.

- **Automated tests.** About 1,900 checks run in a real browser. They click buttons, type searches, resize to phone width, and confirm nothing breaks.
- **Engine evals.** For 15 well-known titles, published guides list what you must watch first. The app is scored against those lists. It also scores search, description search and the spoiler filter.
- **Model evals.** In the app, the eval page sends 40 test questions to the real model. A second Claude call grades each answer from 1 to 5. That grader can be wrong too, so people rate some of the same answers on the labeling page, and the app reports how close the grader is to the people.
- **Simulated users.** A script plays 1,000 users of six kinds, like newcomers, casual fans and hardcore fans. They search, change settings, ask the assistant, and mark titles as seen. This finds bugs and measures things like how many hours a plan takes. It doesn't tell you whether real people like it.

## The MCP server

MCP is a standard way to give an AI tool access to your app. The server in `mcp/` offers the same five functions, so Claude Desktop or another AI tool can ask "what do I watch before Doomsday" and get the app's real answer.

## Upkeep

Streaming deals change. A scheduled job runs on the first of each month, checks where each title streams, and sends a short report. It doesn't change the app. A person reads the report and says yes before anything is updated.
