// Bảng chữ XOFA của bộ ly “Chử Đồng Tử & Tiên Dung”: bỏ “FA” còn “XÔ”, 20 cách chỉnh.
// Chạy từ thư mục gốc của kho:
//   node 04-ma-nguon-thiet-ke/scripts-xocafe/logo-xofa-plaque.js [sheet|files|cups|all]   (mặc định: all)
//   sheet → trang so sánh 20 bản
//   files → file in SVG/PNG cho cả 20 bản, 3 màu, chữ đã chuyển thành nét
//   cups  → ghép từng bản lên ảnh bộ ly (mặt trước, dải tranh) và thẻ truyện
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ot = require('opentype.js');

const ROOT = process.cwd();
const KIT = path.join(ROOT, '02-bo-file-thuong-hieu/6-Bang-chu-XO-bo-ly');
const CUPS = path.join(ROOT, '05-luu-tru/coc-giay-chu-dong-tu');
const CUPS_OUT = path.join(CUPS, 'XO-20-ban');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// Bảng màu bộ ly (theo chú thích trên dải tranh gốc)
const PAL = { lacq: '#17130F', gold: '#CFA650', seal: '#B4442A', ivory: '#F2E8D5', silt: '#8A3A20', esp: '#2B1D16' };
// 3 bản màu của file in
const INKS = [
  { key: 'vang', ink: PAL.gold, bg: PAL.lacq, mono: false, label: 'Vàng nhũ, in trên nền đen sơn mài' },
  { key: 'do-phu-sa', ink: PAL.silt, bg: PAL.ivory, mono: false, label: 'Đỏ phù sa, in trên nền ngà' },
  { key: 'nau-mot-mau', ink: PAL.esp, bg: '#FFFFFF', mono: true, label: 'Một màu nâu, in tem, khắc, đóng dấu' },
];

const W = 360, H = 200, CX = 180, CY = 100;
const FONTS = { 600: 'CormorantGaramond-600.woff', 700: 'CormorantGaramond-700.woff', '500i': 'CormorantGaramond-500i.woff' };
const F = Object.fromEntries(Object.entries(FONTS).map(([k, f]) => [k, ot.loadSync(path.join(__dirname, 'fonts', f))]));

// ---------- trạng thái vẽ ----------
// seal/sealInk: màu ấn đỏ và màu chữ trên ấn; mono: in một màu (chữ trên ấn đục thủng); cup: vẽ để ghép lên ly
const C = { seal: PAL.seal, sealInk: PAL.ivory, mono: false, cup: false };
let uid = 0;
const nid = p => `${p}${(++uid).toString(36)}`;

// ---------- chữ → nét (Cormorant Garamond) ----------
// Giữ đúng cách Chrome dàn chữ: letter-spacing cộng sau mỗi chữ, kể cả chữ cuối.
function glyphRun(s, size, o) {
  const f = F[o.italic ? '500i' : (o.w || 600)], k = size / f.unitsPerEm, ls = o.ls ?? size * 0.28;
  const gs = [...s.normalize('NFC')].map(c => f.charToGlyph(c));
  const adv = gs.map((g, i) => g.advanceWidth * k + (i < gs.length - 1 ? f.getKerningValue(g, gs[i + 1]) * k : 0) + ls);
  return { gs, adv, total: adv.reduce((a, b) => a + b, 0) };
}
function t(s, x, y, size, ink, o = {}) {
  const { gs, adv, total } = glyphRun(s, size, o);
  let cx = o.anchor === 'start' ? x : o.anchor === 'end' ? x - total : x - total / 2, d = '';
  gs.forEach((g, i) => { d += g.getPath(cx, y, size).toPathData(2); cx += adv[i]; });
  return `<path d="${d}" fill="${ink}"></path>`;
}
// chữ chạy vòng tròn: bắt đầu ở 9 giờ, đi theo chiều kim đồng hồ (như textPath)
function ringText(cx, cy, r, s, size, ink) {
  const { gs, adv } = glyphRun(s, size, { ls: 2.4 });
  let pos = 0, out = '';
  gs.forEach((g, i) => {
    const w = adv[i] - 2.4, th = Math.PI + (pos + w / 2) / r;
    const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th), rot = th * 180 / Math.PI + 90;
    out += `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)})" d="${g.getPath(-w / 2, 0, size).toPathData(2)}" fill="${ink}"></path>`;
    pos += adv[i];
  });
  return out;
}

// ---------- nét vẽ dùng chung ----------
const line = (d, ink, w = 1.5) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"></path>`;
const curl = (x, y, ink, dir = 1) => line(`M${x},${y} c${-8 * dir},0 ${-14 * dir},-6 ${-12 * dir},-12 c${2 * dir},-6 ${10 * dir},-6 ${10 * dir},0 c0,4 ${-6 * dir},5 ${-7 * dir},1`, ink, 1.4);
function plaque(x, y, w, h, ink, o = {}) {
  const side = o.side === false || C.cup ? '' : curl(x - 4, y + h / 2 + 6, ink, 1) + line(`M${x - 22},${y + h / 2} h14`, ink, 1.2)
    + line(`M${x + w + 8},${y + h / 2} h14 M${x + w + 30},${y + h / 2 - 5} v10 M${x + w + 25},${y + h / 2} h10`, ink, 1.2);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="${ink}" stroke-width="2"></rect>`
    + `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="1.5" fill="none" stroke="${ink}" stroke-width="1"></rect>` + side;
}
// Khối ấn đỏ: bản màu = nền ấn + nét màu ngà; bản một màu = nền mực, nét đục thủng (mask)
function block(shape, marks, ink) {
  if (!C.mono) return shape(C.seal) + marks(C.sealInk);
  const m = nid('k');
  return `<mask id="${m}">${shape('#FFFFFF')}${marks('#000000')}</mask><g mask="url(#${m})">${shape(ink)}</g>`;
}
const seal = (x, y, s, ink, txt = 'Xô', fs = 0.5) => block(f => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="${f}"></rect>`,
  c => t(txt, x + s / 2, y + s * 0.68, s * fs, c, { w: 700, ls: 0 }), ink);
