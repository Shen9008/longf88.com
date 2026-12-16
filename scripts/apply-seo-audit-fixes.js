'use strict';

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const ROOT = path.resolve(__dirname, '..');
const OG_DIMS = '  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">\n';
const LLMS_LINK = '  <link rel="llms" href="/llms.txt">\n';

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  let changed = false;
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const depth = rel.split('/').length - 1;
  const llmsHref = depth === 0 ? '/llms.txt' : '../'.repeat(depth) + 'llms.txt';
  const llmsLine = `  <link rel="llms" href="${llmsHref}">\n`;

  if (!html.includes('rel="llms"')) {
    html = html.replace(/(<meta charset="UTF-8">\r?\n)/, `$1${llmsLine}`);
    changed = true;
  }

  if (html.includes('property="og:image"') && !html.includes('og:image:width')) {
    html = html.replace(
      /(<meta property="og:image" content="[^"]+">\r?\n)/g,
      `$1${OG_DIMS}`,
    );
    changed = true;
  }

  html = html.replace(/blog-default\.png/g, () => {
    changed = true;
    return 'blog-default.webp';
  });

  if (changed) {
    fs.writeFileSync(filePath, html, 'utf8');
  }
  return changed;
}

const files = globSync('**/*.html', {
  cwd: ROOT,
  ignore: ['node_modules/**'],
  absolute: true,
});

let count = 0;
for (const file of files) {
  if (patchHtml(file)) count += 1;
}

console.log(`Patched ${count} of ${files.length} HTML files.`);
