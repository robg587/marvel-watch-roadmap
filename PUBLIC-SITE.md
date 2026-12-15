# Public site (GitHub Pages)

**Address once Pages is on.** https://robg587.github.io/marvel-watch-roadmap/

**Status.** Built and pushed to `docs/` on `main`. GitHub Pages has to be switched on once by the repo owner (steps below). It costs nothing, needs no domain, and uses no paid service or API key.

The claude.ai beta stays where it is. Both versions are built from the same `src/` files, so a fix to the engine or the interface reaches both. `node build.js` builds the beta. `node build-public.js` builds the site.

## Turn it on (one time, about a minute)

1. Open the repo on GitHub and go to **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick branch **main** and folder **/docs**, then **Save**.
4. After a minute or two the page shows the address above.

I couldn't do this from my session, because the GitHub settings API isn't reachable from it.

## What's on the site

| Page | What it is |
|---|---|
| `/` | The planner. Same engine (v8), same lists, same filters, day plan, seen marks and copy buttons as the beta |
| `/t/<id>/` | One page per title, 95 in all. The essentials list with reasons, counts for the other levels, and links into the planner |
| `/titles.html` | Every title, grouped into movies, series and specials |
| `/about.html` | What the site is, how it picks, how it was tested, **known issues**, privacy |
| `/feedback.html` | The 8 follow-up questions. A button copies the answers so people can send them to whoever shared the link |
| `/sitemap.xml`, `/robots.txt`, `/404.html` | For search engines and bad links |

## What was migrated, disabled or replaced

| Beta feature | On the public site | Why |
|---|---|---|
| Recommendation engine, levels, filters, order | Migrated unchanged | Doesn't depend on Claude. Tests check all 285 default lists match the engine |
| Seen marks and settings | Migrated. Browser storage only | Same as the beta |
| Day plan, background opt-in, key-episode notes | Migrated | In-page code |
| Shareable links | Migrated, and now in both versions | Links carry level, order and filters, like `#thun&m=crash&tv=0`. Seen marks never go in a link |
| Ask the planner (AI) | **Disabled.** Code removed | It runs on the visitor's Claude account. A public version would need a paid API key and abuse controls |
| Watch group and votes | **Disabled.** Code removed | They need Claude's database |
| In-app feedback form | **Replaced** by the copy-your-answers questionnaire | A static site can't store anything. The page says plainly that it sends nothing |
| Eval lab, labeling, owner feedback view | **Disabled.** Code removed | Owner tools. They stay in the beta only |
| Google Fonts | **Replaced** with copies served by the site (Anton and Inter, SIL Open Font License, licenses included) | No requests to other hosts |

## Privacy and safety

- No cookies, no analytics, no ads, no sign-in, no forms that send anything.
- Every page has a Content-Security-Policy that blocks requests to other hosts. The test suite checks that the pages make none.
- No API keys or secrets are in the site. The build fails if Claude platform calls are left in.
- "Other options" links open JustWatch, which is a separate site.
- GitHub may keep standard server logs for Pages.

## Honest limits

- The site shows the same v8 recommendations as the beta, including the known mistakes. The about page lists them.
- Feedback depends on people copying their answers and sending them. Expect fewer responses than an in-app form.
- No traffic numbers. Seeing search traffic would need Google Search Console, set up from your own Google account. It's optional.
- The address contains "marvel". It's a fan site with a clear disclaimer and no logos or images, but a trademark complaint is possible. If one came, the fix would be a rename.
- Pages built with GitHub Pages are public. Anyone can read the source in the repo.

## Tests

`node tests-public.js` serves `docs/` locally and runs 52 checks. They cover removed features, matching lists, link settings, title pages, the feedback page, the 404 page, the sitemap, no outside requests, no page errors, and no sideways scrolling at 320 px, iPhone 13 and Pixel 7 sizes.
