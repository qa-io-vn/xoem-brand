// Thử logo 4 ô vuông kiểu Xofa cho Xô Cafe: phương án A "X O / X X", phương án B "X O / O X".
// Ghi SVG + PNG + trang so sánh vào 05-luu-tru/logo-o-vuong/. Chạy từ thư mục gốc của kho.
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const puppeteer = require('puppeteer-core');
const ROOT = process.cwd();
const OUT = `${ROOT}/05-luu-tru/logo-o-vuong`;
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));
const ESP = '#2B1D16', CREAM = '#F6EEDF', TERRA = '#C8553D', LINE = '#E6D8C0', MUTED = '#6A5A4F';

const OPTIONS = {
  A: { grid: ['X', 'O', 'X', 'X'], name: 'X O / X X' },
  B: { grid: ['X', 'O', 'O', 'X'], name: 'X O / O X' },
  A2: { grid: ['X', 'Ô', 'X', 'X'], name: 'X Ô / X X' },
  B2: { grid: ['X', 'Ô', 'O', 'X'], name: 'X Ô / O X' },
};
// ô 100, khe 12, bo góc 20; ô chéo trái-trên và phải-dưới màu đậm, hai ô kia đất nung (như Xofa)
const CELL = 100, GAP = 12, R = 20, SIZE = CELL * 2 + GAP;
const POS = [[0, 0], [CELL + GAP, 0], [0, CELL + GAP], [CELL + GAP, CELL + GAP]];
const DARK_CELL = [true, false, false, true];
// bảng màu: ô đậm, ô đất nung, chữ trên ô đậm, chữ trên ô đất nung
const SCHEMES = {
  mau: { dark: ESP, warm: TERRA, onDark: CREAM, onWarm: CREAM },
  'nen-toi': { dark: CREAM, warm: TERRA, onDark: ESP, onWarm: CREAM },
};

const rr = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;

// chữ trong ô: chữ X cao 50% ô, căn giữa theo khung chữ; Ô giữ cỡ chữ O, mũ nhô lên trên
const capH = (() => { const b = F.charToGlyph('X').getPath(0, 0, 100).getBoundingBox(); return b.y2 - b.y1; })();
const LETTER = 100 * (CELL * 0.5) / capH;
function letter(ch, cx, cy) {
  const g = F.charToGlyph(ch), p = g.getPath(0, 0, LETTER), b = p.getBoundingBox();
  const base = F.charToGlyph(ch === 'Ô' ? 'O' : ch).getPath(0, 0, LETTER).getBoundingBox();
  const dx = cx - (b.x1 + b.x2) / 2, dy = cy - (base.y1 + base.y2) / 2 + (ch === 'Ô' ? 6 : 0);
  const q = g.getPath(dx, dy, LETTER);
  return q.toPathData(2);
}
let MID = 0;
function mark(opt, scheme, x = 0, y = 0, size = SIZE) {
  const s = size / SIZE, o = OPTIONS[opt];
  let body = '';
  POS.forEach(([px, py], i) => {
    const dark = DARK_CELL[i];
    if (scheme === 'den') { // một màu: ô in, chữ khoét rỗng (dùng mask vì nét chữ X chồng lên nhau)
      const id = `k${opt}${++MID}`;
      body += `<mask id="${id}" maskUnits="userSpaceOnUse" x="${px}" y="${py}" width="${CELL}" height="${CELL}"><rect x="${px}" y="${py}" width="${CELL}" height="${CELL}" fill="#fff"></rect><path fill="#000" d="${letter(o.grid[i], px + CELL / 2, py + CELL / 2)}"></path></mask>`
        + `<path fill="${ESP}" mask="url(#${id})" d="${rr(px, py, CELL, CELL, R)}"></path>`;
    } else {
      const c = SCHEMES[scheme];
      body += `<path fill="${dark ? c.dark : c.warm}" d="${rr(px, py, CELL, CELL, R)}"></path>`
        + `<path fill="${dark ? c.onDark : c.onWarm}" d="${letter(o.grid[i], px + CELL / 2, py + CELL / 2)}"></path>`;
    }
  });
  return `<g transform="translate(${x} ${y}) scale(${s.toFixed(4)})">${body}</g>`;
}

