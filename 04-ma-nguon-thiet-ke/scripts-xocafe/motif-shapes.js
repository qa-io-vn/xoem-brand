// Hình gốc của họa tiết “ô đây”: dùng chung cho motif.js và retrofit-xofa-sign.js.
const f2 = n => Math.round(n * 100) / 100;
const HEART = 'M50,75 C43,69 25,58 25,42 C25,32.5 32,26 40.5,26 C45,26 48.4,28.4 50,32 C51.6,28.4 55,26 59.5,26 C68,26 75,32.5 75,42 C75,58 57,69 50,75 Z';

// ô rộng s, cao h; bo góc r (phần của cạnh ngắn, mặc định 20% như ô logo); góc nhọn bo tip (3%); corner: bl | br | tl | tr
function oDayPath(s, { h = s, r = 0.2, corner = 'bl', tip = 0.03 } = {}) {
  const m = Math.min(s, h);
  const R = { tl: r * m, tr: r * m, br: r * m, bl: r * m };
  R[corner] = tip * m;
  const a = q => `a${f2(q)} ${f2(q)} 0 0 1 `;
  return `M${f2(R.tl)} 0H${f2(s - R.tr)}${a(R.tr)}${f2(R.tr)} ${f2(R.tr)}V${f2(h - R.br)}${a(R.br)}${f2(-R.br)} ${f2(R.br)}H${f2(R.bl)}${a(R.bl)}${f2(-R.bl)} ${f2(-R.bl)}V${f2(R.tl)}${a(R.tl)}${f2(R.tl)} ${f2(-R.tl)}Z`;
}
module.exports = { oDayPath, HEART };
