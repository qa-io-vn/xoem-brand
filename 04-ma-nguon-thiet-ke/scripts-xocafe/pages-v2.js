// Handbook v2: new pages (strategy, rules, service, governance, legal) + new order + renumbering.
// WARNING: this REWRITES 11 pages from scratch and overwrites later hand edits in them (e.g. Platform, Legal, Launch);
// the .dc.html files are the source of truth. Not run for the rename to Xô Đây (29/11/2026); its texts were only kept in step.
// Run from repo root: node 04-ma-nguon-thiet-ke/scripts-xocafe/pages-v2.js
const fs = require('fs'), path = require('path');
const DIR = path.join(process.cwd(), '04-ma-nguon-thiet-ke/cam-nang');

// ---------- order of the handbook (index = page number) ----------
const ORDER = [
  // Phần 1 · Nền tảng
  'Main', 'Contents', 'Platform', 'Story',
  // Phần 2 · Yếu tố lõi
  'Logo', 'LogoRules', 'ColorType', 'ColorAccess', 'Mascots', 'CharacterRules', 'PatternVoice', 'VoiceStyle', 'Photo',
  // Phần 3 · Ứng dụng
  'Signage', 'Wayfinding', 'Packaging', 'PackagingPlus', 'Stationery', 'Merch1', 'Merch2', 'Merch3', 'Social', 'SocialPlus', 'GoogleMaps', 'Zalo', 'Web',
  // Phần 4 · Trải nghiệm & dịch vụ
  'Service', 'Sensory', 'Launch', 'Promo',
  // Phần 5 · Quản trị & pháp lý
  'Governance', 'Legal', 'Specs',
];
const PARTS = [
  { n: 1, name: 'Nền tảng', from: 1, to: 3, who: 'Chủ quán, người viết nội dung, người mới vào làm', use: 'Hiểu quán là ai, nói gì, hứa gì' },
  { n: 2, name: 'Yếu tố lõi', from: 4, to: 12, who: 'Designer, nhà in, người làm mạng xã hội', use: 'Logo, màu, chữ, nhân vật, giọng, ảnh' },
  { n: 3, name: 'Ứng dụng', from: 13, to: 25, who: 'Xưởng biển, nhà in, lập trình web và Zalo', use: 'Biển, bao bì, ấn phẩm, merch, kênh số' },
  { n: 4, name: 'Trải nghiệm & dịch vụ', from: 26, to: 29, who: 'Chủ quán, quản lý ca, toàn bộ nhân viên', use: 'Cách phục vụ, ly phin, giác quan, ra mắt' },
  { n: 5, name: 'Quản trị & pháp lý', from: 30, to: 32, who: 'Chủ quán', use: 'Ai giữ, đo gì, bảo vệ tên, gửi xưởng' },
];
const NN = n => String(n).padStart(2, '0');
const num = name => NN(ORDER.indexOf(name));

// ---------- shared styles ----------
const FB = "font-family: 'Be Vietnam Pro', system-ui, sans-serif;";
const FD = "font-family: 'Baloo 2', 'Be Vietnam Pro', sans-serif; font-weight: 800;";
const FH = "font-family: 'Patrick Hand', 'Be Vietnam Pro', cursive;";
const C = { esp: '#2B1D16', cream: '#F6EEDF', terra: '#C8553D', terraD: '#B44C37', butter: '#F2C14E', moss: '#5E7A4A', mossD: '#597446', sand: '#E8D5B5', muted: '#6A5A4F', butterD: '#87601A' };
const eb = (t, color = C.terraD) => `<div style="${FB} font-size: 12px; font-weight: 700; letter-spacing: 0.16em; color: ${color}">${t}</div>`;
const h3 = (t, size = 24, color = C.esp) => `<div style="${FD} font-size: ${size}px; color: ${color}; line-height: 1.08">${t}</div>`;
const p = (t, size = 14.5, color = C.esp, extra = '') => `<div style="${FB} font-size: ${size}px; font-weight: 400; color: ${color}; line-height: 1.45; ${extra}">${t}</div>`;
const card = (inner, o = {}) => `<div style="background: ${o.bg || '#FFFFFF'}; ${o.bg && o.bg !== '#FFFFFF' && !o.border ? '' : 'border: 2px solid ' + C.sand + ';'} border-radius: 20px; padding: ${o.pad || '20px 22px'}; box-sizing: border-box; display: flex; flex-direction: column; gap: ${o.gap || 10}px; ${o.grow ? 'flex-grow: 1;' : ''} min-height: 0; ${o.extra || ''}">${inner}</div>`;
const col = (inner, gap = 16, extra = '') => `<div style="display: flex; flex-direction: column; gap: ${gap}px; min-width: 0; min-height: 0; ${extra}">${inner}</div>`;
const grid = (cols, inner, gap = 18, extra = '') => `<div style="display: grid; grid-template-columns: ${cols}; gap: ${gap}px; min-height: 0; ${extra}">${inner}</div>`;
const rows = (items, size = 14, color = C.esp) => `<div style="display: flex; flex-direction: column">${items.map((t, i) => `<div style="${FB} font-size: ${size}px; color: ${color}; line-height: 1.4; padding: 7px 0; ${i ? 'border-top: 1.5px dashed ' + C.sand + ';' : ''}">${t}</div>`).join('')}</div>`;
const kv = (pairs, size = 14, kw = '120px') => `<div style="display: grid; grid-template-columns: ${kw} 1fr; gap: 0 14px">${pairs.map(([k, v], i) => `<div style="${FB} font-size: ${size}px; font-weight: 700; color: ${C.esp}; padding: 7px 0; ${i ? 'border-top: 1.5px dashed ' + C.sand + ';' : ''}">${k}</div><div style="${FB} font-size: ${size}px; color: ${C.esp}; line-height: 1.4; padding: 7px 0; ${i ? 'border-top: 1.5px dashed ' + C.sand + ';' : ''}">${v}</div>`).join('')}</div>`;
const pill = (t, bg, fg) => `<span style="display: inline-block; ${FB} font-size: 12.5px; font-weight: 700; color: ${fg}; background: ${bg}; border-radius: 999px; padding: 5px 12px; white-space: nowrap">${t}</span>`;
const hand = (t, size = 20, color = C.terraD) => `<div style="${FH} font-size: ${size}px; color: ${color}; line-height: 1.15">${t}</div>`;
const step = (n, t, color = C.terraD) => `<div style="display: flex; align-items: center; gap: 12px"><div style="width: 38px; height: 38px; border-radius: 50%; background: ${color}; color: ${C.cream}; ${FD} font-size: 20px; display: grid; place-items: center; flex-shrink: 0">${n}</div>${h3(t, 24)}</div>`;

