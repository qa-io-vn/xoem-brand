// Render / check Xô Đây design pages. Run from repo root.
// node render.js check            -> overflow report for every page
// node render.js shot <file> <out> -> one-off screenshot of a dc page (for review)
// node render.js all              -> render every deliverable
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = process.cwd();
const SRC = `${ROOT}/04-ma-nguon-thiet-ke`;
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = p => 'file:///' + p.replace(/\\/g, '/');

const BOOK = require('./book-order.json');
const WEB = [['Main', 'W01_Home'], ['W02_Menu'], ['W03_Booking'], ['W04_Shop'], ['W05_Story'], ['W06_Events'], ['W07_Careers'], ['W08_Blog']].map(([a, b]) => [a, b || a]);
const appFiles = fs.readdirSync(`${SRC}/website-zalo-app`).filter(f => /^[CS]\d\d_.*\.dc\.html$/.test(f)).map(f => f.replace('.dc.html', '')).sort();
// khung màn lấy từ $preview của từng file: điện thoại 390×844, máy tính bảng ở quầy 1180×820
const dims = n => { const m = fs.readFileSync(`${SRC}/website-zalo-app/${n}.dc.html`, 'utf8').match(/data-props='([^']*)'/); try { const p = JSON.parse(m[1]).$preview; return [p.width, p.height]; } catch (e) { return [390, 844]; } };

function pages() {
  const list = [];
  BOOK.forEach(n => list.push({ kind: 'book', file: `${SRC}/cam-nang/${n}.dc.html`, name: n, w: 1600, h: 1000 }));
  WEB.forEach(([n, out]) => list.push({ kind: 'web', file: `${SRC}/website-zalo-app/${n}.dc.html`, name: out, w: 1440, h: 900 }));
  appFiles.forEach(n => { const [w, h] = dims(n); list.push({ kind: 'app', file: `${SRC}/website-zalo-app/${n}.dc.html`, name: n, w, h }); });
  return list;
}

async function open(browser, p, dpr) {
  const page = await browser.newPage();
  await page.setViewport({ width: p.w, height: p.h, deviceScaleFactor: dpr });
  await page.goto(url(p.file), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 250));
  return page;
}

// overflow check: text containing the brand name that pokes out of an ancestor's content box,
// and any text pushed below a fixed-height page root
const CHECK = () => {
  const out = [];
  const root = document.querySelector('x-dc > div') || document.body.firstElementChild;
  const rr = root.getBoundingClientRect();
  const fixedH = getComputedStyle(root).overflow === 'hidden';
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg') || e.closest('helmet') || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
    const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent).join('');
    if (!own) continue;
    const range = document.createRange(); range.selectNodeContents(e);
    const tr = range.getBoundingClientRect();
    if (tr.width === 0) continue;
    if (fixedH && tr.bottom > rr.bottom + 1 && tr.top < rr.bottom + 400) out.push({ type: 'below-page', text: own.trim().slice(0, 50), by: +(tr.bottom - rr.bottom).toFixed(1) });
    if (!/x[ôo]\s?(cafe|đây|day)|Xô/i.test(own)) continue;
    let a = e.parentElement, depth = 0;
    const visit = [e, ...(() => { const l = []; let x = e.parentElement; while (x && x !== document.body && l.length < 8) { l.push(x); x = x.parentElement; } return l; })()];
    for (const anc of visit) {
      const cs = getComputedStyle(anc), ar = anc.getBoundingClientRect();
      const L = ar.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
      const R = ar.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      const over = Math.max(tr.right - R, L - tr.left);
      if (over > 1.5) { out.push({ type: 'overflow', text: own.trim().slice(0, 50), fs: getComputedStyle(e).fontSize, over: +over.toFixed(1), depth, anc: (anc.getAttribute('style') || '').slice(0, 70) }); break; }
      depth++;
    }
    // overlapping a following sibling block in the same row
    const sib = e.nextElementSibling;
    if (sib && !sib.closest('svg')) { const sr = sib.getBoundingClientRect(); if (sr.width && sr.left < tr.right - 1 && sr.right > tr.left && sr.top < tr.bottom - 2 && sr.bottom > tr.top + 2 && sr.left > tr.left) out.push({ type: 'overlap', text: own.trim().slice(0, 40), with: sib.textContent.trim().slice(0, 30) }); }
  }
  return out;
};

async function check(filter) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  for (const p of pages().filter(p => !filter || p.name.includes(filter))) {
    const page = await open(browser, p, 1);
    const res = await page.evaluate(CHECK);
    if (res.length) console.log(`## ${p.kind} ${p.name}\n` + res.map(r => '  ' + JSON.stringify(r)).join('\n'));
    await page.close();
  }
  await browser.close();
}