const starPts = (cx, cy, r1, r2, n = 14) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const sun = (cx, cy, r, ink) => `<polygon points="${starPts(cx, cy, r, r * 0.32)}" fill="${ink}"></polygon><circle cx="${cx}" cy="${cy}" r="${r * 0.16}" fill="none" stroke="${ink}" stroke-width="1"></circle>`;
function drum(cx, cy, r, ink) {
  const dots = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<circle cx="${(cx + r * 0.66 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * 0.66 * Math.sin(a)).toFixed(1)}" r="${(r * 0.05).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="0.9"></circle>`; }).join('');
  const zig = 'M' + Array.from({ length: 49 }, (_, i) => { const a = i * Math.PI / 24, rr = i % 2 ? r * 0.8 : r * 0.86; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' L');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="1.6"></circle><circle cx="${cx}" cy="${cy}" r="${r * 0.92}" fill="none" stroke="${ink}" stroke-width="0.8"></circle>`
    + line(zig, ink, 0.8) + dots + `<circle cx="${cx}" cy="${cy}" r="${r * 0.52}" fill="none" stroke="${ink}" stroke-width="0.8"></circle>` + sun(cx, cy, r * 0.44, ink);
}
// nón lá đặc, các nan nón đục thủng (mask) để in được trên mọi nền
function nonLa(cx, cy, w, ink) {
  const m = nid('n'), hat = f => `<path d="M${cx - w / 2},${cy} Q${cx},${cy - w * 0.62} ${cx + w / 2},${cy} Q${cx},${cy + w * 0.08} ${cx - w / 2},${cy} Z" fill="${f}"></path>`;
  return `<mask id="${m}">${hat('#FFFFFF')}${line(`M${cx - w * 0.28},${cy - w * 0.08} L${cx},${cy - w * 0.34} L${cx + w * 0.28},${cy - w * 0.08}`, '#000000', 0.8)}</mask><g mask="url(#${m})">${hat(ink)}</g>`;
}
const heart = (cx, cy, s, ink, fill = false) => `<path d="M${cx},${cy + s * 0.45} C${cx - s * 0.15},${cy + s * 0.32} ${cx - s * 0.5},${cy + s * 0.1} ${cx - s * 0.5},${cy - s * 0.17} C${cx - s * 0.5},${cy - s * 0.36} ${cx - s * 0.36},${cy - s * 0.48} ${cx - s * 0.2},${cy - s * 0.48} C${cx - s * 0.1},${cy - s * 0.48} ${cx - s * 0.03},${cy - s * 0.42} ${cx},${cy - s * 0.34} C${cx + s * 0.03},${cy - s * 0.42} ${cx + s * 0.1},${cy - s * 0.48} ${cx + s * 0.2},${cy - s * 0.48} C${cx + s * 0.36},${cy - s * 0.48} ${cx + s * 0.5},${cy - s * 0.36} ${cx + s * 0.5},${cy - s * 0.17} C${cx + s * 0.5},${cy + s * 0.1} ${cx + s * 0.15},${cy + s * 0.32} ${cx},${cy + s * 0.45} Z" fill="${fill ? ink : 'none'}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"></path>`;
const cup = (cx, cy, s, ink) => line(`M${cx - s * 0.4},${cy - s * 0.1} h${s * 0.66} v${s * 0.22} a${s * 0.28},${s * 0.28} 0 0 1 ${-s * 0.28},${s * 0.28} h${-s * 0.1} a${s * 0.28},${s * 0.28} 0 0 1 ${-s * 0.28},${-s * 0.28} z M${cx + s * 0.26},${cy} h${s * 0.06} a${s * 0.12},${s * 0.12} 0 0 1 0,${s * 0.24} h${-s * 0.08} M${cx - s * 0.18},${cy - s * 0.24} q${-s * 0.07},${-s * 0.08} 0,${-s * 0.16} q${s * 0.07},${-s * 0.08} 0,${-s * 0.16} M${cx + s * 0.04},${cy - s * 0.24} q${-s * 0.07},${-s * 0.08} 0,${-s * 0.16} q${s * 0.07},${-s * 0.08} 0,${-s * 0.16}`, ink, 1.6);
const waves = (x, y, w, ink, rows = 2) => { let s = ''; for (let r = 0; r < rows; r++) for (let i = 0; i <= w / 20; i++) { const cx = x + i * 20 + (r % 2) * 10, cy = y + r * 8; if (cx > x + w) continue; s += line(`M${cx - 10},${cy + 8} a10,10 0 0 1 20,0 M${cx - 6},${cy + 8} a6,6 0 0 1 12,0`, ink, 0.9); } return s; };
const rules = (cx, cy, half, ink) => line(`M${cx - half - 70},${cy} h52 M${cx + half + 18},${cy} h52`, ink, 1.2) + `<rect x="${cx - half - 14}" y="${cy - 3}" width="6" height="6" transform="rotate(45 ${cx - half - 11} ${cy})" fill="${ink}"></rect><rect x="${cx + half + 8}" y="${cy - 3}" width="6" height="6" transform="rotate(45 ${cx + half + 11} ${cy})" fill="${ink}"></rect>`;

// ---------- 20 phương án ----------
// [tên, lời giải thích, hàm vẽ(ink), bản tự có ấn đỏ (không thêm ấn khi ghép lên ly)]
const V = [
  ['Bỏ FA, giữ khung', 'Đổi thẳng XOFA thành XÔ, khung và hoa văn giữ nguyên. Ít thay đổi nhất.',
    ink => plaque(110, 70, 140, 60, ink) + t('XÔ', CX + 6, 113, 38, ink)],
  ['Thêm dòng “bên sông Hồng”', 'XÔ lớn, dòng nhỏ “BÊN SÔNG HỒNG” bên dưới trong cùng khung, nhắc nơi có sự tích.',
    ink => plaque(100, 58, 160, 84, ink) + t('XÔ', CX + 6, 104, 38, ink) + t('BÊN SÔNG HỒNG', CX + 3, 127, 11, ink, { ls: 3.5 })],
  ['Khung dài, sao hai bên', 'Khung dài như bảng XOFA cũ, hai ngôi sao mặt trống đứng hai bên chữ XÔ.',
    ink => plaque(80, 72, 200, 56, ink) + sun(116, 100, 10, ink) + t('XÔ', CX + 6, 113, 36, ink) + sun(244, 100, 10, ink)],
  ['Ấn đỏ “Xô” ở góc', 'Giữ khung XÔ, thêm ấn đỏ như bản Xô Ngơ. Điểm đỏ dễ nhớ.',
    ink => plaque(110, 70, 140, 60, ink) + t('XÔ', CX + 6, 113, 38, ink) + (C.cup ? '' : seal(256, 44, 22, ink))],
  ['Dấu mũ thành nón lá', 'Dấu mũ trên chữ Ô vẽ thành chiếc nón lá, nhắc chiếc nón thần trong sự tích.',
    ink => plaque(110, 64, 140, 66, ink) + t('X', 155, 117, 40, ink, { ls: 0 }) + t('O', 207, 117, 40, ink, { ls: 0 }) + nonLa(207, 80, 30, ink)],
  ['Chữ O là mặt trống đồng', 'Chữ O thay bằng mặt trống đồng thu nhỏ, có dấu mũ bên trên.',
    ink => plaque(110, 62, 140, 72, ink) + t('X', 152, 117, 42, ink, { ls: 0 }) + drum(210, 101, 17, ink) + line('M201,79 l9,-8 l9,8', ink, 2.2)],
  ['Ngôi sao trong chữ O', 'Chữ O giữ nét chữ, ngôi sao 14 cánh của mặt trống nằm bên trong.',
    ink => plaque(110, 64, 140, 68, ink) + t('X', 153, 116, 42, ink, { ls: 0 }) + t('Ô', 207, 116, 42, ink, { ls: 0 }) + sun(207, 102, 8.5, ink)],
  ['Trái tim giữa hai chữ', 'X ♥ Ô: nối với logo 4 ô “Xô yêu cà phê”.',
    ink => plaque(100, 70, 160, 60, ink) + t('X', 140, 114, 38, ink, { ls: 0 }) + heart(CX, 98, 18, ink, true) + t('Ô', 220, 114, 38, ink, { ls: 0 })],
  ['Ly cà phê sau chữ', 'XÔ kèm ly cà phê nét mảnh, nói rõ là quán cà phê.',
    ink => plaque(100, 66, 160, 64, ink) + t('XÔ', 160, 112, 38, ink) + cup(226, 103, 34, ink)],
  ['“Xô yêu cà phê” dưới khung', 'XÔ trong khung, câu ♥ cà phê viết nghiêng phía dưới.',
    ink => plaque(110, 52, 140, 60, ink) + t('XÔ', CX + 6, 95, 38, ink) + heart(132, 140, 11, ink, true) + t('yêu cà phê', 192, 145, 20, ink, { italic: true, ls: 1 })],
  ['Khung vòm cổng đình', 'Mép trên khung uốn vòm như cổng đình làng. Hợp biển hiệu.',
    ink => line('M118,136 V86 Q118,62 150,58 Q180,44 210,58 Q242,62 242,86 V136 Z', ink, 2) + line('M124,130 V88 Q124,68 152,64 Q180,51 208,64 Q236,68 236,88 V130 Z', ink, 1) + t('XÔ', CX + 6, 116, 38, ink)],
  ['Huy hiệu tròn', 'XÔ trong vòng tròn đôi, chữ vòng quanh. Dùng làm tem, nắp ly.',
    ink => `<circle cx="${CX}" cy="${CY}" r="66" fill="none" stroke="${ink}" stroke-width="2"></circle><circle cx="${CX}" cy="${CY}" r="47" fill="none" stroke="${ink}" stroke-width="1"></circle>` + ringText(CX, CY, 52.5, 'XÔ · ECOPARK · HƯNG YÊN · BÊN SÔNG HỒNG ·', 9.6, ink) + t('XÔ', CX + 5, 114, 36, ink)],
  ['Hoành phi dọc', 'X trên, Ô dưới, như bảng chữ treo cột. Hợp cửa kính, standee.',
    ink => plaque(152, 24, 56, 152, ink, { side: false }) + t('X', CX, 88, 40, ink, { ls: 0 }) + t('Ô', CX, 150, 40, ink, { ls: 0 }) + seal(214, 150, 18, ink), true],
  ['Ấn triện vuông', 'XÔ khắc trắng trên ấn đỏ. In nhỏ vẫn rõ, hợp con dấu, tem niêm phong.',
    ink => block(f => `<rect x="134" y="54" width="92" height="92" rx="6" fill="${f}"></rect>`,
      c => `<rect x="141" y="61" width="78" height="78" rx="3" fill="none" stroke="${c}" stroke-width="1.5"></rect>` + t('X', CX, 98, 34, c, { ls: 0 }) + t('Ô', CX, 133, 34, c, { ls: 0 }), ink), true],
  ['Ấn triện tròn', 'Ấn đỏ tròn, chữ XÔ ngang. Hợp đóng lên túi giấy, hộp quà.',
    ink => block(f => `<circle cx="${CX}" cy="${CY}" r="48" fill="${f}"></circle>`,
      c => `<circle cx="${CX}" cy="${CY}" r="41" fill="none" stroke="${c}" stroke-width="1.5"></circle>` + t('XÔ', CX + 5, 114, 36, c), ink), true],
  ['Cuộn thư', 'XÔ trên dải thư hai đầu cuộn, như tấm bảng mở ra kể chuyện.',
    ink => line('M100,74 h160 v50 h-160 z', ink, 2) + line('M100,74 c-14,0 -14,22 0,22 M100,124 c-14,0 -14,-22 0,-22 M260,74 c14,0 14,22 0,22 M260,124 c14,0 14,-22 0,-22', ink, 1.6) + line('M86,85 c-10,4 -10,20 0,24 M274,85 c10,4 10,20 0,24', ink, 1.2) + t('XÔ', CX + 6, 112, 36, ink)],
  ['Sóng nước dưới chữ', 'XÔ đặt trên sóng sông Hồng, lấy từ hoa văn thân ly.',
    ink => t('XÔ', CX + 6, 98, 46, ink) + (C.cup ? '' : waves(110, 116, 140, ink, 3))],
  ['Trống đồng trên, khung dưới', 'Như mặt trước ly sơn mài: huy hiệu trống ở trên, khung chữ ở dưới.',
    ink => (C.cup ? '' : drum(CX, 66, 42, ink)) + plaque(130, 118, 100, 42, ink, { side: false }) + t('XÔ', CX + 5, 148, 26, ink)],
  ['XÔ giữa hai mặt trống', 'Hai mặt trống nhỏ đứng hai bên chữ XÔ. Hợp biển ngang dài, viền ly.',
    ink => drum(100, CY, 22, ink) + t('XÔ', CX + 6, 114, 40, ink) + drum(260, CY, 22, ink)],
  ['Tối giản, không khung', 'Chỉ còn chữ XÔ và hai vạch ngang. Gọn, hợp in nhỏ trên nắp, ống hút.',
    ink => t('XÔ', CX + 6, 114, 44, ink) + rules(CX, 100, 34, ink)],
];
const num = i => String(i + 1).padStart(2, '0');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileBase = i => `XO-${num(i)}-${slug(V[i][0])}`;
function draw(i, ink, o = {}) {
  Object.assign(C, { seal: PAL.seal, sealInk: PAL.ivory, mono: false, cup: false }, o);
  return V[i][2](ink);
}

const launch = () => puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
const toUrl = p => 'file:///' + p.split(path.sep).join('/');

// ---------- trang so sánh ----------
async function sheet(b) {
  const panel = (i, ink, bg, mono) => `<svg viewBox="32 16 296 168" width="100%" style="display:block;background:${bg};border-radius:12px" aria-hidden="true">${draw(i, ink, { mono })}</svg>`;
  const card = (v, i) => `<div style="background:#FBF6EC;border:1.5px solid #E6D8C0;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px">`
    + panel(i, PAL.gold, PAL.lacq, false)
    + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${panel(i, PAL.silt, PAL.ivory, false)}${panel(i, PAL.esp, '#FFFFFF', true)}</div>`
    + `<div style="display:flex;gap:8px;align-items:baseline"><span style="font-family:'Baloo 2';font-weight:800;font-size:22px;color:#B44C37">${num(i)}</span><span style="font-family:'Baloo 2';font-weight:800;font-size:20px">${v[0]}</span></div>`
    + `<div style="font-size:14.5px;line-height:1.45">${v[1]}</div></div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&display=swap"><style>body{margin:0;background:#EDE5D6;color:#2B1D16;font-family:'Be Vietnam Pro',sans-serif}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:64px 70px">`
    + `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:40px"><div><div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:#B44C37">BẢNG CHỮ XOFA → XÔ · BỘ LY SỰ TÍCH CHỬ ĐỒNG TỬ</div>`
    + `<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1.05;margin-top:10px">Bỏ chữ FA: 20 cách chỉnh</div>`
    + `<div style="font-size:20px;color:#6A5A4F;margin-top:12px;max-width:1150px">Giữ phong cách bộ ly sơn mài: chữ có chân Cormorant, khung viền đôi. Mỗi bản có ba màu: vàng nhũ trên đen sơn mài, đỏ phù sa trên nền ngà, và một màu nâu để in tem (ấn đỏ thành ấn đục chữ). File in của cả 20 bản nằm trong thư mục SVG và PNG.</div></div>`
    + `<div style="flex-shrink:0;text-align:center"><div style="width:380px;height:200px;overflow:hidden;border-radius:14px;position:relative;border:1.5px solid #E6D8C0"><img src="${toUrl(path.join(CUPS, 'XOFA-Main.jpg'))}" style="position:absolute;width:2000px;left:-275px;top:-640px"></div><div style="font-size:15px;font-weight:600;color:#6A5A4F;margin-top:8px">Gốc: bảng chữ XOFA trên ly sơn mài</div></div></div>`
    + `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:40px">${V.map(card).join('')}</div>`
    + `</div></body></html>`;
  fs.mkdirSync(KIT, { recursive: true });
  const tmp = path.join(KIT, 'Xem-truoc-20-bang-chu.html');
  fs.writeFileSync(tmp, html);
  const pg = await b.newPage();
  await pg.setViewport({ width: 2000, height: 1200 });
  await pg.goto(toUrl(tmp), { waitUntil: 'load', timeout: 90000 });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(KIT, 'Xem-truoc-20-bang-chu.jpg'), type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp);
  await pg.close();
  console.log('trang so sánh →', path.relative(ROOT, KIT));
}

