// One long vertical overview image of the Xô Đây identity, sized for phone reading (1080 px wide).
// node 04-ma-nguon-thiet-ke/scripts-xocafe/summary-dai.js 01-cam-nang/XoDay-Tong-quan-dai.jpg   (run from repo root)
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const R = process.cwd();
const u = p => 'file:///' + path.resolve(R, p).split(path.sep).join('/');
const out = process.argv[2];

const BOOK = require('./book-order.json');
const bookTitle = n => fs.readFileSync(`${R}/04-ma-nguon-thiet-ke/cam-nang/${n}.dc.html`, 'utf8').match(/<title>([^<]*)<\/title>/)[1].replace(/^Xô Đây – /, '');
const WEB = [['W01_Home', 'Trang chủ'], ['W02_Menu', 'Thực đơn'], ['W03_Booking', 'Đặt bàn'], ['W04_Shop', 'Quà lưu niệm'], ['W05_Story', 'Câu chuyện'], ['W06_Events', 'Sự kiện'], ['W07_Careers', 'Tuyển dụng'], ['W08_Blog', 'Góc đọc']];
const APP_C = [['C01_Home', 'Trang chủ'], ['C02_Menu', 'Thực đơn'], ['C03_Item', 'Chi tiết món'], ['C04_Cart', 'Giỏ hàng'], ['C06_Track', 'Theo dõi đơn'], ['C07_Points', 'Tích điểm']];
const APP_S = [['S09_Login', 'Đăng nhập'], ['S01_CheckIn', 'Vào ca'], ['S02_Queue', 'Hàng đợi pha'], ['S15_Shipper', 'Shipper · đơn giao'], ['S05_Stock', 'Còn / hết món'], ['S06_Dashboard', 'Tổng quan']];
const COLORS = [['Đất Nung', '#C8553D', 'Màu chính', '#F6EEDF'], ['Kem Sữa', '#F6EEDF', 'Màu nền', '#2B1D16'], ['Nâu Cà Phê', '#2B1D16', 'Chữ, đường viền', '#F6EEDF'],
  ['Vàng Bơ', '#F2C14E', 'Điểm nhấn', '#2B1D16'], ['Rêu Sồi', '#5E7A4A', 'Dòng trà, cây', '#F6EEDF'], ['Cát Mịn', '#E8D5B5', 'Màu phụ', '#2B1D16']];
const L = f => u(`02-bo-file-thuong-hieu/1-Logo/SVG/${f}`), D = f => u(`02-bo-file-thuong-hieu/2-Dau-tron/${f}`), M = f => u(`02-bo-file-thuong-hieu/3-Linh-vat/${f}.png`);
const sec = (eb, h, body, cls = '') => `<section class="${cls}"><div class="eb">${eb}</div><h2>${h}</h2>${body}</section>`;

const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Patrick+Hand&display=swap">
<style>
:root { --kem:#F6EEDF; --giay:#FFFCF6; --nau:#2B1D16; --dat:#C8553D; --bo:#F2C14E; --reu:#5E7A4A; --cat:#E8D5B5; --chi:#E6D8C0; --mo:#6A5A4F;
  --d:'Baloo 2','Be Vietnam Pro',sans-serif; --b:'Be Vietnam Pro',sans-serif; --h:'Patrick Hand','Be Vietnam Pro',cursive; }
* { box-sizing: border-box; margin: 0; }
body { width: 1080px; background: var(--kem); color: var(--nau); font: 30px/1.5 var(--b); }
section { padding: 64px 56px; border-top: 3px solid var(--chi); }
.eb { font-size: 21px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--dat); margin-bottom: 10px; }
h2 { font: 800 58px/1.05 var(--d); margin-bottom: 30px; }
p + p { margin-top: 14px; }
.muted { color: var(--mo); }

.hero { padding: 72px 56px 60px; border-top: 0; }
.hero .logo { width: 100%; display: block; margin-top: 18px; }
.slogan { font: 70px/1.1 var(--h); color: var(--dat); margin-top: 30px; }
.story { font-size: 33px; margin-top: 22px; }

