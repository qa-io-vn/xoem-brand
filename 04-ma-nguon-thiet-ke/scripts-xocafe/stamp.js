// Round stamp (dấu tròn) for Xô Cafe: Boss in the centre, name + slogan around the ring.
const path = require('path');
const ot = require('opentype.js');
const LAT = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));
const VIE = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-vietnamese.woff'));
const fontFor = c => (LAT.charToGlyph(c).index ? LAT : VIE);

const RING_TEXT = 'XÔ CAFE · GHÉ VÀO · NGỒI XUỐNG · CÓ EM LO ·';
const FS = 19, R = 80;                       // font size, baseline radius (viewBox 240)
const CIRC = 2 * Math.PI * R;
const adv = s => [...s].reduce((w, c) => { const f = fontFor(c); return w + f.charToGlyph(c).advanceWidth / f.unitsPerEm * FS; }, 0);
const N = [...RING_TEXT].length;
const LS = (CIRC - adv(RING_TEXT) - adv(' ')) / N;            // letter spacing that closes the ring
const nameMid = (adv('XÔ CAFE') + 6 * LS) / 2;
const ROT = 90 - nameMid / CIRC * 360;                          // path starts at 9 o'clock, runs clockwise

const C = { terra: '#C8553D', cream: '#F6EEDF', esp: '#2B1D16' };
const S = {
  mau: { disc: C.terra, line: C.esp, ring: C.cream, text: C.cream, center: C.cream },
  'nen-toi': { disc: C.terra, line: C.cream, ring: C.cream, text: C.cream, center: C.esp, ink: C.cream, white: C.esp },
  den: { disc: 'none', line: C.esp, ring: C.esp, text: C.esp, center: 'none', body: 'none' },
  trang: { disc: 'none', line: '#FFFFFF', ring: '#FFFFFF', text: '#FFFFFF', center: 'none', body: 'none', ink: '#FFFFFF' },
};
function recolorBoss(inner, sc) {
  const body = sc.body || C.terra;
  const white = sc.white || (sc.body === 'none' ? 'none' : C.cream);
  const ink = sc.ink || C.esp;
  return inner.replace(/#2B1D16/g, '@INK@').replace(/#F6EEDF/g, '@WHITE@').replace(/#C8553D/g, '@BODY@')
    .replace(/@INK@/g, ink).replace(/@WHITE@/g, white).replace(/@BODY@/g, body);
}
function frame(sc) {
  return `<circle cx="120" cy="120" r="115" fill="${sc.disc}" stroke="${sc.line}" stroke-width="5"></circle>` +
    `<circle cx="120" cy="120" r="106" fill="none" stroke="${sc.ring}" stroke-width="2.5"></circle>`;
}
function centre(bossInner, sc) {
  const k = 0.56, tx = 120 - 100 * k, ty = 120 - 104 * k;
  return `<circle cx="120" cy="120" r="62" fill="${sc.center}" stroke="${sc.line}" stroke-width="4"></circle>` +
    `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k})">${recolorBoss(bossInner, sc)}</g>`;
}
// live text on a path (for HTML pages, uses the web font)
function body(bossInner, scheme, id) {
  const sc = S[scheme];
  return `<defs><path id="${id}" d="M${120 - R},120 a${R},${R} 0 1,1 ${2 * R},0 a${R},${R} 0 1,1 -${2 * R},0"></path></defs>` + frame(sc) +
    `<text font-family="'Baloo 2', sans-serif" font-weight="800" font-size="${FS}" letter-spacing="${LS.toFixed(2)}" fill="${sc.text}" transform="rotate(${ROT.toFixed(2)} 120 120)"><textPath href="#${id}">${RING_TEXT}</textPath></text>` +
    centre(bossInner, sc);
}
// outlined glyphs placed around the ring (for logo files: no font needed)
function bodyOutlined(bossInner, scheme) {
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
  return frame(sc) + `<g fill="${sc.text}">${out}</g>` + centre(bossInner, sc);
}
function html(bossInner, scheme, size, id) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" role="img" aria-label="Dấu tròn Xô Cafe" style="display: block; flex-shrink: 0">${body(bossInner, scheme, id)}</svg>`;
}
module.exports = { html, body, bodyOutlined, recolorBoss, S, RING_TEXT };
