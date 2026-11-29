// Biển Xofa đã in: dán đè để thành logo Xô Đây, không in lại cả biển.
// 4 miếng dán từng ô (X, O, trái tim, ly cà phê) + 1 tấm chữ “xô đây” che chữ Xofa và dòng tiếng Anh.
// Ghi file in vào 02-bo-file-thuong-hieu/5-Dan-de-bien-Xofa/. Chạy từ thư mục gốc của kho.
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const puppeteer = require('puppeteer-core');
const grid = require('./grid-mark.js');
const ROOT = process.cwd();
const OUT = `${ROOT}/02-bo-file-thuong-hieu/5-Dan-de-bien-Xofa`;
// Baloo 2 ExtraBold đủ bộ: bản latin của web không có chữ đ
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-ExtraBold.ttf'));
const ESP = '#2B1D16', CREAM = '#F6EEDF', TERRA = '#C8553D', TD = '#B44C37', BUTTER = '#F2C14E', MUTED = '#6A5A4F', LINE = '#E6D8C0';
const BLEED = 3;                 // tràn viền 3% cạnh ô, để không lộ màu đồng cũ ở mép
const NAMES = ['X', 'O', 'tim', 'ly'];
const SIGN = { 'nen-sang': { bg: '#F5EEE2', scheme: 'mau' }, 'nen-toi': { bg: '#241B13', scheme: 'nen-toi' } };

// chữ “xô đây” đã thành nét (một dòng, như logo; từ 29/11/2026, trước đó “xô”)
const wm = (() => { const g = F.stringToGlyphs('xô đây'); let x = 0; const p = new ot.Path(); g.forEach((gl, i) => { p.extend(gl.getPath(x, 0, 200)); x += gl.advanceWidth * 200 / F.unitsPerEm - 4 + (i < g.length - 1 ? F.getKerningValue(gl, g[i + 1]) * 200 / F.unitsPerEm : 0); }); const b = p.getBoundingBox(); return { d: p.toPathData(2), x0: b.x1, y0: b.y1, w: b.x2 - b.x1, h: b.y2 - b.y1 }; })();

// tấm chữ: rộng 2,7 lần, cao 0,95 lần chiều cao khối 4 ô (đủ che chữ Xofa + vạch + dòng tiếng Anh)
const PW = 572, PH = 200;
function plate(kind) {
  const dark = kind === 'nen-toi';
  const bg = dark ? ESP : CREAM, ink = dark ? CREAM : ESP, accent = dark ? BUTTER : TD;
  const k = 84 / wm.h, wx = 34 - wm.x0 * k, wy = 30 - wm.y0 * k; // chữ đ và y làm khối chữ cao hơn “xô”: thu nhỏ để còn chỗ cho câu chào bên phải
  return `<rect x="0" y="0" width="${PW}" height="${PH}" rx="14" fill="${bg}"></rect>`
    + `<rect x="9" y="9" width="${PW - 18}" height="${PH - 18}" rx="9" fill="none" stroke="${ink}" stroke-width="3"></rect>`
    + `<g transform="translate(${wx.toFixed(1)} ${wy.toFixed(1)}) scale(${k.toFixed(4)})"><path fill="${ink}" d="${wm.d}"></path></g>`
    + `<text x="${PW - 36}" y="66" text-anchor="end" font-family="Patrick Hand, cursive" font-size="27" fill="${accent}">Ghé vào. Ngồi xuống.</text>`
    + `<text x="${PW - 36}" y="98" text-anchor="end" font-family="Patrick Hand, cursive" font-size="27" fill="${accent}">Có em lo.</text>`
    + `<path d="M34,138 H${PW - 34}" stroke="${ink}" stroke-width="2" opacity="0.5"></path>`
    + `<text x="${PW / 2}" y="168" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="15.5" letter-spacing="1.6" fill="${ink}">[TÊN HỘ KINH DOANH] · 93 MARINA, ECOPARK · [SĐT]</text>`;
}
const cellSvg = (i, kind, w) => `<svg ${w ? `width="${w}" height="${w}" ` : 'xmlns="http://www.w3.org/2000/svg" width="106" height="106" '}viewBox="${-BLEED} ${-BLEED} ${100 + 2 * BLEED} ${100 + 2 * BLEED}">${grid.cell(i, SIGN[kind].scheme, BLEED)}</svg>`;
const plateSvg = (kind, w) => `<svg ${w ? `width="${w}" ` : `xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" `}viewBox="0 0 ${PW} ${PH}">${plate(kind)}</svg>`;
// mô phỏng biển sau khi dán: khối 4 ô (miếng dán) + tấm chữ, trên màu nền biển cũ
function after(kind, w) {
  const G = 212, gap = 34, pad = 40, W = pad * 2 + G + gap + PW, H = pad * 2 + G;
  const cells = [[0, 0], [112, 0], [0, 112], [112, 112]].map(([x, y], i) => `<g transform="translate(${pad + x} ${pad + y})">${grid.cell(i, SIGN[kind].scheme, BLEED)}</g>`).join('');
  return `<svg width="${w}" viewBox="0 0 ${W} ${H}" style="display:block;border-radius:16px;background:${SIGN[kind].bg}">${cells}<g transform="translate(${pad + G + gap} ${pad + (G - PH) / 2})">${plate(kind)}</g></svg>`;
}

