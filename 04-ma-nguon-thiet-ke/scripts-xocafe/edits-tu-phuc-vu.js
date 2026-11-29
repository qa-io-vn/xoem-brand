// Sửa các màn và trang còn hứa “mang ra tận bàn” theo mô hình đã chốt ngày 27/11/2026:
// khách tự lấy ở quầy theo số (như Highlands), trả tiền trước; giai đoạn 1 là giao đi.
// Câu khẩu hiệu “Ghé vào. Ngồi xuống. Có em lo.” giữ nguyên. Chạy một lần từ thư mục gốc.
const fs = require('fs'), path = require('path');
const SRC = path.join(process.cwd(), '04-ma-nguon-thiet-ke');
const SCOOTER = 'M5 18a2 2 0 1 0 0-.01M19 18a2 2 0 1 0 0-.01M7 18h8l3-7h-4M14 11l-2-5H9M5 16l2-5h5';
const TABLE = 'M3 9h18M5 9v10M19 9v10M8 5h8';
const ROW = (k, v) => `<div style="display: flex; justify-content: space-between"><div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 14px; font-weight: 400; color: #6A5A4F; line-height: 1.45; ">${k}</div><div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 14px; font-weight: 600; color: #2B1D16; line-height: 1.45; ">${v}</div></div>`;

