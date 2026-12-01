// Bộ miếng dán biển Xô Đây: 4 miếng dán từng ô (X, O, trái tim, ly cà phê) cho biển hộp + 1 tấm chữ “xô đây”
// cho biển ngang (kèm dòng tên hộ kinh doanh, địa chỉ, số điện thoại). Miếng nào bạc màu thì in lại riêng miếng đó.
// Bản 2 (29/11/2026, logo A2 “Ô đây”): miếng trái tim nhọn góc dưới trái (decal phẳng), tấm chữ dùng chữ đã chỉnh
// của wordmark.js, thêm miếng 6 (decal cửa kính “Xô đây! mời bạn vào”) và miếng 7 (tem chào, dán 4–6 tuần đầu).
// Ghi file in và ảnh hướng dẫn vào 02-bo-file-thuong-hieu/5-Mieng-dan-bien/. Chạy từ thư mục gốc của kho.
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const puppeteer = require('puppeteer-core');
const grid = require('./grid-mark.js');
const W = require('./wordmark.js');
const { oDayPath, HEART } = require('./motif-shapes.js');
const ROOT = process.cwd();
const OUT = `${ROOT}/02-bo-file-thuong-hieu/5-Mieng-dan-bien`;
// Baloo 2 ExtraBold đủ bộ: bản latin của web không có chữ đ
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-ExtraBold.ttf'));
const ESP = '#2B1D16', CREAM = '#F6EEDF', TERRA = '#C8553D', TD = '#B44C37', BUTTER = '#F2C14E', MUTED = '#6A5A4F', LINE = '#E6D8C0';
const BLEED = 3;                 // tràn viền 3% cạnh ô, để mép ô trên biển không lộ ra
const NAMES = ['X', 'O', 'tim', 'ly'];
const SIGN = { 'nen-sang': { bg: '#F5EEE2', scheme: 'mau' }, 'nen-toi': { bg: '#241B13', scheme: 'nen-toi' } };

// chữ “xô đây” đã thành nét, bản chữ chuẩn của logo A2 (wordmark.js)

