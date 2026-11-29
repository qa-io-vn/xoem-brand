// Đưa logo A2 “Ô đây” vào mọi trang đã vẽ logo (cẩm nang, website, ứng dụng Zalo). Chạy từ thư mục gốc, chạy lại được nhiều lần.
//   1. ô trái tim bo đều trong mọi hình bốn ô (kể cả trong dấu tròn) thành ô nhọn một góc;
//   2. chữ logo “xô đây” gõ bằng phông thành nét chữ đã chỉnh của wordmark.js (giữ cỡ chữ, màu và chỗ đứng);
// Sau đó chạy regrid.js (bản cỡ nhỏ cho logo dưới 40 px) và restamp.js.
const fs = require('fs'), path = require('path');
const W = require('./wordmark.js');
const SRC = path.join(process.cwd(), '04-ma-nguon-thiet-ke');
const ROUND = 'M20,112h60a20,20 0 0 1 20,20v60a20,20 0 0 1 -20,20h-60a20,20 0 0 1 -20,-20v-60a20,20 0 0 1 20,-20z';
const POINT = 'M20,112h60a20,20 0 0 1 20,20v60a20,20 0 0 1 -20,20h-76a4,4 0 0 1 -4,-4v-76a20,20 0 0 1 20,-20z';
const RE = /<div style="([^"]*font-weight: 800[^"]*)">xô đây<\/div>/g;
const f2 = n => Math.round(n * 100) / 100;
let tiles = 0, words = 0;
for (const dir of ['cam-nang', 'website-zalo-app']) {
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.dc.html'))) {
    const p = path.join(SRC, dir, f);
    const s = fs.readFileSync(p, 'utf8');
    let out = s.split(ROUND).join(POINT);
    tiles += s.split(ROUND).length - 1;
    out = out.replace(RE, (m, style) => {
      const fs_ = +(style.match(/font-size: ([\d.]+)px/) || [])[1], color = (style.match(/(?:^|; )color: (#[0-9A-Fa-f]{6})/) || [])[1];
      if (!fs_ || !color) throw new Error(`${dir}/${f}: không đọc được cỡ hoặc màu chữ logo`);
      words++;
      // khung chữ cao 200 với chữ cỡ 190, chân chữ ở 150; dưới 30 px dùng bản chữ cỡ nhỏ
      const h = f2(fs_ * 200 / 190), small = fs_ < 30;
      const lh = (style.match(/line-height: ([\d.]+)/) || [])[1];
      const mt = lh && +lh < 1 ? f2(-0.11 * fs_) : f2(-0.02 * fs_), mb = lh && +lh < 1 ? f2(-0.04 * fs_) : f2(-0.12 * fs_);
      const svg = W.wordSvg({ inline: true, height: h, fill: color, small, style: `display: inline-block; vertical-align: top; margin: ${mt}px 0 ${mb}px` });
      return `<div data-wordmark="xô đây" style="${style.replace(/letter-spacing: -0\.02em; /, '')}">${svg}</div>`;
    });
    if (out !== s) fs.writeFileSync(p, out);
  }
}
console.log('ô trái tim nhọn:', tiles, '· chữ logo thành nét:', words);
