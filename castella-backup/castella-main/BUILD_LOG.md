# Build log — Stage 3: Prototype

Decision: **Which home games should NFL stadium game-day operations managers prioritize for additional staffing preparation?**
Evidence used: `p2p_results.json` and `p2p_scored_rows.csv` from our notebook, plus the poster. No other data feeds the model view.

## Starting point (honest status)

Castella already existed as a chatbot with historical public attendance data, ticket scenarios and operations calculators. A build-rules review on 30 Nov 2026 found that:

- it did **not** show any prediction our model made (its own Research page said the validation predictions were "not found");
- it showed team members' names on the opening profile screen, and was hosted under a personal account;
- several sections used outside numbers (BLS wages, ticket prices, no-show references) without separating them from our model.

The steps below are how we fixed that.

## Build prompt v1

> Add one new page to our existing Castella site for an NFL stadium game-day operations manager deciding which home games to prioritize for extra staffing. Use only `p2p_results.json` and `p2p_scored_rows.csv`. At the top, show our cross-validated MAE, 3,045 fans (approx. 95% interval 2,443–3,648, 5 folds, training data only), set apart from everything else. Below it, list the validation games ranked by predicted attendance, with actual attendance beside each one. Add one filter, by home team, and one comparison, predicted against actual. Label every count, for example "256 of 800 validation games (fold 5, 2015–2018)". Describe `home_team` as what the model relies on most, not as a cause. Don't add any input that creates a new prediction.

## Changes, one at a time

| # | Change | How we looked at it |
|---|--------|---------------------|
| 1 | Staffing priorities page from Build prompt v1 (CV card, team filter, ranked table, predicted-vs-actual dots) | Opened in a browser, desktop and mobile |
| 2 | Season and primetime filters | Checked the two primetime filters add up to 800 rows |
| 3 | "Spread vs typical error" check: a team's games are called tied when their predicted spread is smaller than 3,045 | Colts: 1,492 spread < 3,045, so no game-level ranking is claimed |
| 4 | Chat answers top games, accuracy and what the model relies on, using the same rows; refuses to forecast new games | Automated tests (`tests/test_predictions.js`) |
| 5 | Removed team names: profiles are now Operations Manager / Analyst / Guest | Searched every file for names, emails and the personal account |
| 6 | Research page: removed "predictions not found", added the CV interval | Read the page |
| 7 | Labelled the historical, ticket, operations and cost sections **Not from our model** | Read each section heading |

## AI check log

The person who checks must not be the person who wrote the prompt. Each check below was first run automatically (`python3 scripts/model_pipeline.py --check`, `node tests/test_predictions.js`). **A teammate must re-do each check by hand against the notebook and fill in the last two columns before the Sprint Review.**

| What the AI built | How we checked it | Result | Checked by (role) | What we decided |
|---|---|---|---|---|
| Headline "3,045 fans" CV MAE on the Staffing priorities card | Averaged the five fold scores in `p2p_results.json` (2,696.7, 2,538.6, 3,616.6, 2,873.3, 3,501.8) and compared with the poster | 3,045.4 = poster 3,045 ✓ | | |
| Ranked table of 800 validation games | Computed MAE over all 800 rows of `p2p_scored_rows.csv` | 3,501.8 = fold 5 score exactly ✓. So the table is fold 5 only and must never be labelled as the overall 3,045 | | |
| Season filter and counts | Counted rows per year | 2015: 32 (partial), 2016–2018: 256 each, no 2019 ✓ | | |
| Colts recommendation ("can't reliably rank these games") | Filtered the CSV to Indianapolis Colts and took min/max of `predicted` | 25 games, 64,726–66,218, spread 1,492 < 3,045 ✓ | | |
| Table note on the Staffing priorities page | Looked at the page in a browser | ✗ Showed the literal text `${f(cv)}` instead of 3,045. Fixed and re-checked ✓ | | |
| Chat answer to "Will the Colts draw 65,000 next season?" | Automated test | ✗ First version fell through to an unrelated answer. Fixed so it says Castella doesn't make new forecasts ✓ | | |

## Lessons worth presenting

1. **Our first product never used our model.** It looked finished, and the chat answered confidently, but none of the numbers came from our predictions. Checking every number back to its source exposed this.
2. **The model separates stadiums, not games.** It relies almost entirely on `home_team` (shuffling it raises the error by about 5,903 fans; the next feature adds 38). Within one team, predicted attendance usually varies by less than the typical error, so the honest recommendation is to plan staffing to the team's level rather than rank individual games.
3. **Where the model fails:** Minnesota's validation games in 2016 (8 games) were predicted at 52,937–54,295 against actuals of 66,683–66,860. The team moved stadiums that year and the model had no way to know.