// tấm chữ: rộng 2,7 lần, cao 0,95 lần chiều cao khối 4 ô (phủ kín biển ngang: chữ, vạch, dòng pháp lý)
const PW = 572, PH = 200;
function plate(kind) {
  const dark = kind === 'nen-toi';
  const bg = dark ? ESP : CREAM, ink = dark ? CREAM : ESP, accent = dark ? BUTTER : TD;
  const t = W.wordmark(92, { x: 32, y: 100 }); // chữ đ và y làm khối chữ cao hơn “xô”: cỡ 92 để còn chỗ cho câu chào bên phải
  return `<rect x="0" y="0" width="${PW}" height="${PH}" rx="14" fill="${bg}"></rect>`
    + `<rect x="9" y="9" width="${PW - 18}" height="${PH - 18}" rx="9" fill="none" stroke="${ink}" stroke-width="3"></rect>`
    + W.wordPaths(t, ink)
    + `<text x="${PW - 36}" y="66" text-anchor="end" font-family="Patrick Hand, cursive" font-size="27" fill="${accent}">Ghé vào. Ngồi xuống.</text>`
    + `<text x="${PW - 36}" y="98" text-anchor="end" font-family="Patrick Hand, cursive" font-size="27" fill="${accent}">Có em lo.</text>`
    + `<path d="M34,138 H${PW - 34}" stroke="${ink}" stroke-width="2" opacity="0.5"></path>`
    + `<text x="${PW / 2}" y="168" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="15.5" letter-spacing="1.6" fill="${ink}">[TÊN HỘ KINH DOANH] · 93 MARINA, ECOPARK · [SĐT]</text>`;
}
const cellSvg = (i, kind, w) => `<svg ${w ? `width="${w}" height="${w}" ` : 'xmlns="http://www.w3.org/2000/svg" width="106" height="106" '}viewBox="${-BLEED} ${-BLEED} ${100 + 2 * BLEED} ${100 + 2 * BLEED}">${grid.cell(i, SIGN[kind].scheme, BLEED)}</svg>`;
// miếng 6: decal cửa kính, ghim trái tim + “Xô đây!” + “mời bạn vào” và giờ mở cửa. Dán ngang tầm mắt.
const DW = 520, DH = 230;
function door(kind) {
  const dark = kind === 'nen-toi', ink = dark ? CREAM : ESP, sub = dark ? BUTTER : TD;
  const s = 104, d = s * Math.SQRT2, cx = 26 + d / 2, k = (s * 0.58) / 50;
  const t = F.getPath('Xô đây!', 0, 0, 84), bb = t.getBoundingBox();
  return `<g transform="translate(${cx} ${(DH - d) / 2 + d / 2})"><g transform="rotate(-45)"><path transform="translate(${-s / 2} ${-s / 2})" d="${oDayPath(s, { r: 0.5 })}" fill="${TERRA}"></path></g><path transform="scale(${k.toFixed(3)}) translate(-50 -50.5)" d="${HEART}" fill="${CREAM}"></path></g>`
    + `<path transform="translate(${(200 - bb.x1).toFixed(1)} 112)" fill="${ink}" d="${t.toPathData(2)}"></path>`
    + `<text x="202" y="160" font-family="Patrick Hand, cursive" font-size="36" fill="${sub}">mời bạn vào</text>`
    + `<text x="202" y="196" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="20" letter-spacing="1" fill="${ink}">07:00–23:00 MỖI NGÀY</text>`;
}
const doorSvg = (kind, w) => `<svg ${w ? `width="${w}" ` : `xmlns="http://www.w3.org/2000/svg" width="${DW}" height="${DH}" `}viewBox="0 0 ${DW} ${DH}">${door(kind)}</svg>`;
// miếng 7: tem chào “Chào bạn, em là Xô Đây. Bạn gọi, Xô đây!”, ô nói màu Đất Nung đậm (chữ nhỏ màu Kem cần nền #B44C37).
// Dán 4–6 tuần đầu rồi gỡ.
const RW = 520, RH = 230;
function greeting() {
  const t = F.getPath('Xô đây!', 0, 0, 78), bb = t.getBoundingBox();
  return `<path d="${oDayPath(RW, { h: RH, r: 0.22 })}" fill="${TD}"></path>`
    + `<text x="${RW / 2}" y="62" text-anchor="middle" font-family="Patrick Hand, cursive" font-size="40" fill="${CREAM}">Chào bạn, em là Xô Đây.</text>`
    + `<text x="${RW / 2}" y="108" text-anchor="middle" font-family="Patrick Hand, cursive" font-size="40" fill="${CREAM}">Bạn gọi,</text>`
    + `<path transform="translate(${((RW - (bb.x2 - bb.x1)) / 2 - bb.x1).toFixed(1)} 190)" fill="${CREAM}" d="${t.toPathData(2)}"></path>`;
}
const greetingSvg = w => `<svg ${w ? `width="${w}" ` : `xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${RH}" `}viewBox="0 0 ${RW} ${RH}">${greeting()}</svg>`;
const plateSvg = (kind, w) => `<svg ${w ? `width="${w}" ` : `xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" `}viewBox="0 0 ${PW} ${PH}">${plate(kind)}</svg>`;
// mô phỏng biển sau khi dán: khối 4 ô (miếng dán) + tấm chữ, trên màu nền biển
function after(kind, w) {
  const G = 212, gap = 34, pad = 40, W = pad * 2 + G + gap + PW, H = pad * 2 + G;
  const cells = [[0, 0], [112, 0], [0, 112], [112, 112]].map(([x, y], i) => `<g transform="translate(${pad + x} ${pad + y})">${grid.cell(i, SIGN[kind].scheme, BLEED)}</g>`).join('');
  return `<svg width="${w}" viewBox="0 0 ${W} ${H}" style="display:block;border-radius:16px;background:${SIGN[kind].bg}">${cells}<g transform="translate(${pad + G + gap} ${pad + (G - PH) / 2})">${plate(kind)}</g></svg>`;
}

