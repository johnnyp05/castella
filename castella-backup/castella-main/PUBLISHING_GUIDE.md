# Publishing Castella to Cloudflare

You'll put this folder into a free GitHub repository, then point Cloudflare Pages at it. Cloudflare turns it into a public website with an address like `castella.pages.dev`. Allow about 30 minutes the first time.

Castella is a finished static website: plain HTML, JavaScript and data files. There's nothing to install, no build step and no server to run, and it works on the free plans of both services.

**Course rule first:** nothing the judges or the public see may show your names, emails or team number. That includes the GitHub username and the website address. Use a **new, neutral account** for both services, not your personal ones.

**You need:**

- this **upload to github** folder on your computer
- a new, neutral **GitHub** account (step 1)
- a new, neutral **Cloudflare** account (step 3)
- Google Chrome, Edge or Firefox; their drag-and-drop upload keeps the folder structure intact

## Step 1: Create a neutral GitHub account

GitHub stores the website's files; Cloudflare reads them from there.

1. Go to [github.com/signup](https://github.com/signup).
2. Use a team email (or one person's email; GitHub doesn't show it publicly) and a password.
3. **Username:** something neutral, like `castella-nfl` or `gameday-castella`. No names, initials, Purdue IDs or team number.
4. Verify your email address with the code GitHub sends you. The free plan is all you need.
5. Leave the profile empty: no real name, no photo.

GitHub strongly recommends turning on two-factor authentication once you're in.

## Step 2: Create a repository and upload the folder

A repository ("repo") is the online folder Cloudflare will publish from.

1. On GitHub, click the **+** in the top-right corner, then **New repository**.
2. **Repository name:** `castella`.
3. **Visibility:** Public or Private both work. Private hides the code, but the website itself is still public.
4. Leave **Add a README** off (this folder already has one), then click **Create repository**.
5. On the new repo's page, click **uploading an existing file**, or **Add file → Upload files**.
6. On your computer, open the **upload to github** folder and select everything *inside* it: `public`, `README.md`, `PUBLISHING_GUIDE.md` and `BUILD_LOG.md`. Drag them into the browser window. Don't drag the **upload to github** folder itself.
7. Wait until all the files are listed. Type a message such as `Add Castella site`, keep **Commit directly to the main branch** selected, and click **Commit changes**.
8. **Check:** the repo's main page lists `public`, `README.md`, `PUBLISHING_GUIDE.md` and `BUILD_LOG.md` at the top level. Inside `public` are `index.html`, `LOCAL_AI_SETUP.html`, `scripts` and `data`. Inside `data` are `model`, `operations` and `processed`.

The upload is 34 files, the largest about 6 MB. That's well within GitHub's browser limits of 100 files per upload and 25 MiB per file.

## Step 3: Create a neutral Cloudflare account

Cloudflare Pages hosts the site for free.

1. Go to [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) and create an account with the same email as step 1 and a password.
2. Confirm your email address from the message Cloudflare sends.
3. Skip any prompt to add a domain or website. You don't need one, because Pages gives you a free address.

## Step 4: Connect Cloudflare Pages to the repo and deploy

The one setting that matters most is **Build output directory = `public`**, the folder that holds the website.

1. In the Cloudflare dashboard, open **Workers & Pages**.
2. Click **Create application**, choose the **Pages** tab, then **Connect to Git**. (If you only see Workers, look for **Looking to deploy Pages? Get started**.)
3. Choose **GitHub**. GitHub opens and asks you to install the **Cloudflare Workers and Pages** app. Pick **Only select repositories**, choose `castella`, then click **Install & Authorize**.
4. Back in Cloudflare, select the `castella` repository and click **Begin setup**.
5. On **Set up builds and deployments**, enter:

| Setting | What to enter |
| --- | --- |
| Project name | `castella` (used to make the site address; if taken, try `castella-nfl`) |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory (advanced) | leave empty |
| Environment variables | none needed |

6. Click **Save and Deploy**. The first deployment usually finishes in about a minute. Then click **Continue to project**.

Castella has no build step, so `exit 0` simply tells Cloudflare to publish the `public` folder as it is.

## Step 5: Check the live site (course test)

The project page shows your address, ending in `.pages.dev`. Open it in a **private or incognito window, on a device that isn't yours**, so you see what a judge sees.

- [ ] **Select an account** shows **Operations Manager, Analyst and Guest**, with no real names.
- [ ] Picking one plays the "Welcome, …" animation, then opens Chat.
- [ ] Asking **Which home games should we staff up for?** answers with a bar chart from our model.
- [ ] **Explore → Staffing priorities** opens first and shows **3,045** with the interval **2,443–3,648**, and "Showing 800 of 800 validation games".
- [ ] Choosing **Indianapolis Colts** shows "25 of 800 validation games" and a recommendation.
- [ ] **Explore → Historical attendance** shows charts, labelled "Not from our model".
- [ ] No sign-in, access request or key was asked for at any point.

If all of these work, the site is live. Put the address in `prototype_link.txt` for the Sprint Review.

**Take the old site down:** the earlier version on the old personal GitHub account still shows your names. In that repo, go to **Settings → Pages** and unpublish, or make the repo private.

## Making updates later

Every change committed to the `main` branch on GitHub redeploys the site automatically, usually within a minute or two. **After the Launch Package deadline the product is frozen: don't change what's at the link.**

1. On GitHub, open the folder that holds the file, for example `public/scripts`.
2. Click **Add file → Upload files** and drag in the new version. A file with the same name replaces the old one.
3. Click **Commit changes**, then watch the new deployment appear under your project's **Deployments** in Cloudflare.

## Troubleshooting

Most problems come from the output directory or from files uploaded one folder too deep.

| What you see | Likely cause | Fix |
| --- | --- | --- |
| A 404 or "nothing here yet" page | Build output directory isn't `public` | In the Cloudflare project, open **Settings → Builds**, set the output directory to `public`, then retry the latest deployment |
| Same 404, and the repo shows an `upload to github` folder at the top | The outer folder was dragged in, not its contents | Upload `public`, `README.md`, `PUBLISHING_GUIDE.md` and `BUILD_LOG.md` again at the top level of the repo |
| The deployment fails | A framework preset or build command was set | Framework preset `None`, build command `exit 0` |
| Staffing priorities says "predictions could not be loaded" | `public/data/model` is missing | Check that `public/data/model/predictions.json` exists on GitHub |
| "Loading validated historical records…" never finishes | `public/data` is incomplete | Check that `public/data/processed` and `public/data/operations` exist on GitHub |
| You still see the old version after an update | Deployment still running, or the browser cache | Wait for **Deployments** to show success, then reload |
| Browser AI won't load | The browser lacks WebGPU support | Use a recent Chrome or Edge on a computer with a capable GPU; it downloads about 280 MB only when you opt in |
| Local AI (Ollama) won't connect | Ollama is meant for running Castella on your own computer | On the hosted site, use Standard or Browser AI |

## Notes

- **Profiles aren't secure accounts.** They have no password, and anyone on the same browser can pick any profile. Saved data stays in each visitor's own browser.
- **There are no secrets to set.** The folder holds no keys or passwords, and Cloudflare needs no environment variables.
- **Keep the license files.** `public/scripts/vendor` holds the WebLLM runtime with its license and notices, which must stay alongside it.
- **Hosting choice:** the course lists GitHub Pages, Streamlit, Hugging Face or a published AI artifact as examples. Cloudflare Pages is also free and opens signed out, but mention it to your TA so there are no surprises.