// mascots, taken from the Story page (same drawings as everywhere else)
const story = fs.readFileSync(path.join(DIR, 'Story.dc.html'), 'utf8');
const svgs = story.match(/<svg[^>]*>[\s\S]*?<\/svg>/g);
const sized = (svg, h) => {
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); const w = Math.round(h * vb[1] / vb[2]);
  return svg.replace(/^<svg width="[\d.]+" height="[\d.]+"/, `<svg width="${w}" height="${h}"`);
};
const BOSS_HEAD = svgs[0];
const byLabel = l => svgs.find(s => s.includes(`aria-label="Linh vật ${l}"`)) || '';
const BOSS = byLabel('Boss') || svgs[1], NGA = byLabel('Em Ngả') || svgs[2], NGO = byLabel('Em Ngơ') || svgs[3];

// type scale per page: the body text is set small in the helpers and scaled up to fill each page
const SCALE = { Contents: 1, Platform: 1.27, ColorAccess: 1.15, CharacterRules: 1.45, VoiceStyle: 1.6, Photo: 1.58, Service: 1.38, Sensory: 1.56, Launch: 1.35, Governance: 1.55, Legal: 1.52 };
const POST = { Contents: s => s.replace(/padding: 7px 0/g, 'padding: 4px 0') };
function page(name, eyebrow, title, h2, lead, body) {
  const k = SCALE[name] || 1;
  body = body.replace(/font-size: ([\d.]+)px/g, (m, v) => `font-size: ${+(v * k).toFixed(1)}px`)
    .replace(/padding: 7px 0/g, `padding: ${+(7 * Math.sqrt(k)).toFixed(1)}px 0`);
  if (POST[name]) body = POST[name](body);
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Xô Đây – ${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&amp;family=Be+Vietnam+Pro:wght@400;500;600;700&amp;family=Patrick+Hand&amp;display=swap">
<style>
body{margin:0}
a{color:#8F3A26}a:hover{color:#5E2513}
</style>
</helmet>
<div style="width: 1600px; height: 1000px; box-sizing: border-box; background: #F6EEDF; padding: 60px 72px 56px; display: flex; flex-direction: column; gap: 26px; overflow: hidden"><div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 32px"><div style="display: flex; flex-direction: column; gap: 6px"><div style="${FB} font-size: 14px; font-weight: 700; letter-spacing: 0.2em; color: #B44C37">${num(name)} — ${eyebrow}</div><h2 style="margin: 0; ${FD} font-size: 52px; line-height: 1; color: #2B1D16">${h2}</h2>${lead ? `<div style="${FB} font-size: 16px; line-height: 1.5; color: #2B1D16; opacity: 0.85; max-width: 980px; margin-top: 4px">${lead}</div>` : ''}</div>${BOSS_HEAD}</div><div style="flex-grow: 1; min-height: 0; display: flex; flex-direction: column">${body}</div></div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview": {"width": 1600, "height": 1000}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
}

const P = {};

// ---------- 01 Mục lục ----------
const TITLES = {};
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.dc.html'))) {
  const m = fs.readFileSync(path.join(DIR, f), 'utf8').match(/<title>Xô Đây – ([^<]*)<\/title>/); if (m) TITLES[f.replace('.dc.html', '')] = m[1];
}
const NEWTITLES = { Contents: 'Mục lục', Platform: 'Nền tảng thương hiệu', ColorAccess: 'Màu cho chữ và thang chữ', CharacterRules: 'Quy tắc dùng nhân vật', VoiceStyle: 'Giọng chức năng và văn phong', Photo: 'Ảnh và app giao đồ ăn',
  Service: 'Sổ tay tạp dề', Sensory: 'Ly phin Boss pha và giác quan', Launch: 'Ra mắt nội bộ trước', Governance: 'Giữ thương hiệu và đo lường', Legal: 'Pháp lý' };
Object.assign(TITLES, NEWTITLES);
const partColors = [C.terraD, C.esp, C.mossD, C.butterD, C.muted];
P.Contents = page('Contents', 'MỤC LỤC', 'Mục lục', 'Một cuốn, năm phần',
  'Đọc theo thứ tự từ nền tảng tới quản trị. Ai cần phần nào thì mở phần đó. Phần chữ đỏ là lõi cố định, không đổi theo mùa hay theo người làm.',
  grid('repeat(5, minmax(0, 1fr))', PARTS.map((pt, k) => card(
    `<div style="${FD} font-size: 64px; line-height: 0.9; color: ${partColors[k]}">${pt.n}</div>${h3(pt.name, 25)}${p(pt.use, 13.5, C.muted)}` +
    rows(ORDER.slice(pt.from, pt.to + 1).map(n => `<b style="color: ${C.terraD}">${num(n)}</b>&nbsp;&nbsp;${TITLES[n] || n}`), 13.5) +
    `<div style="margin-top: auto; padding-top: 10px; border-top: 2px solid ${C.sand}">${eb('AI DÙNG', C.muted)}${p(pt.who, 13)}</div>`, { gap: 8, pad: '20px 20px 18px' })).join(''), 16, 'flex-grow: 1') +
  `<div style="display: flex; gap: 16px; align-items: stretch; margin-top: 16px">` +
  card(`${eb('LÕI CỐ ĐỊNH')}<div style="${FB} font-size: 15px; font-weight: 600; color: ${C.esp}">Logo bốn ô + chữ “xô đây” · màu Đất Nung · ba phông chữ · câu “Ghé vào. Ngồi xuống. Có em lo.” · ba em Boss, Em Ngả, Em Ngơ. Mọi bố cục luôn có Đất Nung hoặc logo bốn ô.</div>`, { bg: '#FFFFFF', grow: true, pad: '14px 20px', gap: 4 }) +
  card(`${eb('PHIÊN BẢN', C.butter)}<div style="${FB} font-size: 15px; font-weight: 600; color: ${C.cream}">2.0 · 11/2026 · Người giữ thương hiệu: [TÊN CHỦ QUÁN] · [SỐ ĐIỆN THOẠI]</div>`, { bg: C.esp, pad: '14px 20px', gap: 4, extra: 'width: 560px' }) +
  `</div>`);

// ---------- 02 Nền tảng ----------
P.Platform = page('Platform', 'NỀN TẢNG THƯƠNG HIỆU', 'Nền tảng thương hiệu', 'Một chỗ quen để ghé', '',
  grid('minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 1fr)',
    col(
      card(`${eb('CÂU ĐỊNH VỊ', C.butter)}<div style="${FD} font-size: 25px; color: ${C.cream}; line-height: 1.18">Cho người sống và làm việc quanh Ecopark cần một chỗ ngồi lâu, Xô Đây là quán cà phê phin xưng “em”: khách chỉ việc ngồi, các em lo phần còn lại.</div>${p('Khác chuỗi lớn ở chỗ không ai hối khách; khác quán mang đi ở chỗ ngồi êm và có người lo; khác quán “làm việc” ở chỗ ấm và thân.', 14, C.cream)}`, { bg: C.terraD, pad: '24px 26px', gap: 12 }) +
      grid('1fr 1fr', card(`${eb('CỐT LÕI')}${h3('Có em lo', 30, C.terraD)}${p('Ba chữ quyết định mọi thứ: món, chỗ ngồi, lời nói, cách dọn bàn.', 13.5)}`) +
        card(`${eb('TẦM NHÌN 3 NĂM')}${p('Là “phòng khách chung” của khu Marina: hàng xóm hẹn nhau ở Xô mà không cần hỏi ở đâu.', 14)}`), 14) +
      card(`${eb('GIỚI THIỆU NGẮN · DÙNG Ở MỌI KÊNH')}${p('Xô Đây (Xô là tên thân của Xofa) là quán cà phê phin ở 93 Marina, Ecopark. Ghế êm, Wi‑Fi mạnh, mở cửa 07:00–23:00. Ghé vào, ngồi xuống, có em lo.', 15)}`, { grow: true }), 14) +
    col(
      card(`${eb('KHÁCH CỦA XÔ · GIẢ ĐỊNH, CẦN PHỎNG VẤN 10–15 KHÁCH QUEN')}` + kv([
        ['Cư dân', 'Sáng 07:00–10:00. Ly phin mang đi khi dắt chó, đi dạo. Cần nhanh mà vẫn được chào tên.'],
        ['Người làm việc', '09:00–17:00. Ngồi 3–4 tiếng. Cần góc yên, ổ cắm, Wi‑Fi, được châm nước.'],
        ['Gia đình, nhóm bạn', 'Chiều tối và cuối tuần. Cần bàn rộng, sofa, chỗ cho trẻ con.'],
      ], 13.5, '108px'), { gap: 6 }) +
      card(`${eb('SO VỚI AI')}` + kv([
        ['Chuỗi lớn', 'Nhanh, chuẩn, đông. Xô chậm hơn nhưng có người nhớ bạn.'],
        ['Quán mang đi', 'Rẻ, không ngồi được. Xô cho bạn chỗ ngồi êm.'],
        ['Quán “làm việc”', 'Yên nhưng lạnh. Xô yên mà ấm.'],
      ], 13.5, '108px'), { gap: 6, grow: true }), 14) +
    col(
      card(`${eb('LỜI HỨA & BẰNG CHỨNG')}${h3('Ghé vào. Ngồi xuống. Có em lo.', 22, C.terraD)}` + rows([
        '① Gọi món tại bàn bằng QR hoặc Zalo, không xếp hàng.',
        '② Phin Boss pha mang ra tận bàn khi còn nhỏ giọt.',
        '③ Nhân viên nhớ tên và món quen của khách quen.',
        '④ Nước được châm, bàn được dọn, không cần gọi.',
      ], 13.5), { gap: 8 }) +
      card(`${eb('HỆ THÔNG ĐIỆP')}${p('<b>Ở Xô, bạn chỉ việc ngồi.</b>', 15)}<div style="display: flex; gap: 6px; flex-wrap: wrap">${pill('Mềm · chỗ ngồi êm', C.cream, C.esp)}${pill('Chậm · phin Boss pha', C.terraD, C.cream)}${pill('Thân · các em lo hết', C.mossD, C.cream)}</div>`, { gap: 8 }) +
      card(`${eb('XÔ KHÔNG LÀM')}` + rows(['Không đua tốc độ bán mang đi.', 'Không giảm giá sâu để kéo khách.', 'Không nhạc to, không TV.', 'Không bao giờ hối khách đứng dậy.'], 13.5), { gap: 6, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- 07 Màu cho chữ & thang chữ ----------
const sw = (name, hex, rgb, use, fg) => `<div style="display: flex; gap: 12px; align-items: center"><div style="width: 76px; height: 76px; border-radius: 16px; background: ${hex}; display: grid; place-items: center; ${FD} font-size: 26px; color: ${fg}; flex-shrink: 0">Aa</div><div>${h3(name, 19)}${p(`${hex} · RGB ${rgb}`, 13, C.muted)}${p(use, 13)}</div></div>`;
const pair = (fg, bg, ratio, verdict, ok) => `<div style="display: grid; grid-template-columns: 58px 1fr auto; gap: 10px; align-items: center; padding: 5px 0; border-top: 1.5px dashed ${C.sand}"><div style="background: ${bg}; color: ${fg}; ${FD} font-size: 18px; border-radius: 10px; text-align: center; padding: 6px 0; border: 1.5px solid ${C.sand}">Aa</div>${p(verdict, 13)}<div style="${FB} font-size: 13px; font-weight: 700; color: ${ok === 2 ? C.mossD : ok === 1 ? C.butterD : C.terraD}">${ratio}</div></div>`;
P.ColorAccess = page('ColorAccess', 'MÀU CHO CHỮ & THANG CHỮ', 'Màu cho chữ và thang chữ', 'Màu nào cho chữ nào',
  'Đất Nung #C8553D giữ cho mảng lớn, in ấn, minh họa. Chữ nhỏ, nút bấm và giao diện số dùng ba sắc đậm bên dưới để đọc rõ (chuẩn WCAG: chữ thường ≥ 4,5:1, chữ lớn ≥ 3:1).',
  grid('minmax(0, 0.9fr) minmax(0, 1fr) minmax(0, 1.15fr)',
    col(card(`${eb('BA SẮC ĐẬM CHO CHỮ & NÚT')}` +
      sw('Đất Nung đậm', '#B44C37', '180 76 55', 'Chữ nhấn, giá, nút bấm, nhãn nhỏ', C.cream) +
      sw('Rêu đậm', '#597446', '89 116 70', 'Chữ và nút dòng trà & cây', C.cream) +
      sw('Bơ đậm', '#87601A', '135 96 26', 'Chữ dòng bánh, nhà Em Ngả', C.cream), { gap: 14 }) +
      card(`${eb('LUẬT')}` + rows(['Vàng Bơ không bao giờ làm màu chữ trên nền sáng: chỉ làm nền cho chữ Nâu.', 'Không phân biệt ba “nhà” chỉ bằng màu: Đất Nung và Rêu gần như cùng độ sáng (1,11:1), luôn kèm nhân vật và tên.', 'Logo được miễn tỷ lệ tương phản, chữ thì không.'], 13.5), { gap: 6, grow: true }), 14) +
    card(`${eb('CẶP CHỮ / NỀN ĐƯỢC DÙNG')}` +
      pair('#2B1D16', '#F6EEDF', '14,1', 'Nâu trên Kem · mọi cỡ', 2) +
      pair('#F6EEDF', '#2B1D16', '14,1', 'Kem trên Nâu · mọi cỡ', 2) +
      pair('#2B1D16', '#F2C14E', '9,7', 'Nâu trên Vàng Bơ · mọi cỡ', 2) +
      pair('#FFFFFF', '#B44C37', '5,2', 'Trắng trên Đất Nung đậm · nút', 2) +
      pair('#B44C37', '#F6EEDF', '4,5', 'Đất Nung đậm trên Kem · mọi cỡ', 2) +
      pair('#F6EEDF', '#597446', '4,5', 'Kem trên Rêu đậm · mọi cỡ', 2) +
      pair('#87601A', '#F6EEDF', '4,9', 'Bơ đậm trên Kem · mọi cỡ', 2) +
      pair('#C8553D', '#F6EEDF', '3,8', 'Đất Nung trên Kem · chỉ chữ ≥ 24 px', 1) +
      pair('#F6EEDF', '#C8553D', '3,8', 'Kem trên Đất Nung · chỉ chữ ≥ 24 px', 1) +
      pair('#F2C14E', '#F6EEDF', '1,5', 'Vàng Bơ trên Kem · cấm', 0) +
      pair('#F2C14E', '#C8553D', '2,6', 'Vàng Bơ trên Đất Nung · cấm', 0), { gap: 2 }) +
    col(card(`${eb('THANG CHỮ')}` + kv([
      ['Ứng dụng Zalo', 'Tiêu đề Baloo 2 19–26 px · nội dung Be Vietnam Pro 15 px, dòng 1,45 · chú thích 12 px · nút 15 px đậm'],
      ['Website', 'H1 Baloo 2 64–72 px · H2 40 px · nội dung 17 px · nhãn 11 px viết hoa, giãn 0,14em'],
      ['Menu in A4', 'Tên khu 13 pt viết hoa · tên món 15 pt · giá 15 pt đậm · mô tả 10 pt'],
      ['Bảng menu treo', 'Đọc cách quầy 2–3 m: tên món ≥ 36 pt, mô tả ≥ 20 pt'],
      ['Patrick Hand', 'Chỉ cho sticker, ghi chú, câu của nhân vật; tối thiểu 16 px / 12 pt'],
    ], 13, '118px') + p('Kiểm tra dấu ở cỡ nhỏ nhất: “ạ, ỗ, ữ, ợ” phải tách khỏi dòng trên. Font dự phòng: system-ui.', 12.5, C.muted), { gap: 6 }) +
      card(`${eb('IN ẤN')}${p('Mã CMYK hiện là quy đổi tham khảo. In thử trên ly giấy, túi kraft, decal; chốt CMYK theo từng chất liệu và để nhà in đo mã PMS gần nhất bằng quạt màu, rồi ghi vào trang Thông số.', 13.5)}`, { gap: 6, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- 09 Quy tắc nhân vật ----------
const charCard = (svg, name, role, voice, yes, no, tint) => card(
  `<div style="display: flex; gap: 14px; align-items: center; background: ${tint}; margin: -20px -22px 4px; padding: 16px 20px; border-radius: 18px 18px 0 0">${sized(svg, 96)}<div>${h3(name, 28)}${p(role, 13.5)}${hand(voice, 19, C.esp)}</div></div>` +
  `${eb('ĐƯỢC DÙNG', C.mossD)}${rows(yes, 13.5)}${eb('KHÔNG DÙNG', C.terraD)}${rows(no, 13.5)}`, { gap: 6 });
P.CharacterRules = page('CharacterRules', 'QUY TẮC DÙNG NHÂN VẬT', 'Quy tắc dùng nhân vật', 'Nhân vật được ngố, nhân viên thì không',
  'Em Ngả ngủ gật, Em Ngơ đãng trí là chuyện của nhân vật. Ở quầy pha, món ra đúng, nhanh và không quên. Nhân vật không bao giờ xuất hiện ở chỗ khách đang gặp sự cố.',
  grid('repeat(3, minmax(0, 1fr))',
    charCard(BOSS, 'Boss', 'Chủ nhà, người pha cà phê phin', '“Ngồi đi, vội gì.”', ['Chào khách, ảnh đại diện, biểu tượng app, dấu tròn', 'Góc cà phê phin trên menu', 'Lời mời ngồi, lời cảm ơn'], ['Không vẽ lại đôi mắt lệch cho cân', 'Không đặt Boss sát chữ logo khác'], '#F3C7BC') +
    charCard(NGA, 'Em Ngả', 'Lo bánh và giờ chiều', '“Năm phút nữa thôi…”', ['Giờ ngả lưng 14:00–17:00, ưu đãi buổi chiều', 'Màn hình quán đã đóng cửa', 'Sticker, merch, mạng xã hội'], ['Không dùng cho đơn trễ hay chờ lâu', 'Không dùng ở bảng giờ mở cửa'], '#FBE3A4') +
    charCard(NGO, 'Em Ngơ', 'Lo trà và cây, tò mò mọi thứ', '“Ơ… mình vừa định làm gì nhỉ?”', ['Giỏ trống, trang không tìm thấy, mất mạng', 'Góc trà & cây, thẻ tích điểm', 'Câu đố, sticker, workshop'], ['Không dùng cho lỗi thanh toán, sai đơn', 'Không dùng cạnh giá tiền, hóa đơn'], '#D3E0C8'),
    16) +
  card(`${eb('MỨC XUẤT HIỆN THEO ĐIỂM CHẠM · TỪ CHỨC NĂNG TỚI BIỂU CẢM')}<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px">` +
    [['Bảng giá, hóa đơn, lỗi', 'Không có nhân vật'], ['Menu, biển chỉ dẫn', 'Icon nhỏ, không thoại'], ['Màn hình app', 'Icon 24–48 px, thoại ngắn'], ['Mạng xã hội, Zalo OA', 'Đầy đủ, có thoại'], ['Merch, sự kiện, 3D', 'Đầy đủ, chuyển động']]
      .map(([a, b], i) => `<div style="border-radius: 14px; padding: 10px 12px; background: ${['#FFFFFF', '#F6EEDF', '#F3E3CF', '#F3C7BC', '#B44C37'][i]}; ${i < 4 ? 'color: ' + C.esp : 'color: ' + C.cream}">${`<div style="${FB} font-size: 14px; font-weight: 700">${a}</div><div style="${FB} font-size: 13px; opacity: .9">${b}</div>`}</div>`).join('') + `</div>`, { gap: 10, extra: 'margin-top: 16px' }));

// ---------- 11 Giọng chức năng & văn phong ----------
const said = (where, text) => `<div style="padding: 8px 0; border-top: 1.5px dashed ${C.sand}">${eb(where, C.muted)}${p(text, 14.5, C.esp, 'font-weight: 500; margin-top: 2px')}</div>`;
P.VoiceStyle = page('VoiceStyle', 'GIỌNG CHỨC NĂNG & VĂN PHONG', 'Giọng chức năng và văn phong', 'Rõ khi cần rõ, vui khi được vui',
  'Giọng biểu cảm (trang 10) dùng cho mạng xã hội, sticker, lời chào. Ở chỗ khách cần thông tin, Xô nói ngắn, rõ, không đùa.',
  grid('minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.05fr)',
    card(`${eb('GIỌNG CHỨC NĂNG · VÍ DỤ')}` +
      said('GIỜ MỞ CỬA', 'Mở cửa 07:00–23:00, cả cuối tuần.') +
      said('WI‑FI', 'Wi‑Fi: XoDay · Mật khẩu: [MẬT KHẨU]') +
      said('LỖI THANH TOÁN', 'Thanh toán chưa xong. Tiền chưa bị trừ. Thử lại hoặc trả tại quầy.') +
      said('HẾT MÓN', 'Bạc xỉu tạm hết. Có cà phê phin sữa thay thế.') +
      said('NHÀ VỆ SINH', 'Nhà vệ sinh · đi thẳng, rẽ trái.'), { gap: 2 }) +
    card(`${eb('VĂN PHONG')}` + kv([
      ['Tên quán', 'Xô Đây trong câu văn; logo ghi “xô đây” viết thường; gọi thân là “Xô”'],
      ['Giá', '35.000đ · dấu chấm ngăn nghìn, “đ” viết liền'],
      ['Giờ', '07:00–23:00 · 24 giờ, gạch nối dài'],
      ['Ngày', '26/11/2026'],
      ['Địa chỉ', '93 Marina, Ecopark, Văn Giang, Hưng Yên'],
      ['Viết hoa', 'Chỉ chữ đầu câu và tên riêng; nhãn nhỏ mới viết HOA'],
      ['Emoji', 'Tối đa 1 trên mạng xã hội; không dùng trên biển, menu, app'],
    ], 13.5, '92px'), { gap: 6 }) +
    col(card(`${eb('XƯNG HÔ')}${p('<b>Khi viết:</b> quán xưng “em”, gọi khách là “bạn”.', 14)}${p('<b>Khi nói trực tiếp:</b> nhân viên xưng hô theo tuổi khách (anh, chị, cô, chú), vẫn giữ “dạ”. Không đọc kịch bản.', 14)}`, { gap: 8 }) +
      card(`${eb('SONG NGỮ · LUẬT 75/2025/QH15, TỪ 1/1/2026')}${p('Tiếng Việt luôn đặt trên. Chữ nước ngoài không lớn quá 3/4 cỡ chữ tiếng Việt và đặt bên dưới. Tên thương hiệu “Xô Đây” giữ nguyên.', 14)}` +
        `<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px">${[['Mở cửa', 'Open'], ['Mang đi', 'Take away'], ['Gọi món tại đây', 'Order here']].map(([v, e]) => `<div style="background: ${C.esp}; border-radius: 12px; padding: 10px; text-align: center"><div style="${FD} font-size: 20px; color: ${C.cream}; line-height: 1.05">${v}</div><div style="${FB} font-size: 11px; color: ${C.butter}; margin-top: 2px">${e}</div></div>`).join('')}</div>` +
        p('Phạt 10–15 triệu đồng nếu biển chỉ có chữ nước ngoài (Nghị định 87/2026).', 12.5, C.muted), { gap: 8, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- 12 Ảnh & app giao đồ ăn ----------
const frame = (label, h, bg = '#E9DDC7') => `<div style="background: ${bg}; border-radius: 14px; height: ${h}px; display: grid; place-items: center; ${FB} font-size: 12.5px; font-weight: 600; color: ${C.esp}; text-align: center; padding: 8px; border: 2px dashed #CDB48F">${label}</div>`;
P.Photo = page('Photo', 'ẢNH & APP GIAO ĐỒ ĂN', 'Ảnh và app giao đồ ăn', 'Chụp như đang ngồi ở Xô',
  'Ảnh phải cho thấy cảm giác ngồi êm và có người lo. Tự chụp ở quán, không dùng ảnh mạng.',
  grid('minmax(0, 0.95fr) minmax(0, 1.1fr) minmax(0, 0.95fr)',
    col(card(`${eb('NÊN', C.mossD)}` + rows(['Ánh sáng ấm, mềm: cửa sổ hoặc đèn 2700–3000K', 'Góc ngang tầm người ngồi sofa', 'Phin đang nhỏ giọt, ly có giọt đọng thật', 'Chụp tay người thay vì gương mặt', 'Nền Kem, gỗ, vải sofa'], 13.5), { gap: 6 }) +
      card(`${eb('KHÔNG', C.terraD)}` + rows(['Filter lạnh, ảnh quá sáng', 'Ảnh mạng, ảnh mẫu', 'Món không có trong menu', 'Ảnh khách khi chưa xin phép'], 13.5), { gap: 6, grow: true }), 14) +
    card(`${eb('DANH SÁCH ẢNH CẦN CHỤP')}<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">` +
      [['Phin đang nhỏ giọt trên bàn sofa', 150], ['Bạc xỉu trong tay khách', 150], ['Góc sofa buổi sáng', 130], ['Bánh chuối và giờ chiều', 130], ['Nhân viên rót, nhìn thấy tay', 130], ['Mặt tiền ban ngày, rõ biển', 130]]
        .map(([l, h], i) => frame(`[ẢNH ${i + 1}]<br>${l}`, h)).join('') + `</div>`, { gap: 10 }) +
    card(`${eb('BỘ CHO GRABFOOD, SHOPEEFOOD, GOOGLE MAPS, ZALO')}` + rows([
      '<b>Ảnh món vuông 1:1</b>, nền Kem, món chiếm khoảng 70% khung',
      '<b>Ảnh bìa ngang</b>: góc sofa hoặc mặt tiền',
      '<b>Logo vuông</b>: Boss trên nền Đất Nung',
      '<b>Tên món</b> giống hệt menu; mô tả ≤ 60 ký tự',
      '<b>Giấy tờ</b>: đăng ký hộ kinh doanh, chứng nhận an toàn thực phẩm, CCCD, tài khoản ngân hàng',
      '<b>Hoa hồng</b> khoảng 25–30% (tham khảo): in mã Zalo lên túi giao hàng để khách lần sau đặt thẳng',
    ], 13.5) + p('Kiểm tra quy cách ảnh trong app dành cho cửa hàng trước khi đăng.', 12.5, C.muted), { gap: 6 }),
    16, 'flex-grow: 1'));

// ---------- 26 Sổ tay tạp dề ----------
const pocket = (inner, bg, fg) => `<div style="background: ${bg}; color: ${fg}; border-radius: 22px; padding: 22px 24px; box-sizing: border-box; border: 3px solid ${C.esp}; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 12px 26px rgba(43,29,22,.12)">${inner}</div>`;
P.Service = page('Service', 'SỔ TAY TẠP DỀ', 'Sổ tay tạp dề', 'Câu khẩu hiệu là ba bước phục vụ',
  'Thẻ bỏ túi hai mặt, in khổ 85 × 120 mm, cài trong túi tạp dề. Đào tạo trước khi treo biển mới.',
  grid('minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 0.95fr)',
    pocket(`${eb('MẶT TRƯỚC · BA BƯỚC', C.butter)}` +
      [['1', 'Ghé vào', 'Chào trong 5 giây khi khách bước vào. “Dạ, em chào anh/chị! Ngồi đâu cũng được ạ.” Chỉ ổ cắm, chỗ êm.'],
       ['2', 'Ngồi xuống', 'Mang menu và nước lọc tới bàn. Nhận gọi món tại bàn hoặc chỉ mã QR. Hỏi đá, đường.'],
       ['3', 'Có em lo', 'Mang phin đang nhỏ giọt ra bàn: “Ngồi đi, vội gì.” Châm nước không đợi gọi. Dọn bàn khi khách về: “Mai lại ghé nhé!”']]
        .map(([n, t, d]) => `<div style="display: grid; grid-template-columns: 40px 1fr; gap: 12px; padding-top: 10px; border-top: 1.5px solid rgba(246,238,223,.25)"><div style="width: 40px; height: 40px; border-radius: 50%; background: ${C.butter}; color: ${C.esp}; ${FD} font-size: 22px; display: grid; place-items: center">${n}</div><div><div style="${FD} font-size: 24px; color: ${C.cream}">${t}</div><div style="${FB} font-size: 14px; color: ${C.cream}; line-height: 1.45">${d}</div></div></div>`).join(''), C.terraD, C.cream) +
    pocket(`${eb('MẶT SAU · GIÁ TRỊ THÀNH VIỆC LÀM')}` +
      [['Chậm', 'Không hối khách, không dọn ly khi khách còn ngồi. Nhưng món phải ra đúng giờ: phin ≤ [X] phút, món đá ≤ [Y] phút.'],
       ['Mềm', 'Chiều ít đá, ít đường, đổi sữa mà không làm khó. Giữ chỗ khi khách đi vắng.'],
       ['Thân', 'Nhớ tên và món quen của khách quen. Quán vắng thì viết tay một dòng lên ly mang đi.']]
        .map(([v, d]) => `<div style="padding-top: 10px; border-top: 1.5px dashed ${C.sand}"><div style="${FD} font-size: 24px; color: ${C.terraD}">${v}</div>${p(d, 14)}</div>`).join(''), '#FFFFFF', C.esp) +
    col(card(`${eb('LUẬT VÀNG')}${h3('Nhân vật được ngố, nhân viên thì không.', 22, C.terraD)}${p('Không quên món. Không để khách chờ mà không báo. Món chậm thì báo trước và xin lỗi bằng lời của người thật, không mượn nhân vật.', 14)}`, { gap: 8 }) +
      card(`${eb('KHI KHÁCH PHÀN NÀN')}` + kv([['Nghe', 'Để khách nói hết'], ['Nhận', '“Dạ, em xin lỗi, lỗi ở em.”'], ['Sửa', 'Làm lại món hoặc đổi ngay'], ['Cảm ơn', 'Cảm ơn khách đã nói'], ['Ghi lại', 'Báo chủ quán cuối ca']], 13.5, '74px'), { gap: 6 }) +
      card(`${eb('BẢNG TÊN')}${h3('Em Lan · pha chế', 22)}${p('Ghi “Em + tên” và vai trò.', 13, C.muted)}`, { gap: 4, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- 27 Ly phin & giác quan ----------
P.Sensory = page('Sensory', 'LY PHIN BOSS PHA & GIÁC QUAN', 'Ly phin Boss pha và giác quan', 'Mùi phin là logo thứ hai',
  'Khách nhớ quán qua mùi, tiếng và chỗ ngồi trước cả logo. Những thứ này được giữ như giữ logo.',
  grid('minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 0.95fr)',
    card(`${eb('CHUẨN PHIN BOSS PHA · GỢI Ý, QUÁN CHỐT LẠI')}` + kv([
      ['Hạt', '[LOẠI HẠT · NƠI RANG · NGÀY RANG]'],
      ['Cỡ xay', 'Vừa, hơi thô; xay mỗi sáng tại quầy'],
      ['Tỷ lệ', '[X] g cà phê · [Y] ml nước'],
      ['Nước', '92–96°C'],
      ['Ủ', 'Rót khoảng 20 ml, chờ 30 giây'],
      ['Nhỏ giọt', '4–5 phút'],
      ['Phục vụ', 'Phin đặt trên ly sứ, có đĩa lót; mang ra bàn khi còn nhỏ giọt'],
      ['Ngồi tại chỗ', 'Ly sứ; ly giấy chỉ cho khách mang đi'],
    ], 14, '108px') + hand('“Ngồi đi, vội gì.” · câu đi kèm khi đặt phin xuống bàn', 18), { gap: 6 }) +
    col(card(`${eb('MÙI')}${p('Mùi cà phê là tín hiệu mạnh nhất của quán. Không dùng tinh dầu, xịt phòng, hóa chất có mùi trong giờ mở cửa. Không bán món chiên, nướng có mùi át mùi phin.', 14)}`, { gap: 6 }) +
      card(`${eb('ÂM THANH')}${p('Nhạc acoustic, không lời hoặc lời nhẹ. Âm lượng nhỏ nhất trong Giờ ngả lưng 14:00–17:00. Không TV. Tiếng phin, tiếng ly sứ là âm thanh của quán.', 14)}`, { gap: 6 }) +
      card(`${eb('ÁNH SÁNG')}${p('Đèn ấm 2700–3000K, đèn bàn cho góc sofa. Không đèn trắng lạnh ở khu ngồi.', 14)}`, { gap: 6, grow: true }), 14) +
    col(card(`${sized(BOSS, 110)}${eb('SOFA LÀ LOGO BA CHIỀU')}${p('Boss là một chiếc sofa. Một chiếc ghế sờn hay bẩn làm hỏng thương hiệu nhanh hơn mọi lỗi in logo.', 14)}` + rows(['Lau vỏ ghế mỗi ngày', 'Giặt vỏ gối mỗi tháng', 'Thay ghế sờn, không vá tạm', 'Gối đúng màu Kem, Đất Nung, Rêu'], 13.5), { gap: 8, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- 28 Ra mắt ----------
const tl = (when, what, items, color) => `<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0"><div style="background: ${color}; color: ${C.cream}; border-radius: 14px; padding: 10px 14px"><div style="${FB} font-size: 12px; font-weight: 700; letter-spacing: .14em">${when}</div><div style="${FD} font-size: 21px; line-height: 1.05">${what}</div></div>${card(rows(items, 13.5), { gap: 0, pad: '6px 16px', grow: true })}</div>`;
P.Launch = page('Launch', 'RA MẮT NỘI BỘ TRƯỚC', 'Ra mắt nội bộ trước', 'Đổi tên từ trong quầy ra',
  'Các em hiểu lời hứa trước, khách quen nghe trước, rồi mới treo biển. Giữ lịch sử của Xofa thay vì xóa đi.',
  grid('repeat(5, minmax(0, 1fr))',
    tl('TUẦN −4', 'Giấy tờ', ['Tra cứu “Xô Đây”, “Xô”, “Xofa” ở Cục Sở hữu trí tuệ', 'Nộp đơn nhãn hiệu nhóm 43, 30', 'Chốt nội dung biển theo luật'], C.esp) +
    tl('TUẦN −3', 'In thử', ['In thử màu trên ly, túi, decal', 'Đặt làm biển', 'In thẻ tạp dề, bảng tên “Em + tên”'], C.muted) +
    tl('TUẦN −2', 'Tối đào tạo', ['Đóng cửa sớm một buổi', 'Lời hứa và ba bước phục vụ', 'Chuẩn phin Boss pha, giọng nói', 'Mỗi người pha thử, phục vụ thử'], C.terraD) +
    tl('TUẦN −1', 'Khách quen xem trước', ['Mời khách quen thời Xofa qua Zalo', 'Hỏi: nghe “Xô Đây” nghĩ đến gì?', 'Ghi lại góp ý, sửa trước ngày ra mắt'], C.mossD) +
    tl('NGÀY 0 → 3 THÁNG', 'Ra mắt và ngày thứ hai', ['Đổi tên ngay trên hồ sơ Google Maps cũ để giữ đánh giá', 'Treo biển, áp phích “Xofa giờ là Xô Đây”', 'Giữ dòng “Xô Đây, tên mới của Xofa” trong mô tả 3–6 tháng', 'Trả lời mọi đánh giá trong 24 giờ', 'Đo chỉ số tuần đầu (trang 30)'], C.butterD),
    14, 'flex-grow: 1') +
  grid('minmax(0, 1.3fr) minmax(0, 1fr)',
    card(`${eb('CÂU NÓI CHUNG TRONG TUẦN RA MẮT')}` + kv([
      ['Áp phích', '“Xofa giờ là Xô Đây. Vẫn chỗ ngồi đó, vẫn ly cà phê đó.”'],
      ['Mô tả kênh', '“Xô Đây, tên mới của Xofa.”'],
      ['Nhân viên nói', '“Dạ, quán vẫn là Xofa, giờ tên là Xô Đây, gọi gọn là Xô ạ.”'],
    ], 13.5, '104px'), { gap: 6 }) +
    card(`<div style="display: flex; align-items: flex-end; justify-content: space-around; gap: 10px">${sized(NGO, 96)}${sized(BOSS, 96)}${sized(NGA, 80)}</div>${p('Ba em có mặt ở buổi xem trước: sticker, ly sứ, thẻ tích điểm mới cho khách quen thời Xofa.', 13.5)}`, { gap: 8 }),
    14, 'margin-top: 14px'));

// ---------- 30 Quản trị & đo lường ----------
P.Governance = page('Governance', 'GIỮ THƯƠNG HIỆU & ĐO LƯỜNG', 'Giữ thương hiệu và đo lường', 'Một người giữ, mọi người dùng',
  'Thương hiệu loãng dần qua những thay đổi nhỏ mà lúc đó cái nào cũng có vẻ hợp lý. Mỗi quý ngồi lại một lần để soát.',
  grid('minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.2fr)',
    col(card(`${eb('AI GIỮ')}` + kv([['Chủ quán', 'Người giữ thương hiệu. Duyệt mọi thứ in hoặc đăng ra ngoài.'], ['Người giữ lửa', 'Mỗi ca một người: đầu ca soát biển, menu, nhạc, mùi, sofa.'], ['Nhà in, designer', 'Chỉ lấy file từ thư mục chuẩn.']], 13.5, '104px'), { gap: 6 }) +
      card(`${eb('DUYỆT')}${p('Nhân viên làm từ mẫu → chủ quán duyệt trong 24 giờ → đăng hoặc in.', 14)}${eb('SOÁT MỖI QUÝ')}${p('Liệt kê mọi thay đổi (món, nhà cung cấp, thiết bị, giờ mở cửa). Cái nào làm yếu mùi phin, ly sứ, sofa, ba em hay lời hứa thì đổi lại.', 14)}`, { gap: 6, grow: true }), 14) +
    col(card(`${eb('THƯ MỤC CHUẨN')}<div style="${FB} font-size: 13.5px; line-height: 1.6; color: ${C.esp}; background: ${C.cream}; border-radius: 12px; padding: 10px 14px">Xo-Day-Thuong-hieu/<br>&nbsp;01-Logo · 02-Dau-tron<br>&nbsp;03-Nhan-vat · 04-Mau-chu<br>&nbsp;05-Mau-tu-lam · 06-Anh<br>&nbsp;07-Ban-in · 08-Cam-nang</div>${p('Tên file: XoDay-[loại]-[biến thể]-[yyyy-mm].', 13.5)}`, { gap: 8 }) +
      card(`${eb('MẪU TỰ LÀM')}` + rows(['Poster món mới A3', 'Bài đăng vuông, tin 24 giờ', 'Bảng giá A4', 'Thông báo nghỉ, đổi giờ', 'Thẻ Wi‑Fi, phiếu quà'], 13.5), { gap: 6, grow: true }), 14) +
    card(`${eb('CHỈ SỐ · ĐO TUẦN RA MẮT, RỒI MỖI QUÝ')}` + kv([
      ['Google Maps', 'Điểm trung bình, số đánh giá mới'],
      ['Lời khách', '% đánh giá nhắc “phin”, “sofa”, “các em”'],
      ['Quay lại', '% khách quay lại trong 30 ngày (Thẻ thân với em nối với máy tính tiền)'],
      ['Kênh đặt', 'Đơn qua Zalo so với app giao đồ ăn'],
      ['Giờ ngả lưng', 'Tỷ lệ kín chỗ 14:00–17:00'],
      ['Nhận ra Boss', 'Cho 30 khách xem Boss không kèm chữ, đếm số người gọi đúng tên quán'],
    ], 13.5, '112px') + `<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px">${pill('Mục tiêu: [ĐIỀN SAU KHI CÓ SỐ NỀN]', C.butter, C.esp)}</div>`, { gap: 6 }),
    16, 'flex-grow: 1'));

// ---------- 31 Pháp lý ----------
P.Legal = page('Legal', 'PHÁP LÝ', 'Pháp lý', 'Giữ cái tên trước khi in hàng loạt',
  'Tổng hợp 11/2026 để chuẩn bị hồ sơ, không thay cho tư vấn luật. Đối chiếu lại với Cục Sở hữu trí tuệ và phòng văn hóa địa phương.',
  grid('minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 0.95fr)',
    card(`${eb('NHÃN HIỆU')}` + kv([
      ['Tra cứu', '“Xô”, “Xofa” và dấu hiệu gần giống trên thư viện số của Cục Sở hữu trí tuệ, WIPO Global Brand Database'],
      ['Mẫu nhãn', 'Logo bốn ô + chữ “xô đây” (logo ngang). Cân nhắc nộp riêng nhãn hình Boss, Em Ngả, Em Ngơ'],
      ['Nhóm', '43 dịch vụ quán cà phê · 30 cà phê, trà, bánh · 35 bán lẻ nếu bán hàng hóa'],
      ['Loại trừ', '“Đây” là từ thông dụng, dễ bị ghi là yếu tố không bảo hộ; phần cần bảo hộ là “Xô” đi cùng logo'],
      ['Lệ phí', 'Giảm 50% đến hết 31/12/2026 (Thông tư 64/2025)'],
      ['Thời gian', 'Thực tế 18–24 tháng. Hỏi Cục về thẩm định nhanh và nộp qua VNeID'],
      ['Merch', 'Chỉ được bảo hộ cho hàng hóa đã đăng ký; hỏi luật sư nếu bán merch'],
    ], 13.5, '86px'), { gap: 6 }) +
    col(card(`${eb('BIỂN HIỆU')}` + rows(['Luật Quảng cáo sửa đổi 75/2025/QH15, hiệu lực 1/1/2026; Nghị định 342/2025', 'Biển ghi tên cơ sở đúng giấy đăng ký kinh doanh, địa chỉ, số điện thoại', 'Có tiếng Việt; chữ nước ngoài ≤ 3/4, đặt dưới', 'Phạt 10–15 triệu đồng (Nghị định 87/2026)', 'Hỏi phòng văn hóa về kích thước biển trước khi làm'], 13.5), { gap: 6 }) +
      card(`${eb('MẪU DÒNG PHÁP LÝ TRÊN BIỂN')}<div style="background: ${C.esp}; border-radius: 12px; padding: 12px 14px; text-align: center"><div style="${FD} font-size: 30px; color: ${C.cream}; line-height: 1">xô đây</div><div style="${FB} font-size: 11.5px; font-weight: 600; letter-spacing: .06em; color: ${C.butter}; margin-top: 6px">[TÊN HỘ KINH DOANH] · 93 MARINA, ECOPARK · [SỐ ĐIỆN THOẠI]</div></div>`, { gap: 8, grow: true }), 14) +
    col(card(`${eb('GIẤY TỜ')}` + rows(['Giấy đăng ký hộ kinh doanh', 'Giấy chứng nhận an toàn thực phẩm (cần để lên GrabFood, ShopeeFood)'], 13.5), { gap: 6 }) +
      card(`${eb('BẢN QUYỀN TÀI SẢN')}` + rows(['Phông Baloo 2, Be Vietnam Pro, Patrick Hand: giấy phép OFL, dùng thương mại được', 'Nhạc phát trong quán: kiểm tra giấy phép quyền tác giả', 'Ảnh: tự chụp hoặc có giấy phép; ảnh có mặt khách phải xin phép'], 13.5), { gap: 6, grow: true }), 14),
    16, 'flex-grow: 1'));

// ---------- write new pages ----------
for (const [n, html] of Object.entries(P)) fs.writeFileSync(path.join(DIR, `${n}.dc.html`), html);

// ---------- renumber every page's eyebrow ----------
let renum = 0;
for (const n of ORDER.slice(1)) {
  const f = path.join(DIR, `${n}.dc.html`);
  let s = fs.readFileSync(f, 'utf8');
  const s2 = s.replace(/(letter-spacing: 0\.2em; color: #B44C37">)\d\d( — )/, `$1${num(n)}$2`);
  if (!/letter-spacing: 0\.2em; color: #B44C37">\d\d — /.test(s)) console.warn('no eyebrow in', n);
  if (s2 !== s) renum++;
  fs.writeFileSync(f, s2);
}

// ---------- canvas.json for the design canvas ----------
const canvas = JSON.parse(fs.readFileSync(path.join(DIR, 'canvas.json'), 'utf8'));
canvas.boards = {}; canvas.order = [];
ORDER.forEach((n, i) => {
  const key = `${n}.dc.html`;
  canvas.boards[key] = { x: (i % 4) * 1680, y: Math.floor(i / 4) * 1120, w: 1600, h: 1000, title: i ? `${NN(i)} ${TITLES[n]}` : 'Bìa' };
  canvas.order.push(key);
});
fs.writeFileSync(path.join(DIR, 'canvas.json'), JSON.stringify(canvas));
fs.writeFileSync(path.join(path.dirname(__filename), 'book-order.json'), JSON.stringify(ORDER));
console.log('new pages', Object.keys(P).length, '· renumbered', renum, '· total pages', ORDER.length);
