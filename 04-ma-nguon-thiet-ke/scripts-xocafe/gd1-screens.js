// Giai đoạn 1 (giao đi): 9 màn mới cho app khách, app shipper, màn quầy và quản lý.
// Ghi ra 04-ma-nguon-thiet-ke/website-zalo-app/*.dc.html cùng định dạng với 38 màn cũ.
// Chạy từ thư mục gốc của kho: node 04-ma-nguon-thiet-ke/scripts-xocafe/gd1-screens.js
const fs = require('fs'), path = require('path');
const DIR = path.join(process.cwd(), '04-ma-nguon-thiet-ke/website-zalo-app');

// ---------- màu và chữ (lấy từ các màn hiện có) ----------
const CREAM = '#F6EEDF', ESP = '#2B1D16', TERRA = '#C8553D', TD = '#B44C37', MOSS = '#5E7A4A', MD = '#597446';
const BUTTER = '#F2C14E', BD = '#87601A', SAND = '#E8D5B5', KRAFT = '#C9A27A', LEAF = '#86A266';
const MUTED = '#6A5A4F', LINE = '#E6D8C0', WHITE = '#FFFFFF', RED = '#B8382A';
const T_BUTTER = '#FFF8EC', T_TERRA = '#FBEAE6', T_MOSS = '#EEF3E8';
const SANS = "font-family: 'Be Vietnam Pro', system-ui, sans-serif";
const DISPLAY = "font-family: 'Baloo 2', 'Be Vietnam Pro', sans-serif";
const HAND = "font-family: 'Patrick Hand', 'Be Vietnam Pro', cursive";