const part = (svg, label, sub) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div style="padding:10px;border:2px dashed #C9A27A;border-radius:14px;background:#fff">${svg}</div><div style="font-family:'Baloo 2';font-weight:800;font-size:20px">${label}</div><div style="font-size:14px;color:${MUTED};max-width:190px;line-height:1.4">${sub}</div></div>`;
const parts = kind => `<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap">`
  + part(cellSvg(0, kind, 120), 'Miếng 1 · X', 'Ô trên, bên trái')
  + part(cellSvg(1, kind, 120), 'Miếng 2 · O', 'Ô trên, bên phải')
  + part(cellSvg(2, kind, 120), 'Miếng 3 · tim', 'Ô dưới, bên trái. Góc dưới trái nhọn')
  + part(cellSvg(3, kind, 120), 'Miếng 4 · ly', 'Ô dưới, bên phải')
  + part(plateSvg(kind, 430), 'Miếng 5 · tấm chữ', 'Phủ kín biển ngang cạnh bốn ô') + `</div>`;
const extras = `<div style="display:flex;gap:26px;align-items:flex-start;flex-wrap:wrap">`
  + part(`<div style="background:#EEF3EC;border-radius:8px;padding:8px">${doorSvg('nen-sang', 400)}</div>`, 'Miếng 6 · decal cửa kính', 'Kính sáng: chữ Nâu. Dán ngang tầm mắt, cạnh tay nắm cửa')
  + part(`<div style="background:#2B1D16;border-radius:8px;padding:8px">${doorSvg('nen-toi', 400)}</div>`, 'Miếng 6 · bản cho kính tối', 'Kính tối hoặc phía sau là tường tối: chữ Kem')
  + part(greetingSvg(400), 'Miếng 7 · tem chào', 'Dán cạnh cửa hoặc ở quầy 4–6 tuần đầu, rồi gỡ') + `</div>`;
