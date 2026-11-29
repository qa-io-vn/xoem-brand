// Họa tiết "ô đây" (bản 2, 29/11/2026): chính ô trái tim của logo, một góc kéo nhọn. Ba dáng:
//   ô nói  đứng thẳng, góc nhọn ở dưới trái: lời đáp, lời chào, bài đăng
//   ô ghim xoay 45°, bo tròn hết cỡ, góc nhọn là mũi ghim, trái tim ở giữa: bản đồ, cửa kính, số bàn, túi
//   ô chỉ  ô ngang viền Nâu, góc nhọn chĩa vào món hay người: tem tên, nhãn giá, thẻ tên
// Ghi file SVG + PNG nền trong vào 02-bo-file-thuong-hieu/7-O-day/ và ảnh xem trước. Chạy từ thư mục gốc của kho.
const fs = require('fs');
const puppeteer = require('puppeteer-core');
const ROOT = process.cwd();
const OUT = `${ROOT}/02-bo-file-thuong-hieu/7-O-day`;
const C = { terra: '#C8553D', terraD: '#B44C37', cream: '#F6EEDF', esp: '#2B1D16', butter: '#F2C14E', muted: '#6A5A4E' };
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
const stroke = st => (st ? ` stroke="${st.color}" stroke-width="${st.w}" stroke-linejoin="round"` : '');
// ô nói / ô chỉ: khung w × h, lề pad cho nét viền
function tile(w, h, fill, { st = null, r = 0.2, corner = 'bl', pad = 6 } = {}) {
  return { w: w + 2 * pad, h: h + 2 * pad, body: `<path transform="translate(${pad} ${pad})" d="${oDayPath(w, { h, r, corner })}" fill="${fill}"${stroke(st)}></path>` };
}
// ô ghim: cạnh ô s, mũi ghim ở đáy giữa
function pin(s, fill, heartFill, { st = null, pad = 6 } = {}) {
  const d = s * Math.SQRT2, cx = d / 2 + pad, tipY = d + pad;
  const k = (s * 0.58) / 50;
  return {
    w: f2(d + 2 * pad), h: f2(d + 2 * pad),
    body: `<g transform="translate(${f2(cx)} ${f2(tipY - d / 2)})"><g transform="rotate(-45)"><path transform="translate(${f2(-s / 2)} ${f2(-s / 2)})" d="${oDayPath(s, { r: 0.5 })}" fill="${fill}"${stroke(st)}></path></g><path transform="scale(${f2(k)}) translate(-50 -50.5)" d="${HEART}" fill="${heartFill}"></path></g>`,
  };
}
const svg = o => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}" width="${o.w}" height="${o.h}">${o.body}</svg>`;
const ESPST = { color: C.esp, w: 6 };
const files = {
  'O-noi-Dat-Nung': tile(400, 280, C.terra, { r: 0.24 }),
  'O-noi-Kem-vien-Nau': tile(400, 280, C.cream, { r: 0.24, st: ESPST }),
  'O-noi-vuong-Dat-Nung': tile(300, 300, C.terra),
  'O-ghim-Dat-Nung': pin(240, C.terra, C.cream),
  'O-ghim-Dat-Nung-vien-Nau': pin(240, C.terra, C.cream, { st: ESPST }),
  'O-ghim-Kem-vien-Nau': pin(240, C.cream, C.terra, { st: ESPST }),
  'O-chi-Kem-vien-Nau': tile(420, 220, C.cream, { r: 0.22, st: ESPST }),
  'O-chi-Dat-Nung': tile(420, 220, C.terra, { r: 0.22 }),
  'O-chi-Vang-Bo-vien-Nau': tile(420, 220, C.butter, { r: 0.22, st: ESPST }),
};

