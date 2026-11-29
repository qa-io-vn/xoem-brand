// Rebuild docs/*.html click-through prototypes from 04-ma-nguon-thiet-ke/website-zalo-app/*.dc.html
// (same output format as scripts/sync_repo.py). Run from repo root.
const fs = require('fs'), path = require('path');
const S = '04-ma-nguon-thiet-ke/website-zalo-app';
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Patrick+Hand&display=swap">';
const fname = n => (n === 'W01_Home' ? 'Main' : n);
let n = 0;
for (const f of fs.readdirSync(S).filter(f => f.endsWith('.dc.html'))) {
  const name = f.replace('.dc.html', '');
  const raw = fs.readFileSync(path.join(S, f), 'utf8');
  const crlf = raw.includes('\r\n');
  const s = raw.replace(/\r/g, '');
  const title = s.match(/<title>([^<]*)<\/title>/)[1];
  let body = s.slice(s.indexOf('</helmet>') + 9, s.indexOf('</x-dc>')).replace(/^\n/, '').replace(/\n$/, '');
  body = body.replace(/([A-Za-z0-9_]+)\.dc\.html/g, (m, a) => fname(a) + '.html');
  const web = name === 'Main' || name.startsWith('W');
  const center = web ? '' : '<style>body{display:flex;justify-content:center;background:#E8D5B5;padding:24px 0}</style>';
  let out = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>${FONTS}<style>body{margin:0}a{color:#8F3A26}</style>${center}</head><body>\n${body}\n</body></html>`;
  const target = `docs/${name}.html`;
  const old = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (old.includes('\r\n') || crlf) out = out.replace(/\n/g, '\r\n');
  fs.writeFileSync(target, out); n++;
}
console.log('docs pages written:', n);