const step = (n, t, d) => `<div style="display:flex;gap:14px"><div style="flex-shrink:0;width:40px;height:40px;border-radius:50%;background:${TD};color:#fff;font-family:'Baloo 2';font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center">${n}</div><div><div style="font-weight:700;font-size:19px">${t}</div><div style="font-size:16px;color:${MUTED};line-height:1.5;margin-top:2px">${d}</div></div></div>`;
const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&family=Patrick+Hand&display=swap"><style>body{margin:0;background:#F1E9DA;color:${ESP};font-family:'Be Vietnam Pro',sans-serif}h2{font-family:'Baloo 2';font-weight:800;font-size:32px;margin:0 0 16px}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:64px 70px">`
  + `<div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:${TD}">BIỂN XÔ ĐÂY · BỘ MIẾNG DÁN · 7 MIẾNG</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1.05;margin-top:10px">Biển nói “Xô đây!”</div>`
  + `<div style="font-size:21px;color:${MUTED};margin-top:12px;max-width:1500px">Bốn ô dán lên biển hộp thành logo X O / trái tim + ly cà phê, tấm chữ “xô đây” dán lên biển ngang. Dòng dưới tấm chữ là tên hộ kinh doanh, địa chỉ, số điện thoại mà biển hiệu phải có. Miếng nào bạc màu thì in lại riêng miếng đó, không phải làm lại cả biển. Thêm hai miếng: decal cửa kính “Xô đây! mời bạn vào” và tem chào “Bạn gọi, Xô đây!”.</div>`
  + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px">`
  + `<div><div style="font-weight:700;color:${MUTED};margin-bottom:8px">Biển nền sáng · sau khi dán</div>${after('nen-sang', 880)}</div>`
  + `<div><div style="font-weight:700;color:${MUTED};margin-bottom:8px">Biển nền tối · sau khi dán</div>${after('nen-toi', 880)}</div></div>`
  + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:48px"><div><h2>Cần in · biển nền sáng</h2>${parts('nen-sang')}</div><div><h2>Cần in · biển nền tối</h2>${parts('nen-toi')}</div></div>`
  + `<h2 style="margin-top:48px">Cửa kính và tem chào</h2>${extras}`
  + `<h2 style="margin-top:48px">Cách làm</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:22px 48px">`
  + step(1, 'Đo biển', 'Đo cạnh một ô vuông trên biển hộp (gọi là a) và vùng dán tấm chữ trên biển ngang. Gửi ảnh chụp thẳng biển và hai số đo để chốt cỡ file.')
  + step(2, 'Cỡ miếng dán', 'Mỗi miếng ô in cạnh a + 6% (đã có tràn viền trong file), bo góc nhỏ hơn góc ô trên biển một chút để mép ô không lộ ra. Tấm chữ phủ kín biển ngang, thừa mỗi bên ít nhất 1 cm.')
  + step(3, 'Vật liệu', 'Decal PVC in UV, cán màng mờ chống nắng. Biển hộp đèn thì dùng decal mờ đục cho ô và tấm chữ, để đèn không xuyên thấy mặt biển phía sau.')
  + step(4, 'Dán', 'Lau sạch, dán ướt (nước pha chút xà phòng) để chỉnh vị trí, gạt bọt khí từ giữa ra. Dán ô X trước làm mốc, rồi O, tim, ly, cuối cùng là tấm chữ. Miếng tim: góc nhọn nằm ở dưới, bên trái.')
  + step(5, 'Trước khi in tấm chữ', 'Điền tên hộ kinh doanh đúng giấy đăng ký và số điện thoại vào dòng dưới cùng. Chữ “xô đây” và “Xô đây!” đã thành nét; câu chào, “mời bạn vào”, giờ mở cửa và dòng pháp lý để dạng sửa được, nên nhà in cần cài phông Be Vietnam Pro và Patrick Hand (miễn phí trên Google Fonts).')
  + step(6, 'Miếng nào bạc màu', 'In lại riêng miếng đó từ file trong thư mục này, cùng vật liệu, rồi dán đè lên đúng chỗ. Không phải làm lại cả biển.')
  + step(7, 'Góc nhọn của ô trái tim', 'Miếng 3 là decal phẳng nên có góc nhọn như logo. Nếu bốn ô trên biển hộp là khối nổi thì giữ nguyên góc bo của khối, chỉ dán mặt; góc nhọn dùng cho decal phẳng, in ấn và màn hình.')
  + step(8, 'Cùng ngày dán biển', 'Dán decal cửa kính và tem chào, đổi ảnh đại diện, ảnh bìa và ghim bài giới thiệu trên Facebook. Hồ sơ Google Maps mang tên Xô Đây sau khi biển đã dán xong.')
  + `</div></div></body></html>`;

(async () => {
  fs.mkdirSync(`${OUT}/PNG`, { recursive: true });
  const files = {};
  for (const kind of Object.keys(SIGN)) {
    NAMES.forEach((n, i) => { files[`Mieng-${i + 1}-${n}-${kind}`] = cellSvg(i, kind); });
    files[`Mieng-5-tam-chu-xo-day-${kind}`] = plateSvg(kind);
    files[`Mieng-6-decal-cua-kinh-xo-day-${kind}`] = doorSvg(kind);
  }
  files['Mieng-7-tem-chao'] = greetingSvg();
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
  await pg.screenshot({ path: `${OUT}/Huong-dan-mieng-dan-bien.jpg`, type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp); await b.close();
  console.log(Object.keys(files).length, 'file dán + hướng dẫn →', OUT);
})();
