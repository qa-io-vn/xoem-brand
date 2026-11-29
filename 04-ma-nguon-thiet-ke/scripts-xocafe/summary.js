// One-image overview board of the Xô Đây identity. Run from repo root.
// node 04-ma-nguon-thiet-ke/scripts-xocafe/summary.js 01-cam-nang/XoDay-Tong-quan.jpg
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const R = process.cwd();
const u = p => 'file:///' + path.resolve(R, p).split(path.sep).join('/');
const out = process.argv[2];

const BOOK = require('./book-order.json');
const bookTitle = n => fs.readFileSync(`${R}/04-ma-nguon-thiet-ke/cam-nang/${n}.dc.html`, 'utf8').match(/<title>([^<]*)<\/title>/)[1].replace(/^Xô Đây – /, '');
const WEB = [['W01_Home', 'Trang chủ'], ['W02_Menu', 'Thực đơn'], ['W03_Booking', 'Đặt bàn'], ['W04_Shop', 'Quà lưu niệm'], ['W05_Story', 'Câu chuyện'], ['W06_Events', 'Sự kiện'], ['W07_Careers', 'Tuyển dụng'], ['W08_Blog', 'Góc đọc']];
const APP = [['app-khach/C01_Home', 'Trang chủ'], ['app-khach/C02_Menu', 'Thực đơn'], ['app-khach/C03_Item', 'Chi tiết món'], ['app-khach/C04_Cart', 'Giỏ hàng'], ['app-khach/C06_Track', 'Theo dõi đơn'], ['app-khach/C07_Points', 'Tích điểm'],
  ['app-nhan-vien/S09_Login', 'NV · Đăng nhập'], ['app-nhan-vien/S01_CheckIn', 'NV · Vào ca'], ['app-nhan-vien/S02_Queue', 'NV · Pha chế'], ['app-nhan-vien/S15_Shipper', 'Shipper · Đơn giao'], ['app-nhan-vien/S05_Stock', 'NV · Còn/hết món'], ['app-nhan-vien/S06_Dashboard', 'QL · Tổng quan']];
const COLORS = [['Đất Nung', '#C8553D', 'màu chính', '#F6EEDF'], ['Kem Sữa', '#F6EEDF', 'nền', '#2B1D16'], ['Nâu Cà Phê', '#2B1D16', 'chữ, viền', '#F6EEDF'],
  ['Vàng Bơ', '#F2C14E', 'điểm nhấn', '#2B1D16'], ['Rêu Sồi', '#5E7A4A', 'trà, cây', '#F6EEDF'], ['Cát Mịn', '#E8D5B5', 'màu phụ', '#2B1D16']];
const L = f => u(`02-bo-file-thuong-hieu/1-Logo/SVG/${f}`), D = f => u(`02-bo-file-thuong-hieu/2-Dau-tron/${f}`), M = f => u(`02-bo-file-thuong-hieu/3-Linh-vat/${f}.png`);

const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Patrick+Hand&display=swap">
<style>
:root { --kem:#F6EEDF; --giay:#FFFCF6; --nau:#2B1D16; --dat:#C8553D; --bo:#F2C14E; --reu:#5E7A4A; --cat:#E8D5B5; --chi:#E6D8C0; --mo:#6A5A4F;
  --d:'Baloo 2','Be Vietnam Pro',sans-serif; --b:'Be Vietnam Pro',sans-serif; --h:'Patrick Hand','Be Vietnam Pro',cursive; }
