#!/usr/bin/env node
/**
 * Automated X (Twitter API v2) & LinkedIn (Posts API) Publisher for Helios & Beyond
 * Uses only Node.js built-in `crypto` and `fetch` — zero extra paid services or dependencies.
 *
 * Required GitHub Secrets (optional per platform — skips cleanly if not set):
 *   SITE_URL                e.g. https://yourusername.github.io/helios-and-beyond
 *   X_API_KEY               X Developer Portal (Free Tier: 500 posts/month)
 *   X_API_SECRET
 *   X_ACCESS_TOKEN
 *   X_ACCESS_SECRET
 *   LINKEDIN_ACCESS_TOKEN   LinkedIn OAuth 2.0 token with `w_member_social` scope
 *   LINKEDIN_PERSON_URN     e.g. urn:li:person:XXXXXXXXXX
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ARTICLES_DIR = path.resolve('src/content/articles');
const SITE_URL = (process.env.SITE_URL || 'https://mandirarsch.github.io/helios_and_beyond').replace(/\/$/, '');

function getTargetSlug() {
  if (process.argv[2]) return process.argv[2].replace(/\.md$/, '');
  const marker = path.resolve('.last-published-slug');
  if (fs.existsSync(marker)) return fs.readFileSync(marker, 'utf8').trim();
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ f, mtime: fs.statSync(path.join(ARTICLES_DIR, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  return files[0]?.f.replace(/\.md$/, '') || '';
}

function parseArticle(slug) {
  const filePath = path.join(ARTICLES_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) throw new Error(`Article not found: ${filePath}`);
  const raw = fs.readFileSync(filePath, 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || '';

  const getField = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*"?([^"\\r\\n]+)"?`, 'm'));
    return m ? m[1].trim() : '';
  };

  const takeawaysBlock = fm.match(/keyTakeaways:\r?\n((?:\s+-\s+.*\r?\n?)+)/);
  const takeaways = takeawaysBlock
    ? takeawaysBlock[1]
        .split(/\r?\n/)
        .map((l) => l.replace(/^\s*-\s*"?/, '').replace(/"?\s*$/, ''))
        .filter(Boolean)
    : [];

  return {
    slug,
    title: getField('title'),
    subtitle: getField('subtitle'),
    url: `${SITE_URL}/articles/${slug}/`,
    takeaways,
  };
}

// OAuth 1.0a HMAC-SHA1 signer for X API v2
function buildOAuth1Header(method, url, creds) {
  const oauth = {
    oauth_consumer_key: creds.apiKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: creds.accessToken,
    oauth_version: '1.0',
  };

  const enc = (s) =>
    encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

  const paramString = Object.keys(oauth)
    .sort()
    .map((k) => `${enc(k)}=${enc(oauth[k])}`)
    .join('&');

  const baseString = `${method.toUpperCase()}&${enc(url)}&${enc(paramString)}`;
  const signingKey = `${enc(creds.apiSecret)}&${enc(creds.accessSecret)}`;
  oauth.oauth_signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');

  return (
    'OAuth ' +
    Object.keys(oauth)
      .sort()
      .map((k) => `${enc(k)}="${enc(oauth[k])}"`)
      .join(', ')
  );
}

async function postToX(article) {
  const { X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET } = process.env;
  const tweetText = `✨ New on Helios & Beyond:\n\n${article.title.slice(0, 150)}\n\nFull breakdown, MindGraph & citations:\n${article.url}\n\n#Astronomy #SpaceScience #Astrophysics`;

  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_SECRET) {
    console.log('\n[X SKIPPED — secrets not set yet] Ready-to-post X copy:\n' + tweetText);
    return;
  }

  const endpoint = 'https://api.x.com/2/tweets';
  const authHeader = buildOAuth1Header('POST', endpoint, {
    apiKey: X_API_KEY,
    apiSecret: X_API_SECRET,
    accessToken: X_ACCESS_TOKEN,
    accessSecret: X_ACCESS_SECRET,
  });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: tweetText }),
  });

  const body = await res.text();
  if (!res.ok) throw new Error(`X API failed (${res.status}): ${body}`);
  console.log('✅ Posted to X:', body);
}

async function postToLinkedIn(article) {
  const { LINKEDIN_ACCESS_TOKEN, LINKEDIN_PERSON_URN } = process.env;
  const bullets = article.takeaways.slice(0, 3).map((t) => `• ${t}`).join('\n');
  const commentary = `${article.title}\n\n${article.subtitle}\n\nKey highlights:\n${bullets}\n\nRead the full dispatch with visual MindGraph & primary citations:\n${article.url}\n\n#Astronomy #Astrophysics #SolarPhysics #ScienceCommunication`;

  if (!LINKEDIN_ACCESS_TOKEN || !LINKEDIN_PERSON_URN) {
    console.log('\n[LINKEDIN SKIPPED — secrets not set yet] Ready-to-post LinkedIn copy:\n' + commentary);
    return;
  }

  const res = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${LINKEDIN_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202501',
    },
    body: JSON.stringify({
      author: LINKEDIN_PERSON_URN,
      commentary,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`LinkedIn API failed (${res.status}): ${errText}`);
  }
  console.log('✅ Posted to LinkedIn successfully!');
}

async function main() {
  const slug = getTargetSlug();
  if (!slug) {
    console.log('No article slug found to post.');
    process.exit(0);
  }
  const article = parseArticle(slug);
  console.log(`Preparing social posts for: ${article.title}`);
  await postToX(article);
  await postToLinkedIn(article);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
