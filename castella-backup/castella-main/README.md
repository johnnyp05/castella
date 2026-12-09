# Castella

*Smarter crowds. Better game days.*

**Decision it supports:** which home games should NFL stadium game-day operations managers prioritize for extra staffing preparation?

Castella opens on **Explore → Staffing priorities**: the attendance our Random Forest model already predicted for 800 validation games (fifth chronological fold, 2015–2018), next to actual attendance. The overall cross-validated MAE, **3,045 fans** (approx. 95% interval 2,443–3,648; 5 folds; training data only), is shown on its own, apart from filtered summaries, which are labelled with their denominators (for example, *25 of 800 validation games*). Nothing makes a new prediction, the 2019 test season never appears, and top features are described as what the model relies on, not as causes. The chat answers the same questions from the same rows.

Other sections (historical attendance, ticket scenarios, stadium operations, costs) use public data or the visitor's own assumptions and are labelled **Not from our model**.

## What's in this repository

| Path | What it is |
| --- | --- |
| `public/` | The complete website, ready to publish as it is: `index.html`, `scripts/`, `data/` |
| `public/data/model/` | Our notebook's predictions, packaged and checked |
| `BUILD_LOG.md` | Build prompts, changes and the AI check log |
| `PUBLISHING_GUIDE.md` | Step-by-step instructions for publishing to Cloudflare Pages |

There is no build step. Any static host can serve the `public` folder.

## Publish it

Follow [PUBLISHING_GUIDE.md](PUBLISHING_GUIDE.md). In short: neutral GitHub and Cloudflare accounts → Cloudflare Pages → Connect to Git → this repository, framework preset **None**, build command **`exit 0`**, build output directory **`public`**.

## Good to know

- Profiles (Operations Manager, Analyst, Guest) are local personalization, not secure accounts.
- No API keys, backend or paid services are required.
- `public/scripts/vendor/` contains the WebLLM runtime under the Apache 2.0 license; keep its license and notice files.