const SO = path.join(ROOT, '05-luu-tru/So-sanh-logo-Xofa-XoNgo-Xoem.jpg').split(path.sep).join('/');
const before = top => `<div style="width:640px;height:222px;overflow:hidden;border-radius:16px;position:relative"><img src="file:///${SO}" style="position:absolute;width:2640px;left:-${Math.round(370 * 1.32)}px;top:-${Math.round(top * 1.32)}px"></div>`;
const arrow = `<div style="font-family:'Baloo 2';font-weight:800;font-size:54px;color:${TD};padding:0 18px">→</div>`;
const part = (svg, label, sub) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div style="padding:10px;border:2px dashed #C9A27A;border-radius:14px;background:#fff">${svg}</div><div style="font-family:'Baloo 2';font-weight:800;font-size:20px">${label}</div><div style="font-size:14px;color:${MUTED};max-width:190px;line-height:1.4">${sub}</div></div>`;
const parts = kind => `<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap">`
  + part(cellSvg(0, kind, 120), 'Miếng 1 · X', 'Dán lên ô X')
  + part(cellSvg(1, kind, 120), 'Miếng 2 · O', 'Dán lên ô O')
  + part(cellSvg(2, kind, 120), 'Miếng 3 · tim', 'Dán lên ô F')
  + part(cellSvg(3, kind, 120), 'Miếng 4 · ly', 'Dán lên ô A')
  + part(plateSvg(kind, 520), 'Miếng 5 · tấm chữ', 'Che chữ Xofa, vạch và dòng tiếng Anh') + `</div>`;