async function shot(file, out, w = 1600, h = 1000, dpr = 1) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  const page = await open(browser, { file: path.resolve(file), w: +w, h: +h }, +dpr);
  await page.screenshot({ path: out, fullPage: true, type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 90 }) });
  await browser.close();
}

const SHEETS = [
  ['Ứng dụng Zalo cho khách (1/4)', ['C01_Home', 'C02_Menu', 'C03_Item', 'C04_Cart']],
  ['Ứng dụng Zalo cho khách (2/4)', ['C05_Checkout', 'C06_Track', 'C07_Points', 'C08_Account']],
  ['Ứng dụng Zalo cho khách (3/4)', ['C09_Consent', 'C10_EmptyCart', 'C11_PayFail', 'C12_Notify']],
  ['Ứng dụng Zalo cho khách (4/4)', ['C13_Promos', 'C14_History', 'C15_Closed', 'C16_Offline']],
  ['Ứng dụng Zalo cho nhân viên & quản lý (1/4)', ['S09_Login', 'S01_CheckIn', 'S02_Queue', 'S03_Order']],
  ['Ứng dụng Zalo cho nhân viên & quản lý (2/4)', ['S05_Stock', 'S06_Dashboard', 'S07_Shifts']],
  ['Ứng dụng Zalo cho nhân viên & quản lý (3/4)', ['S08_MenuAdmin', 'S10_Notify', 'S11_Payroll', 'S12_Report']],
  ['Ứng dụng Zalo cho nhân viên & quản lý (4/4)', ['S13_PromoAdmin', 'S14_Stores']],
  ['Giai đoạn 1 · Giao đi · App khách', ['C17_Address', 'C18_Delivery', 'C19_Invoice', 'C20_Privacy']],
  ['Giai đoạn 1 · Giao đi · Shipper và quản lý', ['S15_Shipper', 'S18_Zones', 'S19_Staff']],
  ['Giai đoạn 1 · Giao đi · Màn quầy trên máy tính bảng', ['S16_Bar', 'S17_Refund']],
];
const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@400;600&display=swap">';
const titleOf = n => { const m = fs.readFileSync(`${SRC}/website-zalo-app/${n}.dc.html`, 'utf8').match(/<title>([^<]*)<\/title>/); return m ? m[1].split(' · ').slice(1).join(' · ') : n; };