const inl = (o, w) => `<svg width="${w}" viewBox="0 0 ${o.w} ${o.h}" style="display:block">${o.body}</svg>`;
const over = (o, w, html) => `<div style="position:relative;width:${w}px">${inl(o, w)}<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${html}</div></div>`;
const card = (title, sub, body) => `<div style="background:#fff;border:2px solid #E8D5B5;border-radius:22px;padding:28px 30px;display:flex;flex-direction:column;gap:14px"><div style="font-family:'Baloo 2';font-weight:800;font-size:34px;line-height:1">${title}</div><div style="font-size:17px;line-height:1.5;color:${C.muted}">${sub}</div><div style="display:flex;gap:28px;align-items:flex-end;flex-wrap:wrap;margin-top:8px">${body}</div></div>`;
const cap = t => `<div style="font-size:14px;color:${C.muted};margin-top:8px;text-align:center">${t}</div>`;
const col = (x, t) => `<div>${x}${cap(t)}</div>`;
const B = (t, size, color) => `<div style="font-family:'Baloo 2';font-weight:800;font-size:${size}px;line-height:1;color:${color}">${t}</div>`;
const H = (t, size, color) => `<div style="font-family:'Patrick Hand';font-size:${size}px;line-height:1.1;color:${color}">${t}</div>`;
const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&family=Patrick+Hand&display=swap"><style>body{margin:0;background:${C.cream};color:${C.esp};font-family:'Be Vietnam Pro',sans-serif}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:64px 70px">`
  + `<div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:${C.terraD}">HỌA TIẾT · BẢN 2</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1.05;margin-top:10px">Ô đây: một ô, ba dáng</div>`
  + `<div style="font-size:21px;color:${C.muted};margin-top:12px;max-width:1500px">Ô đây là chính ô trái tim của logo, một góc ngoài kéo nhọn lại. Bo góc 20% cạnh như ô logo, góc nhọn bo 3%. Góc nhọn luôn chĩa về phía người hay thứ đang được nói tới.</div>`
  + `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px;margin-top:40px">`
  + card('Ô nói', 'Đứng thẳng, góc nhọn là đuôi bóng nói. Dùng cho lời đáp, lời chào, bài đăng.', col(over(files['O-noi-Dat-Nung'], 250, B('Xô đây!', 54, C.cream)), 'Đất Nung, chữ Kem đậm từ 24 px') + col(over(files['O-noi-Kem-vien-Nau'], 210, H('Món của bạn', 26, C.esp) + B('đây!', 40, C.terraD)), 'Kem viền Nâu'))
  + card('Ô ghim', 'Xoay 45°, bo tròn hết cỡ, trái tim ở giữa. Dùng cho bản đồ, cửa kính, số bàn, túi.', col(inl(files['O-ghim-Dat-Nung'], 170), 'Đất Nung') + col(inl(files['O-ghim-Dat-Nung-vien-Nau'], 150), 'viền Nâu khi đặt trên hình vẽ') + col(inl(files['O-ghim-Kem-vien-Nau'], 120), 'Kem viền Nâu'))
  + card('Ô chỉ', 'Ô ngang viền Nâu, góc nhọn chĩa vào món hay người. Dùng cho tem tên, nhãn giá, thẻ tên.', col(over(files['O-chi-Kem-vien-Nau'], 230, H('của Lan', 40, C.terraD) + H('đây', 30, C.esp)), 'tem tên trên ly') + col(over(files['O-chi-Dat-Nung'], 200, B('Em Linh', 30, C.cream) + B('đây!', 34, C.cream)), 'thẻ tên'))
  + `</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 60px;margin-top:36px;font-size:19px;line-height:1.5">`
  + ['Màu Đất Nung, hoặc Kem viền Nâu. Mỗi bố cục chỉ một ô đây.', 'Góc nhọn luôn chĩa về phía người hay thứ đang được nói tới.', 'Chữ Kem trên ô Đất Nung chỉ dùng nét đậm từ 24 px; chữ nhỏ hơn đặt trên Đất Nung đậm #B44C37.', 'Không thêm mắt, tai, tay. Không biến thành hình khác. Linh vật không cầm, không đội, không đứng trong ô đây.', 'Ghim trái tim không thay ảnh đại diện: ảnh đại diện luôn là bốn ô.', 'Họa tiết lặp của bản 1 (sao, sóng, chữ z) vẫn dùng cho giấy gói.'].map(t => `<div style="display:flex;gap:12px"><span style="flex-shrink:0;width:12px;height:12px;border-radius:4px;background:${C.terra};margin-top:9px"></span>${t}</div>`).join('')
  + `</div></div></body></html>`;

(async () => {
  fs.mkdirSync(`${OUT}/PNG`, { recursive: true });
  fs.mkdirSync(`${OUT}/SVG`, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const pg = await b.newPage();
  for (const [name, o] of Object.entries(files)) {
    const s = svg(o);
    fs.writeFileSync(`${OUT}/SVG/${name}.svg`, s);
    const sc = 1600 / Math.max(o.w, o.h), W = Math.round(o.w * sc), Hh = Math.round(o.h * sc);
    await pg.setViewport({ width: W, height: Hh, deviceScaleFactor: 1 });
    await pg.setContent(`<html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${s.replace(/width="[\d.]+" height="[\d.]+"/, `width="${W}" height="${Hh}"`)}</body></html>`);
    await pg.screenshot({ path: `${OUT}/PNG/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: Hh } });
  }
  const tmp = `${OUT}/_sheet.html`; fs.writeFileSync(tmp, sheet);
  await pg.setViewport({ width: 2000, height: 900 });
  await pg.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}/Xem-truoc-o-day.jpg`, type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp); await b.close();
  console.log(Object.keys(files).length, 'dáng ô đây + ảnh xem trước →', OUT);
})();
module.exports = { oDayPath, HEART };
