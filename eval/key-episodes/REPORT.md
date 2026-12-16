# Key-episode inventory

**Short version.** The four shows that have key-episode guides (Agents of S.H.I.E.L.D., Daredevil, X-Men: The Animated Series, What If...?) are in no film's Essentials. So today the guides never shorten a film plan. The shows that film plans do need, led by WandaVision and The Falcon and the Winter Soldier, have no guide. No episodes were picked for this report.

Data: `inventory.json`, made by `inventory.js` on the engine in this branch (v9). 63 films, 32 series and specials.

## Shows that film plans need, ranked

"Essentials" counts the films whose Essentials list includes the show. "Would now fit" is a what-if, explained below.

| Show | Episodes | Runtime | Crash course for | Essentials for | Would now fit, 30% guide | 50% guide |
|---|---|---|---|---|---|---|
| WandaVision | 9 | 6.8 h | none | Multiverse of Madness, The Marvels | 4 of 10 plans | 2 of 10 |
| The Falcon and the Winter Soldier | 6 | 4.5 h | 1 film | Brave New World, Thunderbolts* | 4 of 10 | 1 of 10 |
| Ms. Marvel | 6 | 4.5 h | 1 film | The Marvels | 3 of 5 | 1 of 5 |
| Loki season 2 | 6 | 4.5 h | 1 film | Avengers: Doomsday | 1 of 5 | 0 of 5 |
| She-Hulk: Attorney at Law | 9 | 6.8 h | none | Spider-Man: Brand New Day | 1 of 5 | 0 of 5 |
| The Punisher: One Last Kill | special | 2.2 h | none | Spider-Man: Brand New Day | Not a series | |
| The Guardians of the Galaxy Holiday Special | special | 44 min | none | Guardians Vol. 3 | Not a series | |

No other show is in any film's Essentials. For series targets, Daredevil (already guided) is in 4 shows' Essentials. WandaVision, Daredevil: Born Again season 1 and X-Men: The Animated Series (guided) are in 2 each.

## The what-if

To see where a guide could matter, without choosing episodes, the script gives a show a stand-in guide that takes 30% or 50% of its runtime. Then it reruns the time budget for each film that needs the show, at 2, 4, 6, 8 and 12 hours. It counts the plans where the show was left out before and gets in with the stand-in. The stand-in is removed straight after. It isn't saved anywhere.

What it shows:

- A guide helps only if it cuts deep. At 30% of the runtime, WandaVision and Falcon get into 4 of 10 tight plans each. At 50%, only 2 and 1.
- Loki season 2 and She-Hulk barely move. They are long and rank below other picks for their targets.
- Specials are one piece, so a guide doesn't apply.

These are counts of plan changes, not of value to people. A guide that keeps a show in the plan but drops the episode the target needs would make the plan worse.

## Target-specific picks

Today a guide belongs to a show, the same for every target. The two shows at the top feed two films each, for different reasons in the engine's own words:

| Show | For | Written reason |
|---|---|---|
| WandaVision | Multiverse of Madness | Wanda's story continues straight from this show. |
| WandaVision | The Marvels | Monica Rambeau's powers come from here. |
| Falcon and the Winter Soldier | Brave New World | Sam becomes Captain America in this show. |
| Falcon and the Winter Soldier | Thunderbolts* | Bucky and John Walker's stories continue. |

One guide per show would have to cover both reasons, so it would be longer than either target needs. Picks per target (show plus target) would let each guide cut deeper, which the what-if says is where the gain is.

**My read.** Target-specific picks would help the planner for exactly the shows that matter most. They aren't worth it for the four shows that already have guides, since no film plan uses them. Building it is small (a guide keyed by target and show, falling back to the show's guide). But it's a new feature, and the decision was no new features now. So it waits until there are reviewed picks to put in it.

## Getting picks people can trust

Picks must come from people who have seen the show, not from me.

1. Two people who know the show pick episodes for one target on their own, using `PICKS-TEMPLATE.csv`. For each episode, a reason that doesn't spoil the target.
2. Each checks their picks against the episodes themselves (rewatch or episode guide from the studio or streaming service).
3. They compare. Agreed picks go in. Disagreements are settled together, or the episode stays out.
4. The guide's runtime is the sum of the agreed episodes' real runtimes. Not an estimate.

Start with WandaVision for The Marvels and Falcon and the Winter Soldier for Thunderbolts\*. Those two also have briefing cards, so the two approaches can be compared in the comprehension study.

## Data issue found

The Punisher: One Last Kill is described as "an hour-long special", but the catalog has no runtime for it. The engine then falls back to a default of 130 minutes, so the time budget plans for Brand New Day count it as more than two hours. I haven't changed it. It needs an official runtime.
