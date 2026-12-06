#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const slug = process.argv[2];
const articlesDir = path.resolve('src/content/articles');

if (!slug) {
  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
  console.log('Usage: npm run social -- <slug>\n');
  console.log('Available slugs:');
  files.forEach((f) => console.log(`  - ${f.replace(/\.md$/, '')}`));
  process.exit(0);
}

const filePath = path.join(articlesDir, `${slug}.md`);
if (!fs.existsSync(filePath)) {
  console.error(`Article not found: ${filePath}`);
  process.exit(1);
}

const raw = fs.readFileSync(filePath, 'utf8');
const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!match) {
  console.error('Could not parse frontmatter.');
  process.exit(1);
}

const fm = match[1];
const getField = (key) => {
  const m = fm.match(new RegExp(`^${key}:\\s*"?([^"\\r\\n]+)"?`, 'm'));
  return m ? m[1].trim() : '';
};

const title = getField('title');
const subtitle = getField('subtitle');
const theme = getField('theme') || 'nebula';
const url = `https://YOUR-SITE-URL/articles/${slug}`;

const takeawaysBlock = fm.match(/keyTakeaways:\r?\n((?:\s+-\s+.*\r?\n?)+)/);
const takeaways = takeawaysBlock
  ? takeawaysBlock[1]
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*-\s*"?/, '').replace(/"?\s*$/, ''))
      .filter(Boolean)
  : [];

const tagsMatch = fm.match(/tags:\s*\[([^\]]+)\]/);
const hashtags = tagsMatch
  ? tagsMatch[1]
      .split(',')
      .map((t) => '#' + t.replace(/["'\s-]/g, ''))
      .slice(0, 4)
      .join(' ')
  : '#Astronomy #SpaceScience';

console.log('\n================ X (TWITTER) THREAD DRAFT ================\n');
console.log(`1/ ${title}\n\n${subtitle}\n\nA quick thread with primary sources 🧵👇\n`);
takeaways.forEach((point, i) => {
  console.log(`${i + 2}/ ${point}\n`);
});
console.log(
  `${takeaways.length + 2}/ Read the full breakdown (with DOIs, arXiv links & BibTeX) in our ${theme} theme:\n${url}\n\n${hashtags}`
);

console.log('\n================ LINKEDIN POST DRAFT ================\n');
console.log(`${title}\n`);
console.log(`${subtitle}\n`);
if (takeaways.length) {
  console.log('Key takeaways from the primary research:\n');
  takeaways.forEach((p) => console.log(`• ${p}`));
  console.log('');
}
console.log(
  `Full article with peer-reviewed citations & BibTeX:\n${url}\n\n${hashtags} #Astrophysics #ScienceCommunication\n`
);