// chữ "xô cafe" Baloo 2 ExtraBold như logo hiện tại; "cafe" màu đất nung như "fa" của Xofa
function wordmark() {
  const text = 'xô cafe', size = 200, track = -0.02, sc = size / F.unitsPerEm;
  const glyphs = F.stringToGlyphs(text);
  let x = 0; const parts = [];
  const all = new ot.Path();
  glyphs.forEach((g, i) => {
    const p = g.getPath(x, 0, size); parts.push(p.toPathData(2)); all.extend(p);
    x += g.advanceWidth * sc + track * size + (i < glyphs.length - 1 ? F.getKerningValue(g, glyphs[i + 1]) * sc : 0);
  });
  const bb = all.getBoundingBox();
  return { xo: parts.slice(0, 2).join(''), cafe: parts.slice(3).join(''), x0: bb.x1, y0: bb.y1, w: bb.x2 - bb.x1, h: bb.y2 - bb.y1 };
}
const WM = wordmark();
function lockup(opt, scheme) {
  const H = SIZE, wmH = H * 0.66, k = wmH / WM.h, gap = H * 0.2;
  const w = SIZE + gap + WM.w * k;
  const first = scheme === 'nen-toi' ? CREAM : ESP;
  const body = mark(opt, scheme === 'den' ? 'den' : scheme, 0, 0, SIZE)
    + `<g transform="translate(${(SIZE + gap - WM.x0 * k).toFixed(1)} ${((H - wmH) / 2 - WM.y0 * k + 4).toFixed(1)}) scale(${k.toFixed(4)})">`
    + `<path fill="${scheme === 'den' ? ESP : first}" d="${WM.xo}"></path><path fill="${scheme === 'den' ? ESP : TERRA}" d="${WM.cafe}"></path></g>`;
  return { w, h: H, body };
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}">${body}</svg>`;

const files = {};
for (const opt of ['A', 'B']) {
  for (const sch of ['mau', 'nen-toi', 'den']) {
    files[`XoCafe-o-vuong-${opt}-${sch}`] = svg(SIZE, SIZE, mark(opt, sch));
    const L = lockup(opt, sch);
    files[`XoCafe-o-vuong-${opt}-logo-ngang-${sch}`] = svg(L.w, L.h, L.body);
  }
}

// ---------- trang so sánh ----------
const inline = (s, w) => s.replace(/width="\d+" height="\d+"/, `width="${w}" height="${Math.round(w * (+s.match(/viewBox="0 0 \d+ (\d+)"/)[1]) / (+s.match(/viewBox="0 0 (\d+)/)[1]))}"`);
const cup = (opt) => `<svg width="190" height="230" viewBox="0 0 190 230" aria-hidden="true"><defs><linearGradient id="g${opt}" x1="0" x2="1"><stop offset="0" stop-color="#E9DFCF"/><stop offset=".45" stop-color="#FBF7F0"/><stop offset="1" stop-color="#DCCFBA"/></linearGradient></defs>`
  + `<path d="M22,40 L168,40 L152,222 Q151,228 145,228 L45,228 Q39,228 38,222 Z" fill="url(#g${opt})"/><rect x="12" y="20" width="166" height="22" rx="8" fill="${ESP}"/><rect x="26" y="10" width="138" height="14" rx="7" fill="${ESP}"/>`
  + mark(opt, 'mau', 63, 104, 64) + `</svg>`;
const avatar = (opt) => `<svg width="190" height="190" viewBox="0 0 190 190" aria-hidden="true"><circle cx="95" cy="95" r="92" fill="${CREAM}" stroke="${LINE}" stroke-width="3"/>${mark(opt, 'mau', 47, 47, 96)}</svg>`;
const stampSm = (opt) => `<svg width="110" height="110" viewBox="0 0 110 110" aria-hidden="true">${mark(opt, 'den', 15, 15, 80)}</svg>`;

const xofa = `${ROOT}/05-luu-tru/So-sanh-logo-Xofa-XoNgo-Xoem.jpg`.replace(/\\/g, '/');
const NOTES = {
  A: [['Cách đọc', 'Hàng trên đọc “XO”. Một chữ O nằm giữa ba chữ X nên chữ O nổi lên.'],
    ['Hợp với', 'Tem dán, góc ly, chỗ cần một điểm nhấn lạ mắt.'],
    ['Cần cân nhắc', 'Ba chữ X dễ bị đọc thành “XXX”, ký hiệu nội dung người lớn ở nhiều nước. Hàng dưới “XX” không có nghĩa.']],
  B: [['Cách đọc', 'Đọc vòng theo chiều kim đồng hồ ra “XOXO”, cách viết tắt “ôm và hôn” trong tin nhắn. Nhìn qua giống bàn cờ caro X–O.'],
    ['Hợp với', 'Ảnh đại diện Zalo, ly, tem dán. X luôn trên ô đậm, O luôn trên ô đất nung, nên nhỏ cỡ nào cũng rõ.'],
    ['Cần cân nhắc', 'Đứng riêng thì giống trò chơi; nên đi kèm chữ “xô cafe”. Kiểu ô vuông chữ cái khá phổ biến, cần tra cứu nhãn hiệu.']],
};
const colHead = (opt, rec) => `<div style="display:flex;align-items:baseline;gap:14px"><div style="font-family:'Baloo 2';font-weight:800;font-size:46px;line-height:1">Phương án ${opt}</div><div style="font-family:'Be Vietnam Pro';font-weight:700;font-size:20px;letter-spacing:.12em;color:#B44C37">${OPTIONS[opt].name}</div>${rec ? `<span style="margin-left:auto;padding:6px 14px;border-radius:999px;background:#EEF3E8;color:#597446;font-family:'Be Vietnam Pro';font-weight:700;font-size:16px">Mình đề xuất</span>` : ''}</div>`;
const tile = (inner, bg, h) => `<div style="height:${h}px;border-radius:22px;background:${bg};display:flex;align-items:center;justify-content:center;gap:56px;${bg === '#FFFFFF' ? `border:1.5px solid ${LINE}` : ''}">${inner}</div>`;
const label = (t, h) => `<div style="height:${h}px;display:flex;align-items:center;font-family:'Be Vietnam Pro';font-weight:700;font-size:18px;color:#B44C37">${t}</div>`;
const col = (opt, rec) => `<div style="display:flex;flex-direction:column;gap:22px">${colHead(opt, rec)}`
  + tile(inline(files[`XoCafe-o-vuong-${opt}-logo-ngang-mau`], 520), '#FBF6EC', 250)
  + tile(inline(files[`XoCafe-o-vuong-${opt}-logo-ngang-nen-toi`], 520), ESP, 250)
  + tile(avatar(opt) + cup(opt) + stampSm(opt), '#FFFFFF', 290)
  + tile(inline(svg(SIZE, SIZE, mark(opt + '2', 'mau')), 120) + `<div style="width:300px;font-family:'Be Vietnam Pro';font-size:19px;line-height:1.45;color:${ESP}"><b>${OPTIONS[opt + '2'].name}</b><br>Đội mũ cho chữ O đầu để đọc ra “Xô”, nếu muốn giữ dấu như tên quán.</div>`, '#FBF6EC', 190)
  + `<div style="display:flex;flex-direction:column">${NOTES[opt].map(([k, v]) => `<div style="display:grid;grid-template-columns:150px 1fr;gap:16px;padding:14px 0;border-top:1.5px solid ${LINE};font-family:'Be Vietnam Pro';font-size:19px;line-height:1.5"><div style="font-weight:700;color:${k === 'Cần cân nhắc' ? '#B8382A' : MUTED}">${k}</div><div>${v}</div></div>`).join('')}</div></div>`;
