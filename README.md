# Helios & Beyond — Adaptive-Theme Astronomy Blog

A fast, **100% free-to-host** and **free-to-manage** astronomy publication built with **Astro**. Designed for twice-weekly dispatches covering astronomy research breakdowns, sky events, and captures—complete with structured citations, BibTeX copy buttons, and dynamic cosmic themes that transform each page to match its research topic.

## Highlights
- **5 Adaptive Cosmic Themes:** Set `theme: nebula | solar | exoplanet | blackhole | lunar` in any article's frontmatter, and the entire page's glow, accent palette, and artwork adapt automatically.
- **Primary-Source Citations:** Built-in evidence badges (`Peer-Reviewed`, `arXiv Preprint`, `Observatory Release`, `Field Capture`), clickable DOI / arXiv links, and one-click **Copy BibTeX**.
- **Astrophotography Specs:** Optional `captureSpecs` block displays telescope, camera, exposure, filters, RA/Dec, and Bortle class.
- **X & LinkedIn Promotion Ready:** Open Graph & Twitter Card tags, in-page Share / Copy Summary buttons, plus a CLI generator (`npm run social -- <slug>`).
- **Zero-Cost Stack:** Static HTML/CSS/JS—no database, no monthly hosting fees, no paid CMS.

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:4321`.

## Publishing Twice a Week (100% Free)
1. **Option A (Visual Browser Editor — Free):** Push this repo to GitHub and connect it to [Pages CMS](https://pagescms.org/) (reads `.pages.yml` automatically). Write posts, pick the cosmic theme, upload images, and click Save—your site rebuilds automatically.
2. **Option B (Markdown in Git — Free):** Add a new `.md` file inside `src/content/articles/` and push to `main`.

## Free Hosting Options
- **Cloudflare Pages (Recommended):** Connect your GitHub repo → Build command: `npm run build` → Output directory: `dist`. Free unlimited bandwidth + custom domain.
- **GitHub Pages:** Already configured in `.github/workflows/deploy.yml`. Enable **Settings → Pages → Source: GitHub Actions**.
- **Vercel:** Import your GitHub repo and deploy with zero config.

> Remember to update `site` in `astro.config.mjs` to your live URL so canonical links, RSS, and X/LinkedIn share links point to your domain.

## Generate X Thread & LinkedIn Post Drafts
```bash
npm run social -- parker-coronal-heating
```