async function all(only) {
  const OUT = { book: `${ROOT}/01-cam-nang/trang`, web: `${ROOT}/03-website-zalo-app/website`, C: `${ROOT}/03-website-zalo-app/app-khach`, S: `${ROOT}/03-website-zalo-app/app-nhan-vien`, sheet: `${ROOT}/03-website-zalo-app/tong-hop` };
  Object.values(OUT).forEach(d => fs.mkdirSync(d, { recursive: true }));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  const bookImgs = [], webImgs = [], sheetImgs = [];
  for (const p of pages()) {
    if (only && !p.kind.startsWith(only)) continue;
    if (p.kind === 'book') {
      const i = BOOK.indexOf(p.name), out = `${OUT.book}/XoDay-${String(i).padStart(2, '0')}-${p.name}.jpg`;
      const page = await open(browser, p, 1.25);
      await page.screenshot({ path: out, type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 1600, height: 1000 } });
      await page.close(); bookImgs.push(out);
    } else if (p.kind === 'web') {
      const page = await open(browser, p, 1.25);
      const out = `${OUT.web}/${p.name}.jpg`;
      await page.screenshot({ path: out, type: 'jpeg', quality: 90, fullPage: true });
      const hgt = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.close(); webImgs.push([out, hgt]);
    } else {
      const page = await open(browser, p, 2);
      await page.screenshot({ path: `${p.name.startsWith('C') ? OUT.C : OUT.S}/${p.name}.png`, clip: { x: 0, y: 0, width: p.w, height: p.h } });
      await page.close();
    }
    process.stdout.write('.');
  }
  console.log();
  // handbook PDF
  if (!only || only === 'book') {
    const imgs = BOOK.map((n, i) => `${OUT.book}/XoDay-${String(i).padStart(2, '0')}-${n}.jpg`);
    const html = `<!doctype html><html><head><style>@page{size:1600px 1000px;margin:0}body{margin:0}img{display:block;width:1600px;height:1000px;page-break-after:always}</style></head><body>${imgs.map(f => `<img src="${url(f)}">`).join('')}</body></html>`;
    fs.writeFileSync(`${OUT.book}/../_pdf.html`, html);
    const page = await browser.newPage();
    await page.goto(url(`${OUT.book}/../_pdf.html`), { waitUntil: 'load' });
    await page.pdf({ path: `${ROOT}/01-cam-nang/XoDay-Bo-nhan-dien.pdf`, width: '1600px', height: '1000px', printBackground: true, preferCSSPageSize: true });
    await page.close(); fs.unlinkSync(`${OUT.book}/../_pdf.html`);
  }
  // contact sheets + website/app PDF
  if (!only || only === 'app' || only === 'web') {
    for (let k = 0; k < SHEETS.length; k++) {
      const [title, list] = SHEETS[k];
      const sub = list.map(titleOf).join(' · ');
      const [dw, dh] = dims(list[0]);
      const fw = dw > 600 ? 900 : 440, fh = Math.round(fw * dh / dw); // máy tính bảng: 2 màn 900px mỗi trang
      const html = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>body{margin:0;width:2000px;height:1414px;background:#F6EEDF;font-family:'Be Vietnam Pro',sans-serif;color:#2B1D16;box-sizing:border-box;padding:60px 60px}h1{font-family:'Baloo 2',sans-serif;font-weight:800;font-size:58px;line-height:1;margin:0}p{font-size:26px;color:#6A5A4F;margin:12px 0 0}.row{display:flex;gap:${dw > 600 ? 80 : 40}px;margin-top:${dw > 600 ? 120 : 56}px}.row figure{margin:0;width:${fw}px}.row img{display:block;width:${fw}px;height:${fh}px;border-radius:${dw > 600 ? 22 : 28}px;box-shadow:0 0 0 2px #E6D8C0,0 18px 40px rgba(43,29,22,.12)}figcaption{font-size:20px;font-weight:600;margin-top:18px;text-align:center}</style></head><body><h1>${title}</h1><p>${sub}</p><div class="row">${list.map(n => `<figure><img src="${url(`${n.startsWith('C') ? OUT.C : OUT.S}/${n}.png`)}"><figcaption>${n.slice(0, 3)} · ${titleOf(n)}</figcaption></figure>`).join('')}</div></body></html>`;
      const page = await browser.newPage();
      await page.setViewport({ width: 2000, height: 1414, deviceScaleFactor: 1 });
      fs.writeFileSync(`${OUT.sheet}/_sheet.html`, html); await page.goto(url(`${OUT.sheet}/_sheet.html`), { waitUntil: 'networkidle0' }); fs.unlinkSync(`${OUT.sheet}/_sheet.html`);
      await page.evaluate(() => document.fonts.ready);
      const out = `${OUT.sheet}/Tong-hop-${k + 1}.jpg`;
      await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
      await page.close(); sheetImgs.push(out);
    }
    const webList = WEB.map(([, n]) => `${OUT.web}/${n}.jpg`);
    const heights = await (async () => { const pg = await browser.newPage(); const r = []; for (const f of webList) { await pg.goto(url(f)); r.push(await pg.evaluate(() => { const i = document.querySelector('img'); return [i.naturalWidth, i.naturalHeight]; })); } await pg.close(); return r; })();
    const css = heights.map(([w, h], i) => `@page w${i}{size:${w / 1.25}px ${h / 1.25}px;margin:0}.w${i}{page:w${i};width:${w / 1.25}px;height:${h / 1.25}px}`).join('') + '@page s{size:2000px 1414px;margin:0}.s{page:s;width:2000px;height:1414px}';
    const body = webList.map((f, i) => `<img class="w${i}" src="${url(f)}">`).join('') + sheetImgs.map(f => `<img class="s" src="${url(f)}">`).join('');
    fs.writeFileSync(`${ROOT}/03-website-zalo-app/_pdf.html`, `<!doctype html><html><head><style>${css}body{margin:0}img{display:block;break-after:page}</style></head><body>${body}</body></html>`);
    const page = await browser.newPage();
    await page.goto(url(`${ROOT}/03-website-zalo-app/_pdf.html`), { waitUntil: 'load' });
    await page.pdf({ path: `${ROOT}/03-website-zalo-app/XoDay-Website-ZaloApp.pdf`, printBackground: true, preferCSSPageSize: true });
    await page.close(); fs.unlinkSync(`${ROOT}/03-website-zalo-app/_pdf.html`);
  }
  await browser.close();
}

const [cmd, ...a] = process.argv.slice(2);
(cmd === 'check' ? check(a[0]) : cmd === 'shot' ? shot(...a) : all(a[0])).catch(e => { console.error(e); process.exit(1); });
