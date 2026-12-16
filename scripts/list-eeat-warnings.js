'use strict';
const fs = require('fs');
const f = process.argv[2] || 'seo-audit-longf88-oct04.llm.xml';
const t = fs.readFileSync(f, 'utf8');
for (const chunk of t.split('<issue ').slice(1)) {
  const rule = chunk.match(/rule="([^"]+)"/)?.[1] || '';
  if (!/eeat|author|ymyl|trust|about|contact|byline|citation|disclaimer/i.test(rule + chunk)) continue;
  const sev = chunk.match(/^severity="([^"]+)"/)?.[1];
  const on = chunk.match(/<on>([^<]+)<\/on>/)?.[1]?.slice(0, 80);
  console.log(sev, rule, '|', on);
}
