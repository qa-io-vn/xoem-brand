// Thử 20 bản logo 4 ô "X O / ♥ + một hình" cho Xô Cafe. Đọc: “Xô yêu …”.
// Ghi SVG từng bản + trang so sánh vào 05-luu-tru/logo-tim/. Chạy từ thư mục gốc của kho.
const fs = require('fs'), path = require('path');
const ot = require('opentype.js');
const puppeteer = require('puppeteer-core');
const ROOT = process.cwd();
const OUT = `${ROOT}/05-luu-tru/logo-tim`;
const F = ot.loadSync(path.join(__dirname, 'fonts/Baloo2-800-latin.woff'));
const ESP = '#2B1D16', CREAM = '#F6EEDF', TERRA = '#C8553D', LINE = '#E6D8C0', MUTED = '#6A5A4F';
const C = CREAM, D = ESP; // hình màu kem trên ô nâu; D dùng để khoét chi tiết

const CELL = 100, GAP = 12, R = 20, SIZE = 212;
const POS = [[0, 0], [112, 0], [0, 112], [112, 112]];
const rr = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
const capH = (() => { const b = F.charToGlyph('X').getPath(0, 0, 100).getBoundingBox(); return b.y2 - b.y1; })();
const FS = 100 * 50 / capH;
const letter = (ch, [px, py]) => { const g = F.charToGlyph(ch), b = g.getPath(0, 0, FS).getBoundingBox(); return g.getPath(px + 50 - (b.x1 + b.x2) / 2, py + 50 - (b.y1 + b.y2) / 2, FS).toPathData(2); };
const LX = letter('X', POS[0]), LO = letter('O', POS[1]);

const st = (d, w = 6, c = C) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"></path>`;
const fl = (d, c = C) => `<path d="${d}" fill="${c}"></path>`;
const HEART = fl('M50,75 C43,69 25,58 25,42 C25,32.5 32,26 40.5,26 C45,26 48.4,28.4 50,32 C51.6,28.4 55,26 59.5,26 C68,26 75,32.5 75,42 C75,58 57,69 50,75 Z');
const mug = (x, y, flip) => `<g transform="translate(${x} ${y}) ${flip ? 'scale(-1 1)' : ''}">${fl('M-10,-14 h20 v18 a8,8 0 0 1 -8,8 h-4 a8,8 0 0 1 -8,-8 z')}${st('M10,-9 h3 a5,5 0 0 1 0,10 h-3', 4.5)}</g>`;
const arc = (cx, cy, r) => { const k = r * Math.SQRT1_2; return `M${(cx - k).toFixed(1)},${(cy - k).toFixed(1)} A${r},${r} 0 0 1 ${(cx + k).toFixed(1)},${(cy - k).toFixed(1)}`; };
const star = (cx, cy, ro, ri) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' L') + ' Z';
const ray = (cx, cy, deg, r1, r2) => { const a = deg * Math.PI / 180; return `M${(cx + r1 * Math.cos(a)).toFixed(1)},${(cy - r1 * Math.sin(a)).toFixed(1)} L${(cx + r2 * Math.cos(a)).toFixed(1)},${(cy - r2 * Math.sin(a)).toFixed(1)}`; };