const ICONS = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  cup: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  check: 'M5 12l5 5 9-10',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  box: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  chev: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6', down: 'M6 9l6 6 6-6',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  wallet: 'M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-5-6',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  unlock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 7.5-2',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  scooter: 'M5 18a2 2 0 1 0 0-.01M19 18a2 2 0 1 0 0-.01M7 18h8l3-7h-4M14 11l-2-5H9M5 16l2-5h5',
  chat: 'M4 5h16v11H9l-5 4z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  shelf: 'M3 5h18M3 12h18M3 19h18M5 5v14M19 5v14',
  file: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
};
const ic = (n, size = 22, color = ESP, sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="display: block; flex-shrink: 0"><path d="${ICONS[n]}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

const T = (t, s = 14, w = 400, c = ESP, x = '') => `<div style="${SANS}; font-size: ${s}px; font-weight: ${w}; color: ${c}; line-height: 1.45; ${x}">${t}</div>`;
const D = (t, s = 24, c = ESP, x = '') => `<div style="${DISPLAY}; font-weight: 800; font-size: ${s}px; color: ${c}; line-height: 1.08; ${x}">${t}</div>`;
const Hd = (t, s = 18, c = TERRA, x = '') => `<div style="${HAND}; font-size: ${s}px; color: ${c}; line-height: 1.15; ${x}">${t}</div>`;
const K = (t, c = TD, s = 11) => `<div style="${SANS}; font-size: ${s}px; font-weight: 700; letter-spacing: 0.14em; color: ${c}; text-transform: uppercase">${t}</div>`;
const link = (href, inner, st = '') => `<a href="${href}" style="text-decoration: none; color: inherit; ${st}">${inner}</a>`;
const flex = (inner, st = '') => `<div style="display: flex; ${st}">${inner}</div>`;
const col = (inner, gap = 8, st = '') => `<div style="display: flex; flex-direction: column; gap: ${gap}px; ${st}">${inner}</div>`;

function btn(t, o = {}) {
  const { href, bg = TD, fg = CREAM, border, icon, s = 15, h = 48, full = true, r = 14 } = o;
  const bd = border ? `border: 2px solid ${border};` : 'border: none;';
  const inner = `<span style="display: flex; align-items: center; justify-content: center; gap: 8px; ${full ? 'width: 100%;' : ''} min-height: ${h}px; padding: 0 ${h < 44 ? 14 : 18}px; box-sizing: border-box; background: ${bg}; color: ${fg}; ${bd} border-radius: ${r}px; ${SANS}; font-weight: 700; font-size: ${s}px; white-space: nowrap">${icon ? ic(icon, s + 3, fg) : ''}${t}</span>`;
  if (href) return `<a href="${href}" style="text-decoration: none; display: ${full ? 'block' : 'inline-block'}; ${full ? 'width: 100%;' : ''}">${inner}</a>`;
  return `<button type="button" style="all: unset; display: ${full ? 'block' : 'inline-block'}; ${full ? 'width: 100%;' : ''} cursor: pointer">${inner}</button>`;
}
const btn2 = (t, o = {}) => btn(t, { bg: WHITE, fg: ESP, border: LINE, ...o });
const btnDanger = (t, o = {}) => btn(t, { bg: WHITE, fg: RED, border: '#EBA08C', ...o });

function chip(t, on = false, o = {}) {
  const { href, s = 13, h = 36 } = o;
  const st = `display: inline-flex; align-items: center; gap: 6px; min-height: ${h}px; padding: 0 14px; border-radius: 999px; ${SANS}; font-size: ${s}px; font-weight: 600; background: ${on ? ESP : WHITE}; color: ${on ? CREAM : ESP}; border: 1.5px solid ${on ? ESP : LINE}; white-space: nowrap; box-sizing: border-box`;
  return href ? link(href, `<span style="${st}">${t}</span>`) : `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer"><span style="${st}">${t}</span></button>`;
}
const card = (inner, pad = 14, x = '', bg = WHITE) => `<div style="background: ${bg}; border: 1.5px solid ${LINE}; border-radius: 18px; padding: ${typeof pad === 'number' ? pad + 'px' : pad}; box-sizing: border-box; ${x}">${inner}</div>`;
const badge = (t, bg = BUTTER, fg = ESP, s = 11) => `<span style="display: inline-block; padding: 3px 9px; border-radius: 999px; background: ${bg}; color: ${fg}; ${SANS}; font-size: ${s}px; font-weight: 700; white-space: nowrap">${t}</span>`;
const sw = (on, label) => `<span role="switch" aria-checked="${on}" aria-label="${label}" style="display: block; position: relative; width: 44px; height: 26px; flex-shrink: 0; border-radius: 999px; background: ${on ? MD : LINE}"><span style="position: absolute; top: 3px; left: ${on ? 21 : 3}px; width: 20px; height: 20px; border-radius: 50%; background: ${WHITE}; box-shadow: 0 1px 2px rgba(43,29,22,0.25)"></span></span>`;
const radio = on => `<span aria-hidden="true" style="width: 20px; height: 20px; flex-shrink: 0; border-radius: 50%; box-sizing: border-box; border: 2px solid ${on ? TD : LINE}; background: ${WHITE}; display: flex; align-items: center; justify-content: center">${on ? `<span style="width: 10px; height: 10px; border-radius: 50%; background: ${TD}"></span>` : ''}</span>`;
const checkbox = on => `<span aria-hidden="true" style="width: 20px; height: 20px; flex-shrink: 0; border-radius: 6px; box-sizing: border-box; border: 2px solid ${on ? MD : LINE}; background: ${on ? MD : WHITE}; display: flex; align-items: center; justify-content: center">${on ? ic('check', 13, CREAM, 3) : ''}</span>`;
const avatar = (t, size = 40, bg = SAND, fg = ESP) => `<span aria-hidden="true" style="width: ${size}px; height: ${size}px; flex-shrink: 0; border-radius: 50%; background: ${bg}; color: ${fg}; display: flex; align-items: center; justify-content: center; ${DISPLAY}; font-weight: 800; font-size: ${Math.round(size * 0.42)}px">${t}</span>`;

// ô nhập: nhãn trên, giá trị trong ô
function field(label, value, o = {}) {
  const { hint, right = '', ph = false, h = 46, area = false } = o;
  return `<label style="display: block">${label ? `<span style="display: block; ${SANS}; font-size: 12px; font-weight: 600; color: ${MUTED}; margin-bottom: 5px">${label}</span>` : ''}`
    + `<span style="display: flex; align-items: ${area ? 'flex-start' : 'center'}; gap: 8px; min-height: ${h}px; padding: ${area ? '12px' : '0'} 14px; box-sizing: border-box; border: 1.5px solid ${LINE}; border-radius: 12px; background: ${WHITE}">`
    + `<span style="flex: 1; min-width: 0; ${SANS}; font-size: 15px; font-weight: ${ph ? 400 : 500}; color: ${ph ? MUTED : ESP}; line-height: 1.4">${value}</span>${right}</span>`
    + `${hint ? `<span style="display: block; ${SANS}; font-size: 12px; color: ${MUTED}; margin-top: 4px; line-height: 1.4">${hint}</span>` : ''}</label>`;
}
// một dòng có biểu tượng, tiêu đề, dòng phụ và phần bên phải
function row(icon, title, sub, right = '', o = {}) {
  const { href, iconColor = ESP, iconBg = CREAM, pad = '10px 0', border = true, titleColor = ESP } = o;
  const inner = `<div style="display: flex; align-items: center; gap: 12px; padding: ${pad}; ${border ? `border-top: 1px solid ${LINE};` : ''}">`
    + (icon ? `<span style="width: 36px; height: 36px; flex-shrink: 0; border-radius: 11px; background: ${iconBg}; display: flex; align-items: center; justify-content: center">${ic(icon, 19, iconColor)}</span>` : '')
    + `<div style="flex: 1; min-width: 0">${T(title, 14, 600, titleColor)}${sub ? T(sub, 12, 400, MUTED) : ''}</div>${right}</div>`;
  return href ? link(href, inner, 'display: block') : inner;
}
const note = (t, icon = 'shield', bg = T_MOSS, c = MD) => `<div style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; background: ${bg}">${ic(icon, 17, c)}${T(t, 12, 500, ESP, 'flex: 1')}</div>`;

// mốc trạng thái dọc (như màn C06)
function steps(list, x = '') {
  return `<div style="${x}">` + list.map(([state, title, sub], i) => {
    const last = i === list.length - 1;
    const nextDone = !last && list[i + 1][0] !== 'todo';
    const dot = state === 'done'
      ? `<span style="width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; background: ${MD}; border: 2px solid ${MOSS}; display: flex; align-items: center; justify-content: center">${ic('check', 14, CREAM, 3)}</span>`
      : state === 'now'
        ? `<span style="width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; background: ${T_TERRA}; border: 2px solid ${TD}; display: flex; align-items: center; justify-content: center"><span style="width: 10px; height: 10px; border-radius: 50%; background: ${TD}"></span></span>`
        : `<span style="width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; background: ${WHITE}; border: 2px solid ${LINE}"></span>`;
    const line = last ? '' : `<span style="width: 2px; flex-grow: 1; background: ${nextDone ? MD : LINE}; margin: 2px 0"></span>`;
    return `<div style="display: flex; gap: 12px; min-height: ${last ? 30 : 50}px"><div style="display: flex; flex-direction: column; align-items: center">${dot}${line}</div>`
      + `<div style="padding-bottom: 6px">${T(title, 15, 700, state === 'todo' ? MUTED : state === 'now' ? TD : ESP)}${sub ? T(sub, 12, 400, MUTED) : ''}</div></div>`;
  }).join('') + '</div>';
}

// ---------- linh vật và biểu tượng lấy từ các màn cũ ----------
function grab(file, label, stripText = false) {
  const s = fs.readFileSync(path.join(DIR, file), 'utf8');
  const m = s.match(new RegExp(`<svg width="\\d+" height="\\d+" viewBox="([^"]+)" role="img" aria-label="${label}"[\\s\\S]*?</svg>`));
  if (!m) throw new Error(`không thấy ${label} trong ${file}`);
  let svg = m[0];
  if (stripText) svg = svg.replace(/<text[\s\S]*?<\/text>/g, '');
  const [, , vw, vh] = m[1].split(/\s+/).map(Number);
  return w => svg.replace(/^<svg width="\d+" height="\d+"/, `<svg width="${w}" height="${Math.round(w * vh / vw)}"`);
}
const boss = grab('S09_Login.dc.html', 'Linh vật Boss');
const ngo = grab('C10_EmptyCart.dc.html', 'Linh vật Em Ngơ', true);
const nga = grab('C15_Closed.dc.html', 'Linh vật Em Ngả');
const symbol = size => require('./grid-mark.js').svg(size); // logo 4 ô X O / trái tim + ly cà phê

// ---------- khung màn ----------
const capsule = `<div style="display: flex; align-items: center; gap: 10px; height: 30px; padding: 0 12px; border-radius: 999px; border: 1.5px solid ${LINE}; background: ${WHITE}" aria-hidden="true"><div style="display: flex; gap: 3px"><span style="width: 4px; height: 4px; border-radius: 50%; background: ${ESP}"></span><span style="width: 4px; height: 4px; border-radius: 50%; background: ${ESP}"></span><span style="width: 4px; height: 4px; border-radius: 50%; background: ${ESP}"></span></div><span style="width: 1px; height: 14px; background: ${LINE}"></span>${ic('x', 14)}</div>`;
function header(title, back, right = '', zalo = true) {
  const b = back ? link(back, `<span style="display: flex; width: 36px; height: 36px; align-items: center; justify-content: center" aria-label="Quay lại">${ic('back', 22)}</span>`) : '<span style="display: block; width: 36px"></span>';
  return `<div style="height: 56px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 12px 0 8px; background: ${CREAM}; border-bottom: 1px solid ${LINE}">`
    + `<div style="display: flex; align-items: center; gap: 4px; min-width: 0">${b}${D(title, 19)}</div><div style="display: flex; align-items: center; gap: 10px">${right}${zalo ? capsule : ''}</div></div>`;
}
function tabbar(tabs, active) {
  return `<nav aria-label="Điều hướng chính" style="height: 72px; flex-shrink: 0; display: flex; background: ${WHITE}; border-top: 1px solid ${LINE}">` + tabs.map(([key, label, icon, href]) => {
    const on = key === active, c = on ? TERRA : MUTED;
    return link(href, `<span style="display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 56px; padding-top: 8px">${ic(icon, 22, c, on ? 2.2 : 1.8)}<span style="${SANS}; font-size: 11px; font-weight: ${on ? 700 : 500}; color: ${on ? TD : MUTED}">${label}</span></span>`, 'flex: 1; display: flex; justify-content: center');
  }).join('') + '</nav>';
}
const CUST_TABS = [['home', 'Trang chủ', 'home', 'C01_Home.dc.html'], ['menu', 'Thực đơn', 'cup', 'C02_Menu.dc.html'], ['order', 'Đơn hàng', 'receipt', 'C18_Delivery.dc.html'], ['points', 'Tích điểm', 'star', 'C07_Points.dc.html'], ['me', 'Tôi', 'user', 'C08_Account.dc.html']];
// bỏ sơ đồ bàn (S04): khách tự lấy ở quầy; tab Bàn đổi thành Giao đi, cùng thứ tự với các màn nhân viên cũ
const STAFF_TABS = [['orders', 'Đơn', 'receipt', 'S02_Queue.dc.html'], ['ship', 'Giao đi', 'scooter', 'S16_Bar.dc.html'], ['items', 'Món', 'cup', 'S05_Stock.dc.html'], ['shift', 'Ca làm', 'clock', 'S07_Shifts.dc.html'], ['manage', 'Quản lý', 'chart', 'S06_Dashboard.dc.html']];
const SHIP_TABS = [['ship', 'Đơn giao', 'scooter', 'S15_Shipper.dc.html'], ['shift', 'Ca làm', 'clock', 'S01_CheckIn.dc.html'], ['me', 'Tôi', 'user', 'S09_Login.dc.html']];

function phone(o) {
  const { title, back, body, footer, tabs, active, right = '', zalo = true, gap = 14, bg = CREAM } = o;
  const ft = footer ? `<div style="flex-shrink: 0; padding: 12px 16px 18px; background: ${WHITE}; border-top: 1px solid ${LINE}">${footer}</div>` : '';
  return `<div style="width: 390px; height: 844px; box-sizing: border-box; background: ${bg}; display: flex; flex-direction: column; overflow: hidden; ${SANS}; color: ${ESP}">`
    + header(title, back, right, zalo)
    + `<main style="flex-grow: 1; overflow: hidden; padding: 16px; display: flex; flex-direction: column; gap: ${gap}px">${body}</main>${ft}${tabs ? tabbar(tabs, active) : ''}</div>`;
}

function page(title, body, w = 390, h = 844) {
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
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
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview": {"width": ${w}, "height": ${h}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`.replace(/\n/g, '\r\n');
}

const out = {};

// =====================================================================
// C17 · Khách · Địa chỉ giao và phí giao
// =====================================================================
out.C17_Address = page('Khách · Địa chỉ giao và phí giao', phone({
  title: 'Giao tới đâu?', back: 'C04_Cart.dc.html',
  body: [
    flex(T('Đã lưu', 12, 600, MUTED) + chip(`${ic('home', 15)}Nhà`) + chip(`${ic('box', 15)}Công ty`) + chip(`${ic('plus', 15)}Thêm`), 'gap: 8px; align-items: center'),
    card(flex(`<span style="width: 40px; height: 40px; flex-shrink: 0; border-radius: 12px; background: ${T_TERRA}; display: flex; align-items: center; justify-content: center">${ic('pin', 21, TD)}</span>`
      + `<div style="flex: 1">${T('Dùng vị trí của bạn', 15, 700)}${T('Em chỉ dùng vị trí để tính phí giao và chỉ đường cho người giao, không lưu khi bạn không đặt.', 12, 400, MUTED)}</div>`, 'gap: 12px; align-items: flex-start')
      + `<div style="margin-top: 12px">${btn2('Lấy vị trí hiện tại', { icon: 'pin', h: 42, s: 14 })}</div>`),
    col(K('Hoặc chọn trong Ecopark', MUTED)
      + field('Phân khu', '[PHÂN KHU]', { right: ic('down', 18, MUTED) })
      + flex(`<div style="flex: 1">${field('Tòa', '[TÒA]')}</div><div style="flex: 1">${field('Căn hoặc số nhà', '[CĂN]')}</div>`, 'gap: 10px')
      + field('Lời nhắn cho người giao', 'Ví dụ: gọi trước khi tới, để ở sảnh', { ph: true }), 10),
    card(flex(`<div style="flex: 1">${flex(badge('Vùng A', T_MOSS, MD, 12) + T('trong Ecopark', 13, 600, MD), 'gap: 8px; align-items: center')}`
      + T('Shipper của quán giao, tới nơi khoảng [SỐ] phút', 13, 500, ESP, 'margin-top: 6px')
      + `</div>` + `<div style="text-align: right">${T('Phí giao', 12, 500, MUTED)}${D('[PHÍ VÙNG A]', 18)}</div>`, 'gap: 10px; align-items: center')
      + `<div style="border-top: 1px dashed ${LINE}; margin-top: 12px; padding-top: 10px">${T('Ngoài Ecopark tới 5 km: phí theo báo giá của tài xế, hiện trước khi bạn trả tiền. Xa hơn 5 km quán chưa giao được.', 12, 400, MUTED)}</div>`, 14, `border-color: ${MD}`, WHITE),
  ].join(''),
  footer: flex(T('Người nhận', 12, 500, MUTED) + T('[TÊN KHÁCH] · [SỐ ĐIỆN THOẠI]', 13, 600, ESP), 'justify-content: space-between; margin-bottom: 10px')
    + btn('Giao tới đây · phí [PHÍ VÙNG A]', { href: 'C05_Checkout.dc.html' }),
}));

// =====================================================================
// C18 · Khách · Theo dõi đơn giao
// =====================================================================
out.C18_Delivery = page('Khách · Theo dõi đơn giao', phone({
  title: 'Đơn của bạn', tabs: CUST_TABS, active: 'order', gap: 12,
  body: [
    card(flex(ngo(70) + `<div style="flex: 1">${K('Đơn #[MÃ ĐƠN] · Giao tận nơi')}${D('Đang trên đường tới bạn', 21, ESP, 'margin-top: 3px')}${T('Tới nơi khoảng [GIỜ], còn [SỐ] phút', 13, 500, MUTED, 'margin-top: 3px')}</div>`, 'gap: 12px; align-items: center'), '14px 16px', 'border-radius: 22px'),
    card(steps([
      ['done', 'Đã nhận đơn và tiền', '[GIỜ] · ZaloPay'],
      ['done', 'Các em pha xong, đã niêm phong', 'Ép màng ly, dán tem miệng túi'],
      ['done', 'Người giao đã lấy túi', '[GIỜ]'],
      ['now', 'Đang giao tới [PHÂN KHU] · [TÒA]', 'Người giao gọi bạn khi tới sảnh'],
      ['todo', 'Giao xong', ''],
    ]), '14px 16px'),
    card(flex(avatar('[A]', 44) + `<div style="flex: 1; min-width: 0">${T('[TÊN TÀI XẾ]', 15, 700)}${T('Tài xế Ahamove · [BIỂN SỐ]', 12, 400, MUTED)}</div>`
      + `<button type="button" aria-label="Gọi tài xế" style="all: unset; cursor: pointer; width: 42px; height: 42px; border-radius: 12px; border: 1.5px solid ${LINE}; display: flex; align-items: center; justify-content: center">${ic('phone', 19)}</button>`
      + `<button type="button" aria-label="Xem tài xế trên bản đồ" style="all: unset; cursor: pointer; width: 42px; height: 42px; border-radius: 12px; background: ${ESP}; display: flex; align-items: center; justify-content: center">${ic('map', 19, CREAM)}</button>`, 'gap: 10px; align-items: center')
      + T('Bấm bản đồ để mở trang theo dõi của Ahamove.', 11, 400, MUTED, 'margin-top: 8px'), '12px 14px'),
    note('Túi có tem niêm phong của quán. Tem rách thì bạn chụp ảnh gửi các em trước khi uống nhé.', 'shield'),
  ].join(''),
  footer: flex(`<div style="flex: 1">${btn2('Nhắn cho quán', { icon: 'chat', s: 14 })}</div><div style="flex: 1">${btn('Đặt thêm', { href: 'C02_Menu.dc.html', s: 14 })}</div>`, 'gap: 10px'),
}));

// =====================================================================
// C19 · Khách · Xin hóa đơn công ty
// =====================================================================
out.C19_Invoice = page('Khách · Xin hóa đơn công ty', phone({
  title: 'Hóa đơn công ty', back: 'C05_Checkout.dc.html',
  body: [
    note('Đơn nào cũng có hóa đơn điện tử. Cần ghi tên công ty thì điền trước khi trả tiền, các em xuất luôn một lần cho đúng.', 'file', T_BUTTER, BD),
    flex(T('Đã lưu', 12, 600, MUTED) + chip('[CÔNG TY 1]', true, { h: 32 }) + chip(`${ic('plus', 14)}Công ty khác`, false, { h: 32 }), 'gap: 8px; align-items: center'),
    field('Mã số thuế', '[MÃ SỐ THUẾ]', { right: btn('Tra cứu', { full: false, h: 32, s: 13, r: 10, bg: ESP }), hint: 'Bấm tra cứu để tự điền tên và địa chỉ theo đăng ký thuế.' }),
    field('Tên công ty', '[TÊN CÔNG TY]', { right: badge('Tự điền', T_MOSS, MD) }),
    field('Địa chỉ trên hóa đơn', '[ĐỊA CHỈ ĐĂNG KÝ THUẾ]', { right: badge('Tự điền', T_MOSS, MD) }),
    field('Email nhận hóa đơn', '[EMAIL]', { hint: 'Hóa đơn cũng nằm trong Lịch sử đơn, tải lại được bất cứ lúc nào.' }),
    flex(checkbox(true) + T('Lưu công ty này cho lần sau', 14, 500), 'gap: 10px; align-items: center'),
    T('Thông tin công ty chỉ dùng để xuất hóa đơn, không dùng để nhắn ưu đãi.', 12, 400, MUTED),
  ].join(''),
  footer: btn('Lưu và quay lại thanh toán', { href: 'C05_Checkout.dc.html' }),
}));

// =====================================================================
// C20 · Khách · Dữ liệu và xóa tài khoản
// =====================================================================
const kept = (icon, a, b) => row(icon, a, b, '', { pad: '9px 0' });
out.C20_Privacy = page('Khách · Dữ liệu của bạn', phone({
  title: 'Dữ liệu của bạn', back: 'C08_Account.dc.html', gap: 12,
  body: [
    flex(boss(58) + `<div style="flex: 1">${D('Em giữ gì của bạn', 20)}${T('Chỉ những thứ cần để giao món và tích dấu. Bạn xem, tải về hoặc xóa lúc nào cũng được.', 13, 400, MUTED, 'margin-top: 3px')}</div>`, 'gap: 12px; align-items: center'),
    card(K('Em đang lưu', MUTED)
      + kept('user', 'Tên và ảnh Zalo', 'Để các em gọi đúng tên bạn').replace(`border-top: 1px solid ${LINE};`, '')
      + kept('phone', 'Số điện thoại', 'Để người giao gọi bạn, để tích dấu')
      + kept('pin', 'Địa chỉ giao · 2 địa chỉ', 'Chỉ dùng khi bạn đặt giao')
      + kept('receipt', 'Lịch sử đơn và hóa đơn', 'Hóa đơn đã xuất phải giữ theo luật kế toán'), '12px 14px'),
    card(K('Bạn cho phép', MUTED)
      + row(null, 'Nhận tin ưu đãi qua Zalo', 'Tối đa 2 tin mỗi tuần', sw(false, 'Nhận tin ưu đãi'), { border: false, pad: '8px 0 6px' })
      + row(null, 'Dùng vị trí khi đặt giao', 'Tắt thì bạn nhập địa chỉ tay', sw(true, 'Dùng vị trí'), { pad: '8px 0 0' }), '12px 14px'),
    flex(`<div style="flex: 1">${btn2('Tải bản sao', { icon: 'download', s: 14, h: 44 })}</div><div style="flex: 1">${btn2('Đọc chính sách', { icon: 'file', s: 14, h: 44 })}</div>`, 'gap: 10px'),
    card(flex(ic('trash', 20, RED) + `<div style="flex: 1">${T('Xóa tài khoản', 15, 700, RED)}${T('Em xóa tên, số điện thoại, địa chỉ và dấu thẻ thân với em trong [SỐ] ngày. Dấu đang có sẽ mất, không lấy lại được.', 12, 400, ESP)}</div>`, 'gap: 10px; align-items: flex-start')
      + `<div style="margin-top: 10px">${btnDanger('Xóa tài khoản của tôi', { h: 42, s: 14 })}</div>`, '12px 14px', `border-color: #EBA08C`, T_TERRA),
  ].join(''),
}));

// =====================================================================
// S15 · Shipper · Đơn cần giao (web app trên điện thoại)
// =====================================================================
const onlinePill = `<span style="display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-radius: 999px; background: ${T_MOSS}; ${SANS}; font-size: 12px; font-weight: 700; color: ${MD}"><span style="width: 8px; height: 8px; border-radius: 50%; background: ${MD}"></span>Đang nhận đơn</span>`;
const miniSteps = (n) => flex(['Nhận đơn', 'Lấy túi', 'Đã giao'].map((t, i) => `<div style="flex: 1"><div style="height: 4px; border-radius: 2px; background: ${i < n ? MD : LINE}"></div>${T(t, 11, i < n ? 700 : 500, i < n ? MD : MUTED, 'margin-top: 4px')}</div>`).join(''), 'gap: 6px');
out.S15_Shipper = page('Shipper · Đơn cần giao', phone({
  title: 'Đơn giao', zalo: false, right: onlinePill, tabs: SHIP_TABS, active: 'ship', gap: 12,
  body: [
    flex(T('Hôm nay', 12, 600, MUTED) + T('[SỐ] đơn đã giao · [SỐ] km', 13, 700), 'justify-content: space-between; align-items: center'),
    card(flex(K('Đang giao · #[MÃ]') + badge('Đã trả trước · không thu tiền', T_MOSS, MD), 'justify-content: space-between; align-items: center; gap: 8px')
      + D('[PHÂN KHU] · [TÒA] · [CĂN]', 19, ESP, 'margin-top: 8px')
      + T('[TÊN KHÁCH] · [SỐ ĐIỆN THOẠI]', 13, 500, MUTED, 'margin-top: 2px')
      + `<div style="margin-top: 8px">${note('“Gọi trước khi tới, để ở sảnh”', 'chat', T_BUTTER, BD)}</div>`
      + flex(ic('bag', 17, MUTED) + T('2 túi: 1 nóng, 1 lạnh · tem niêm phong còn nguyên', 12, 500, ESP), 'gap: 8px; align-items: center; margin-top: 10px')
      + `<div style="margin: 12px 0">${miniSteps(2)}</div>`
      + flex(`<div style="flex: 1">${btn2('Gọi khách', { icon: 'phone', h: 42, s: 14 })}</div><div style="flex: 1">${btn2('Chỉ đường', { icon: 'map', h: 42, s: 14 })}</div>`, 'gap: 8px')
      + `<div style="margin-top: 8px">${btn('Đã giao', { icon: 'check', bg: MD })}</div>`
      + `<div style="margin-top: 8px">${btnDanger('Khách vắng', { h: 40, s: 14 })}</div>`
      + T('Khách vắng: gọi 2 lần, chờ [X] phút, rồi mang túi về quán.', 11, 400, MUTED, 'margin-top: 6px; text-align: center'), 14, `border: 2px solid ${MD}`),
    card(flex(K('Đơn mới · #[MÃ]', TD) + flex(ic('clock', 15, RED) + T('còn [SỐ] giây', 12, 700, RED), 'gap: 4px; align-items: center'), 'justify-content: space-between; align-items: center')
      + flex(`<div style="flex: 1">${T('[PHÂN KHU] · [TÒA]', 15, 700)}${T('Kệ giao số 3 · túi xong lúc khoảng [GIỜ]', 12, 400, MUTED)}</div>`
        + `<div style="width: 112px">${btn('Nhận đơn', { h: 42, s: 14 })}</div>`, 'gap: 10px; align-items: center; margin-top: 6px'), '12px 14px', `border-left: 6px solid ${TERRA}`),
  ].join(''),
}));

// =====================================================================
// S16 · Quầy · Màn pha có cột Giao đi (máy tính bảng ngang)
// =====================================================================
const AGE = { ok: [MD, T_MOSS], warn: [BD, T_BUTTER], late: [RED, T_TERRA] };
function ticket(o) {
  const { code, kind, mins, age = 'ok', items, tags = '', courier = '', action = '', noteText = '' } = o;
  const [c, tint] = AGE[age];
  return `<div style="background: ${WHITE}; border: 1.5px solid ${LINE}; border-radius: 16px; overflow: hidden; box-sizing: border-box">`
    + `<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: ${tint}; border-bottom: 1.5px solid ${LINE}">`
    + flex(D(code, 17) + T(kind, 12, 700, MUTED), 'gap: 8px; align-items: baseline') + flex(ic('clock', 15, c) + T(mins, 13, 700, c), 'gap: 4px; align-items: center') + `</div>`
    + `<div style="padding: 10px 12px; display: flex; flex-direction: column; gap: 6px">`
    + items.map(([q, n, sub]) => flex(T(q, 15, 700, TD) + `<div>${T(n, 15, 700)}${sub ? T(sub, 12, 500, MUTED) : ''}</div>`, 'gap: 8px')).join('')
    + (noteText ? T(noteText, 12, 600, BD, `padding: 4px 8px; border-radius: 8px; background: ${T_BUTTER}`) : '')
    + (tags ? flex(tags, 'gap: 6px; flex-wrap: wrap') : '')
    + courier + (action ? `<div style="margin-top: 2px">${action}</div>` : '') + `</div></div>`;
}
const courierLine = (icon, t, c = MUTED, bg = CREAM) => flex(ic(icon, 16, c) + T(t, 12, 600, c === MUTED ? ESP : c), `gap: 6px; align-items: center; padding: 6px 8px; border-radius: 8px; background: ${bg}`);
const colHead = (t, n, sub) => flex(flex(D(t, 20) + badge(n, ESP, CREAM, 12), 'gap: 8px; align-items: center') + T(sub, 11, 500, MUTED), 'justify-content: space-between; align-items: center; height: 30px');
function slot(n, code, st, tone = 'busy') {
  const bg = tone === 'empty' ? CREAM : tone === 'late' ? T_TERRA : WHITE;
  const bd = tone === 'late' ? RED : tone === 'empty' ? LINE : KRAFT;
  return `<div style="border-radius: 14px; border: 2px ${tone === 'empty' ? 'dashed' : 'solid'} ${bd}; background: ${bg}; padding: 8px 10px; box-sizing: border-box; height: 86px; display: flex; flex-direction: column; justify-content: space-between">`
    + flex(D(n, 24, tone === 'empty' ? MUTED : ESP) + (code ? T(code, 13, 700) : ''), 'justify-content: space-between; align-items: baseline')
    + T(st, 11, 600, tone === 'late' ? RED : MUTED, 'line-height: 1.3') + `</div>`;
}
function barBoard() {
  const top = `<div style="height: 64px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 18px; background: ${WHITE}; border-bottom: 1px solid ${LINE}">`
    + flex(symbol(36) + `<div>${D('Màn pha', 21)}${T('93 Marina · ca chiều · [NHÂN VIÊN 1], [NHÂN VIÊN 2]', 12, 500, MUTED)}</div>`, 'gap: 10px; align-items: center')
    + flex(
      flex(T('Nhận đơn giao', 13, 600) + sw(true, 'Nhận đơn giao'), `gap: 8px; align-items: center; height: 40px; padding: 0 12px; border-radius: 12px; border: 1.5px solid ${LINE}`)
      + btn2('Quán bận +[X] phút', { full: false, h: 40, s: 13, icon: 'clock' })
      + btn2('Món hết', { full: false, h: 40, s: 13, icon: 'box', href: 'S05_Stock.dc.html' })
      + D('[GIỜ:PHÚT]', 22, ESP, 'margin-left: 6px'), 'gap: 10px; align-items: center') + `</div>`;

  const giao = (z) => badge(`Giao · vùng ${z}`, T_TERRA, TD);
  const colNew = col(colHead('Mới', '2', 'cũ nhất ở trên')
    + ticket({ code: '#[MÃ]', kind: 'app Xô', mins: '11 phút', age: 'late', items: [['2×', 'Trà đào cam sả', 'Lớn · ít đá'], ['1×', 'Cà phê muối', 'Vừa']], tags: giao('B') + badge('Đá để cốc riêng', T_BUTTER, BD), action: btn('Bắt đầu pha', { h: 44 }) })
    + ticket({ code: '#[MÃ]', kind: 'app Xô', mins: '6 phút', age: 'warn', items: [['1×', 'Bạc xỉu', 'Không đá']], tags: badge('Mang đi · khách tự lấy', CREAM, ESP), action: btn('Bắt đầu pha', { h: 44 }) }), 10, 'flex: 1; min-width: 0');
  const colMake = col(colHead('Đang pha', '2', 'đã gọi người giao')
    + ticket({ code: '#[MÃ]', kind: 'app Xô', mins: '4 phút', age: 'ok', items: [['1×', 'Cà phê phin sữa', 'Vừa · ít ngọt'], ['1×', 'Bánh chuối nướng', 'Hâm nóng']], noteText: '“Pha đậm hơn một chút”', tags: giao('A'), courier: courierLine('scooter', 'Shipper quán [NHÂN VIÊN 3] đã nhận', MD, T_MOSS), action: btn('Xong, đóng túi', { h: 44, bg: MD }) })
    + ticket({ code: '#[MÃ]', kind: 'app Xô', mins: '3 phút', age: 'ok', items: [['1×', 'Matcha sữa', 'Lớn · ít đá']], tags: giao('B'), courier: courierLine('search', 'Ahamove đang tìm tài xế · 2 phút', BD, T_BUTTER), action: btn('Xong, đóng túi', { h: 44, bg: MD }) }), 10, 'flex: 1; min-width: 0');
  const colOut = col(colHead('Giao đi', '3', 'túi đã lên kệ')
    + ticket({ code: '#[MÃ]', kind: 'kệ 2', mins: '2 phút', age: 'ok', items: [['1×', 'Cà phê phin đen', 'Vừa']], courier: courierLine('scooter', 'Tài xế Ahamove tới sau 3 phút · [BIỂN SỐ]'), action: btn2('Đã đưa túi cho tài xế', { h: 40, s: 14 }) })
    + ticket({ code: '#[MÃ]', kind: 'kệ 5', mins: '14 phút', age: 'late', items: [['2×', 'Cà phê phin sữa', 'Vừa']], courier: courierLine('alert', 'Đã đổi sang Lalamove 6 phút, vẫn chưa ai nhận', RED, T_TERRA),
      action: col(btn2('Gọi shipper quán giao', { h: 40, s: 14, icon: 'scooter' }) + btn('Hủy đơn, hoàn tiền', { h: 40, s: 14, bg: RED, href: 'S17_Refund.dc.html' }), 8) }), 10, 'flex: 1; min-width: 0');

  const shelf = `<div style="width: 300px; flex-shrink: 0; display: flex; flex-direction: column; gap: 10px">`
    + flex(D('Kệ giao', 20) + T('gần cửa, tách khu khách', 11, 500, MUTED), 'justify-content: space-between; align-items: center; height: 30px')
    + card(`<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">`
      + slot('1', '·4821', 'Shipper quán đã lấy, đang giao')
      + slot('2', '·4830', 'Chờ tài xế Ahamove')
      + slot('3', '', 'Trống · đơn sau xếp vào đây', 'empty')
      + slot('4', '', 'Trống', 'empty')
      + slot('5', '·4817', 'Chờ 14 phút, chưa có tài xế', 'late')
      + slot('6', '', 'Trống', 'empty') + `</div>`, 10)
    + card(T('Tài xế tới lấy', 14, 700) + T('Tài xế đọc 4 số cuối mã đơn, các em tìm túi theo kệ rồi mới đưa.', 12, 400, MUTED, 'margin-top: 2px')
      + flex(`<div style="flex: 1">${field('', '4 số cuối mã đơn', { ph: true, h: 42 })}</div>` + `<div style="width: 92px">${btn('Tìm túi', { h: 42, s: 14, bg: ESP })}</div>`, 'gap: 8px; margin-top: 10px; align-items: flex-end'), 12)
    + `</div>`;

  const recent = (t) => `<span style="display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 6px 0 12px; border-radius: 10px; border: 1.5px solid ${LINE}; background: ${WHITE}; ${SANS}; font-size: 12px; font-weight: 600; white-space: nowrap">${t}<span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 7px; background: ${CREAM}">${ic('undo', 13)}Gọi lại</span></span>`;
  const bottom = `<div style="height: 56px; flex-shrink: 0; display: flex; align-items: center; gap: 10px; padding: 0 18px; background: ${WHITE}; border-top: 1px solid ${LINE}">`
    + K('Vừa xong', MUTED) + recent('#[MÃ] · giao · 2 phút trước') + recent('#[MÃ] · mang đi · 5 phút trước')
    + `<div style="margin-left: auto; display: flex; align-items: center; gap: 12px; height: 40px; padding: 0 8px 0 14px; border-radius: 12px; background: ${ESP}">${ic('check', 16, BUTTER, 2.6)}${T('Đã báo khách đơn #[MÃ] xong', 13, 600, CREAM)}<span style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 8px; background: ${BUTTER}; ${SANS}; font-size: 12px; font-weight: 700; color: ${ESP}">${ic('undo', 13)}Hoàn tác · 3</span></div></div>`;

  return `<div style="width: 1180px; height: 820px; box-sizing: border-box; background: ${CREAM}; display: flex; flex-direction: column; overflow: hidden; ${SANS}; color: ${ESP}">`
    + top + `<main style="flex-grow: 1; overflow: hidden; padding: 14px 18px; display: flex; gap: 14px">${colNew}${colMake}${colOut}${shelf}</main>` + bottom + `</div>`;
}
out.S16_Bar = page('Quầy · Màn pha và kệ giao', barBoard(), 1180, 820);

// =====================================================================
// S17 · Quầy · Hủy đơn và hoàn tiền (lớp phủ trên màn pha)
// =====================================================================
const reason = (t, on) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer"><span style="display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px; border-radius: 12px; box-sizing: border-box; border: ${on ? 2 : 1.5}px solid ${on ? TD : LINE}; background: ${on ? T_TERRA : WHITE}; ${SANS}; font-size: 13px; font-weight: ${on ? 700 : 600}; color: ${on ? TD : ESP}; white-space: nowrap">${radio(on)}${t}</span></button>`;
const pinDots = `<span style="display: flex; gap: 8px">${[1, 1, 0, 0].map(f => `<span style="width: 38px; height: 44px; border-radius: 10px; border: 1.5px solid ${f ? ESP : LINE}; background: ${WHITE}; display: flex; align-items: center; justify-content: center">${f ? `<span style="width: 10px; height: 10px; border-radius: 50%; background: ${ESP}"></span>` : ''}</span>`).join('')}</span>`;
const sheet = `<div role="dialog" aria-label="Hủy đơn và hoàn tiền" style="position: absolute; left: 50%; top: 36px; transform: translateX(-50%); width: 640px; box-sizing: border-box; background: ${CREAM}; border-radius: 24px; padding: 22px 24px; box-shadow: 0 24px 60px rgba(43,29,22,0.35); display: flex; flex-direction: column; gap: 14px">`
  + flex(`<div>${K('Giao đi · vùng B · kệ 5')}${D('Hủy đơn #[MÃ] và hoàn tiền', 26, ESP, 'margin-top: 4px')}</div>`
    + link('S16_Bar.dc.html', `<span aria-label="Đóng" style="width: 40px; height: 40px; border-radius: 12px; border: 1.5px solid ${LINE}; background: ${WHITE}; display: flex; align-items: center; justify-content: center">${ic('x', 18)}</span>`), 'justify-content: space-between; align-items: flex-start')
  + card(flex(`<div>${T('2× Cà phê phin sữa · Vừa', 14, 600)}${T('Khách đã trả [TỔNG] qua ZaloPay lúc [GIỜ]', 12, 400, MUTED)}</div>` + D('[TỔNG]', 20), 'justify-content: space-between; align-items: center'), '12px 14px')
  + `<div>${T('Lý do hủy · bắt buộc', 13, 700, ESP, 'margin-bottom: 8px')}<div style="display: flex; flex-wrap: wrap; gap: 8px">`
  + reason('Không tìm được tài xế', true) + reason('Hết món', false) + reason('Quán quá tải', false) + reason('Khách xin hủy', false) + reason('Khách vắng, không giao được', false) + reason('Lý do khác', false) + `</div></div>`
  + flex(`<div style="flex: 1">${card(flex(radio(true) + `<div>${T('Hoàn toàn bộ', 14, 700)}${T('[TỔNG] về ví ZaloPay của khách', 12, 400, MUTED)}</div>`, 'gap: 10px; align-items: center'), '12px', `border: 2px solid ${TD}`)}</div>`
    + `<div style="flex: 1">${card(flex(radio(false) + `<div>${T('Hoàn một phần', 14, 700)}${T('Nhập số tiền, ghi rõ món bị trừ', 12, 400, MUTED)}</div>`, 'gap: 10px; align-items: center'), '12px')}</div>`, 'gap: 10px')
  + note('Phí tài xế: Lalamove chưa ghép được tài xế nên hủy không mất phí. Món đã pha ghi vào hao hụt hôm nay.', 'scooter', T_MOSS, MD)
  + `<div>${T('Khách nhận tin Zalo', 12, 600, MUTED, 'margin-bottom: 6px')}<div style="padding: 10px 12px; border-radius: 12px; background: ${WHITE}; border: 1.5px solid ${LINE}">${T('Xô Cafe: đơn #[MÃ] đã hủy vì quán chưa tìm được người giao. Quán đã hoàn [TỔNG] về ZaloPay của bạn. Các em xin lỗi bạn nhiều.', 13, 400)}</div></div>`
  + flex(`<div>${T('Mã PIN quản lý', 12, 600, MUTED, 'margin-bottom: 6px')}${pinDots}</div>`
    + flex(`<div style="width: 130px">${btn2('Quay lại', { href: 'S16_Bar.dc.html' })}</div><div style="width: 230px">${btn('Hủy và hoàn [TỔNG]', { bg: RED })}</div>`, 'gap: 10px'), 'justify-content: space-between; align-items: flex-end')
  + T('Mỗi lần hủy đều ghi vào nhật ký: ai hủy, ai duyệt, lý do, giờ. Quản lý xem lại ở Báo cáo.', 11, 400, MUTED, 'text-align: center')
  + `</div>`;
out.S17_Refund = page('Quầy · Hủy đơn và hoàn tiền',
  `<div style="position: relative; width: 1180px; height: 820px; overflow: hidden">${barBoard()}<div style="position: absolute; inset: 0; background: rgba(43,29,22,0.55)"></div>${sheet}</div>`, 1180, 820);

// =====================================================================
// S18 · Quản lý · Vùng giao, phí giao, giờ nhận đơn
// =====================================================================
const zoneMap = `<svg width="76" height="76" viewBox="0 0 92 92" role="img" aria-label="Sơ đồ hai vùng giao quanh quán" style="display: block; flex-shrink: 0"><circle cx="46" cy="46" r="43" fill="${T_BUTTER}" stroke="${KRAFT}" stroke-width="2" stroke-dasharray="5 4"></circle><path d="M30,26 Q46,14 62,26 Q72,42 62,60 Q46,72 30,60 Q20,44 30,26 Z" fill="${T_MOSS}" stroke="${MD}" stroke-width="2"></path><circle cx="46" cy="44" r="7" fill="${TERRA}" stroke="${ESP}" stroke-width="2"></circle><text x="46" y="84" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="9" font-weight="700" fill="${BD}">B · 5 km</text><text x="46" y="31" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="9" font-weight="700" fill="${MD}">A</text></svg>`;
const kv = (k, v, o = {}) => flex(T(k, 13, 500, MUTED) + (o.raw ? v : T(v, 13, 700)), `justify-content: space-between; align-items: center; gap: 10px; padding: 5px 0; ${o.top === false ? '' : `border-top: 1px solid ${LINE};`}`);
const money = v => `<span style="display: inline-flex; align-items: center; height: 30px; padding: 0 11px; border-radius: 9px; border: 1.5px solid ${LINE}; background: ${WHITE}; ${SANS}; font-size: 13px; font-weight: 700; white-space: nowrap">${v}</span>`;
out.S18_Zones = page('Quản lý · Vùng giao và phí giao', phone({
  title: 'Giao đi', back: 'S06_Dashboard.dc.html', zalo: false, gap: 10,
  body: [
    card(flex(`<div style="flex: 1">${T('Nhận đơn giao', 15, 700)}${T('Tắt là app khách ẩn nút giao ngay', 12, 400, MUTED)}</div>` + sw(true, 'Nhận đơn giao'), 'gap: 10px; align-items: center; padding-bottom: 6px')
      + kv('Giờ nhận đơn', money('[GIỜ MỞ] – [GIỜ ĐÓNG]'), { raw: true })
      + kv('Ngừng nhận trước giờ đóng', money('[X] phút'), { raw: true })
      + kv('Quán bận thì cộng thêm', money('[X] phút'), { raw: true }), '10px 14px'),
    card(flex(zoneMap + `<div style="flex: 1">${flex(badge('Vùng A', T_MOSS, MD, 12) + T('trong Ecopark', 13, 600), 'gap: 6px; align-items: center')}${T('Shipper quán giao. Shipper bận thì tự gọi tài xế.', 12, 400, MUTED, 'margin-top: 4px')}</div>`, 'gap: 12px; align-items: center; padding-bottom: 6px')
      + kv('Phí giao cố định', money('[X] đ'), { raw: true })
      + kv('Miễn phí giao từ', money('[X] đ'), { raw: true })
      + kv('Shipper phải bấm nhận trong', money('[X] giây'), { raw: true })
      + kv('Gọi tài xế khi shipper bận', sw(true, 'Gọi tài xế khi shipper bận'), { raw: true }), '10px 14px'),
    card(flex(badge('Vùng B', T_BUTTER, BD, 12) + T('ngoài Ecopark, tới 5 km', 13, 600), 'gap: 6px; align-items: center')
      + T('Tài xế Ahamove, không ai nhận thì chuyển Lalamove. Phí theo báo giá lúc đặt, khách thấy trước khi trả.', 12, 400, MUTED, 'margin: 4px 0 6px')
      + kv('Quán bù mỗi đơn', money('[X] đ'), { raw: true })
      + kv('Đổi hãng sau', money('[X] phút chưa có tài xế'), { raw: true }), '10px 14px'),
  ].join(''),
  footer: btn('Lưu thay đổi'),
}));

// =====================================================================
// S19 · Quản lý · Nhân sự
// =====================================================================
const roleChip = (t, on) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; flex: 1"><span style="display: flex; align-items: center; justify-content: center; min-height: 34px; border-radius: 999px; box-sizing: border-box; ${SANS}; font-size: 13px; font-weight: 600; background: ${on ? ESP : WHITE}; color: ${on ? CREAM : ESP}; border: 1.5px solid ${on ? ESP : LINE}; white-space: nowrap">${t}</span></button>`;
const person = (ini, name, roles, status, action, tone = 'ok') => {
  const st = tone === 'ok' ? [MD, 'Đang làm'] : tone === 'wait' ? [BD, status] : [RED, status];
  return `<div style="display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid ${LINE}; ${tone === 'lock' ? 'opacity: 0.8' : ''}">`
    + avatar(ini, 38, tone === 'lock' ? LINE : SAND)
    + `<div style="flex: 1; min-width: 0">${T(name, 14, 700)}${flex(T(roles, 12, 500, MUTED) + T('·', 12, 500, MUTED) + T(tone === 'ok' ? st[1] : status, 12, 700, st[0]), 'gap: 5px')}</div>${action}</div>`;
};
const smallBtn = (t, icon, c = ESP) => `<button type="button" style="all: unset; cursor: pointer"><span style="display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 10px; border-radius: 10px; border: 1.5px solid ${LINE}; background: ${WHITE}; ${SANS}; font-size: 12px; font-weight: 700; color: ${c}">${ic(icon, 14, c)}${t}</span></button>`;
out.S19_Staff = page('Quản lý · Nhân sự', phone({
  title: 'Nhân sự', back: 'S06_Dashboard.dc.html', zalo: false, tabs: STAFF_TABS, active: 'manage', gap: 12,
  body: [
    card(flex(ic('plus', 18, TD, 2.4) + T('Thêm nhân viên', 15, 700), 'gap: 8px; align-items: center')
      + flex(`<div style="flex: 1">${field('Tên gọi', '[TÊN]')}</div><div style="flex: 1">${field('Số Zalo', '[SỐ ĐIỆN THOẠI]')}</div>`, 'gap: 10px; margin-top: 10px')
      + T('Vai trò', 12, 600, MUTED, 'margin: 10px 0 6px') + flex(roleChip('Pha chế', false) + roleChip('Thu ngân', false) + roleChip('Shipper', true) + roleChip('Quản lý', false), 'gap: 6px')
      + T('Người này đăng nhập bằng Zalo của số trên. Shipper chỉ thấy đơn giao, không thấy doanh thu.', 12, 400, MUTED, 'margin-top: 8px')
      + `<div style="margin-top: 10px">${btn('Gửi lời mời qua Zalo', { h: 44, s: 14 })}</div>`, '12px 14px'),
    card(flex(K('Đội ở 93 Marina', MUTED) + T('[SỐ] người', 12, 600, MUTED), 'justify-content: space-between; align-items: center; margin-bottom: 4px')
      + person('[A]', '[NHÂN VIÊN 1]', 'Quản lý, pha chế', '', smallBtn('Khóa', 'lock'))
      + person('[B]', '[NHÂN VIÊN 2]', 'Pha chế, thu ngân', '', smallBtn('Khóa', 'lock'))
      + person('[C]', '[NHÂN VIÊN 3]', 'Shipper', 'Chờ kích hoạt', smallBtn('Mời lại', 'refresh'), 'wait')
      + person('[D]', '[NHÂN VIÊN 4]', 'Pha chế', 'Đã khóa [NGÀY]', smallBtn('Mở lại', 'unlock', MD), 'lock'), '10px 14px'),
    note('Khóa là đăng xuất ngay trên mọi máy. Giờ công và đơn đã làm vẫn giữ để tính lương tháng này.', 'lock', T_BUTTER, BD),
  ].join(''),
}));

for (const [name, html] of Object.entries(out)) fs.writeFileSync(path.join(DIR, `${name}.dc.html`), html);
console.log('đã ghi', Object.keys(out).length, 'màn:', Object.keys(out).join(', '));