.trio { background: var(--dat); color: var(--kem); border-top: 0; }
.trio .eb { color: var(--bo); }
.trio h2 { color: var(--kem); }
.trio-row { display: grid; grid-template-columns: 1fr 1.2fr 1fr; gap: 20px; align-items: end; }
.trio figure { text-align: center; }
.trio img { width: 100%; display: block; }
.trio b { display: block; font: 800 40px/1 var(--d); margin-top: 16px; }
.trio i { display: block; font: normal 28px/1.15 var(--h); color: var(--bo); margin-top: 6px; }

.facts { display: flex; flex-direction: column; gap: 20px; }
.fact { background: var(--giay); border: 3px solid var(--chi); border-radius: 30px; padding: 30px 34px; }
.fact .big { font: 800 48px/1.05 var(--d); color: var(--dat); margin-bottom: 8px; }
.spell { display: grid; grid-template-columns: auto 1fr; gap: 10px 24px; }
.spell dt { font-weight: 700; }
.spell dd { margin: 0; }

.logos { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.lt figure, figure.lt { margin: 0; }
.lt .g { border-radius: 28px; border: 3px solid var(--chi); display: grid; place-items: center; padding: 34px; height: 400px; }
.lt .g img { max-width: 100%; max-height: 100%; display: block; }
.lt.wide { grid-column: span 2; }
.lt.wide .g { height: 300px; padding: 40px 56px; }
.lt figcaption { font-size: 26px; font-weight: 600; margin-top: 10px; }

.sw { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.sw div { border-radius: 26px; height: 220px; padding: 26px 28px; display: flex; flex-direction: column; justify-content: flex-end; border: 3px solid rgba(43,29,22,.08); }
.sw b { font: 800 40px/1.05 var(--d); }
.sw span { font-size: 25px; }

.type > div { padding: 22px 0; border-bottom: 3px dashed var(--chi); }
.type > div:first-of-type { padding-top: 0; }
.type small { display: block; font-size: 21px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--dat); margin-bottom: 6px; }
.t1 { font: 800 64px/1.08 var(--d); }
.t2 { font: 500 32px/1.45 var(--b); }
.t3 { font: 52px/1.15 var(--h); color: var(--dat); }
.voice { margin-top: 40px; display: flex; flex-direction: column; gap: 16px; }
.vrow { background: var(--giay); border: 3px solid var(--chi); border-radius: 24px; padding: 22px 28px; }
.vrow s { display: block; color: var(--mo); font-size: 26px; }
.vrow b { display: block; font-weight: 600; font-size: 31px; margin-top: 4px; }

.host { border-radius: 30px; overflow: hidden; border: 3px solid var(--chi); background: var(--giay); }
.host + .host { margin-top: 24px; }
.host-head { display: grid; grid-template-columns: 170px 1fr; gap: 26px; align-items: center; padding: 26px 30px; }
.host-head img { width: 170px; height: 170px; object-fit: contain; }
.host-head small { display: block; font-size: 21px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.host-head b { display: block; font: 800 46px/1.05 var(--d); }
.host-head i { display: block; font: normal 34px/1.15 var(--h); margin-top: 6px; }
.host ul { list-style: none; padding: 10px 34px 18px; margin: 0; }
.host li { padding: 14px 0; border-bottom: 3px dashed var(--chi); }
.host li:last-child { border-bottom: 0; }
.host .note { margin: 0 24px 24px; background: var(--kem); border-radius: 20px; padding: 18px 24px; font-size: 28px; }

.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 30px 24px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px 22px; }
.shot img { width: 100%; display: block; border-radius: 16px; border: 3px solid var(--chi); }
.shot.web img { aspect-ratio: 1 / 1; object-fit: cover; object-position: top; }
.shot.app img { border-radius: 24px; box-shadow: 0 10px 24px rgba(43,29,22,.10); }
.shot figcaption { font-size: 25px; font-weight: 600; margin-top: 10px; line-height: 1.3; }
.shot.app figcaption { text-align: center; }
.sub { font: 800 38px/1.1 var(--d); margin: 8px 0 22px; }
.sub + .grid3 + .sub { margin-top: 44px; }

.todo { background: var(--bo); border-top: 0; }
.todo .eb { color: var(--nau); }
.todo ul { padding-left: 38px; display: flex; flex-direction: column; gap: 14px; }
footer { padding: 44px 56px 60px; font-size: 26px; color: var(--mo); border-top: 3px solid var(--chi); }
footer b { color: var(--nau); }
</style></head><body>

<section class="hero">
  <div class="eb">Bộ nhận diện thương hiệu · 2026</div>
  <img class="logo" src="${L('XoDay-logo-ngang-mau.svg')}">
  <div class="slogan">Ghé vào. Ngồi xuống.<br>Có em lo.</div>
  <p class="story">Quán cà phê pha chậm ở 93 Marina, Ecopark. <b>“Xô” là tên gọi thân của Xofa; “đây” là quán đáp “Xô đây!”.</b> Quán xưng “em”, và luôn có ba em Boss, Em Ngả, Em Ngơ lo cho bạn từ ly đầu tiên tới lúc về.</p>
</section>

<section class="trio">
  <div class="eb">Linh vật</div><h2>Ba em nhà Xô</h2>
  <div class="trio-row">
    <figure><img src="${M('Em-Ngo')}"><b>Em Ngơ</b><i>lo trà &amp; cây</i></figure>
    <figure><img src="${M('Boss')}"><b>Boss</b><i>pha cà phê</i></figure>
    <figure><img src="${M('Em-Nga')}"><b>Em Ngả</b><i>lo bánh &amp; giờ chiều</i></figure>
  </div>
</section>

${sec('Tên', 'Xô Đây là một cái tên, không phải cái xô', `<div class="facts">
  <div class="fact"><div class="big">Xofa → Xô Đây</div><p>Khách quen vẫn gọi tắt Xofa là “Xô”, nên quán giữ chữ “Xô” và thêm “Đây”: tiếng quán đáp “Xô đây!”, khớp với câu “Tìm là thấy em”. Nhận diện không dùng hình cái xô.</p></div>
  <div class="fact"><div class="big">Quán xưng “em”</div><p>Khách chỉ việc ngồi. Gọi món, trả tiền, tích điểm, dọn bàn: có các em lo.</p></div>
  <div class="fact"><div class="big">Cách viết</div><dl class="spell"><dt>Logo</dt><dd>xô đây (viết thường)</dd><dt>Câu văn</dt><dd>Xô Đây</dd><dt>Gọi thân</dt><dd>“ghé Xô”, “ba em nhà Xô”</dd><dt>Tài khoản</dt><dd>@xoday.ecopark<br>xoday.vn (gợi ý)</dd></dl></div>
</div>`)}

${sec('Nền tảng thương hiệu', 'Một chỗ quen để ghé', `<div class="facts"><div class="fact" style="background:#B44C37;border-color:#B44C37;color:#F6EEDF"><div class="big" style="color:#F2C14E;font-size:30px">Câu định vị</div><p style="font-size:34px;line-height:1.3;font-weight:600">Cho người sống và làm việc quanh Ecopark cần một chỗ ngồi lâu, Xô Đây là quán cà phê phin xưng “em”: khách chỉ việc ngồi, các em lo phần còn lại.</p></div><div class="fact"><div class="big">Lời hứa &amp; bằng chứng</div><p>① Gọi món tại bàn bằng QR hoặc Zalo<br>② Phin Boss pha mang ra bàn khi còn nhỏ giọt<br>③ Nhân viên nhớ tên và món quen<br>④ Nước được châm, bàn được dọn, không cần gọi</p></div><div class="fact"><div class="big">Xô không làm</div><p>Không đua tốc độ bán mang đi · không giảm giá sâu · không nhạc to, không TV · không bao giờ hối khách đứng dậy.</p></div></div>`)}

${sec('Logo &amp; dấu tròn', 'Xô yêu cà phê', `<p style="margin-bottom:30px">Logo bốn ô theo khung logo Xofa, đặt cạnh chữ “xô đây” viết thường. Hàng trên đọc ra “XO”, là Xô; hàng dưới là trái tim và ly cà phê. Mỗi kiểu có 4 bản màu. Dấu tròn dùng cho tem dán, con dấu, ly giấy.</p>
<div class="logos">
  <figure class="lt wide"><div class="g" style="background:#FFFFFF"><img src="${L('XoDay-logo-ngang-mau.svg')}"></div><figcaption>Logo ngang</figcaption></figure>
  <figure class="lt"><div class="g" style="background:#2B1D16"><img src="${L('XoDay-logo-doc-nen-toi.svg')}"></div><figcaption>Logo dọc, nền tối</figcaption></figure>
  <figure class="lt"><div class="g" style="background:#F6EEDF"><img src="${D('XoDay-dau-tron-mau.svg')}"></div><figcaption>Dấu tròn</figcaption></figure>
  <figure class="lt"><div class="g" style="background:#C8553D"><img src="${L('XoDay-bieu-tuong-trang.svg')}"></div><figcaption>Biểu tượng, in trắng</figcaption></figure>
  <figure class="lt"><div class="g" style="background:#FFFFFF"><img src="${D('XoDay-dau-tron-den.svg')}"></div><figcaption>Dấu tròn, một màu</figcaption></figure>
  <figure class="lt wide"><div class="g" style="background:#F2C14E"><img src="${L('XoDay-chu-mau.svg')}"></div><figcaption>Chữ logo</figcaption></figure>
</div>`)}

${sec('Màu', 'Ấm như ghế, ngọt như sữa', `<div class="sw">${COLORS.map(([n, h, r, fg]) => `<div style="background:${h};color:${fg}"><b>${n}</b><span>${h} · ${r}</span></div>`).join('')}</div>`)}

${sec('Chữ &amp; giọng nói', 'Nói như một người bạn hơi lơ đãng', `<div class="type">
  <div><small>Baloo 2 ExtraBold · tiêu đề</small><div class="t1">Ngồi xuống, có em lo</div></div>
  <div><small>Be Vietnam Pro · nội dung</small><div class="t2">Cà phê phin pha chậm, sữa đặc vừa đủ ngọt, đá viên to để tan từ từ.</div></div>
  <div><small>Patrick Hand · viết tay</small><div class="t3">psst… ly này Em Ngơ pha đấy</div></div>
</div>
<div class="voice">
  <div class="vrow"><s>Thay vì: “Vui lòng chờ trong giây lát.”</s><b>Xô nói: “Đợi xíu nha, Em Ngơ đang pha.”</b></div>
  <div class="vrow"><s>Thay vì: “Cảm ơn quý khách.”</s><b>Xô nói: “Cảm ơn bạn đã ghé Xô. Mai lại ghé nhé!”</b></div>
  <div class="vrow"><s>Thay vì: “Wi‑Fi miễn phí.”</s><b>Xô nói: “Wi‑Fi mạnh, ghế mềm, cứ ngồi lâu, có em lo.”</b></div>
</div>`)}

${sec('Thực đơn', 'Mỗi em lo một góc', `
<div class="host"><div class="host-head" style="background:#F3C7BC"><img src="${M('Boss')}"><div><small>Boss pha</small><b>Cà phê phin</b><i>“Ngồi đi, vội gì.”</i></div></div>
  <ul><li>Cà phê phin đen</li><li>Cà phê phin sữa</li><li>Bạc xỉu</li><li>Cà phê muối · bán chạy</li></ul></div>
<div class="host"><div class="host-head" style="background:#D3E0C8"><img src="${M('Em-Ngo')}"><div><small>Nhà Em Ngơ</small><b>Trà &amp; cây</b><i>“Ơ… mình vừa định làm gì nhỉ?”</i></div></div>
  <ul><li>Trà đào cam sả</li><li>Trà sen vàng</li><li>Matcha sữa</li></ul></div>
<div class="host"><div class="host-head" style="background:#FBE3A4"><img src="${M('Em-Nga')}"><div><small>Nhà Em Ngả</small><b>Bánh &amp; giờ chiều</b><i>“Năm phút nữa thôi…”</i></div></div>
  <ul><li>Bánh chuối nướng</li><li>Croissant bơ</li></ul><div class="note"><b>Giờ ngả lưng 14:00–17:00</b>: ly thứ hai [ƯU ĐÃI], ưu tiên ghế sofa.</div></div>
<p class="muted" style="margin-top:24px">Tên món là minh họa. Điền món và giá thật trước khi in.</p>`)}

${sec('Sổ tay tạp dề', 'Khẩu hiệu là ba bước phục vụ', `<div class="facts"><div class="fact"><div class="big">1 · Ghé vào</div><p>Chào trong 5 giây khi khách bước vào. Mời ngồi, chỉ ổ cắm, chỗ êm.</p></div><div class="fact"><div class="big">2 · Ngồi xuống</div><p>Mang menu và nước lọc tới bàn. Nhận gọi món tại bàn hoặc chỉ mã QR.</p></div><div class="fact"><div class="big">3 · Có em lo</div><p>Mang phin đang nhỏ giọt ra bàn: “Ngồi đi, vội gì.” Châm nước không đợi gọi, dọn bàn khi khách về.</p></div><div class="fact" style="background:#2B1D16;border-color:#2B1D16;color:#F6EEDF"><div class="big" style="color:#F2C14E">Luật vàng</div><p>Nhân vật được ngố, nhân viên thì không. Không quên món, không để khách chờ mà không báo.</p></div></div>`)}

${sec('Cẩm nang thương hiệu', `${BOOK.length} trang, chia 5 phần`, `<div class="grid2">${BOOK.map((n, i) => { const nn = String(i).padStart(2, '0'); return `<figure class="shot"><img src="${u(`01-cam-nang/trang/XoDay-${nn}-${n}.jpg`)}"><figcaption>${nn} · ${bookTitle(n)}</figcaption></figure>`; }).join('')}</div>`)}

${sec('Website', '8 trang', `<div class="grid2">${WEB.map(([f, c]) => `<figure class="shot web"><img src="${u(`03-website-zalo-app/website/${f}.jpg`)}"><figcaption>${c}</figcaption></figure>`).join('')}</div>`)}

${sec('Ứng dụng Zalo', '38 màn hình', `
<div class="sub">Cho khách · 20 màn hình</div>
<div class="grid3">${APP_C.map(([f, c]) => `<figure class="shot app"><img src="${u(`03-website-zalo-app/app-khach/${f}.png`)}"><figcaption>${c}</figcaption></figure>`).join('')}</div>
<div class="sub">Cho nhân viên, shipper &amp; quản lý · 18 màn hình</div>
<div class="grid3">${APP_S.map(([f, c]) => `<figure class="shot app"><img src="${u(`03-website-zalo-app/app-nhan-vien/${f}.png`)}"><figcaption>${c}</figcaption></figure>`).join('')}</div>`)}

<section class="todo">
  <div class="eb">Trước khi in và đưa lên mạng</div>
  <ul>
    <li>Điền giá, món thật, số điện thoại, Wi‑Fi vào các ô [GIÁ], [SỐ], [NGÀY].</li>
    <li>Kiểm tra @xoday.ecopark và xoday.vn còn trống.</li>
    <li>Tra nhãn hiệu “Xô Đây” ở Cục Sở hữu trí tuệ trước khi in số lượng lớn.</li>
    <li>In thử để chốt màu Đất Nung trên ly giấy và biển.</li>
  </ul>
</section>
<footer><b>Xô Đây</b> · 93 Marina, Ecopark, Văn Giang, Hưng Yên · Mở cửa 07:00–23:00</footer>
</body></html>`;

(async () => {
  const tmp = path.join(require('os').tmpdir(), '_xoday_summary_dai.html');
  fs.writeFileSync(tmp, html);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1600, deviceScaleFactor: 1 });
  await p.goto('file:///' + tmp.split(path.sep).join('/'), { waitUntil: 'networkidle0', timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 400));
  const h = await p.evaluate(() => document.body.scrollHeight);
  console.log('height css', h);
  // capture in slices (Chrome cannot grab more than ~16k px at once), then stitch on a canvas
  const parts = [];
  for (let y = 0; y < h; y += 4000) {
    const buf = await p.screenshot({ type: 'png', clip: { x: 0, y, width: 1080, height: Math.min(4000, h - y) }, captureBeyondViewport: true });
    parts.push('data:image/png;base64,' + Buffer.from(buf).toString('base64'));
  }
  const s2 = await b.newPage();
  const data = await s2.evaluate(async (parts, h) => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = h;
    const g = c.getContext('2d');
    let y = 0;
    for (const src of parts) { const im = new Image(); im.src = src; await im.decode(); g.drawImage(im, 0, y); y += im.height; }
    return c.toDataURL('image/jpeg', 0.86);
  }, parts, h);
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
})();
