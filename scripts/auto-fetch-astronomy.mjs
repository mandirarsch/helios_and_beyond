#!/usr/bin/env node
/**
 * Twice-Weekly Astronomy Article Generator for Helios & Beyond
 * - Tuesdays (or Solar mode): fetches latest Solar & Stellar Astrophysics (astro-ph.SR) from arXiv
 * - Fridays (or Deep-Space mode): fetches latest Galaxies / Exoplanets (astro-ph.GA / astro-ph.EP)
 * - Pair with a real NASA public-domain image from images-api.nasa.gov
 * - Writes a complete Markdown dispatch with MindGraph, citations & BibTeX into src/content/articles/
 *
 * Usage:
 *   node scripts/auto-fetch-astronomy.mjs
 *   node scripts/auto-fetch-astronomy.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';

const DRY_RUN = process.argv.includes('--dry-run');
const ARTICLES_DIR = path.resolve('src/content/articles');
const IMAGES_DIR = path.resolve('public/images');

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
}

function cleanText(str) {
  return str.replace(/\s+/g, ' ').replace(/"/g, "'").trim();
}

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].trim() : '';
}

function extractAllTags(xml, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(xml)) !== null) out.push(m[1].trim());
  return out;
}

async function fetchLatestArxivPaper(category) {
  const url = `https://export.arxiv.org/api/query?search_query=cat:${category}&sortBy=submittedDate&sortOrder=descending&max_results=8`;
  const res = await fetch(url, { headers: { 'User-Agent': 'HeliosAndBeyond/1.0' } });
  if (!res.ok) throw new Error(`arXiv API error: ${res.status}`);
  const xml = await res.text();
  const entries = extractAllTags(xml, 'entry');

  const existingFiles = fs.existsSync(ARTICLES_DIR) ? fs.readdirSync(ARTICLES_DIR) : [];

  for (const entry of entries) {
    const rawId = extractTag(entry, 'id');
    const arxivId = rawId.split('/abs/').pop()?.replace(/v\d+$/, '') || '';
    const title = cleanText(extractTag(entry, 'title'));
    const summary = cleanText(extractTag(entry, 'summary'));
    const authors = extractAllTags(entry, 'name').slice(0, 4).join(', ');
    const slug = `${slugify(title)}-${arxivId.replace(/\./g, '')}`.slice(0, 68);

    if (existingFiles.some((f) => f.includes(arxivId.replace(/\./g, '')))) {
      continue; // Skip papers already published
    }
    return { arxivId, title, summary, authors, slug, url: `https://arxiv.org/abs/${arxivId}` };
  }
  return null;
}

async function fetchNasaImage(query, fallbackPath) {
  try {
    const r = await fetch(
      `https://images-api.nasa.gov/search?media_type=image&q=${encodeURIComponent(query)}`
    );
    const d = await r.json();
    const item = d?.collection?.items?.find(
      (i) => i.href && i.links?.[0] && !/portrait|press|people|team|conference/i.test(i.data?.[0]?.title || '')
    );
    if (!item) return { image: fallbackPath, credit: 'NASA / Observatory Archive' };

    const cr = await fetch(item.href);
    const assets = await cr.json();
    const pick =
      assets.find((u) => u.endsWith('~medium.jpg')) ||
      assets.find((u) => u.endsWith('~large.jpg')) ||
      item.links[0].href;

    const nasaId = item.data[0].nasa_id;
    const filename = `auto-${slugify(nasaId)}.jpg`;
    if (!DRY_RUN) {
      fs.mkdirSync(IMAGES_DIR, { recursive: true });
      const imgRes = await fetch(pick);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(path.join(IMAGES_DIR, filename), buf);
    }
    return {
      image: `/images/${filename}`,
      credit: `NASA (${nasaId})`,
      sourceUrl: `https://images.nasa.gov/details/${nasaId}`,
    };
  } catch {
    return { image: fallbackPath, credit: 'NASA / Observatory Archive' };
  }
}

async function main() {
  const day = new Date().getUTCDay(); // 2 = Tue (Solar), 5 = Fri (Deep Space)
  const isSolar = day === 2 || day === 1 || day === 3;
  const arxivCat = isSolar ? 'astro-ph.SR' : 'astro-ph.GA';
  const nasaQuery = isSolar ? 'solar corona SDO' : 'deep space nebula galaxy Hubble';
  const fallbackImg = isSolar ? '/images/solar-corona-sdo.jpg' : '/images/galaxy-nasa.jpg';

  console.log(`Fetching newest ${arxivCat} paper from arXiv...`);
  const paper = await fetchLatestArxivPaper(arxivCat);
  if (!paper) {
    console.log('No new unpublished paper found right now.');
    process.exit(0);
  }

  const sentences = paper.summary
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);

  const subtitle = (sentences[0] || paper.summary).slice(0, 180);
  const takeaways = [
    sentences[0] || paper.summary.slice(0, 160),
    sentences[1] || 'Provides new observational and computational constraints from recent arXiv astrophysics research.',
    sentences[2] || `Primary preprint available on arXiv (${paper.arxivId}) for full mathematical derivations and data.`,
  ].map((s) => cleanText(s).slice(0, 190));

  const media = await fetchNasaImage(nasaQuery, fallbackImg);
  const today = new Date().toISOString().slice(0, 10);
  const year = new Date().getUTCFullYear();
  const bibtex = `@misc{arxiv_${paper.arxivId.replace(/\./g, '_')}, title={${paper.title}}, author={${paper.authors}}, year={${year}}, eprint={${paper.arxivId}}, archivePrefix={arXiv}}`;

  const themeBlock = isSolar
    ? `  mode: dark\n  heroLayout: cinematic\n  autoFromImage: true\n  background: "#1c1009"\n  surface: "#29180e"\n  accent: "#f59e0b"\n  fontStyle: editorial`
    : `  mode: dark\n  heroLayout: split\n  autoFromImage: true\n  background: "#0b1428"\n  surface: "#12203d"\n  accent: "#38bdf8"\n  fontStyle: editorial`;

  const md = `---
title: "${paper.title}"
subtitle: "${subtitle}"
description: "${subtitle}"
publishedAt: ${today}
category: research
evidenceLevel: preprint
readingTime: "4 min read"
featured: false
image: "${media.image}"
imageCaption: "Observatory context imagery accompanying this week's ${isSolar ? 'solar & stellar' : 'extragalactic'} research update."
imageCredit: "${media.credit}"
${media.sourceUrl ? `imageSourceUrl: "${media.sourceUrl}"` : ''}
articleTheme:
${themeBlock}
mindGraph:
  central: "${isSolar ? 'Solar & Stellar Update' : 'Deep-Space Update'}"
  branches:
    - title: "Core Topic"
      color: "#fbbf24"
      nodes: ["${arxivCat}", "arXiv:${paper.arxivId}", "Primary Preprint"]
    - title: "Research Team"
      color: "#38bdf8"
      nodes: ["${paper.authors.split(',')[0] || 'Research Team'} et al.", "Submitted ${today}"]
    - title: "Key Focus"
      color: "#34d399"
      nodes: ["${isSolar ? 'Stellar & Solar Physics' : 'Galactic & Cosmic Evolution'}", "Observational / Modeling Data"]
    - title: "Read Primary Paper"
      color: "#c084fc"
      nodes: ["Full PDF on arXiv", "One-Click BibTeX Below"]
tags: ["Weekly Update", "${isSolar ? 'Solar Physics' : 'Astrophysics'}", "arXiv", "Research"]
keyTakeaways:
  - "${takeaways[0]}"
  - "${takeaways[1]}"
  - "${takeaways[2]}"
sources:
  - title: "${paper.title}"
    authors: "${paper.authors}"
    journal: "arXiv Preprint (${arxivCat})"
    year: ${year}
    arxiv: "${paper.arxivId}"
    url: "${paper.url}"
    bibtex: "${bibtex}"
---

## Research Overview

${paper.summary}

## Why This Matters

This dispatch is part of **Helios & Beyond’s** twice-weekly automated scientific update series, surfacing fresh ${isSolar ? 'solar and stellar astrophysics' : 'deep-space and extragalactic'} preprints directly from **arXiv** with full primary citations so curious minds can explore the latest discoveries as they happen.

> Read the complete paper, figures, and equations directly via the primary arXiv link below.
`;

  const outPath = path.join(ARTICLES_DIR, `${paper.slug}.md`);
  if (DRY_RUN) {
    console.log('[DRY RUN] Would create:', outPath);
    console.log('Title:', paper.title);
    console.log('arXiv:', paper.arxivId);
  } else {
    fs.writeFileSync(outPath, md, 'utf8');
    console.log('Created article:', outPath);
    // Write slug for the next workflow step (autopost-social.mjs)
    fs.writeFileSync(path.resolve('.last-published-slug'), paper.slug, 'utf8');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
