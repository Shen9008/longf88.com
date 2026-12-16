const fs = require('fs');
const t = fs.readFileSync('seo-audit-longf88-gsc.llm.xml', 'utf8');
console.log('score', t.match(/score="(\d+)"/)[1], 'failures', t.match(/failures="(\d+)"/)[1]);
console.log('\nAll critical:');
for (const chunk of t.split('<issue ').slice(1)) {
  if (!chunk.startsWith('severity="critical"')) continue;
  console.log('-', chunk.match(/rule="([^"]+)"/)?.[1]);
}

const keys = ['noindex', 'robots', 'index', 'canonical', 'sitemap', 'soft-404', '404', 'js-noindex', 'schema-noindex'];
const issues = t.split('<issue ').slice(1);
for (const chunk of issues) {
  const rule = chunk.match(/rule="([^"]+)"/)?.[1] || '';
  if (!keys.some((k) => rule.includes(k) || chunk.toLowerCase().includes(k))) continue;
  const sev = chunk.match(/^severity="([^"]+)"/)?.[1];
  const on = chunk.match(/<on>([^<]+)<\/on>/)?.[1]?.slice(0, 100);
  const msg = chunk.match(/<untrusted[^>]*>([^<]+)/)?.[1]?.slice(0, 120);
  console.log(sev, rule, '|', on, '|', msg);
}
