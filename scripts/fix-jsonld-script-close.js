'use strict';

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const ROOT = path.resolve(__dirname, '..');

function needsClose(html) {
  const headEnd = html.indexOf('</head>');
  if (headEnd === -1) return false;
  const head = html.slice(0, headEnd);
  const open = (head.match(/<script type="application\/ld\+json">/g) || []).length;
  const close = (head.match(/<\/script>/g) || []).length;
  const deferClose = (head.match(/<script defer[^>]*><\/script>/g) || []).length;
  const externalClose = (head.match(/<script[^>]+src=[^>]+><\/script>/g) || []).length;
  const inlineLdClose = close - deferClose - externalClose;
  const ldOpen = open;
  return ldOpen > inlineLdClose || /<script type="application\/ld\+json">[\s\S]*?\n\s*\}\s*\n<\/head>/m.test(html);
}

function fixHtml(html) {
  if (!/<script type="application\/ld\+json">/.test(html)) return html;
  let out = html;
  out = out.replace(
    /(<script type="application\/ld\+json">[\s\S]*?)(\n\s*\}\s*\n)(\s*<\/head>)/g,
  (_, scriptBody, jsonClose, headClose) => {
    if (scriptBody.includes('</script>')) return scriptBody + jsonClose + headClose;
    return scriptBody + jsonClose + '    </script>\n' + headClose;
  });
  return out;
}

let fixed = 0;
for (const file of globSync('**/*.html', { cwd: ROOT, ignore: ['node_modules/**'] })) {
  const fp = path.join(ROOT, file);
  let html = fs.readFileSync(fp, 'utf8');
  if (!needsClose(html) && !/<script type="application\/ld\+json">[\s\S]*?\n\s*\}\s*\n<\/head>/m.test(html)) {
    continue;
  }
  const next = fixHtml(html);
  if (next !== html) {
    fs.writeFileSync(fp, next, 'utf8');
    fixed += 1;
    console.log('fixed:', file);
  }
}
console.log('Done. Files fixed:', fixed);