// khung bao của từng bản (đo bằng trình duyệt)
async function bboxes(b, list) {
  const pg = await b.newPage();
  await pg.setContent(`<svg id="s" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg>`);
  const out = await pg.evaluate(list => list.map(inner => {
    const s = document.getElementById('s'); s.innerHTML = `<g>${inner}</g>`;
    const r = s.firstChild.getBBox(); return { x: r.x, y: r.y, w: r.width, h: r.height };
  }), list);
  await pg.close();
  return out;
}

// ---------- file in ----------
async function files(b) {
  const svgDir = path.join(KIT, 'SVG'), pngDir = path.join(KIT, 'PNG');
  fs.mkdirSync(svgDir, { recursive: true }); fs.mkdirSync(pngDir, { recursive: true });
  const jobs = [];
  V.forEach((v, i) => INKS.forEach(c => jobs.push({ i, c, inner: draw(i, c.ink, { mono: c.mono }) })));
  const bb = await bboxes(b, jobs.map(j => j.inner));
  const pg = await b.newPage();
  for (const [k, j] of jobs.entries()) {
    const PADU = 4, r = bb[k], vb = [r.x - PADU, r.y - PADU, r.w + 2 * PADU, r.h + 2 * PADU].map(n => +n.toFixed(2));
    const name = `${fileBase(j.i)}-${j.c.key}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${(vb[2] * 4).toFixed(0)}" height="${(vb[3] * 4).toFixed(0)}" role="img" aria-label="Bảng chữ XÔ, bản ${num(j.i)}: ${V[j.i][0]}">${j.inner}</svg>\n`;
    fs.writeFileSync(path.join(svgDir, name + '.svg'), svg);
    const long = 2000, sc = long / Math.max(vb[2], vb[3]), pw = Math.round(vb[2] * sc), ph = Math.round(vb[3] * sc);
    await pg.setViewport({ width: pw, height: ph });
    await pg.setContent(`<body style="margin:0;background:transparent">${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${pw}" height="${ph}"`)}</body>`);
    await pg.screenshot({ path: path.join(pngDir, name + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: pw, height: ph } });
  }
  await pg.close();
  console.log(jobs.length, 'file SVG +', jobs.length, 'file PNG →', path.relative(ROOT, KIT));
}

// ---------- ghép lên ảnh bộ ly ----------
// r: khung bảng XOFA cũ (px), sy: hàng lấy màu nền bên trong khung; seal: ấn “X” cũ, sy: hàng lấy màu nền cho ô ấn
const SHOTS = [
  { src: 'XOFA-Main.jpg', out: 'mat-truoc', slots: [
      { r: [361, 785, 170, 51], sy: 794, seal: [533, 763, 19, 19], ssy: 784 },
      { r: [1439, 736, 205, 62], sy: 746, seal: [1647, 710, 24, 23], ssy: 735 }],
    texts: [
      { box: [100, 82, 600, 36], from: 'XOFA · BỘ SƯU TẬP SỰ TÍCH', to: 'XÔ · BỘ SƯU TẬP SỰ TÍCH', w: 700, align: 'left' },
      { box: [360, 1145, 200, 28], from: 'đồng & chữ XOFA', to: 'đồng & chữ XÔ', w: 400, align: 'center' }] },
  { src: 'XOFA-Wrap.jpg', out: 'dai-tranh', slots: [
      { r: [894, 577, 212, 64], sy: 588, seal: [1109, 550, 24, 24], ssy: 576 },
      { r: [894, 1288, 212, 64], sy: 1298, seal: [1109, 1261, 24, 24], ssy: 1287 }],
    texts: [
      { box: [55, 44, 470, 26], from: 'XOFA · DẢI IN QUANH THÂN CỐC (BẢN PHẲNG)', to: 'XÔ · DẢI IN QUANH THÂN CỐC (BẢN PHẲNG)', w: 700, align: 'left' },
      { box: [870, 208, 260, 20], from: 'Huy hiệu trống đồng · chữ XOFA · dấu son', to: 'Huy hiệu trống đồng · chữ XÔ · dấu son', w: 400, align: 'center', padTop: 1 }] },
];
const STORY = { src: 'XOFA-StoryCard.jpg', out: 'The-truyen-XO.jpg', texts: [
  { box: [300, 405, 1080, 66], from: 'XOFA · BỘ SƯU TẬP SỰ TÍCH', to: 'XÔ · BỘ SƯU TẬP SỰ TÍCH', w: 700, align: 'center' },
  { box: [480, 2100, 720, 70], from: 'XOFA · ECOPARK', to: 'XÔ · ECOPARK', w: 500, align: 'center' }] };

// chạy trong trình duyệt: vá ảnh gốc, vẽ bảng chữ mới, viết lại chữ
async function composer(pg) {
  await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap"></head><body></body></html>`, { waitUntil: 'load', timeout: 90000 });
  await pg.evaluate(() => {
    const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    const rgb = a => `rgb(${a.map(Math.round).join(',')})`;
    const avg = l => [0, 1, 2].map(k => l.reduce((s, p) => s + p[k], 0) / l.length);
    const sat = p => Math.max(...p) - Math.min(...p);
    const pick = l => { const m = Math.max(...l.map(q => q[0])), c = l.filter(q => q[0] >= m * 0.5).map(q => q[1]).sort((a, b) => sat(b) - sat(a)); const p = avg(c.slice(0, Math.max(5, c.length * 0.3 | 0))), m2 = (p[0] + p[1] + p[2]) / 3; return p.map(v => Math.min(255, Math.max(0, m2 + (v - m2) * 1.35))); };
    const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
    window.setup = async (b64, cfg) => {
      const img = await loadImg('data:image/jpeg;base64,' + b64);
      const Wd = img.naturalWidth, Hd = img.naturalHeight, c = document.createElement('canvas');
      c.width = Wd; c.height = Hd; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const D = g.getImageData(0, 0, Wd, Hd).data, px = (x, y) => { const k = (Math.round(y) * Wd + Math.round(x)) * 4; return [D[k], D[k + 1], D[k + 2]]; };
      for (const s of cfg.slots || []) {
        const [x, y, w, h] = s.r;
        const lum = p => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11, cols = [];
        const frame = []; for (let xx = x + 8; xx < x + w - 8; xx++) frame.push(lum(px(xx, y + 1)));
        const dark = frame.reduce((a, b) => a + b, 0) / frame.length > lum(px(x + w / 2, s.sy));
        // màu nền thân ly theo từng cột: lấy các điểm nền ngay phía trên bảng cũ (bỏ nét trang trí), làm mượt
        const bgOf = (xx, y0, y1, r = 0) => { const l = []; for (let yy = y0; yy <= y1; yy++) for (let d = -r; d <= r; d++) l.push(px(xx + d, yy)); const so = [...l].sort((p, q) => lum(p) - lum(q)), p0 = so[Math.floor(so.length * (dark ? 0.2 : 0.8))]; return avg(l.filter(p => dist(p, p0) < 30)); };
        for (let xx = x; xx < x + w; xx++) cols[xx] = bgOf(xx, y - 12, y - 3, 6);
        const sm = []; for (let xx = x; xx < x + w; xx++) { const win = []; for (let d = -8; d <= 8; d++) if (cols[xx + d]) win.push(cols[xx + d]); sm[xx] = avg(win); }
        s.col = x2 => sm[Math.min(Math.max(Math.round(x2), x), x + w - 1)];
        // Vẽ lại phần sóng bị bảng cũ che: hoa văn sóng lặp đều theo chiều ngang (chu kỳ Q),
        // nên lấy điểm ảnh cùng hàng ở bên phải bảng, cách đúng k·Q, rồi bù màu nền theo cột.
        const L = (p, q) => lum(px(p, q)), yb = y + h + 4, diffs = [];
        let best = [1e9, 0];
        for (let lag = 10; lag <= 90; lag++) { let sum = 0, n = 0; for (let yy = yb; yy < yb + 24; yy += 2) for (let xx = x; xx + lag < x + w; xx++) { sum += Math.abs(L(xx, yy) - L(xx + lag, yy)); n++; } diffs[lag] = sum / n; if (diffs[lag] < best[0]) best = [diffs[lag], lag]; }
        let Q = best[1];
        for (let lag = 11; lag < best[1]; lag++) if (diffs[lag] <= best[0] * 1.15 + 0.5 && diffs[lag] <= diffs[lag - 1] && diffs[lag] <= diffs[lag + 1]) { Q = lag; break; }
        const x0s = x + w + 3, srcBg = [];
        for (let xs = x0s; xs < x0s + Q; xs++) srcBg[xs] = bgOf(xs, y + h + 2, y + h + 40);
        // mép trên dải sóng: đi ngược lên từ trong dải, dừng ở hàng đầu tiên trống hẳn trên cả một chu kỳ
        let bandTop = y - 1;
        for (let yy = y + h + 2; yy >= y - 1; yy--) { let ink = false; for (let xs = x0s; xs < x0s + Q && !ink; xs++) ink = dist(px(xs, yy), srcBg[xs]) > 60; if (!ink) { bandTop = yy + 1; break; } }
        const rx0 = x - 1, ry0 = y - 1, rw = w + 2, rh = h + 2, patch = new ImageData(rw, rh);
        for (let xx = rx0; xx < rx0 + rw; xx++) {
          const xs = x0s + ((xx - x0s) % Q + Q) % Q, tgt = s.col(xx), shift = [0, 1, 2].map(k => tgt[k] - srcBg[xs][k]);
          for (let yy = ry0; yy < ry0 + rh; yy++) {
            const p = yy >= bandTop - 1 ? px(xs, yy).map((v, k) => v + shift[k]) : tgt, o = ((yy - ry0) * rw + (xx - rx0)) * 4;
            patch.data[o] = p[0]; patch.data[o + 1] = p[1]; patch.data[o + 2] = p[2]; patch.data[o + 3] = 255;
          }
        }
        s.patch = { data: patch, at: [rx0, ry0], Q, bandTop };
        const cand = [];
        for (let xx = x + 8; xx < x + w - 8; xx++) for (const yy of [y, y + 1, y + 2]) { const p = px(xx, yy); cand.push([dist(p, px(xx, s.sy)), p]); }
        s.ink = rgb(pick(cand));
        const [sx, sy0, sw, sh] = s.seal;
        s.sealFill = rgb(avg([[sx + 2, sy0 + 2], [sx + sw - 3, sy0 + 2], [sx + 2, sy0 + sh - 3], [sx + sw - 3, sy0 + sh - 3]].map(q => px(...q))));
        s.sealBg = x2 => px(x2, s.ssy);
      }
      for (const tx of cfg.texts) {
        const [bx, by, bw, bh] = tx.box, bg = px(bx, by); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const hits = [];
        for (let yy = by; yy < by + bh; yy++) for (let xx = bx; xx < bx + bw; xx++) { const p = px(xx, yy), d = dist(p, bg); if (d > 90) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); hits.push([d, p]); } }
        hits.sort((a, b) => b[0] - a[0]);
        Object.assign(tx, { bg: rgb(bg), ink: rgb(pick(hits)), ink0: [x0, y0, x1 - x0 + 1, y1 - y0 + 1] });
        await document.fonts.load(`${tx.w} 40px "Be Vietnam Pro"`, tx.from + tx.to);
      }
      window.S = { img, Wd, Hd, cfg };
      return (cfg.slots || []).map(s => 'Q=' + s.patch.Q + ' bandTop=' + s.patch.bandTop).concat(cfg.texts.map(t => t.ink0.join(',') + ' ' + t.ink));
    };
    const svgImg = (inner, vb, w, h) => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${w}" height="${h}">${inner}</svg>`));
    // v: { inner, bb, ownSeal } (null = chỉ sửa chữ); sealInner: ấn “Xô” vẽ trong hộp 0..100
    window.compose = async (v, sealInner, q) => {
      const { img, Wd, Hd, cfg } = window.S, c = document.createElement('canvas');
      c.width = Wd; c.height = Hd; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const fillCols = (x0, x1, y, h, colAt) => { for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { g.fillStyle = rgb(colAt(x)); g.fillRect(x, y, 1, h); } };
      if (v) for (const s of cfg.slots) {
        const [x, y, w, h] = s.r, bb = v.bb;
        const [fw, fh] = v.fit || [1, 1.6], k = Math.min(w * fw / bb.w, (h * fh) / bb.h), dw = bb.w * k, dh = bb.h * k;
        const dx = x + (w - dw) / 2, dy = dh > h ? y - 2 : y + (h - dh) / 2;
        g.putImageData(s.patch.data, ...s.patch.at);
        const ink = v.inner.replace(/__INK__/g, s.ink).replace(/__SEAL__/g, s.sealFill).replace(/__SEALINK__/g, rgb(s.col(x + w / 2)));
        const art = await svgImg(ink, [bb.x, bb.y, bb.w, bb.h], dw, dh);
        for (const [sx0, sy1, sw0, sh0] of v.solid || []) fillCols(dx + (sx0 - bb.x) * k, dx + (sx0 + sw0 - bb.x) * k, dy + (sy1 - bb.y) * k, sh0 * k, s.col);
        if (v.back === 'halo') {
          const R = v.halo || 3, o = document.createElement('canvas'); o.width = Math.ceil(dw) + 2 * R + 2; o.height = Math.ceil(dh) + 2 * R + 2;
          const og = o.getContext('2d');
          for (let a = 0; a < 32; a++) for (const r of [R, R * 0.7, R * 0.4]) og.drawImage(art, R + 1 + r * Math.cos(a * Math.PI / 12), R + 1 + r * Math.sin(a * Math.PI / 12), dw, dh);
          const cc = document.createElement('canvas'); cc.width = o.width; cc.height = o.height;
          const cg = cc.getContext('2d');
          for (let xx = 0; xx < o.width; xx++) { cg.fillStyle = rgb(s.col(dx - R - 1 + xx)); cg.fillRect(xx, 0, 1, o.height); }
          cg.globalCompositeOperation = 'destination-in'; cg.drawImage(o, 0, 0);
          g.drawImage(cc, dx - R - 1, dy - R - 1);
        } else {
          g.save();
          if (v.back === 'round') { g.beginPath(); g.arc(dx + dw / 2, dy + dh / 2, Math.min(dw, dh) / 2 + 3, 0, Math.PI * 2); g.clip(); }
          fillCols(dx - 3, dx + dw + 3, dy - 3, dh + 6, s.col);
          g.restore();
        }
        g.drawImage(art, dx, dy, dw, dh);
        const [sx, sy0, sw, sh] = s.seal;
        fillCols(sx - 1, sx + sw, sy0 - 1, sh + 2, s.sealBg);
        if (!v.ownSeal) {
          const si = sealInner.replace(/__SEAL__/g, s.sealFill).replace(/__SEALINK__/g, rgb(s.col(x + w / 2)));
          g.drawImage(await svgImg(si, [0, 0, 100, 100], sw, sh), sx, sy0, sw, sh);
        }
      }
      for (const tx of cfg.texts) {
        const [ix, iy, iw, ih] = tx.ink0, font = n => `${tx.w} ${n}px "Be Vietnam Pro"`;
        const pt = tx.padTop ?? 3; g.fillStyle = tx.bg; g.fillRect(ix - 3, iy - pt, iw + 6, ih + pt + 3);
        g.letterSpacing = '0px'; g.font = font(100);
        // dòng chữ giãn (chữ hoa, letter-spacing lớn): cỡ chữ theo chiều cao, khoảng giãn theo chiều ngang;
        // dòng chú thích thường: không giãn, cỡ chữ theo chiều ngang, canh theo chân chữ
        const m100 = g.measureText(tx.from), track = tx.w >= 700;
        const fsz = track ? 100 * ih / (m100.actualBoundingBoxAscent + m100.actualBoundingBoxDescent) : 100 * iw / (m100.actualBoundingBoxLeft + m100.actualBoundingBoxRight);
        g.font = font(fsz);
        const mf = g.measureText(tx.from), mt = g.measureText(tx.to), n = [...tx.from].length, nt = [...tx.to].length;
        const ls = track ? (iw - (mf.actualBoundingBoxLeft + mf.actualBoundingBoxRight)) / (n - 1) : 0;
        const newW = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight + ls * (nt - 1);
        const left = tx.align === 'center' ? ix + iw / 2 - newW / 2 : ix;
        g.letterSpacing = ls + 'px'; g.fillStyle = tx.ink; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
        g.fillText(tx.to, left + mt.actualBoundingBoxLeft, track ? iy + mf.actualBoundingBoxAscent : iy + ih - mf.actualBoundingBoxDescent);
      }
      return c.toDataURL('image/jpeg', q).split(',')[1];
    };
  });
}

