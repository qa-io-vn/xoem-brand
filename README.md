# Xô Cafe · Bộ thiết kế thương hiệu

Quán cà phê pha chậm ở 93 Marina, Ecopark (Văn Giang, Hưng Yên). Tên cũ: Xofa.
“Xô” là tên gọi thân của Xofa. Quán tự xưng là “em” và luôn có ba em Boss, Em Ngả, Em Ngơ lo cho khách.

> **Ghé vào. Ngồi xuống. Có em lo.**

## Trong kho này có gì

| Thư mục | Nội dung | Dùng khi |
|---|---|---|
| `01-cam-nang/` | Cẩm nang thương hiệu 22 trang (`XoCafe-Bo-nhan-dien.pdf`) và ảnh JPG từng trang | Xem tổng thể, gửi người mới, gửi xưởng tham khảo |
| `02-bo-file-thuong-hieu/` | Logo SVG/PNG (4 kiểu × 4 màu), dấu tròn (4 màu), linh vật Boss · Em Ngả · Em Ngơ, 3 mẫu họa tiết. Đọc `DOC-TRUOC.txt` trước | Gửi xưởng in, làm biển, đăng mạng xã hội |
| `03-website-zalo-app/` | Website 8 trang, ứng dụng Zalo cho khách (16 màn hình), cho nhân viên và quản lý (14 màn hình), 8 trang tổng hợp, bản PDF `XoCafe-Website-ZaloApp.pdf` | Giao cho người lập trình |
| `docs/` | Bản thiết kế bấm thử (HTML), mở `docs/index.html` hoặc bật GitHub Pages để xem online | Xem luồng gọi món như thật |
| `04-ma-nguon-thiet-ke/` | Tệp nguồn thiết kế (`cam-nang/`, `website-zalo-app/`), script dựng ảnh và logo (`scripts-xocafe/`), script 3D (`3d/`), script Python cũ thời Xo em (`scripts/`) | Chỉnh sửa, dựng lại khi đổi màu, đổi chữ |
| `05-luu-tru/` | Bản cuối Xo em (`xo-em/`), bốn phương án tên đã so sánh (`chon-ten/`), bộ Xô Ngơ, so sánh logo Xofa · Xô Ngơ · Xo em, bộ cốc giấy Chử Đồng Tử | Tham khảo, không dùng chính thức |
| `06-tai-lieu/` | Link đặc tả kỹ thuật và kế hoạch đổi tên | Lên kế hoạch, giao việc |
| `07-mo-hinh-3d/` | Boss, Em Ngả, Em Ngơ dạng 3D: tệp `.glb` có khung xương và hoạt ảnh, tệp Blender, ảnh dựng, trang xem 3D | Làm game, Zalo Mini App, video, standee |

## Tên và logo

- Chữ logo viết thường: **xô cafe** (Baloo 2 ExtraBold), đặt cạnh biểu tượng Boss, chiếc ghế cũng là chiếc cốc.
- Trong câu văn viết “Xô Cafe”. Khi nói thân mật gọi tắt “Xô”: “ghé Xô”, “ba em nhà Xô”.
- Không dùng hình cái xô. Không kèm dòng phụ tiếng Anh dưới logo.
- Dấu tròn (tem, con dấu, ly giấy) thay cho logo 4 ô của bản Xo em.

## Thực đơn: mỗi em lo một góc

| Góc | Món | Câu của em |
|---|---|---|
| Boss pha | Cà phê phin | “Ngồi đi, vội gì.” |
| Nhà Em Ngơ | Trà & cây | “Ơ… mình vừa định làm gì nhỉ?” |
| Nhà Em Ngả | Bánh & giờ chiều, có Giờ ngả lưng 14:00–17:00 | “Năm phút nữa thôi…” |

Áp dụng trên biển menu (cẩm nang trang 05), trang Thực đơn của website và màn hình Thực đơn trong ứng dụng Zalo.

## Màu

| Tên | Mã | Vai trò |
|---|---|---|
| Đất Nung | `#C8553D` | Màu chính |
| Kem Sữa | `#F6EEDF` | Màu nền |
| Nâu Cà Phê | `#2B1D16` | Chữ, đường viền |
| Vàng Bơ | `#F2C14E` | Điểm nhấn |
| Rêu Sồi | `#5E7A4A` | Dòng trà, cây |
| Cát Mịn | `#E8D5B5` | Màu phụ |

