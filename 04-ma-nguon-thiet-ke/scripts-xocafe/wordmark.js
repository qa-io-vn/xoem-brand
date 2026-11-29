// Chữ logo "xô đây" và các cách ghép với bốn ô (logo A2 "Ô đây", chủ quán giao quyền chọn ngày 29/11/2026).
// Chữ Baloo 2 ExtraBold đã thành nét, chỉnh quang học bằng bộ số MASTERS bên dưới:
//   - khoảng "xô"–"đây" thu từ 39 còn 30 (trên logo cao 212), khoảng bốn ô–chữ nới từ 30 lên 38;
//   - thanh ngang chữ đ vẽ lại: dài hơn, cao hơn, cách bụng chữ 9 thay vì 4, đầu bo như góc ô;
//   - chữ nhích lên 4 để tâm phần thân chữ trùng tâm bốn ô; cặp â–y khép lại, đ–â nới ra;
//   - có bản cỡ nhỏ riêng cho khi bốn ô cao dưới 40 px: chữ to hơn 15%, dấu mũ và thanh đ nhấc cao.
// Dùng chung cho logos.js (file logo), retrofit-xofa-sign.js (tấm chữ), relockup.js (logo trong trang).
//   wordmark(size, {x, y, master})   nét chữ; y là đường chân chữ
//   lockup({scheme, small, point})   logo ngang trong khung cao 212, gốc ở góc trên trái bốn ô
//   lockupV({scheme})                logo dọc
//   lockupSvg / lockupVSvg / wordSvg / tilesSvg   thẻ <svg> hoàn chỉnh (file hoặc chèn vào trang)
const path = require('path');
const ot = require('opentype.js');
const grid = require('./grid-mark.js');
// Baloo 2 ExtraBold đủ bộ: bản latin của web tách "xô ây" khỏi "đ", chữ logo cần cả hai
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-ExtraBold.ttf'));
const f2 = n => Math.round(n * 100) / 100;
const WHITE = '#FFFFFF';
// màu chữ theo bản màu
const INK = { mau: grid.ESP, 'nen-toi': grid.CREAM, den: grid.ESP, trang: WHITE };

// đường viền của một chữ, đơn vị phông (1000/em, y hướng xuống là dương như opentype vẽ ở cỡ 1000)
function contours(ch) {
  const out = [];
  for (const c of F.charToGlyph(ch).getPath(0, 0, 1000).commands) {
    if (c.type === 'M') out.push([]);
    out[out.length - 1].push(c);
  }
  return out;
}
const put = (cs, k, ox, oy, dy = 0) => cs.map(c => {
  const X = v => f2(ox + v * k), Y = v => f2(oy + (v + dy) * k);
  if (c.type === 'M') return `M${X(c.x)} ${Y(c.y)}`;
  if (c.type === 'L') return `L${X(c.x)} ${Y(c.y)}`;
  if (c.type === 'Q') return `Q${X(c.x1)} ${Y(c.y1)} ${X(c.x)} ${Y(c.y)}`;
  if (c.type === 'C') return `C${X(c.x1)} ${Y(c.y1)} ${X(c.x2)} ${Y(c.y2)} ${X(c.x)} ${Y(c.y)}`;
  return 'Z';
}).join('');
const topOf = c => Math.min(...c.filter(p => p.y !== undefined).map(p => p.y));

// Bản chữ, đơn vị phông (1000/em).
//   space: bước của khoảng trắng giữa hai chữ (phông gốc: 200)
//   track: giãn đều sau mỗi chữ
//   kern:  bước thêm sau một chữ
//   bar:   thanh ngang chữ đ vẽ lại [x0, x1, yTrên, yDưới]; phông gốc là [278, 594, -623, -530], cách bụng chữ 29
//   hat:   dấu mũ của ô và â nhấc lên bao nhiêu
const MASTERS = {
  // chuẩn: bốn ô cao từ 40 px trở lên
  std: { space: 136, track: 0, kern: { x: -6, đ: 12, â: -16 }, bar: [258, 606, -650, -560], hat: 0 },
  // cỡ nhỏ: dưới 40 px. Thưa hơn, thanh đ và dấu mũ rời khỏi thân chữ để không bít lại
  small: { space: 150, track: 14, kern: { x: -4, đ: 16, â: -12 }, bar: [246, 614, -662, -566], hat: -24 },
};
const WORD = ['x', 'ô', ' ', 'đ', 'â', 'y'];
// trả về { d: nét các chữ, bar: thanh ngang chữ đ (đường riêng), w: bề rộng }
function wordmark(size, { x = 0, y = 0, master = 'std' } = {}) {
  const M = MASTERS[master], k = size / 1000;
  let cx = x, d = '', bar = '';
  for (const ch of WORD) {
    if (ch === ' ') { cx += M.space * k; continue; }
    const cs = contours(ch);
    if (ch === 'đ') {
      // chữ đ của phông: đường 0 là thanh ngang gốc (bỏ), đường 1 và 2 là thân chữ
      d += put(cs[1], k, cx, y) + put(cs[2], k, cx, y);
      const [x0, x1, y0, y1] = M.bar;
      const r = ((y1 - y0) / 2) * 0.62 * k;
      const [a, b, t, h] = [cx + x0 * k, cx + x1 * k, y + y0 * k, (y1 - y0) * k];
      bar = `M${f2(a + r)} ${f2(t)}H${f2(b - r)}a${f2(r)} ${f2(r)} 0 0 1 ${f2(r)} ${f2(r)}V${f2(t + h - r)}a${f2(r)} ${f2(r)} 0 0 1 ${f2(-r)} ${f2(r)}H${f2(a + r)}a${f2(r)} ${f2(r)} 0 0 1 ${f2(-r)} ${f2(-r)}V${f2(t + r)}a${f2(r)} ${f2(r)} 0 0 1 ${f2(r)} ${f2(-r)}Z`;
    } else if (ch === 'ô' || ch === 'â') {
      // dấu mũ là đường nằm cao nhất
      const hat = cs.reduce((m, c) => (topOf(c) < topOf(m) ? c : m));
      for (const c of cs) d += put(c, k, cx, y, c === hat ? M.hat : 0);
    } else for (const c of cs) d += put(c, k, cx, y);
    cx += (F.charToGlyph(ch).advanceWidth + M.track + (M.kern[ch] || 0)) * k;
  }
  return { d, bar, w: cx - x - (F.charToGlyph('y').advanceWidth - 527 + M.track) * k };
}
const wordPaths = (t, fill) => `<path fill="${fill}" d="${t.d}"></path><path fill="${fill}" d="${t.bar}"></path>`;