async function cups(b) {
  fs.mkdirSync(CUPS_OUT, { recursive: true });
  const P = { ink: '__INK__' };
  const inner = V.map((v, i) => draw(i, P.ink, { cup: true, seal: '__SEAL__', sealInk: '__SEALINK__' }));
  const bb = await bboxes(b, inner);
  C.seal = '__SEAL__'; C.sealInk = '__SEALINK__'; C.mono = false;
  const sealInner = seal(0, 0, 100, P.ink);
  const pg = await b.newPage();
  await composer(pg);
  for (const shot of SHOTS) {
    const cfg = { slots: shot.slots, texts: shot.texts };
    console.log(shot.src, await pg.evaluate((b64, cfg) => window.setup(b64, cfg), fs.readFileSync(path.join(CUPS, shot.src)).toString('base64'), cfg));
    for (let i = 0; i < V.length; i++) {
      const b64 = await pg.evaluate((v, s) => window.compose(v, s, 0.88), { inner: inner[i], bb: bb[i], ownSeal: !!V[i][3], back: [11, 14].includes(i) ? 'round' : [9, 16, 18, 19].includes(i) ? 'halo' : 'rect', halo: i === 9 ? 5 : 3, solid: i === 9 ? [[109, 51, 142, 62]] : null, fit: i === 16 ? [0.6, 0.95] : null }, sealInner);
      fs.writeFileSync(path.join(CUPS_OUT, `${fileBase(i)}-${shot.out}.jpg`), Buffer.from(b64, 'base64'));
    }
  }
  console.log(STORY.src, await pg.evaluate((b64, cfg) => window.setup(b64, cfg), fs.readFileSync(path.join(CUPS, STORY.src)).toString('base64'), { texts: STORY.texts }));
  fs.writeFileSync(path.join(CUPS_OUT, STORY.out), Buffer.from(await pg.evaluate(() => window.compose(null, '', 0.9)), 'base64'));
  await pg.close();
  await cupSheet(b);
  console.log(V.length * SHOTS.length + 1, 'ảnh ly →', path.relative(ROOT, CUPS_OUT));
}

