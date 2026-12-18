'use strict';

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const ROOT = path.resolve(__dirname, '..');
let bad = [];

for (const file of globSync('**/*.html', { cwd: ROOT, ignore: ['node_modules/**'] })) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const headEnd = html.indexOf('</head>');
  if (headEnd === -1) continue;
  const head = html.slice(0, headEnd);
  const opens = (head.match(/<script type="application\/ld\+json">/g) || []).length;
  const closes = (head.match(/<\/script>/g) || []).length;
  const defer = (head.match(/<script defer[\s\S]*?<\/script>/g) || []).length;
  const inlineOther = closes - defer;
  if (opens > inlineOther) bad.push({ file, opens, inlineOther });
}

if (bad.length) {
  console.error('Unclosed JSON-LD in <head>:', bad.length);
  bad.forEach((b) => console.log(b.file, 'ld+json:', b.opens, 'closes:', b.inlineOther));
  process.exit(1);
}
console.log('OK: all JSON-LD blocks in <head> are closed (' + globSync('**/*.html', { cwd: ROOT, ignore: ['node_modules/**'] }).length + ' files)');