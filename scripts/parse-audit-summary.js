const fs = require('fs');
const f = process.argv[2];
const t = fs.readFileSync(f, 'utf8');
console.log('score', t.match(/score="(\d+)"/)[1], 'failures', t.match(/failures="(\d+)"/)[1], 'warnings', t.match(/warnings="(\d+)"/)[1]);
for (const m of t.matchAll(/<cat id="([^"]+)" score="(\d+)"[^>]*f="(\d+)"/g)) {
  if (Number(m[3]) > 0 || ['eeat','content','links','geo','crawl'].includes(m[1])) console.log(m[1]+':', m[2], 'f='+m[3]);
}
const issues = t.split('<issue ').slice(1).filter(c => c.startsWith('severity="warning"'));
console.log('warnings listed:', issues.length);