// [chuỗi cũ, chuỗi mới] — mỗi chuỗi cũ phải xuất hiện đúng 1 lần, trừ khi ghi { all: true }
const EDITS = {
  'website-zalo-app/C01_Home': [
    ['>chào bạn, bàn 12 nè<', '>chào bạn, ghé Xô nè<'],
    ['>Gọi món tại bàn, em mang ra tận nơi.<', '>Gọi trước, ra quầy lấy theo số. Ở xa em giao.<'],
    [/gap: 10px">(\r?\n)<a href="C02_Menu\.dc\.html"/, 'gap: 10px">$1<a href="C17_Address.dc.html"'],
    [TABLE, SCOOTER],
    ['>Gọi tại bàn<', '>Giao tận nơi<'],
    ['>Bàn 12 · tầng 1<', '>Ecopark · [SỐ] phút<'],
    ['>Mang đi<', '>Lấy ở quầy<'],
    ['>Hẹn giờ lấy<', '>Tới lấy theo số<'],
  ],
  'website-zalo-app/C04_Cart': [
    [TABLE, SCOOTER],
    ['>Gọi tại bàn 12<', '>Giao tới [PHÂN KHU] · [TÒA]<'],
    ['>Các em mang ra tận bàn<', '>Shipper quán giao · khoảng [SỐ] phút<'],
    [`<div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 13px; font-weight: 700; color: #B44C37; line-height: 1.45; ">Đổi</div>`,
      `<a href="C17_Address.dc.html" style="text-decoration: none; font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 13px; font-weight: 700; color: #B44C37; line-height: 1.45; ">Đổi</a>`],
    ['<div style="border-top: 1.5px dashed #E6D8C0; padding-top: 8px; display: flex; justify-content: space-between">', ROW('Phí giao', '[PHÍ GIAO]') + '<div style="border-top: 1.5px dashed #E6D8C0; padding-top: 8px; display: flex; justify-content: space-between">'],
  ],
  'website-zalo-app/C05_Checkout': [
    ['>Tại bàn 12</span>', '>Giao tận nơi</span>'],
    ['>Mang đi</span>', '>Lấy ở quầy</span>'],
    // app chỉ nhận trả online; bỏ lựa chọn “trả tại quầy”, thay bằng dòng xin hóa đơn công ty
    [/<div style="background: #FFFFFF; border: 1\.5px solid #E6D8C0; border-radius: 18px; padding: 12px; box-sizing: border-box; border-color: #E6D8C0"><div style="display: flex; align-items: center; gap: 12px"><svg(?:(?!<div style="background: #FFFFFF; border: 1\.5px)[\s\S])*?>Trả tại quầy<[\s\S]*?<\/span><\/div><\/div>/,
      `<a href="C19_Invoice.dc.html" style="text-decoration: none; color: inherit; display: block"><div style="background: #FFF8EC; border: 1.5px solid #E6D8C0; border-radius: 18px; padding: 12px; box-sizing: border-box"><div style="display: flex; align-items: center; gap: 12px"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="display: block; flex-shrink: 0"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" fill="none" stroke="#87601A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg><div style="flex-grow: 1"><div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 14px; font-weight: 700; color: #2B1D16; line-height: 1.45; ">Cần hóa đơn công ty?</div><div style="font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 12px; font-weight: 400; color: #6A5A4F; line-height: 1.45; ">Thêm mã số thuế trước khi trả tiền</div></div><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="display: block; flex-shrink: 0"><path d="M9 6l6 6-6 6" fill="none" stroke="#6A5A4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg></div></div></a>`],
    ['>Đặt món là bạn đồng ý với điều khoản của quán. Món làm xong em báo qua Zalo.<', '>Đặt món là bạn đồng ý với điều khoản của quán. Món xong em báo qua Zalo. Muốn trả tiền mặt, bạn gọi ngay ở quầy.<'],
  ],
  'website-zalo-app/C06_Track': [
    ['>Đơn #[MÃ ĐƠN]<', '>Lấy ở quầy · số [SỐ]<'],
    ['>Đang mang ra bàn 12<', '>Xong, mời bạn ra quầy lấy<'],
    ['>Xong, chúc bạn ngon miệng<', '>Đã lấy món, chúc bạn ngon miệng<'],
    ['>Gọi nhân viên</span>', '>Nhắn quán</span>'],
  ],
  'website-zalo-app/C11_PayFail': [['>#[MÃ] · Bàn 12<', '>#[MÃ] · Lấy ở quầy<']],
  'website-zalo-app/C12_Notify': [['>Cà phê phin sữa đang trên đường ra bàn 12 · 2 phút trước<', '>Cà phê phin sữa · mời bạn ra quầy lấy, số [SỐ] · 2 phút trước<']],
  'website-zalo-app/C14_History': [
    ['>Tại bàn<', '>Giao đi<'], ['>Mang đi<', '>Lấy ở quầy<'], ['>[NGÀY] · Mang đi<', '>[NGÀY] · Lấy ở quầy<'],
    ['>Hôm nay · Bàn 12<', '>Hôm nay · Lấy ở quầy<'], ['>[NGÀY] · Bàn 4<', '>[NGÀY] · Giao đi<'], ['>[NGÀY] · Bàn 7<', '>[NGÀY] · Giao đi<'],
  ],
  'website-zalo-app/S02_Queue': [['>Bàn 12<', '>Số 12<'], ['>Bàn 4<', '>Số 4<']],
  'website-zalo-app/S03_Order': [['>Bàn 12<', '>Số 12<'], ['>Xong, mang ra<', '>Xong, gọi số<']],
  'website-zalo-app/S10_Notify': [['>Đơn mới · Bàn 3<', '>Đơn mới · giao vùng A<'], ['>Bàn 6 gọi nhân viên<', '>Đơn giao #[MÃ] chưa có tài xế<']],
  'website-zalo-app/S12_Report': [['>Gọi tại bàn qua Zalo<', '>Giao đi qua app Xô<']],
  'website-zalo-app/W02_Menu': [['>Quét QR trên bàn, các em mang ra tận nơi.<', '>Gọi trong Zalo rồi ra quầy lấy theo số, hoặc để em giao tận nơi.<']],
  'website-zalo-app/W05_Story': [['>Quét QR ở bàn, các em mang ra tận nơi.<', '>Gọi trong Zalo rồi ra quầy lấy theo số, hoặc để em giao tận nơi.<']],
  'cam-nang/Platform': [
    ['khách chỉ việc ngồi, các em lo phần còn lại.', 'các em nhớ món quen, giữ chỗ ngồi sạch và không hối ai.'],
    ['① Gọi món tại bàn bằng QR hoặc Zalo, không xếp hàng.', '① Gọi trước trong Zalo, tới quầy lấy theo số, không phải chờ.'],
    ['② Phin Boss pha mang ra tận bàn khi còn nhỏ giọt.', '② Phin Boss pha trao tận tay khi còn nhỏ giọt.'],
  ],
  // Sửa thêm bằng tay sau lần chạy đầu: Platform “Ở Xô, bạn chỉ việc ngồi.” → “Ở Xô, ghế luôn chờ bạn.”, “Thân · các em lo hết” → “Thân · các em nhớ món quen”;
  // Zalo “Gọi món không cần đứng dậy” → “Gọi món không cần xếp hàng”; C01, C06 rút gọn nhãn ô cho vừa.
  'cam-nang/Story': [['khách chỉ việc ngồi, mọi thứ khác có em lo.', 'món quen được nhớ, chỗ ngồi luôn sạch, không ai hối bạn.']],
  'cam-nang/Service': [
    ['Mang menu và nước lọc tới bàn. Nhận gọi món tại bàn hoặc chỉ mã QR. Hỏi đá, đường.', 'Chào từ quầy, đưa menu và nước lọc. Nhận gọi món, thu tiền trước, đưa thẻ rung hoặc số lấy món. Hỏi đá, đường.'],
    ['Mang phin đang nhỏ giọt ra bàn: “Ngồi đi, vội gì.” Châm nước không đợi gọi.', 'Gọi số, trao phin đang nhỏ giọt: “Ngồi đi, vội gì.” Đi một vòng châm nước không đợi gọi.'],
  ],
  'cam-nang/Sensory': [['mang ra bàn khi còn nhỏ giọt', 'trao ở quầy khi còn nhỏ giọt']],
  'cam-nang/Wayfinding': [['>gọi món tại bàn, em mang ra<', '>gọi món trong Zalo, ra quầy lấy theo số<']],
  'cam-nang/Zalo': [
    ['Bạn có thể gọi món tại bàn, đặt mang đi hoặc xem điểm tích lũy ngay trong Zalo.', 'Bạn có thể đặt giao tận nơi, gọi trước rồi ra quầy lấy, hoặc xem điểm tích lũy ngay trong Zalo.'],
    ['>Bàn 12<', '>Giao đi<'], ['>Gọi tại bàn<', '>Giao tận nơi<'],
  ],
};

let total = 0;
const out = {}; // kiểm tra hết rồi mới ghi, để lỗi ở một file không làm dở dang các file khác
for (const [key, list] of Object.entries(EDITS)) {
  const p = path.join(SRC, `${key}.dc.html`);
  let s = fs.readFileSync(p, 'utf8');
  for (const [a, b, o = {}] of list) {
    const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a.source, 'g')) || []).length;
    if (n === 0 || (!o.all && n !== 1)) throw new Error(`${key}: cần đúng 1 chỗ, thấy ${n}: ${String(a).slice(0, 60)}`);
    s = typeof a === 'string' ? s.split(a).join(b) : s.replace(a, b);
    total++;
  }
  out[p] = s;
}
for (const [p, s] of Object.entries(out)) fs.writeFileSync(p, s);

