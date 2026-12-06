# Free Hosting & Twice-Weekly Automation Guide — Helios & Beyond

Everything runs **100% free** using GitHub + Cloudflare Pages (or GitHub Pages) + GitHub Actions.

---

## Step 1: Host Free (5 Minutes)

### Option A: Cloudflare Pages (Recommended — Cleanest URL & Unlimited Free Bandwidth)
1. Create a free repository on GitHub (e.g. `helios-and-beyond`) and push the contents of `astro-journal/` to `main`.
2. Sign in to [Cloudflare Pages](https://pages.cloudflare.com/) (free) → **Create a project** → **Connect to Git** → select `helios-and-beyond`.
3. Build settings:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**. You get a free live HTTPS URL like `https://helios-and-beyond.pages.dev`!
5. Update `site:` in `astro.config.mjs` to that URL and push.

### Option B: GitHub Pages (Already Pre-Configured)
1. Push `astro-journal/` to a GitHub repo (e.g. `https://github.com/YOUR_USERNAME/helios-and-beyond`).
2. In `astro.config.mjs`, set:
   ```js
   site: 'https://YOUR_USERNAME.github.io',
   base: '/helios-and-beyond',
   ```
3. On GitHub, go to **Settings → Pages → Source** and choose **GitHub Actions**.
4. `.github/workflows/deploy.yml` will automatically build and publish on every push!

---

## Step 2: Enable Twice-Weekly Auto-Publishing + Auto-Posting to X & LinkedIn

`.github/workflows/twice-weekly-publish.yml` is already set to run **every Tuesday & Friday at 10:00 UTC (3:30 PM IST)**:
- **Tuesdays:** Pulls the latest Solar & Stellar Astrophysics (`astro-ph.SR`) paper from arXiv + a matching NASA image.
- **Fridays:** Pulls the latest Deep-Space / Galaxies (`astro-ph.GA`) paper from arXiv + a matching NASA image.
- Commits the new Markdown article (complete with MindGraph & BibTeX) to `main` → your site rebuilds automatically → then posts to **X** and **LinkedIn**!

### Add Your Free API Keys in GitHub Secrets
Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret Name | Where to Get It (Free) |
|---|---|
| `SITE_URL` | Your live site URL (e.g. `https://helios-and-beyond.pages.dev`) |
| `X_API_KEY` | [X Developer Portal](https://developer.x.com/) → Free Tier App → Consumer Key |
| `X_API_SECRET` | X Developer Portal → Consumer Secret |
| `X_ACCESS_TOKEN` | X Developer Portal → User Access Token (**Read and Write** permission) |
| `X_ACCESS_SECRET` | X Developer Portal → User Access Token Secret |
| `LINKEDIN_ACCESS_TOKEN` | [LinkedIn Developers](https://www.linkedin.com/developers/) → Create App → enable **Share on LinkedIn** → OAuth 2.0 token (`w_member_social`) |
| `LINKEDIN_PERSON_URN` | Your LinkedIn member URN (`urn:li:person:XXXXXXXX`) from `GET https://api.linkedin.com/v2/userinfo` |

> **Tip:** If you haven't added X or LinkedIn secrets yet, the workflow still runs cleanly—it publishes the article to your site and prints ready-to-paste X & LinkedIn copy in the GitHub Actions log!

---

## Step 3: Test Anytime With 1 Click
- On GitHub, open the **Actions** tab → **Twice-Weekly Astronomy Publish & Auto-Share** → click **Run workflow**.
- Or test locally without writing files:
  ```powershell
  npm run auto:dry
  ```
