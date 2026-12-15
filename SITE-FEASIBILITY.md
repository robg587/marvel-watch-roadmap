# Standalone website: feasibility

**Status.** Built as recommended below. See PUBLIC-SITE.md. Nothing has been bought.

## Why it matters more after C01

Every competitor works without signing in, and each has public pages that search engines can find. Our app lives inside Claude, and visitors probably need a Claude account. Public-link visitors also can't save anything. For anyone outside the beta, that's now our biggest disadvantage.

## What has to work without a Claude account

| Feature | Today | On a standalone site |
|---|---|---|
| Recommendations, levels, filters | In-page engine | Same code, unchanged. The engine doesn't depend on Claude |
| Seen marks and settings | Browser storage | Same (localStorage) |
| Day plan, and later the time budget | In-page | Same |
| Feedback | Claude database | Needs a replacement: a simple form service, or a small backend later |
| Group progress | Claude database | Drop at first. Rebuild later only if the beta shows demand |
| AI planner | The visitor's Claude account | Drop. A public version would mean paying for AI calls and adding abuse controls |
| Owner lab and evals | Claude database | Keep inside the Claude version only |

## Hosting options

| Option | Cost | Good for | Limits |
|---|---|---|---|
| GitHub Pages | Free | Static site from the existing repo, quickest start | Static only. Feedback needs an outside form |
| Cloudflare Pages | Free tier | Static site, with Workers and a D1 database later for feedback or groups | One more account to manage |
| Netlify | Free tier | Static site and built-in forms | Form limits on the free tier |

**Recommendation.** Start with GitHub Pages, serving the same single-file build with the Claude-only parts switched off. Generate one simple page per title (95 pages) and a sitemap so search engines can find them. Move to Cloudflare only if feedback or groups need a backend.

## Costs

- Hosting: $0 at beta scale.
- A domain, if wanted: roughly $10 to $20 a year. A plain github.io address works without one.
- AI: $0, because the planner is dropped.

## Privacy

- No accounts and no cookies needed. Seen marks stay in the browser.
- Analytics are optional. If used, choose a cookieless one (Cloudflare Web Analytics is free) and say so on the page.
- Feedback through a form should state what's collected, as the in-app form does now.

## Search

- One page per title, with our own short text: what to watch first, why, and runtimes. Titles only, no copied summaries.
- A clear fan-made disclaimer on every page.
- Avoid "Marvel" in the domain. The trademark risk is in the business assessment.

## Maintenance and migration risks

- The build script already makes one HTML file, so a second target for the site is a small change.
- Calls to the Claude runtime must all check for a missing runtime. Most already do, and the beta tests covered the no-storage fallback.
- Two versions (Claude and standalone) could drift apart. Both should be built from the same source, with one test run.
- Data entered in the Claude version won't carry over. Tell beta users.

## Effort

About 2 days for a static prototype with per-title pages, plus about half a day for a feedback form. That excludes the domain and any backend.

## Needs your approval before doing any of it

- Turning on GitHub Pages for the repo. That's a public deployment, even though it's free.
- Any domain purchase.
- Any analytics.