const step = (n, t, d) => `<div style="display:flex;gap:14px"><div style="flex-shrink:0;width:40px;height:40px;border-radius:50%;background:${TD};color:#fff;font-family:'Baloo 2';font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center">${n}</div><div><div style="font-weight:700;font-size:19px">${t}</div><div style="font-size:16px;color:${MUTED};line-height:1.5;margin-top:2px">${d}</div></div></div>`;
const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&family=Patrick+Hand&display=swap"><style>body{margin:0;background:#F1E9DA;color:${ESP};font-family:'Be Vietnam Pro',sans-serif}h2{font-family:'Baloo 2';font-weight:800;font-size:32px;margin:0 0 16px}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:64px 70px">`
  + `<div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:${TD}">BIỂN XOFA ĐÃ IN · DÁN ĐÈ, KHÔNG IN LẠI</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1.05;margin-top:10px">Đổi biển Xofa thành Xô Đây bằng 5 miếng dán</div>`
  + `<div style="font-size:21px;color:${MUTED};margin-top:12px;max-width:1500px">Khung 4 ô của biển cũ giữ nguyên chỗ. Dán 4 miếng lên 4 ô để ra logo mới X O / trái tim + ly cà phê, rồi dán một tấm chữ “xô đây” che chữ Xofa và dòng “SLOW COFFEE · COMFY SEATS”. Dòng tiếng Anh đổi thành dòng tên hộ kinh doanh, địa chỉ, số điện thoại mà biển hiệu phải có.</div>`
  + `<div style="display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:10px 0;margin-top:40px">`
  + `<div><div style="font-weight:700;color:${MUTED};margin-bottom:8px">Biển nền sáng · trước</div>${before(342)}</div>${arrow}<div><div style="font-weight:700;color:${MUTED};margin-bottom:8px">Sau khi dán</div>${after('nen-sang', 820)}</div>`
  + `<div><div style="font-weight:700;color:${MUTED};margin:18px 0 8px">Biển nền tối · trước</div>${before(637)}</div>${arrow}<div><div style="font-weight:700;color:${MUTED};margin:18px 0 8px">Sau khi dán</div>${after('nen-toi', 820)}</div></div>`
  + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:48px"><div><h2>Cần in · biển nền sáng</h2>${parts('nen-sang')}</div><div><h2>Cần in · biển nền tối</h2>${parts('nen-toi')}</div></div>`
  + `<h2 style="margin-top:48px">Cách làm</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:22px 48px">`
  + step(1, 'Đo biển', 'Đo cạnh một ô vuông (gọi là a) và khoảng chữ Xofa + dòng tiếng Anh. Gửi ảnh chụp thẳng biển và hai số đo để chốt cỡ file.')
  + step(2, 'Cỡ miếng dán', 'Mỗi miếng ô in cạnh a + 6% (đã có tràn viền trong file), bo góc nhỏ hơn góc ô in sẵn một chút để mép màu đồng cũ không lộ ra. Tấm chữ phủ kín vùng chữ cũ, thừa mỗi bên ít nhất 1 cm.')
  + step(3, 'Vật liệu', 'Decal PVC in UV, cán màng mờ chống nắng. Biển hộp đèn thì dùng decal mờ đục cho ô và tấm chữ, để đèn không xuyên thấy chữ cũ phía sau.')
  + step(4, 'Dán', 'Lau sạch, dán ướt (nước pha chút xà phòng) để chỉnh vị trí, gạt bọt khí từ giữa ra. Dán ô X trước làm mốc, rồi O, tim, ly, cuối cùng là tấm chữ.')
  + step(5, 'Trước khi in tấm chữ', 'Điền tên hộ kinh doanh đúng giấy đăng ký và số điện thoại vào dòng dưới cùng. Chữ “xô đây” đã thành nét; câu chào và dòng pháp lý để dạng sửa được, nên nhà in cần cài phông Be Vietnam Pro và Patrick Hand (miễn phí trên Google Fonts).')
  + step(6, 'Nếu muốn rẻ hơn nữa', 'Chỉ dán miếng 3 (tim) và miếng 4 (ly) lên ô F và A, giữ ô X, O cũ. Khi đó ô O vẫn màu đồng của Xofa, không cùng màu Đất Nung với logo mới.')
  + `</div></div></body></html>`;

(async () => {
  fs.mkdirSync(`${OUT}/PNG`, { recursive: true });
  const files = {};
  for (const kind of Object.keys(SIGN)) {
    NAMES.forEach((n, i) => { files[`Mieng-${i + 1}-${n}-${kind}`] = cellSvg(i, kind); });
    files[`Mieng-5-tam-chu-xo-day-${kind}`] = plateSvg(kind);
  }
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage();
  const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@700&family=Patrick+Hand&display=swap">';
  for (const [name, s] of Object.entries(files)) {
    fs.writeFileSync(`${OUT}/${name}.svg`, s);
    const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/).map(Number);
    const sc = 2000 / Math.max(w, h), W = Math.round(w * sc), H = Math.round(h * sc);
    await pg.setViewport({ width: W, height: H });
    await pg.setContent(`<html><head>${FONTS}<style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${s.replace(/width="\d+" height="\d+"/, `width="${W}" height="${H}"`)}</body></html>`, { waitUntil: 'load', timeout: 90000 });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: `${OUT}/PNG/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  }
  const tmp = `${OUT}/_sheet.html`; fs.writeFileSync(tmp, sheet);
  await pg.setViewport({ width: 2000, height: 1200 });
  await pg.goto('file:///' + tmp.split(path.sep).join('/'), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}/Huong-dan-dan-de-bien-Xofa.jpg`, type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp); await b.close();
  console.log(Object.keys(files).length, 'file dán + hướng dẫn →', OUT);
})();