Mã CMYK trong cẩm nang là quy đổi tham khảo. In thử trước khi in số lượng lớn.

## Phông chữ

Miễn phí trên Google Fonts, giấy phép mở OFL: **Baloo 2** (chữ logo, tiêu đề), **Be Vietnam Pro** (nội dung), **Patrick Hand** (chữ viết tay).

## Việc cần làm trước khi dùng thật

- Điền giá món, tên món thật, số điện thoại, Wi‑Fi, thông tin chỗ đỗ xe (các ô `[GIÁ]`, `[SỐ]`, `[NGÀY]`, `[SỐ ĐIỆN THOẠI]`…).
- Tên tài khoản `@xocafe.ecopark` và tên miền `xocafe.vn` là gợi ý, cần kiểm tra còn trống.
- Tra cứu nhãn hiệu “Xô Cafe” trên cơ sở dữ liệu của Cục Sở hữu trí tuệ trước khi in số lượng lớn. “Cafe” là từ chung, phần cần bảo hộ là chữ “Xô” đi cùng logo.
- Khách gõ không dấu “xo cafe” dễ ra kết quả khác: ghi rõ “Ecopark” trong phần mô tả của Google Maps và mạng xã hội (không chèn vào tên).
- Ứng dụng Zalo mới là thiết kế giao diện, chưa phải ứng dụng chạy thật.

## Xem bản bấm thử trên mạng (GitHub Pages)

1. Vào **Settings → Pages** của kho này.
2. Mục *Source* chọn nhánh `main`, thư mục `/docs`, bấm **Save**.
3. Sau khoảng 1–2 phút, trang hiện ở địa chỉ GitHub hiển thị ngay trên mục Pages.

Nếu kho để chế độ riêng tư, GitHub Pages có thể cần gói trả phí. Khi đó cứ tải kho về rồi mở `docs/index.html` bằng trình duyệt.

## Sửa thiết kế và dựng lại

Tệp thiết kế là HTML tĩnh: sửa trực tiếp trong `04-ma-nguon-thiet-ke/cam-nang/*.dc.html` (cẩm nang) và `04-ma-nguon-thiet-ke/website-zalo-app/*.dc.html` (website, ứng dụng Zalo). Sau đó dựng lại bằng Node.js 18+ và Google Chrome:

```
cd 04-ma-nguon-thiet-ke/scripts-xocafe && npm install && cd ../..

node 04-ma-nguon-thiet-ke/scripts-xocafe/render.js check   # báo chữ tràn khung
node 04-ma-nguon-thiet-ke/scripts-xocafe/render.js all     # ảnh cẩm nang, web, app, trang tổng hợp, 2 file PDF
node 04-ma-nguon-thiet-ke/scripts-xocafe/sync-docs.js      # cập nhật bản bấm thử trong docs/
node 04-ma-nguon-thiet-ke/scripts-xocafe/logos.js          # file logo và dấu tròn (SVG chữ đã thành nét, PNG)
node 04-ma-nguon-thiet-ke/scripts-xocafe/restamp.js        # sau khi sửa stamp.js, cập nhật dấu tròn trong cẩm nang
```

Chạy các lệnh từ thư mục gốc của kho. Chrome cài ở chỗ khác thì đặt biến `CHROME_PATH`. Phông Baloo 2 dùng để chuyển chữ thành nét nằm sẵn trong `scripts-xocafe/fonts/`.

## Lịch sử

- **26/11/2026**: đổi tên sang Xô Cafe. Làm lại toàn bộ cẩm nang, logo, dấu tròn, website, ứng dụng Zalo, thực đơn theo ba em. Bản Xo em cuối cùng nằm ở `05-luu-tru/xo-em/` và tag git `xo-em-ban-cuoi`.
- 26/11/2026: so sánh bốn phương án tên Xô Êm, Xô Ngơ, Mê Lâu, Xô Cafe (`05-luu-tru/chon-ten/`). Chọn Xô Cafe.
- 25/11/2026: linh vật 3D có khung xương và hoạt ảnh (`07-mo-hinh-3d/`).
- 25/11/2026: website thêm 5 trang (Quà lưu niệm, Câu chuyện, Sự kiện & workshop, Tuyển dụng, Góc đọc); ứng dụng Zalo thêm 14 màn hình trạng thái.
