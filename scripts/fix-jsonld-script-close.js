'use strict';

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const ROOT = path.resolve(__dirname, '..');

function fixHeadJsonLd(html) {
  const headEnd = html.indexOf('</head>');
  if (headEnd === -1) return { html, changed: false };
  const head = html.slice(0, headEnd);
  const tail = html.slice(headEnd);
  const headProbe = `${head}\n</head>`;

  const re =
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>|<script type="application\/ld\+json">([\s\S]*?)(?=<\/head>)/g;
  let fixedHead = head;
  let changed = false;
  let m;

  while ((m = re.exec(headProbe)) !== null) {
    if (m[2] !== undefined) {
      const insertAt = m.index + m[0].length;
      fixedHead =
        fixedHead.slice(0, insertAt) + '\n    </script>' + fixedHead.slice(insertAt);
      changed = true;
      re.lastIndex = insertAt + 16;
    }
  }

  if (!changed) return { html, changed: false };
  return { html: fixedHead + tail, changed: true };
}

let fixed = 0;
for (const file of globSync('**/*.html', { cwd: ROOT, ignore: ['node_modules/**'] })) {
  const fp = path.join(ROOT, file);
  const html = fs.readFileSync(fp, 'utf8');
  const { html: next, changed } = fixHeadJsonLd(html);
  if (changed) {
    fs.writeFileSync(fp, next, 'utf8');
    fixed += 1;
    console.log('fixed:', file);
  }
}
console.log('Done. Files fixed:', fixed);