// trang so sánh 20 ly: cắt vùng huy hiệu + bảng chữ của ly sơn mài và ly ngà
async function cupSheet(b) {
  const crop = (file, x, y, w, h, dw) => `<div style="width:${dw}px;height:${Math.round(h * dw / w)}px;overflow:hidden;position:relative;border-radius:12px"><img src="${toUrl(file)}" style="position:absolute;width:${Math.round(2000 * dw / w)}px;left:${-Math.round(x * dw / w)}px;top:${-Math.round(y * dw / w)}px"></div>`;
  const card = (v, i) => { const f = path.join(CUPS_OUT, `${fileBase(i)}-mat-truoc.jpg`);
    return `<div style="background:#FBF6EC;border:1.5px solid #E6D8C0;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px">${crop(f, 300, 600, 300, 300, 213)}${crop(f, 1390, 580, 300, 300, 213)}</div>`
      + `<div style="display:flex;gap:8px;align-items:baseline"><span style="font-family:'Baloo 2';font-weight:800;font-size:22px;color:#B44C37">${num(i)}</span><span style="font-family:'Baloo 2';font-weight:800;font-size:20px">${v[0]}</span></div></div>`; };
  const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&display=swap"><style>body{margin:0;background:#EDE5D6;color:#2B1D16;font-family:'Be Vietnam Pro',sans-serif}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:64px 70px">`
    + `<div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:#B44C37">BỘ LY SỰ TÍCH CHỬ ĐỒNG TỬ · BẢNG CHỮ XÔ</div>`
    + `<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1.05;margin-top:10px">20 bảng chữ XÔ ghép lên ly</div>`
    + `<div style="font-size:20px;color:#6A5A4F;margin-top:12px;max-width:1300px">Bên trái: ly sơn mài vàng. Bên phải: ly ngà phù sa. Ảnh đủ cỡ của từng bản (mặt trước, dải tranh 360°) nằm cùng thư mục, tên file bắt đầu bằng số bản. Ảnh ghép để xem thử, nhà in cần file gốc của bộ ly để thay bảng chữ.</div>`
    + `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:36px">${V.map(card).join('')}</div></div></body></html>`;
  const tmp = path.join(CUPS_OUT, 'So-sanh-20-ly.html');
  fs.writeFileSync(tmp, html);
  const pg = await b.newPage();
  await pg.setViewport({ width: 2000, height: 1200 });
  await pg.goto(toUrl(tmp), { waitUntil: 'load', timeout: 90000 });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(CUPS_OUT, 'So-sanh-20-ly.jpg'), type: 'jpeg', quality: 88, fullPage: true });
  fs.unlinkSync(tmp);
  await pg.close();
}

(async () => {
  const mode = process.argv[2] || 'all';
  const b = await launch();
  try {
    if (mode === 'sheet' || mode === 'all') await sheet(b);
    if (mode === 'files' || mode === 'all') await files(b);
    if (mode === 'cups' || mode === 'all') await cups(b);
  } finally { await b.close(); }
})();