// 20 hình ghép với trái tim (toạ độ trong ô 0..100)
const ICONS = [
  ['ly-ca-phe', 'Ly cà phê', 'Xô yêu cà phê. Dễ hiểu nhất, ai nhìn cũng ra quán cà phê.',
    fl('M28,46 h36 v12 a16,16 0 0 1 -16,16 h-4 a16,16 0 0 1 -16,-16 z') + st('M64,51 h3 a7,7 0 0 1 0,14 h-4', 6) + st('M40,38 q-4,-4.5 0,-9 q4,-4.5 0,-9', 5) + st('M53,38 q-4,-4.5 0,-9 q4,-4.5 0,-9', 5)],
  ['phin', 'Phin cà phê', 'Xô yêu cà phê phin. Riêng của Việt Nam, đúng món chính của quán.',
    fl(rr(45, 17, 10, 7, 2)) + fl(rr(33, 22, 34, 7, 3)) + fl('M34,31 h32 l-3,18 h-26 z') + fl(rr(23, 50, 54, 6, 3)) + fl('M34,60 h32 v3 a11,11 0 0 1 -11,11 h-10 a11,11 0 0 1 -11,-11 z')],
  ['hat-ca-phe', 'Hạt cà phê', 'Xô yêu từng hạt. Gọn, in nhỏ vẫn rõ.',
    `<g transform="rotate(-30 50 50)"><ellipse cx="50" cy="50" rx="17" ry="25" fill="${C}"></ellipse>${st('M50,27 c-9,10 9,22 0,46', 5, D)}</g>`],
  ['giot', 'Giọt cà phê', 'Phin nhỏ từng giọt, không ai hối. Hình đơn giản nhất trong 20 bản.',
    fl('M50,22 C50,22 30,46 30,58 a20,20 0 0 0 40,0 C70,46 50,22 50,22 Z') + st('M40,59 a10,10 0 0 0 8,9', 4.5, D)],
  ['sofa', 'Ghế sofa', 'Xô yêu chỗ ngồi. Nối với Boss và câu “Ngồi xuống”.',
    fl(rr(30, 28, 40, 26, 7)) + fl(rr(21, 42, 13, 26, 6)) + fl(rr(66, 42, 13, 26, 6)) + fl(rr(30, 50, 40, 16, 4)) + st('M34,52 h32', 3, D) + fl(rr(29, 66, 7, 8, 2)) + fl(rr(64, 66, 7, 8, 2))],
  ['nha', 'Ngôi nhà', 'Như ở nhà. Hợp với “chỗ quen để ghé”.',
    `<path d="M50,25 L75,46 h-7 v26 h-36 v-26 h-7 Z" fill="${C}" stroke="${C}" stroke-width="5" stroke-linejoin="round"></path>` + fl(rr(44, 55, 12, 19, 3), D)],
  ['ghim', 'Ghim vị trí', 'Xô yêu Ecopark, chỗ hẹn quen. Hợp với Google Maps, biển chỉ đường.',
    fl('M50,77 C50,77 28,55 28,40 a22,22 0 0 1 44,0 C72,55 50,77 50,77 Z') + `<circle cx="50" cy="40" r="8" fill="${D}"></circle>`],
  ['la-non', 'Lá non', 'Trà và cây, góc của Em Ngơ. Gợi sự mới, xanh.',
    st('M50,75 V47', 6) + fl('M50,54 C35,54 25,45 25,31 C40,31 50,40 50,54 Z') + fl('M50,47 C50,33 60,24 76,24 C76,39 66,47 50,47 Z')],
  ['hoa-sen', 'Hoa sen', 'Trà sen vàng, chất Việt. Nét nhiều, in nhỏ dễ dính.',
    fl('M50,25 C59,36 59,54 50,67 C41,54 41,36 50,25 Z') + fl('M47,67 C35,67 23,59 21,44 C34,45 44,53 47,67 Z') + fl('M53,67 C65,67 77,59 79,44 C66,45 56,53 53,67 Z') + st('M30,74 h40', 5)],
  ['croissant', 'Bánh sừng bò', 'Bánh và giờ chiều, góc của Em Ngả.',
    fl('M21,62 Q25,38 50,36 Q75,38 79,62 Q71,57 64,60 Q59,50 50,50 Q41,50 36,60 Q29,57 21,62 Z') + st('M39,40 L43,51', 3.5, D) + st('M50,37 V50', 3.5, D) + st('M61,40 L57,51', 3.5, D)],
  ['ly-da', 'Ly đá mang đi', 'Cà phê đá, mang đi, giao tận nơi. Hợp giai đoạn giao đi.',
    fl('M32,37 h36 l-4,37 h-28 z') + fl(rr(28, 30, 44, 8, 4)) + st('M55,30 L60,17 h8', 5) + fl(rr(39, 46, 9, 9, 2), D) + `<rect x="52" y="52" width="9" height="9" rx="2" fill="${D}" transform="rotate(15 56.5 56.5)"></rect>`],
  ['cung-ly', 'Hai ly cụng nhau', 'Hẹn nhau ở Xô. Ấm, có người đi cùng; in nhỏ hơi rối.',
    `<g transform="rotate(-14 36 56)">${mug(36, 56, true)}</g><g transform="rotate(14 64 56)">${mug(64, 56, false)}</g>` + st('M50,24 v7', 4.5) + st('M42,28 l3,5', 4.5) + st('M58,28 l-3,5', 4.5)],
  ['mat-troi', 'Mặt trời mọc', 'Ly đầu ngày. Quán mở từ 7 giờ sáng.',
    fl('M29,64 a21,21 0 0 1 42,0 Z') + [160, 125, 90, 55, 20].map(a => st(ray(50, 64, a, 27, 35), 5)).join('') + st('M22,72 h56', 5)],
  ['trang', 'Trăng và zzz', 'Ngả lưng một chút, như Em Ngả. Hợp giờ chiều, giờ tối.',
    `<circle cx="45" cy="54" r="22" fill="${C}"></circle><circle cx="56" cy="45" r="18" fill="${D}"></circle>` + st('M60,24 h11 l-11,12 h11', 4.5)],
  ['mat-cuoi', 'Mặt cười mắt lệch', 'Vui, thân. Mắt một to một nhỏ như Boss.',
    `<circle cx="50" cy="50" r="25" fill="${C}"></circle><circle cx="41" cy="45" r="5" fill="${D}"></circle><circle cx="60" cy="46" r="3.2" fill="${D}"></circle>` + st('M39,57 Q50,67 61,57', 5, D)],
  ['tin-nhan', 'Bong bóng tin nhắn', 'Có em lo, nhắn là có em. Hợp Zalo, đặt món qua app.',
    fl(rr(23, 27, 54, 37, 13)) + fl('M35,61 L31,75 L47,63 Z') + [38, 50, 62].map(x => `<circle cx="${x}" cy="45.5" r="4.2" fill="${D}"></circle>`).join('')],
  ['not-nhac', 'Nốt nhạc', 'Nhạc nhỏ, không TV. Hợp không khí quán.',
    `<ellipse cx="36" cy="66" rx="9" ry="6.5" fill="${C}" transform="rotate(-20 36 66)"></ellipse><ellipse cx="63" cy="60" rx="9" ry="6.5" fill="${C}" transform="rotate(-20 63 60)"></ellipse>` + st('M43.5,64 V32', 6) + st('M70.5,58 V26', 6) + fl('M40.5,29 L73.5,23 V32 L40.5,38 Z')],
  ['so-mo', 'Quyển sổ mở', 'Đọc chậm, viết chậm. Nối với sổ, workshop làm sổ.',
    fl('M48,33 C41,27 31,27 23,31 V70 C31,66 41,66 48,71 Z') + fl('M52,33 C59,27 69,27 77,31 V70 C69,66 59,66 52,71 Z')],
  ['wifi', 'Wi-Fi', 'Wi-Fi mạnh, ngồi làm việc lâu được. Rõ nhưng hơi giống quán net.',
    [11, 23, 35].map(r => st(arc(50, 70, r), 7)).join('') + `<circle cx="50" cy="70" r="5" fill="${C}"></circle>`],
  ['ngoi-sao', 'Ngôi sao', 'Khách thân, tích dấu. Hợp thẻ tích điểm; hơi chung chung.',
    `<path d="${star(50, 52, 25, 11)}" fill="${C}" stroke="${C}" stroke-width="5" stroke-linejoin="round"></path>`],
];

