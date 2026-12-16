'use strict';

/**
 * Hub cross-links, featured articles, and E-E-A-T source blocks on hub pages.
 * Run: node scripts/apply-seo-linking.js
 */

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');
const { hubCrosslinksBlock } = require('./lib/linking-config.js');

const ROOT = path.resolve(__dirname, '..');
const HUB_FILES = new Set([
  'index.html',
  'slots.html',
  'live-casino.html',
  'sports-betting.html',
  'promotions.html',
  'payments.html',
  'licensing.html',
  'help.html',
  'about.html',
  'editorial-policy.html',
  'responsible-gambling.html',
  'privacy.html',
  'terms.html',
  'news/index.html',
  'authors/index.html',
]);

const MARKER_START = '<!-- hub-crosslinks:start -->';
const MARKER_END = '<!-- hub-crosslinks:end -->';

const SKIP_HUBS = new Set(['about.html', 'editorial-policy.html', 'privacy.html', 'terms.html', 'authors/index.html']);

function patchHubFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  if (SKIP_HUBS.has(rel)) return false;

  const fileKey = rel === 'news/index.html' ? 'index.html' : path.basename(filePath);
  const block = hubCrosslinksBlock(fileKey);

  let html = fs.readFileSync(filePath, 'utf8');
  const start = html.indexOf(MARKER_START);
  const end = html.indexOf(MARKER_END);

  if (start >= 0 && end > start) {
    const before = html.slice(0, start);
    const after = html.slice(end + MARKER_END.length).replace(/^\s*\n/, '\n');
    const next = before + block + after;
    if (next === html) return false;
    fs.writeFileSync(filePath, next, 'utf8');
    return true;
  }

  if (!html.includes('</main>')) return false;

  const insertion = `\n        ${block}\n    `;
  const next = html.replace(/\s*<\/main>/, `${insertion}</main>`);
  if (next === html) return false;
  fs.writeFileSync(filePath, next, 'utf8');
  return true;
}

let count = 0;
const targets = globSync('**/*.html', {
  cwd: ROOT,
  ignore: ['node_modules/**', 'news/**/index.html', '404.html'],
  absolute: true,
}).filter((f) => {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  return HUB_FILES.has(rel) || rel === 'index.html';
});

for (const file of targets) {
  if (patchHubFile(file)) count += 1;
}

const newsHub = path.join(ROOT, 'news/index.html');
if (fs.existsSync(newsHub) && patchHubFile(newsHub)) count += 1;

console.log(`SEO linking blocks updated on ${count} hub page(s).`);