const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&display=swap"><style>body{margin:0;background:#F1E9DA;color:${ESP}}</style></head><body>`
  + `<div style="width:2000px;box-sizing:border-box;padding:70px 80px 80px">`
  + `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:40px"><div><div style="font-family:'Be Vietnam Pro';font-weight:700;font-size:17px;letter-spacing:.2em;color:#B44C37">THỬ LOGO Ô VUÔNG · THEO KIỂU XOFA</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:70px;line-height:1.05;margin-top:10px">Logo 4 ô cho Xô Cafe</div>`
  + `<div style="font-family:'Be Vietnam Pro';font-size:22px;color:${MUTED};margin-top:12px;max-width:1000px">Giữ khung của Xofa: 4 ô bo góc, hai ô chéo màu đậm, hai ô đất nung. Đổi F A thành X X hoặc O X. Chữ trong ô và chữ “xô cafe” dùng Baloo 2 ExtraBold như logo hiện tại.</div></div>`
  + `<div style="flex-shrink:0;text-align:center"><div style="width:349px;height:193px;overflow:hidden;border-radius:16px;border:1.5px solid ${LINE};position:relative"><img src="file:///${xofa}" style="position:absolute;width:1400px;left:-258px;top:-197px"></div><div style="font-family:'Be Vietnam Pro';font-weight:600;font-size:16px;color:${MUTED};margin-top:8px">Gốc: logo Xofa</div></div></div>`
  + `<div style="display:grid;grid-template-columns:200px 1fr 1fr;gap:40px;margin-top:56px"><div style="display:flex;flex-direction:column;gap:22px"><div style="height:46px"></div>${label('Logo ngang · nền sáng', 250)}${label('Logo ngang · nền tối', 250)}${label('Ảnh đại diện · ly · tem một màu', 290)}${label('Biến thể có dấu mũ', 190)}</div>${col('A', false)}${col('B', true)}</div>`
  + `<div style="margin-top:40px;padding:22px 26px;border-radius:18px;background:#FBF6EC;font-family:'Be Vietnam Pro';font-size:19px;line-height:1.5">Logo 4 ô là logo phụ: ảnh đại diện, tem, ly, túi. Logo chính vẫn là Boss và chữ “xô cafe”. Mẫu này chưa tra cứu nhãn hiệu.</div>`
  + `</div></body></html>`;

(async () => {
  fs.mkdirSync(`${OUT}/SVG`, { recursive: true }); fs.mkdirSync(`${OUT}/PNG`, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage();
  for (const [name, s] of Object.entries(files)) {
    fs.writeFileSync(`${OUT}/SVG/${name}.svg`, s);
    const [, w, h] = s.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
    const sc = 2000 / Math.max(w, h), W = Math.round(w * sc), H = Math.round(h * sc);
    await pg.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    await pg.setContent(`<html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${s.replace(/width="\d+" height="\d+"/, `width="${W}" height="${H}"`)}</body></html>`);
    await pg.screenshot({ path: `${OUT}/PNG/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  }
  const tmp = `${OUT}/_sheet.html`;
  fs.writeFileSync(tmp, sheet);
  await pg.setViewport({ width: 2000, height: 1200, deviceScaleFactor: 1 });
  await pg.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}/So-sanh-logo-o-vuong.jpg`, type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp);
  await b.close();
  console.log(Object.keys(files).length, 'file logo + trang so sánh →', OUT);
})();
