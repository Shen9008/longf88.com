'use strict';

/**
 * Sitewide SEO edge refactor: affiliate rel, footer tagline, article hero default, canonical hygiene.
 * Run: node scripts/apply-seo-edge-refactor.js
 * Then: npm run seo:chrome && npm run seo:sitemap
 */

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const ROOT = path.resolve(__dirname, '..');

const FOOTER_TAGLINE_OLD =
  /\<p class="footer__tagline"\>[\s\S]*?\<\/p\>/g;

const FOOTER_TAGLINE_NEW = `<p class="footer__tagline">longf88.com is an independent LongFu88 player guide for Singapore, Malaysia, Indonesia, Vietnam and Thailand — ASEAN payment rails, mobile live-dealer sessions, and plain-English cashier explainers. <strong>18+ only</strong>.</p>`;

const AFFILIATE_REL_FIXES = [
  [/rel="noopener noreferrer sponsored"/g, 'rel="nofollow sponsored noopener noreferrer"'],
  [/rel="noopener sponsored"/g, 'rel="nofollow sponsored noopener noreferrer"'],
  [/rel="noreferrer sponsored"/g, 'rel="nofollow sponsored noopener noreferrer"'],
];

const BLOG_IMAGE_REPLACEMENTS = [
  [/images\/blog-default\.webp/g, 'images/hero-malaysia.webp'],
  [/https:\/\/longf88\.com\/images\/blog-default\.webp/g, 'https://longf88.com/images/hero-malaysia.webp'],
];

function patchFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  for (const [pattern, replacement] of AFFILIATE_REL_FIXES) {
    const next = html.replace(pattern, replacement);
    if (next !== html) {
      html = next;
      changed = true;
    }
  }

  if (html.includes('footer__tagline')) {
    const next = html.replace(FOOTER_TAGLINE_OLD, FOOTER_TAGLINE_NEW);
    if (next !== html) {
      html = next;
      changed = true;
    }
  }

  for (const [pattern, replacement] of BLOG_IMAGE_REPLACEMENTS) {
    const next = html.replace(pattern, replacement);
    if (next !== html) {
      html = next;
      changed = true;
    }
  }

  if (/href="http:\/\/longf88\.com/i.test(html)) {
    html = html.replace(/http:\/\/longf88\.com/gi, 'https://longf88.com');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, html, 'utf8');
  }
  return changed;
}

const files = globSync('**/*.{html,fragment}', {
  cwd: ROOT,
  ignore: ['node_modules/**', '.wrangler/**'],
  absolute: true,
});

let count = 0;
for (const file of files) {
  if (patchFile(file)) count += 1;
}

console.log(`Edge refactor touched ${count} of ${files.length} HTML/fragment files.`);