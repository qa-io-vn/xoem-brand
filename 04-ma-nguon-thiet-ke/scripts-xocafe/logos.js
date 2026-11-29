// Build Xô Đây logo files (outlined SVG + transparent PNG). Run from repo root.
//   node 04-ma-nguon-thiet-ke/scripts-xocafe/logos.js
// Logo A2 "Ô đây" (chủ quán giao quyền chọn ngày 29/11/2026):
//   - bốn ô X O / trái tim + ly cà phê, ô trái tim nhọn một góc (grid-mark.js, tham số POINT: true = A2, false = A1);
//   - chữ "xô đây" một dòng đã chỉnh quang học (wordmark.js, bộ số MASTERS và LOCKUP).
// Mỗi kiểu có 4 bản màu (mau, nen-toi, den, trang). Logo ngang, bốn ô và chữ có thêm bản cỡ nhỏ ("-nho")
// dùng khi bốn ô cao dưới 40 px: chữ to hơn, dấu mũ và thanh chữ đ nhấc cao, khói ly dày hơn.
const fs = require('fs');
const puppeteer = require('puppeteer-core');
const stamp = require('./stamp.js');
const wm = require('./wordmark.js');
const ROOT = process.cwd();
const OUT = `${ROOT}/02-bo-file-thuong-hieu`;
const SCHEMES = ['mau', 'nen-toi', 'den', 'trang'];

const files = {};
for (const scheme of SCHEMES) {
  for (const small of [false, true]) {
    const n = small ? '-nho' : '';
    files[`1-Logo/XoDay-bieu-tuong${n}-${scheme}`] = wm.tilesSvg({ scheme, small });
    files[`1-Logo/XoDay-chu${n}-${scheme}`] = wm.wordSvg({ scheme, small });
    files[`1-Logo/XoDay-logo-ngang${n}-${scheme}`] = wm.lockupSvg({ scheme, small });
  }
  // logo dọc không có bản cỡ nhỏ: dưới 40 px dùng logo ngang cỡ nhỏ hoặc chỉ bốn ô
  files[`1-Logo/XoDay-logo-doc-${scheme}`] = wm.lockupVSvg({ scheme });
  files[`2-Dau-tron/XoDay-dau-tron-${scheme}`] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">${stamp.bodyOutlined(scheme)}</svg>`;
}

(async () => {
  for (const d of ['1-Logo/SVG', '1-Logo/PNG', '2-Dau-tron']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const pg = await b.newPage();
  for (const [name, s] of Object.entries(files)) {
    const [dir, base] = name.split('/');
    const svgPath = dir === '1-Logo' ? `${OUT}/1-Logo/SVG/${base}.svg` : `${OUT}/2-Dau-tron/${base}.svg`;
    const pngPath = dir === '1-Logo' ? `${OUT}/1-Logo/PNG/${base}.png` : `${OUT}/2-Dau-tron/${base}.png`;
    fs.writeFileSync(svgPath, s);
    const [, w, h] = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    const sc = (dir === '2-Dau-tron' ? 2000 : 2400) / Math.max(w, h);
    const W = Math.round(w * sc), H = Math.round(h * sc);
    await pg.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    const big = s.replace(/width="[\d.]+" height="[\d.]+"/, `width="${W}" height="${H}"`);
    await pg.setContent(`<html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${big}</body></html>`);
    await pg.screenshot({ path: pngPath, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  }
  await b.close();
  const L = wm.lockup(), S = wm.lockup({ small: true });
  console.log(Object.keys(files).length, 'logo files; lockup', Math.ceil(L.w), 'x 212, small', Math.ceil(S.w), 'x 212');
})();
