# Architecture

**Short answer.** The app is a hybrid. Every recommendation comes from deterministic rules. A language model runs only in an optional assistant that turns a typed question into settings, and in a grading page used for testing. Separately, the code itself was written with AI help. That is how it was built, not how it recommends.

## 1. Recommendations: deterministic rules (no AI at runtime)

`src/engine.js` produces every list the page shows. It is plain JavaScript with no model, no network call and no randomness. The same title and settings always give the same list.

It works from data fixed at build time.
- 95 titles with release dates, runtimes and notes.
- 212 links between titles, each with a written reason.
- A cast table saying who leads each title and who has a real arc in it.
- For unreleased titles, a short list of which links are confirmed and which are inferred.

On that data it runs five rules (plot, own story, recent arc, co-stars, redundancy) and builds three levels: Crash course, Essentials and Full context. The day plan, key episodes, counters and spoiler filter are deterministic too.

Search is deterministic as well. It tries exact names, then nicknames and typos, then BM25 keyword scoring over 311 short text chunks. BM25 is a classic ranking formula, not a trained model.

## 2. Runtime AI: an optional assistant and a test grader

**Watch assistant.** It runs on the viewer's own Claude account through the artifact's `sample` capability.
- It reads a plain question, like "3 nights before Doomsday, 2 hours a night".
- It calls tools that run the same deterministic engine (`find_title`, `lookup`, `get_roadmap`, `build_plan`).
- It returns fixed-shape JSON: target, level, order, filters, seen titles and plan size. The page checks that JSON, then applies the settings.
- **The list on screen still comes from the engine.** The assistant chooses inputs. It cannot add, drop or reorder titles.
- Guardrails check every title it names against the tool results, filter spoilers, and leave the page unchanged on bad output. If the viewer's account cannot run it, the assistant hides and nothing else changes.

**AI judge (`#eval` page).** A second Claude call grades the assistant's answers from 1 to 5 during testing. It never affects what users see.

**MCP server (`mcp/server.js`).** It exposes the deterministic engine to outside AI tools. It contains no model.

## 3. AI-assisted development (how it was built)

Claude, through Claude Code, wrote most of the code, the tests, the simulations and the first drafts of the catalog notes, links and cast table, under human direction. A person set the requirements, reviewed results, brought in outside review, and made the product calls.

That data was written once and checked by tests. It is not generated at runtime. When people say "AI-powered", it is worth being exact here.
- **AI-powered at runtime.** Only the optional assistant and the test grader.
- **AI-assisted in development.** Nearly everything, including the rules and data the deterministic engine uses.

## Evaluation that follows from this

The 50-case benchmark (`eval/benchmark/`) tests the deterministic engine through the real page. It involves no model, so the results are reproducible exactly. The assistant is tested separately, with 40 questions in the app against the real model and in Node against a rule-based stand-in (`fakeclaude.js`). Stand-in results show the wiring works. They say nothing about model quality.