function mark(icon) {
  return `<path fill="${ESP}" d="${rr(...POS[0], 100, 100, R)}"></path><path fill="${CREAM}" d="${LX}"></path>`
    + `<path fill="${TERRA}" d="${rr(...POS[1], 100, 100, R)}"></path><path fill="${CREAM}" d="${LO}"></path>`
    + `<path fill="${TERRA}" d="${rr(...POS[2], 100, 100, R)}"></path><g transform="translate(${POS[2][0]} ${POS[2][1]})">${HEART}</g>`
    + `<path fill="${ESP}" d="${rr(...POS[3], 100, 100, R)}"></path><g transform="translate(${POS[3][0]} ${POS[3][1]})">${icon}</g>`;
}
const svgFile = icon => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">${mark(icon)}</svg>`;
const inl = (icon, size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true" style="display:block">${mark(icon)}</svg>`;

const PICKS = ['phin', 'sofa', 'ly-ca-phe'];
const card = ([slug, name, why, icon], i) => `<div style="background:#FBF6EC;border:1.5px solid ${PICKS.includes(slug) ? '#597446' : LINE};border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:12px">`
  + `<div style="display:flex;align-items:flex-end;gap:14px">${inl(icon, 150)}<div style="display:flex;flex-direction:column;gap:8px;align-items:center">${inl(icon, 48)}${inl(icon, 28)}<span style="font-size:11px;color:${MUTED}">cỡ nhỏ</span></div></div>`
  + `<div style="display:flex;align-items:baseline;gap:8px"><span style="font-family:'Baloo 2';font-weight:800;font-size:24px;color:#B44C37">${String(i + 1).padStart(2, '0')}</span><span style="font-family:'Baloo 2';font-weight:800;font-size:22px">${name}</span>${PICKS.includes(slug) ? `<span style="margin-left:auto;padding:3px 10px;border-radius:999px;background:#EEF3E8;color:#597446;font-weight:700;font-size:13px">Nên chọn</span>` : ''}</div>`
  + `<div style="font-size:15px;line-height:1.45;color:${ESP}">${why}</div></div>`;
const lock = slug => { const ic = ICONS.find(x => x[0] === slug); return `<div style="flex:1;background:#FBF6EC;border-radius:20px;padding:26px 28px;display:flex;align-items:center;gap:22px">${inl(ic[3], 130)}<div style="font-family:'Baloo 2';font-weight:800;font-size:66px;line-height:1;color:${ESP}">xô cafe</div></div>`; };
const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600;700&display=swap"><style>body{margin:0;background:#F1E9DA;color:${ESP};font-family:'Be Vietnam Pro',sans-serif}</style></head><body><div style="width:2000px;box-sizing:border-box;padding:70px">`
  + `<div style="font-weight:700;font-size:17px;letter-spacing:.2em;color:#B44C37">THỬ LOGO 4 Ô · X O / TRÁI TIM + MỘT HÌNH</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:68px;line-height:1.05;margin-top:10px">20 cách ghép trái tim</div>`
  + `<div style="font-size:21px;color:${MUTED};margin-top:12px;max-width:1300px">Hàng trên giữ “X O”. Hàng dưới là trái tim và một hình, đọc thành “Xô yêu …”. Màu giữ như logo X O / X X: ô đậm ở chéo trái trên và phải dưới. Mỗi bản có thêm cỡ 48px và 28px để xem in nhỏ còn rõ không.</div>`
  + `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:22px;margin-top:44px">${ICONS.map(card).join('')}</div>`
  + `<div style="font-family:'Baloo 2';font-weight:800;font-size:34px;margin:52px 0 16px">Ba bản nên chọn, đặt cạnh chữ</div>`
  + `<div style="display:flex;gap:22px">${PICKS.map(lock).join('')}</div>`
  + `<div style="font-size:17px;color:${MUTED};margin-top:18px">Phin: riêng của Việt Nam, đúng món chính, không quán nào khác dùng chung được. Ghế sofa: nối với Boss và câu “Ngồi xuống”. Ly cà phê: dễ hiểu nhất, nhưng nhiều quán đã dùng.</div>`
  + `</div></body></html>`;

(async () => {
  fs.mkdirSync(`${OUT}/SVG`, { recursive: true });
  ICONS.forEach(([slug, , , icon], i) => fs.writeFileSync(`${OUT}/SVG/XoCafe-tim-${String(i + 1).padStart(2, '0')}-${slug}.svg`, svgFile(icon)));
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const pg = await b.newPage();
  const tmp = `${OUT}/_sheet.html`; fs.writeFileSync(tmp, sheet);
  await pg.setViewport({ width: 2000, height: 1200 });
  await pg.goto('file:///' + tmp.split(path.sep).join('/'), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}/So-sanh-20-logo-tim.jpg`, type: 'jpeg', quality: 90, fullPage: true });
  fs.unlinkSync(tmp); await b.close();
  console.log(ICONS.length, 'bản →', OUT);
})();
