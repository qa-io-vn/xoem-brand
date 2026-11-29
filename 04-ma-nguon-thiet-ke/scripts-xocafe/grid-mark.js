// Logo 4 ô của Xô Đây: X O / trái tim + ly cà phê, đọc “Xô yêu cà phê” (chủ quán chốt ngày 27/11/2026,
// theo khung logo Xofa; thay cho bản X O / X X dùng trước đó cùng ngày).
// Dùng chung cho file logo, dấu tròn, trang cẩm nang, website và app.
//   inner(opt)        nội dung vẽ trong hệ tọa độ 0..212
//   svg(size, opt)    thẻ <svg> chèn vào trang, có lề để đứng cạnh chữ như biểu tượng cũ
//   file(scheme)      file SVG độc lập, không lề
// opt: { ink, body } hai màu ô (ô đậm, ô ấm) hoặc { mono } một màu, chữ khoét rỗng.
//      point: ô trái tim nhọn một góc (mặc định theo POINT bên dưới)
//      small: bản cỡ nhỏ, khói ly dày hơn, dùng khi bốn ô cao dưới 40 px (svg() tự chọn theo cỡ)
//
// Bản 2 "Ô đây" (logo A2, chủ quán giao quyền chọn ngày 29/11/2026): góc ngoài của ô trái tim (dưới trái)
// kéo nhọn lại, bo 4% cạnh ô thay vì 20%. Ô vừa là lời đáp "Xô đây!", vừa là ghim "em ở đây".
// POINT là tham số duy nhất phân biệt A2 với A1: true = A2 (đang dùng), false = A1 (bốn ô bo đều).
// Đổi xong chạy lại logos.js, regrid.js, restamp.js, retrofit-xofa-sign.js rồi dựng lại các trang.
// Biển hộp có bốn ô là khối nổi thì giữ góc bo (truyền point: false); góc nhọn dùng cho in ấn, decal phẳng và màn hình.
const path = require('path');
const ot = require('opentype.js');
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));

const ESP = '#2B1D16', CREAM = '#F6EEDF', TERRA = '#C8553D', WHITE = '#FFFFFF';
const LETTERS = ['X', 'O', null, null];             // hai ô dưới là hình vẽ, không phải chữ
const DARK = [true, false, false, true];           // ô chéo trái-trên, phải-dưới là ô đậm
const CELL = 100, GAP = 12, R = 20, SIZE = CELL * 2 + GAP;
const POS = [[0, 0], [CELL + GAP, 0], [0, CELL + GAP], [CELL + GAP, CELL + GAP]];
const PAD = 22;                                     // lề quanh logo khi chèn vào trang
const POINT = true;                                 // A2 "Ô đây"; false = A1
const HEART_CELL = 2, TIP = 4;                      // ô trái tim (dưới trái); bán kính góc nhọn
const SMALL_UNDER = 40;                             // bốn ô cao dưới 40 px: dùng bản cỡ nhỏ

// chữ X, O cao 50% ô, căn giữa ô theo khung chữ
const capH = (() => { const b = F.charToGlyph('X').getPath(0, 0, 100).getBoundingBox(); return b.y2 - b.y1; })();
const FS = 100 * (CELL * 0.5) / capH;
const LETTER_D = LETTERS.map((ch, i) => {
  if (!ch) return null;
  const g = F.charToGlyph(ch), b = g.getPath(0, 0, FS).getBoundingBox();
  const [px, py] = POS[i];
  return g.getPath(px + CELL / 2 - (b.x1 + b.x2) / 2, py + CELL / 2 - (b.y1 + b.y2) / 2, FS).toPathData(2);
});
const rr = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
const CELL_D = POS.map(([x, y]) => rr(x, y, CELL, CELL, R));
// ô có góc dưới trái nhọn (bán kính t thay vì r): "ô đây"
const rrPoint = (x, y, w, h, r, t) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - r - t}a${t},${t} 0 0 1 -${t},-${t}v-${h - r - t}a${r},${r} 0 0 1 ${r},-${r}z`;
const HEART_POINT_D = rrPoint(...POS[HEART_CELL], CELL, CELL, R, TIP);
const cellD = (i, point) => (point && i === HEART_CELL ? HEART_POINT_D : CELL_D[i]);

// hình trong ô (toạ độ trong ô 0..100), vẽ một màu c
const st = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"></path>`;
const HEART = c => `<path fill="${c}" d="M50,75 C43,69 25,58 25,42 C25,32.5 32,26 40.5,26 C45,26 48.4,28.4 50,32 C51.6,28.4 55,26 59.5,26 C68,26 75,32.5 75,42 C75,58 57,69 50,75 Z"></path>`;
// bản cỡ nhỏ: quai ly 7,5 thay vì 6, hai sợi khói 7 thay vì 5, để không mất nét dưới 40 px
const CUP = (c, small) => `<path fill="${c}" d="M28,46 h36 v12 a16,16 0 0 1 -16,16 h-4 a16,16 0 0 1 -16,-16 z"></path>`
  + st('M64,51 h3 a7,7 0 0 1 0,14 h-4', small ? 7.5 : 6, c) + st('M40,38 q-4,-4.5 0,-9 q4,-4.5 0,-9', small ? 7 : 5, c) + st('M53,38 q-4,-4.5 0,-9 q4,-4.5 0,-9', small ? 7 : 5, c);
