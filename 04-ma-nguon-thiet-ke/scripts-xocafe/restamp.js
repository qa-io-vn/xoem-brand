// Re-generate the stamp SVGs inside LogoRules after tuning stamp.js. Run from repo root.
const fs = require('fs');
const stamp = require('./stamp.js');
const f = '04-ma-nguon-thiet-ke/cam-nang/LogoRules.dc.html'; // run from repo root
let s = fs.readFileSync(f, 'utf8');
const bossInner = s.match(/<svg[^>]*viewBox="0 0 200 200"[^>]*aria-label="Biểu tượng Xô Cafe"[^>]*>([\s\S]*?)<\/svg>/)[1];
let k = 0;
const specs = [['mau', 206, 'lr1'], ['den', 128, 'lr2']];
s = s.replace(/<svg[^>]*aria-label="Dấu tròn Xô Cafe"[^>]*>[\s\S]*?<\/svg>/g, () => { const [sch, size, id] = specs[k++]; return stamp.html(bossInner, sch, size, id); });
if (k !== 2) throw new Error('expected 2 stamps, got ' + k);
fs.writeFileSync(f, s);
console.log('stamps replaced', k);
