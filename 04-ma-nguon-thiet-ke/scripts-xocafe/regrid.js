// Vẽ lại mọi logo 4 ô đã chèn trong trang (aria-label "Logo Xô Cafe") theo grid-mark.js hiện tại.
// Giữ cỡ, kiểu và màu ô của từng chỗ. Chạy lại mỗi khi sửa grid-mark.js. Chạy từ thư mục gốc.
const fs = require('fs'), path = require('path');
const grid = require('./grid-mark.js');
const SRC = path.join(process.cwd(), '04-ma-nguon-thiet-ke');
const RE = /<svg width="([\d.]+)" height="[\d.]+" viewBox="-22 -22 256 256" role="img" aria-label="Logo Xô Cafe" style="([^"]*)">([\s\S]*?)<\/svg>/g;
let total = 0;
for (const dir of ['cam-nang', 'website-zalo-app']) {
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.dc.html'))) {
    const p = path.join(SRC, dir, f);
    const s = fs.readFileSync(p, 'utf8');
    let n = 0;
    const out = s.replace(RE, (m, w, style, inner) => {
      n++;
      const mono = inner.match(/<path fill="(#[0-9A-Fa-f]{6})" mask=/);
      if (mono) return grid.svg(w, { mono: mono[1] }, { style });
      const ink = inner.match(/<path fill="(#[0-9A-Fa-f]{6})" d="M20,0h/), body = inner.match(/<path fill="(#[0-9A-Fa-f]{6})" d="M132,0h/);
      if (!ink || !body) throw new Error(`${dir}/${f}: không đọc được màu ô`);
      return grid.svg(w, { ink: ink[1], body: body[1] }, { style });
    });
    if (n) { fs.writeFileSync(p, out); total += n; }
  }
}
console.log('vẽ lại', total, 'logo');