// nội dung ô i, màu c
function content(i, c, small) {
  if (LETTER_D[i]) return `<path fill="${c}" d="${LETTER_D[i]}"></path>`;
  const [x, y] = POS[i];
  return `<g transform="translate(${x} ${y})">${i === 2 ? HEART(c) : CUP(c, small)}</g>`;
}

// màu chữ trên ô ấm: nền sáng thì chữ nâu, nền đậm thì chữ kem
const LIGHT = new Set(['#F2C14E', '#C9A27A', '#F6EEDF', '#E8D5B5', '#FFFFFF', '#EBA08C', '#86A266', '#FBF6EC']);
function colors(opt = {}) {
  const ink = (opt.ink || ESP).toUpperCase(), body = (opt.body || TERRA).toUpperCase();
  if (![ESP, CREAM, WHITE].includes(ink)) return { dark: ink, warm: body, onDark: body, onWarm: ink }; // dập chìm, cùng tông
  return { dark: ink, warm: body, onDark: ink === ESP ? CREAM : ESP, onWarm: LIGHT.has(body) ? ESP : CREAM };
}
const SCHEMES = { mau: { ink: ESP, body: TERRA }, 'nen-toi': { ink: CREAM, body: TERRA }, den: { mono: ESP }, trang: { mono: WHITE } };

let MID = 0;
const RUN = Math.random().toString(36).slice(2, 6);
function inner(opt = {}) {
  if (typeof opt === 'string') opt = SCHEMES[opt];
  const point = opt.point === undefined ? POINT : opt.point, small = !!opt.small;
  if (opt.mono) { // một màu: ô in màu, chữ khoét rỗng bằng mask (nét chữ X chồng lên nhau nên không dùng evenodd)
    return POS.map(([x, y], i) => {
      const id = `xg${RUN}${++MID}`;
      return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${CELL}" height="${CELL}"><rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" fill="#fff"></rect>${content(i, '#000', small)}</mask>`
        + `<path fill="${opt.mono}" mask="url(#${id})" d="${cellD(i, point)}"></path>`;
    }).join('');
  }
  const c = colors(opt);
  return POS.map((_, i) => `<path fill="${DARK[i] ? c.dark : c.warm}" d="${cellD(i, point)}"></path>${content(i, DARK[i] ? c.onDark : c.onWarm, small)}`).join('');
}
// chiều cao bốn ô (px) khi chèn thẻ svg cỡ size
const tileHeight = (size, pad = true) => size * SIZE / (SIZE + (pad ? 2 * PAD : 0));
function svg(size, opt = {}, o = {}) {
  if (typeof opt === 'string') opt = SCHEMES[opt];
  const pad = o.pad === false ? 0 : PAD, vb = SIZE + 2 * pad;
  const small = opt.small === undefined ? tileHeight(+size, pad > 0) < SMALL_UNDER : opt.small;
  return `<svg width="${size}" height="${size}" viewBox="${-pad} ${-pad} ${vb} ${vb}" role="img" aria-label="Logo Xô Đây" style="${o.style || 'display: block; flex-shrink: 0'}">${inner({ ...opt, small })}</svg>`;
}
// một ô đứng riêng (0..100, cộng tràn viền), để in miếng dán đè lên từng ô của biển cũ.
// Miếng trái tim là decal phẳng nên có góc nhọn như logo, trừ khi truyền opt.point = false.
function cell(i, opt = 'mau', bleed = 0) {
  if (typeof opt === 'string') opt = SCHEMES[opt];
  const c = colors(opt), [x, y] = POS[i];
  const bg = DARK[i] ? c.dark : c.warm, fg = DARK[i] ? c.onDark : c.onWarm;
  const point = (opt.point === undefined ? POINT : opt.point) && i === HEART_CELL;
  const S = CELL + 2 * bleed, r = R + bleed / 2;
  const ground = point
    ? `<path fill="${bg}" d="${rrPoint(-bleed, -bleed, S, S, r, TIP + bleed / 2)}"></path>`
    : `<rect x="${-bleed}" y="${-bleed}" width="${S}" height="${S}" rx="${r}" fill="${bg}"></rect>`;
  return `${ground}<g transform="translate(${-x} ${-y})">${content(i, fg, !!opt.small)}</g>`;
}
function file(scheme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">${inner(scheme)}</svg>`;
}
module.exports = { inner, svg, file, cell, colors, tileHeight, SCHEMES, SIZE, PAD, POINT, TIP, R, CELL, GAP, SMALL_UNDER, HEART_CELL, ESP, CREAM, TERRA };