// Bỏ sơ đồ bàn S04: khách tự lấy nên không cần. Tab “Bàn” ở app nhân viên đổi thành “Giao đi” (màn pha S16).
let tabs = 0;
for (const f of fs.readdirSync(path.join(SRC, 'website-zalo-app')).filter(f => /^S\d\d_.*\.dc\.html$/.test(f) && f !== 'S04_Tables.dc.html')) {
  const p = path.join(SRC, 'website-zalo-app', f);
  let s = fs.readFileSync(p, 'utf8');
  const o = s;
  s = s.replace(/<a href="S04_Tables\.dc\.html"([\s\S]*?)<\/a>/g, (m, inner) => { tabs++; return `<a href="S16_Bar.dc.html"${inner.split(TABLE).join(SCOOTER).replace('>Bàn<', '>Giao đi<')}</a>`; });
  if (s !== o) fs.writeFileSync(p, s);
}
const arch = path.join(process.cwd(), '05-luu-tru/man-bo');
fs.mkdirSync(arch, { recursive: true });
const s04 = path.join(SRC, 'website-zalo-app/S04_Tables.dc.html');
if (fs.existsSync(s04)) fs.renameSync(s04, path.join(arch, 'S04_Tables.dc.html'));
console.log(`sửa ${total} câu, đổi ${tabs} liên kết tab Bàn → Giao đi, chuyển S04 vào 05-luu-tru/man-bo/`);