* { box-sizing: border-box; margin: 0; }
body { width: 2400px; background: var(--kem); color: var(--nau); font: 18px/1.5 var(--b); padding: 64px 72px 56px; }
.eb { font-size: 15px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; color: var(--dat); margin-bottom: 14px; }
h2 { font: 800 34px/1.05 var(--d); margin-bottom: 18px; }
.card { background: var(--giay); border: 2px solid var(--chi); border-radius: 26px; padding: 30px 32px; }
.top { display: grid; grid-template-columns: 1.25fr 1fr; gap: 36px; align-items: stretch; }
.hero { display: flex; flex-direction: column; justify-content: center; padding-right: 20px; }
.hero .logo { width: 820px; display: block; }
.hero .slogan { font: 52px/1.1 var(--h); color: var(--dat); margin-top: 26px; }
.hero .story { font-size: 23px; max-width: 60ch; margin-top: 18px; }
.hero .meta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 24px; }
.pill { font-size: 17px; font-weight: 600; padding: 8px 18px; border-radius: 999px; background: var(--giay); border: 2px solid var(--chi); }
.trio { background: var(--dat); border-radius: 34px; display: grid; grid-template-columns: 1fr 1.25fr 1fr; align-items: end; gap: 14px; padding: 40px 36px 30px; position: relative; }
.trio figure { text-align: center; }
.trio img { width: 100%; display: block; }
.trio figcaption { font: 800 30px/1 var(--d); color: var(--kem); margin-top: 12px; }
.trio figcaption small { display: block; font: 21px/1.2 var(--h); color: var(--bo); margin-top: 6px; }
.row { display: grid; gap: 28px; margin-top: 30px; }
.r2 { grid-template-columns: 1.35fr 1fr 1fr 1.25fr; }
.logos { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; gap: 14px; }
.lt { border-radius: 18px; display: grid; place-items: center; padding: 16px; border: 2px solid var(--chi); min-height: 130px; }
.lt img { max-width: 100%; max-height: 128px; display: block; }
.lt.wide { grid-column: span 2; min-height: 120px; }
.lt.wide img { max-height: 88px; }
.cap { font-size: 15px; color: var(--mo); margin-top: 12px; }
.sw { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.sw div { border-radius: 16px; padding: 16px 16px 14px; height: 150px; display: flex; flex-direction: column; justify-content: flex-end; border: 2px solid rgba(43,29,22,.08); }
.sw b { font: 800 21px/1 var(--d); }
.sw span { font-size: 14px; opacity: .85; }
.type > div { padding: 12px 0; border-bottom: 2px dashed var(--chi); }
.type > div:last-child { border-bottom: 0; }
.type small { display: block; font-size: 13px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--dat); }
.t1 { font: 800 40px/1.1 var(--d); }
.t2 { font: 500 21px/1.4 var(--b); }
.t3 { font: 32px/1.15 var(--h); color: var(--dat); }
.voice { margin-top: 18px; }
.voice p { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 16px; padding: 9px 0; border-top: 2px dashed var(--chi); }
.voice s { color: var(--mo); }
.voice b { font-weight: 600; }
.hosts { display: flex; flex-direction: column; gap: 12px; }
.host { display: grid; grid-template-columns: 84px 1fr; gap: 16px; align-items: center; border-radius: 18px; padding: 12px 16px; }
.host img { width: 84px; height: 84px; object-fit: contain; }
.host b { display: block; font: 800 24px/1.05 var(--d); }
.host i { display: block; font: normal 20px/1.15 var(--h); margin-top: 2px; }
.host span { display: block; font-size: 15px; margin-top: 4px; }
.book { display: grid; grid-template-columns: repeat(11, 1fr); gap: 14px 12px; }
.book figure img { width: 100%; display: block; border-radius: 8px; border: 1.5px solid var(--chi); }
.book figcaption { font-size: 12.5px; font-weight: 600; margin-top: 5px; line-height: 1.25; }
.r4 { grid-template-columns: 1.1fr 1fr; }
.web { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.web img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: top; display: block; border-radius: 10px; border: 1.5px solid var(--chi); }
.app { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px 14px; }
.app img { width: 100%; display: block; border-radius: 14px; border: 1.5px solid var(--chi); box-shadow: 0 8px 18px rgba(43,29,22,.10); }
figcaption.s { font-size: 13px; font-weight: 600; margin-top: 6px; text-align: center; }
.foot { display: flex; justify-content: space-between; gap: 24px; margin-top: 30px; padding-top: 22px; border-top: 2px solid var(--chi); font-size: 17px; color: var(--mo); }
.foot b { color: var(--nau); }
</style></head><body>

<div class="top">
  <div class="hero">
    <div class="eb">Bộ nhận diện thương hiệu · 2026</div>
    <img class="logo" src="${L('XoDay-logo-ngang-mau.svg')}">
    <div class="slogan">Ghé vào. Ngồi xuống. Có em lo.</div>
    <p class="story">Quán cà phê pha chậm ở 93 Marina, Ecopark. <b>“Xô” là tên gọi thân của Xofa; “đây” là quán đáp “Xô đây!”.</b> Quán xưng “em”, và luôn có ba em Boss, Em Ngả, Em Ngơ lo cho bạn từ ly đầu tiên tới lúc về.</p>
    <div class="meta"><span class="pill">Logo: xô đây (viết thường)</span><span class="pill">Câu văn: Xô Đây</span><span class="pill">Gọi thân: “ghé Xô”</span><span class="pill">@xoday.ecopark · xoday.vn</span></div>
  </div>
  <div class="trio">
    <figure><img src="${M('Em-Ngo')}"><figcaption>Em Ngơ<small>trà &amp; cây</small></figcaption></figure>
    <figure><img src="${M('Boss')}"><figcaption>Boss<small>pha cà phê</small></figcaption></figure>
    <figure><img src="${M('Em-Nga')}"><figcaption>Em Ngả<small>bánh &amp; giờ chiều</small></figcaption></figure>
  </div>
</div>