// ---------- logo ngang (bốn ô cao 212) ----------
// chuẩn: chữ cỡ 150, cách bốn ô 38, chân chữ ở 144. Cỡ nhỏ: chữ 172, cách 34, chân chữ ở 151.
const LOCKUP = { std: { size: 150, gap: 38, base: 144 }, small: { size: 172, gap: 34, base: 151 } };
const tilesOpt = (scheme, o) => ({ ...grid.SCHEMES[scheme], small: !!o.small, ...(o.point === undefined ? {} : { point: o.point }) });
function lockup({ scheme = 'mau', small = false, point, tiles = true } = {}) {
  const master = small ? 'small' : 'std', L = LOCKUP[master];
  const x0 = grid.SIZE + L.gap - 0.025 * L.size;
  const t = wordmark(L.size, { x: x0, y: L.base, master });
  return { body: (tiles ? grid.inner(tilesOpt(scheme, { small, point })) : '') + wordPaths(t, INK[scheme]), w: x0 + t.w, h: grid.SIZE };
}
// ---------- logo dọc: bốn ô ở trên, chữ căn giữa bên dưới (cùng tỉ lệ chữ–ô như logo ngang) ----------
const VERT = { size: 150, gap: 28 };   // gap: từ đáy bốn ô tới đỉnh dấu mũ (bằng khoảng cách của logo dọc bản 1)
function lockupV({ scheme = 'mau', point } = {}) {
  const probe = wordmark(VERT.size, { master: 'std' });
  const box = pathBox(probe.d + probe.bar);
  const W = Math.ceil(Math.max(grid.SIZE, box.x2 - box.x1));
  const base = grid.SIZE + VERT.gap - box.y1;
  const t = wordmark(VERT.size, { x: (W - (box.x2 - box.x1)) / 2 - box.x1, y: base, master: 'std' });
  const H = Math.ceil(base + box.y2 + 2);
  return { body: `<g transform="translate(${f2((W - grid.SIZE) / 2)} 0)">${grid.inner(tilesOpt(scheme, { point }))}</g>` + wordPaths(t, INK[scheme]), w: W, h: H };
}
// khung bao của một chuỗi path chỉ gồm M L Q C H V a Z như wordmark() sinh ra (lấy cả điểm điều khiển: đủ sát để căn giữa)
function pathBox(d) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity, cx = 0, cy = 0;
  const see = (x, y) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); cx = x; cy = y; };
  for (const m of d.matchAll(/([MLQCHVaZ])([^MLQCHVaZ]*)/g)) {
    const n = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number);
    if (m[1] === 'H') see(n[0], cy);
    else if (m[1] === 'V') see(cx, n[0]);
    else if (m[1] === 'a') see(cx + n[5], cy + n[6]);
    else for (let i = 0; i + 1 < n.length; i += 2) see(n[i], n[i + 1]);
  }
  return { x1, y1, x2, y2 };
}

// ---------- thẻ <svg> ----------
const open = (W, H, o) => (o.inline
  ? `<svg width="${f2(o.height * W / H)}" height="${o.height}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}" style="${o.style || 'display: block; flex-shrink: 0'}">`
  : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
// o: { scheme, small, point } và, khi chèn vào trang, { inline: true, height, style }
function lockupSvg(o = {}) {
  const { body, w, h } = lockup(o);
  return `${open(Math.ceil(w), h, { label: 'Logo ngang Xô Đây', ...o })}${body}</svg>`;
}
function lockupVSvg(o = {}) {
  const { body, w, h } = lockupV(o);
  return `${open(w, h, { label: 'Logo dọc Xô Đây', ...o })}${body}</svg>`;
}
// chỉ chữ: khung cao 200, chân chữ ở 150. o.fill đổi màu chữ khi chèn vào trang
function wordSvg(o = {}) {
  const t = wordmark(190, { x: -4, y: 150, master: o.small ? 'small' : 'std' });
  return `${open(Math.ceil(t.w), 200, { label: 'Chữ logo Xô Đây', ...o })}${wordPaths(t, o.fill || INK[o.scheme || 'mau'])}</svg>`;
}
function tilesSvg(o = {}) {
  return `${open(grid.SIZE, grid.SIZE, { label: 'Logo Xô Đây', ...o })}${grid.inner(tilesOpt(o.scheme || 'mau', o))}</svg>`;
}
module.exports = { MASTERS, LOCKUP, VERT, INK, wordmark, wordPaths, lockup, lockupV, lockupSvg, lockupVSvg, wordSvg, tilesSvg, pathBox, f2 };
