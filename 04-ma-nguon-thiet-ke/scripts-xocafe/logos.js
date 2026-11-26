// Build Xô Cafe logo files (outlined SVG + transparent PNG). Run from repo root.
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const puppeteer = require('puppeteer-core');
const stamp = require('./stamp.js');
const ROOT = process.cwd();
const ARCH = `${ROOT}/02-bo-file-thuong-hieu/1-Logo/SVG`;
const OUT = `${ROOT}/02-bo-file-thuong-hieu`;
const WMF = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));
const COL = { ESP: '#2B1D16', CREAM: '#F6EEDF', TERRA: '#C8553D' };
const SCHEMES = { mau: COL.ESP, 'nen-toi': COL.CREAM, den: COL.ESP, trang: '#FFFFFF' };

// Boss mark per colourway, read back from the symbol files (the drawing never changes)
const markInner = {};
for (const k of Object.keys(SCHEMES)) {
  const s = fs.readFileSync(`${ARCH}/XoCafe-bieu-tuong-${k}.svg`, 'utf8');
  markInner[k] = s.match(/<g transform="[^"]*">([\s\S]*)<\/g><\/svg>$/)[1];
}
const mark = (k, x, y, size) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 200).toFixed(4)})">${markInner[k]}</g>`;

// outlined wordmark "xô cafe", Baloo 2 ExtraBold, tracking -0.02em (as in the pages)
function wordPath(text, size, track) {
  const glyphs = WMF.stringToGlyphs(text);
  let x = 0, d = '';
  const scale = size / WMF.unitsPerEm;
  glyphs.forEach((g, i) => {
    d += g.getPath(x, 0, size).toPathData(2);
    x += g.advanceWidth * scale + track * size;
    if (i < glyphs.length - 1) x += WMF.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  const p = new ot.Path(); // bbox from a combined path
  glyphs.reduce((xx, g, i) => { const gp = g.getPath(xx, 0, size); p.extend(gp); return xx + g.advanceWidth * scale + track * size + (i < glyphs.length - 1 ? WMF.getKerningValue(g, glyphs[i + 1]) * scale : 0); }, 0);
  const bb = p.getBoundingBox();
  return { d, x0: bb.x1, y0: bb.y1, w: bb.x2 - bb.x1, h: bb.y2 - bb.y1 };
}
const WM = wordPath('xô cafe', 200, -0.02);
function words(k, x, y, centerW) {
  const dx = x - WM.x0 + (centerW ? (centerW - WM.w) / 2 : 0), dy = y - WM.y0;
  return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})" fill="${SCHEMES[k]}"><path d="${WM.d}"></path></g>`;
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}">${body}</svg>`;

const files = {};
for (const k of Object.keys(SCHEMES)) {
  files[`1-Logo/XoCafe-bieu-tuong-${k}`] = svg(200, 200, mark(k, 0, 0, 200));
  files[`1-Logo/XoCafe-chu-${k}`] = svg(WM.w + 8, WM.h + 8, words(k, 4, 4));
  const H = 280, gap = 36;
  files[`1-Logo/XoCafe-logo-ngang-${k}`] = svg(280 + gap + WM.w + 8, H, mark(k, 0, 0, 280) + words(k, 280 + gap, (H - WM.h) / 2 + 10));
  const W = Math.max(WM.w, 300) + 40;
  files[`1-Logo/XoCafe-logo-doc-${k}`] = svg(W, 330 + WM.h + 8, mark(k, (W - 300) / 2, 0, 300) + words(k, 0, 330, W));
  files[`2-Dau-tron/XoCafe-dau-tron-${k}`] = svg(240, 240, stamp.bodyOutlined(markInner.mau, k));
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
  console.log(Object.keys(files).length, 'logo files; wordmark', WM.w.toFixed(1), 'x', WM.h.toFixed(1));
})();
