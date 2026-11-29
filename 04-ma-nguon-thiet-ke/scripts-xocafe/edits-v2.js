// Handbook v2: edits to existing pages after the brand audit. Run once from repo root.
const fs = require('fs'), path = require('path');
const DIR = path.join(process.cwd(), '04-ma-nguon-thiet-ke/cam-nang');
const edits = {
  'Story.dc.html': [
    ['Cà phê pha phin, pha chậm. Không ai hối khách, không ai hối nhân viên.', 'Pha phin từng ly. Không ai hối khách, nhưng món vẫn ra đúng giờ.'],
  ],
  'LogoRules.dc.html': [
    ['>Logo chính dùng cho mọi nơi. Dấu tròn dùng cho tem dán, con dấu, ly giấy. Biểu tượng vuông dùng làm ảnh đại diện, biểu tượng ứng dụng và biểu tượng trình duyệt.<',
     '>Logo ngang (Boss + chữ) là chữ ký chính, dùng mặc định. Dấu tròn cho tem, con dấu, ly giấy. Boss đứng riêng chỉ dùng cho ảnh đại diện, biểu tượng ứng dụng, merch. Đôi mắt lệch của Boss là cố ý, không vẽ lại cho cân.<'],
    ['>Logo chính<', '>Chữ ký chính<'],
    ['>Biểu tượng + chữ<', '>Biểu tượng + chữ · dùng mặc định<'],
  ],
  'Main.dc.html': [
    ['>BỘ NHẬN DIỆN THƯƠNG HIỆU · 2026<', '>BỘ NHẬN DIỆN THƯƠNG HIỆU · PHIÊN BẢN 2.0 · 11/2026<'],
  ],
  'ColorType.dc.html': [
    ['Mã CMYK là quy đổi tham khảo, cần in thử để chốt màu.<', 'Mã CMYK là quy đổi tham khảo, cần in thử để chốt màu. Chữ nhỏ và nút dùng bản đậm #B44C37 · #597446 · #87601A (trang 07).<'],
  ],
  'Specs.dc.html': [
    ['>In thử để chốt màu CMYK<', '>In thử để chốt CMYK, ghi mã PMS. Chữ và nút: #B44C37 · #597446 · #87601A<'],
  ],
  'Signage.dc.html': [
    // legal line on the storefront sign (Luật 75/2025/QH15): business name, address, phone in Vietnamese
    ['color: #F6EEDF; padding-top: 7px; white-space: nowrap">xô cafe</div></div>',
     'color: #F6EEDF; padding-top: 7px; white-space: nowrap">xô cafe</div><div style="font-family: \'Be Vietnam Pro\', system-ui, sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; color: #F2C14E; margin-top: 6px; white-space: nowrap">[TÊN HỘ KINH DOANH] · 93 MARINA, ECOPARK · [SĐT]</div></div>'],
  ],
};
for (const [f, pairs] of Object.entries(edits)) {
  const p = path.join(DIR, f);
  let s = fs.readFileSync(p, 'utf8');
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(`${f}: expected 1 match, got ${n}: ${a.slice(0, 60)}`); process.exit(1); }
    s = s.replace(a, b);
  }
  fs.writeFileSync(p, s);
}
console.log('edited', Object.keys(edits).length, 'pages');