<div class="row r2">
  <div class="card">
    <div class="eb">Logo &amp; dấu tròn</div>
    <div class="logos">
      <div class="lt" style="background:#2B1D16"><img src="${L('XoDay-logo-doc-nen-toi.svg')}"></div>
      <div class="lt" style="background:#F6EEDF"><img src="${D('XoDay-dau-tron-mau.svg')}"></div>
      <div class="lt" style="background:#C8553D"><img src="${L('XoDay-bieu-tuong-trang.svg')}"></div>
      <div class="lt" style="background:#FFFFFF"><img src="${D('XoDay-dau-tron-den.svg')}"></div>
      <div class="lt wide" style="background:#F2C14E"><img src="${L('XoDay-chu-mau.svg')}"></div>
    </div>
    <p class="cap">Logo bốn ô: X O, trái tim, ly cà phê. 4 kiểu × 4 màu, SVG chữ đã thành nét. Dấu tròn cho tem, con dấu, ly giấy.</p>
  </div>
  <div class="card">
    <div class="eb">Màu</div>
    <div class="sw">${COLORS.map(([n, h, r, fg]) => `<div style="background:${h};color:${fg}"><b>${n}</b><span>${h} · ${r}</span></div>`).join('')}</div>
  </div>
  <div class="card type">
    <div class="eb">Chữ</div>
    <div><small>Baloo 2 ExtraBold · tiêu đề</small><div class="t1">Ngồi xuống, có em lo</div></div>
    <div><small>Be Vietnam Pro · nội dung</small><div class="t2">Cà phê phin pha chậm, sữa đặc vừa đủ ngọt, đá viên to để tan từ từ.</div></div>
    <div><small>Patrick Hand · viết tay</small><div class="t3">psst… ly này Em Ngơ pha đấy</div></div>
    <div class="voice"><div class="eb" style="margin-bottom:8px">Giọng nói · thay vì / Xô nói</div><p><s>“Vui lòng chờ trong giây lát.”</s><b>“Đợi xíu nha, Em Ngơ đang pha.”</b></p><p><s>“Cảm ơn quý khách.”</s><b>“Cảm ơn bạn đã ghé Xô. Mai lại ghé nhé!”</b></p><p><s>“Wi‑Fi miễn phí.”</s><b>“Wi‑Fi mạnh, ghế mềm, cứ ngồi lâu, có em lo.”</b></p></div>
  </div>
  <div class="card">
    <div class="eb">Thực đơn · mỗi em lo một góc</div>
    <div class="hosts">
      <div class="host" style="background:#F3C7BC"><img src="${M('Boss')}"><div><b>Boss pha · Cà phê phin</b><i>“Ngồi đi, vội gì.”</i><span>Phin đen · Phin sữa · Bạc xỉu · Cà phê muối</span></div></div>
      <div class="host" style="background:#D3E0C8"><img src="${M('Em-Ngo')}"><div><b>Nhà Em Ngơ · Trà &amp; cây</b><i>“Ơ… mình vừa định làm gì nhỉ?”</i><span>Trà đào cam sả · Trà sen vàng · Matcha sữa</span></div></div>
      <div class="host" style="background:#FBE3A4"><img src="${M('Em-Nga')}"><div><b>Nhà Em Ngả · Bánh &amp; giờ chiều</b><i>“Năm phút nữa thôi…”</i><span>Bánh chuối nướng · Croissant bơ · Giờ ngả lưng 14:00–17:00</span></div></div>
    </div>
  </div>
</div>

<div class="row"><div class="card">
  <div class="eb">Cẩm nang thương hiệu · ${BOOK.length} trang · 5 phần: nền tảng, yếu tố lõi, ứng dụng, trải nghiệm &amp; dịch vụ, quản trị &amp; pháp lý</div>
  <div class="book">${BOOK.map((n, i) => { const nn = String(i).padStart(2, '0'); return `<figure><img src="${u(`01-cam-nang/trang/XoDay-${nn}-${n}.jpg`)}"><figcaption>${nn} · ${bookTitle(n)}</figcaption></figure>`; }).join('')}</div>
</div></div>

<div class="row r4">
  <div class="card">
    <div class="eb">Website · 8 trang</div>
    <div class="web">${WEB.map(([f, c]) => `<figure><img src="${u(`03-website-zalo-app/website/${f}.jpg`)}"><figcaption class="s">${c}</figcaption></figure>`).join('')}</div>
  </div>
  <div class="card">
    <div class="eb">Ứng dụng Zalo · 20 màn hình cho khách, 18 cho nhân viên, shipper &amp; quản lý</div>
    <div class="app">${APP.map(([f, c]) => `<figure><img src="${u(`03-website-zalo-app/${f}.png`)}"><figcaption class="s">${c}</figcaption></figure>`).join('')}</div>
  </div>
</div>

<div class="foot">
  <span><b>Xô Đây</b> · 93 Marina, Ecopark, Văn Giang, Hưng Yên · Mở cửa 07:00–23:00</span>
  <span>Tên tài khoản, tên miền là gợi ý, cần kiểm tra còn trống · Giá và món trong ảnh là minh họa</span>
</div>
</body></html>`;

(async () => {
  const tmp = path.join(require('os').tmpdir(), '_xoday_summary.html');
  fs.writeFileSync(tmp, html);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 2400, height: 1600, deviceScaleFactor: 2 });
  await p.goto('file:///' + tmp.split(path.sep).join('/'), { waitUntil: 'networkidle0', timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 400));
  const h = await p.evaluate(() => document.body.scrollHeight);
  await p.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true });
  await b.close();
  console.log('height css', h);
})();
