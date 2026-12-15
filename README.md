# Marvel watch roadmap

Pick a Marvel title and see what to watch first. Built for a group of friends who wanted to catch up before Avengers: Doomsday.

Live app (private until shared): https://claude.ai/artifact/VnVh9XuUFehD86z611W7SL

## What it does

- Covers 95 films and shows from Marvel Studios, Sony, Fox, Netflix and Marvel Animation.
- Type a title, a nickname ("nwh", "tobey") or a description ("the one where Peter's identity is revealed"). You get the titles you need first, each with a one-line reason.
- Three levels. Crash course (the minimum), Essentials (story, characters and stakes) and Full context (wider history and crossovers). Each card says why the title is there and what the pick is based on.
- Titles that are not out yet are marked provisional, with what is confirmed set apart from what is inferred.
- Release order or story order. A day-by-day plan with key episodes for long shows.
- Shared group progress and votes. Where to stream each title.
- A watch assistant that answers plain questions ("I have 3 nights before Doomsday, what do I skip?") and sets up the plan for you.

## Architecture in one paragraph

Recommendations come from deterministic rules in `src/engine.js`, with no AI at runtime. An optional assistant uses the viewer's Claude account to turn a question into settings, but it cannot change the list. The code was written with AI help (Claude Code), which is separate from how recommendations are made. Details are in `ARCHITECTURE.md`. The case study is in `CASE-STUDY.md`.

**Status.** Closed beta, interface 8.1.0-beta.1. The recommendation engine is still v8.0.0, the evaluated version. It passed 96% on the development benchmark (answers seen during development) and 80% on an independent blind benchmark of 25 cases. See `eval/r04-independent/README.md`, `BACKLOG.md` and `BETA-LAUNCH-CHECKLIST.md`.

## How it's built

One HTML page, no server. The source lives in `src/` and `build.js` puts it into `index.html`.

| File | What it holds |
|---|---|
| `src/engine.js` | The data (95 titles, 212 links with reasons), roadmap logic, plan builder, search, BM25 retrieval, spoiler filter, title matching. No DOM, so the page, the MCP server, the evals and the tests all share it. |
| `src/ai.js` | The watch assistant. Tool calling, structured JSON output, guardrails, local log. |
| `src/lab.js` | The in-app eval page (`#eval`) and the labeling page (`#label`). |
| `src/evalcases.js` | 40 assistant test questions, 30 retrieval cases, spoiler cases and 15 reference titles. |
| `src/app.html` | The page itself. |
| `mcp/server.js` | An MCP server so other AI tools can use the same engine. |
| `eval/run.js` | Engine evals. Writes `eval/scorecard.md`. |
| `sim/simulate.js` | Simulates 1,000 users with scripted personas in a real browser. |
| `eval/benchmark/` | The frozen 50-case benchmark, the browser harness that runs it, the filled workbooks and the R03 report. |
| `tests.js` | About 1,900 automated checks with Playwright. |

### The AI parts

- **Retrieval (RAG).** BM25 over 311 small chunks (title cards, link reasons, key episodes). It powers search by description and gives the assistant its facts.
- **Tool calling.** The assistant can call `find_title`, `lookup`, `get_roadmap` and `build_plan`. These run the same engine as the page, so its answers match what the page shows.
- **Structured output.** The model must answer in a fixed JSON shape. The app checks it before it changes anything on screen.
- **Guardrails.** Every title the reply names is checked against the tool results and the user's own list, and anything unconfirmed gets a plain warning. A spoiler filter replaces any reply that gives away plot. Bad JSON, unknown titles and rate limits leave the page unchanged.
- **Observability.** The last 30 assistant calls are logged locally with tools used, time taken and any flags.
- **Evals.** Deterministic engine checks run with `npm run eval`. The live model is tested in the app at `#eval`, where a second Claude call grades each answer. Friends label titles and rate answers at `#label`, and the page reports how often people agree with the app and with the AI judge.
- **MCP.** `npm run mcp` starts a stdio server with five tools and one resource.

### Why no fine-tuning

The catalog is 95 titles and changes a few times a year. Retrieval plus tool calls keeps answers tied to data I can edit in one file and check with tests. Fine-tuning would bake in facts that go stale, cost more, and be harder to check.

### The AI model

The assistant runs on the viewer's own Claude account through the artifact's `sample` capability. Nothing is billed to me and no API key sits in the page. If the viewer's account can't use it, the assistant hides itself and the rest of the app works the same.

## Run it

```bash
npm run build
```

```bash
npm test
```

```bash
npm run eval
```

```bash
cd mcp && npm install && cd .. && npm run test:mcp
```

Tests and the simulator need Playwright with Chromium.

## Results

From `eval/scorecard.md` and the simulation reports in `sim/`.

- On an independent blind benchmark of 25 new cases (R04), scored outside the project, v8 passes 20 of 25 (80%). Precision was 76.9% and recall 95.2%. All 6 unneeded titles came from two X-Men cases. Details are in `eval/r04-independent/README.md`.
- On the frozen 50-case development benchmark, v8 passes 48 of 50 strictly (v7 passed 32). Micro recall went from 0.698 to 0.988 and precision from 0.984 to 0.988. I saw the holdout answers before writing the rules, so that split is no longer blind. Details are in `eval/benchmark/R03-REPORT.md`.
- Against 15 reference titles from outside guides, Essentials finds every must-have title. It adds 0.2 titles per list that those guides leave out (v7 added none, and the old v4 default added about 9).
- Search finds the right title first for 268 of 268 test queries. Description search puts the right title first for 29 of 30.
- The spoiler filter blocks 8 of 8 known spoilers and passes 8 of 8 clean lines.
- An A/B simulation of 1,000 users found the average default list went from 31.6 hours to 6.8 hours with no missed must-haves. Doomsday's went from 25 titles to 6.

These are honest limits.

- The reference lists and the data were curated by the same person. Human labels at `#label` are the independent check, and that needs real friends to take part.
- The simulated users are scripts, not people. They find bugs and measure the app's behavior. They don't tell you what people like.
- The test model in `fakeclaude.js` is a rule-based stand-in. It proves the plumbing works. Real model scores come from running `#eval` in the app.

## Built with Claude

I designed and directed this project, and Claude (Anthropic's model, through Claude Code) wrote most of the code, tests and research notes. I set the requirements, reviewed the results, tested it with friends, and made the product calls, like keeping Essentials short after outside feedback, then adding rules for what was still missing after a formal benchmark. The process followed a simple cycle of build, test, simulate users, take feedback and fix.

## Demo

A two-minute demo shows these steps.

1. Search "the one where Peter's identity is revealed" and get No Way Home.
2. Pick Avengers: Doomsday, note the provisional label, and switch between Crash course, Essentials and Full context.
3. Ask the assistant "I have 3 nights before Doomsday, 2 hours a night" and watch it set the plan.
4. Open `#eval`, press Run, and show the scorecard.
