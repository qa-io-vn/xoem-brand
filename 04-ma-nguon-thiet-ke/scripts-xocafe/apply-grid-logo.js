// Đổi logo sang 4 ô X O / X X trên mọi trang cẩm nang, website, app (27/11/2026). Chạy một lần từ thư mục gốc.
// Biểu tượng ghế-ly Boss được thay ở chỗ đóng vai logo; chỗ Boss làm ảnh món, sticker, ảnh đại diện khách thì giữ.
const fs = require('fs'), path = require('path');
const grid = require('./grid-mark.js');
const SRC = path.join(process.cwd(), '04-ma-nguon-thiet-ke');

// vị trí (đếm từ 0, theo thứ tự trong file) của các biểu tượng GIỮ NGUYÊN Boss
const KEEP = {
  'website-zalo-app/C01_Home': [0, 1],            // ảnh món
  'website-zalo-app/C02_Menu': [0, 1, 2, 3, 4],   // góc của Boss + ảnh món
  'website-zalo-app/C03_Item': [0],
  'website-zalo-app/C04_Cart': [0, 1],
  'website-zalo-app/C08_Account': [0],            // ảnh đại diện của khách
  'website-zalo-app/Main': [1, 2, 3, 4],          // ảnh món
  'website-zalo-app/S03_Order': [0, 1],
  'website-zalo-app/S05_Stock': [0, 1, 2, 3, 4, 5, 6, 7, 8],
  'website-zalo-app/S08_MenuAdmin': [0, 1, 2, 3],
  'website-zalo-app/W02_Menu': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'website-zalo-app/W04_Shop': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'website-zalo-app/W08_Blog': [1, 2, 3, 4, 5, 6], // ảnh bài viết
  'cam-nang/Merch1': [2, 4, 5],                   // góc trang có linh vật, sticker linh vật
  'cam-nang/Merch2': [3, 4],                      // huy hiệu linh vật
  'cam-nang/SocialPlus': [6, 7],                  // ảnh bìa video có linh vật
  'cam-nang/Zalo': [3, 4, 5, 6, 7, 8],            // ảnh món trong app
};
const SKIP = new Set(['website-zalo-app/S16_Bar', 'website-zalo-app/S17_Refund']); // dựng lại bằng gd1-screens.js

// chữ mô tả logo cũ → mô tả logo mới
const TEXT = {
  'cam-nang/Logo': [
    ['>Chiếc ghế cũng là chiếc cốc<', '>Bốn ô, một chỗ cho bạn<'],
    ['>Biểu tượng là một chiếc sofa nhìn chính diện, đặt trên đĩa lót nên đồng thời là một ly cà phê. Hai con mắt lệch to nhỏ là Em Ngơ đang nhìn bạn; hai làn khói trên lưng ghế là hơi cà phê nóng.<',
      '>Logo giữ khung bốn ô của Xofa, tên cũ của quán. Hàng trên đọc ra “XO”, là Xô. Ba chữ X vây quanh một chữ O: chữ O nổi lên như một chỗ ngồi còn trống, chờ bạn ghé.<'],
  ],
  'cam-nang/LogoRules': [
    ['>Logo ngang (Boss + chữ) là chữ ký chính, dùng mặc định. Dấu tròn cho tem, con dấu, ly giấy. Boss đứng riêng chỉ dùng cho ảnh đại diện, biểu tượng ứng dụng, merch. Đôi mắt lệch của Boss là cố ý, không vẽ lại cho cân.<',
      '>Logo ngang (bốn ô + chữ) là chữ ký chính, dùng mặc định. Dấu tròn cho tem, con dấu, ly giấy. Bốn ô đứng riêng dùng cho ảnh đại diện, biểu tượng ứng dụng, merch. Giữ đúng thứ tự X O / X X và màu từng ô; không đảo ô, không thay chữ.<'],
  ],
  'cam-nang/CharacterRules': [['>Chào khách, ảnh đại diện, biểu tượng app, dấu tròn<', '>Chào khách, góc thực đơn, sticker, bài đăng<']],
  'cam-nang/Contents': [['Mọi bố cục luôn có Đất Nung hoặc Boss.', 'Mọi bố cục luôn có Đất Nung hoặc logo bốn ô.'], ['>Boss + chữ', '>Logo bốn ô + chữ']],
  'cam-nang/Legal': [['>Boss + chữ', '>Logo bốn ô + chữ']],
  'cam-nang/Mascots': [['Chiếc ghế đầu tiên của quán, cũng chính là biểu tượng trên logo.', 'Chiếc ghế đầu tiên của quán, người giữ chỗ cho khách.']],
  'cam-nang/Specs': [['Ảnh đại diện: biểu tượng nền Đất Nung', 'Ảnh đại diện: logo bốn ô']],
  'cam-nang/GoogleMaps': [['>Biểu tượng vuông nền Đất Nung<', '>Logo bốn ô, nền Kem<']],
};

const RE = /<svg width="([\d.]+)" height="([\d.]+)" viewBox="0 0 200 200" role="img" aria-label="Biểu tượng Xô Cafe" style="([^"]*)">([\s\S]*?)<\/svg>/g;
let total = 0, kept = 0;
for (const dir of ['cam-nang', 'website-zalo-app']) {
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.dc.html'))) {
    const key = `${dir}/${f.replace('.dc.html', '')}`;
    if (SKIP.has(key)) continue;
    const p = path.join(SRC, dir, f);
    let s = fs.readFileSync(p, 'utf8');
    const keep = new Set(KEEP[key] || []);
    let i = -1, n = 0;
    s = s.replace(RE, (m, w, h, style, inner) => {
      i++;
      if (keep.has(i)) { kept++; return m; }
      const body = (inner.match(/<path d="M26,100[^"]*" fill="(#[0-9A-Fa-f]{6})" stroke="(#[0-9A-Fa-f]{6})"/) || []);
      if (!body.length) throw new Error(`${key} #${i}: không đọc được màu biểu tượng`);
      n++;
      return grid.svg(w, { body: body[1], ink: body[2] }, { style });
    });
    for (const [a, b] of TEXT[key] || []) {
      const c = s.split(a).length - 1;
      if (c !== 1) throw new Error(`${key}: cần đúng 1 chỗ, thấy ${c}: ${a.slice(0, 50)}`);
      s = s.replace(a, b);
    }
    if (n || TEXT[key]) { fs.writeFileSync(p, s); total += n; console.log(`${key}: thay ${n}${TEXT[key] ? `, sửa ${TEXT[key].length} câu` : ''}`); }
  }
}
console.log(`tổng: thay ${total} logo, giữ ${kept} hình Boss`);
