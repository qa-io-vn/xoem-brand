// Round stamp (dấu tròn) for Xô Đây: the 4-cell logo (X O / heart + coffee cup) in the centre, name + slogan around the ring.
// Bản 2 (29/11/2026): bốn ô ở giữa là logo A2, ô trái tim nhọn một góc (lấy từ grid-mark.js, tham số POINT).
const path = require('path');
const grid = require('./grid-mark.js');
const ot = require('opentype.js');
const LAT = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));
const VIE = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-vietnamese.woff'));
const fontFor = c => (LAT.charToGlyph(c).index ? LAT : VIE);

const RING_TEXT = 'XÔ ĐÂY · GHÉ VÀO · NGỒI XUỐNG · CÓ EM LO ·'; // tên Xô Đây (29/11/2026); trước đó 'XÔ · …'
const FS = 19, R = 80;                       // font size, baseline radius (viewBox 240)
const CIRC = 2 * Math.PI * R;
const adv = s => [...s].reduce((w, c) => { const f = fontFor(c); return w + f.charToGlyph(c).advanceWidth / f.unitsPerEm * FS; }, 0);
const N = [...RING_TEXT].length;
const LS = (CIRC - adv(RING_TEXT) - adv(' ')) / N;            // letter spacing that closes the ring
const nameMid = adv('XÔ') / 2 + LS / 2;
const ROT = 90 - nameMid / CIRC * 360;                          // path starts at 9 o'clock, runs clockwise

const C = { terra: '#C8553D', cream: '#F6EEDF', esp: '#2B1D16' };
const S = {
  mau: { disc: C.terra, line: C.esp, ring: C.cream, text: C.cream, center: C.cream },
  'nen-toi': { disc: C.terra, line: C.cream, ring: C.cream, text: C.cream, center: C.esp, ink: C.cream, white: C.esp },
  den: { disc: 'none', line: C.esp, ring: C.esp, text: C.esp, center: 'none', body: 'none' },
  trang: { disc: 'none', line: '#FFFFFF', ring: '#FFFFFF', text: '#FFFFFF', center: 'none', body: 'none', ink: '#FFFFFF' },
};
// grid colours inside the centre circle, per stamp scheme
const GRID = { mau: grid.SCHEMES.mau, 'nen-toi': grid.SCHEMES['nen-toi'], den: grid.SCHEMES.den, trang: grid.SCHEMES.trang };
function frame(sc) {
  return `<circle cx="120" cy="120" r="115" fill="${sc.disc}" stroke="${sc.line}" stroke-width="5"></circle>` +
    `<circle cx="120" cy="120" r="106" fill="none" stroke="${sc.ring}" stroke-width="2.5"></circle>`;
}
function centre(scheme, sc) {
  const k = 76 / grid.SIZE, t = 120 - grid.SIZE * k / 2;   // 76 px square inside the r=62 circle
  return `<circle cx="120" cy="120" r="62" fill="${sc.center}" stroke="${sc.line}" stroke-width="4"></circle>` +
    `<g transform="translate(${t.toFixed(1)} ${t.toFixed(1)}) scale(${k.toFixed(4)})">${grid.inner(GRID[scheme])}</g>`;
}
// live text on a path (for HTML pages, uses the web font)
function body(scheme, id) {
  const sc = S[scheme];
  return `<defs><path id="${id}" d="M${120 - R},120 a${R},${R} 0 1,1 ${2 * R},0 a${R},${R} 0 1,1 -${2 * R},0"></path></defs>` + frame(sc) +
    `<text font-family="'Baloo 2', sans-serif" font-weight="800" font-size="${FS}" letter-spacing="${LS.toFixed(2)}" fill="${sc.text}" transform="rotate(${ROT.toFixed(2)} 120 120)"><textPath href="#${id}">${RING_TEXT}</textPath></text>` +
    centre(scheme, sc);
}
// outlined glyphs placed around the ring (for logo files: no font needed)
function bodyOutlined(scheme) {
  const sc = S[scheme];
  let s = 0, out = '';
  for (const c of RING_TEXT) {
    const f = fontFor(c), g = f.charToGlyph(c), w = g.advanceWidth / f.unitsPerEm * FS;
    if (c !== ' ') {
      const mid = s + w / 2;                                   // arc length to glyph centre
      const ang = 180 + mid / CIRC * 360 + ROT;                 // degrees, standard SVG angle from +x, clockwise
      const a = ang * Math.PI / 180;
      const x = 120 + R * Math.cos(a), y = 120 + R * Math.sin(a);
      const d = g.getPath(-w / 2, 0, FS).toPathData(2);
      out += `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(ang + 90).toFixed(2)})" d="${d}"></path>`;
    }
    s += w + LS;
  }
  return frame(sc) + `<g fill="${sc.text}">${out}</g>` + centre(scheme, sc);
}
function html(scheme, size, id) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" role="img" aria-label="Dấu tròn Xô Đây" style="display: block; flex-shrink: 0">${body(scheme, id)}</svg>`;
}
module.exports = { html, body, bodyOutlined, S, RING_TEXT };
