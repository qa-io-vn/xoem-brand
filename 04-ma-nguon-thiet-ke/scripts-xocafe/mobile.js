// Phone edition of the handbook: each 1600×1000 page is re-flowed into one narrow column
// so it reads on a phone without zooming. Run from the repo root:
//   node 04-ma-nguon-thiet-ke/scripts-xocafe/mobile.js            # all pages → images + PDF
//   node 04-ma-nguon-thiet-ke/scripts-xocafe/mobile.js Signage    # only pages whose name contains "Signage", images only
// Output: 01-cam-nang/dien-thoai/XoDay-DT-NN-Name.jpg and 01-cam-nang/XoDay-Cam-nang-dien-thoai.pdf
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = process.cwd();
const SRC = `${ROOT}/04-ma-nguon-thiet-ke/cam-nang`;
const OUT = `${ROOT}/01-cam-nang/dien-thoai`;
const PDF = `${ROOT}/01-cam-nang/XoDay-Cam-nang-dien-thoai.pdf`;
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BOOK = require('./book-order.json');
const url = p => 'file:///' + p.replace(/\\/g, '/');
const W = 480, PAD = 22, DPR = 2.25; // 480 css px × 2.25 = 1080 px wide images

// Page-specific touches, applied after the generic re-flow (run in the page).
const AFTER = {
  // The cover is built from absolutely placed pieces: stack them instead.
  Main() {
    const root = document.querySelector('x-dc > div');
    const [panel, eyebrow, hero, address, ngo, nga] = [...root.children];
    for (const k of [panel, eyebrow, hero, address, ngo, nga]) Object.assign(k.style, { position: 'static', left: '', right: '', top: '', bottom: '' });
    Object.assign(root.style, { display: 'flex', flexDirection: 'column', gap: '22px', padding: '36px 22px 28px' });
    const logo = hero.querySelector('svg'); logo.setAttribute('width', 92); logo.setAttribute('height', 92);
    hero.firstElementChild.style.gap = '14px';
    const word = hero.querySelector('[data-wordmark]'); // chữ logo đã thành nét (relockup.js): thu cả khung chữ lẫn hình
    const wk = 88 / parseFloat(word.style.fontSize), ws = word.querySelector('svg');
    Object.assign(word.style, { fontSize: '88px', paddingTop: '10px' });
    for (const at of ['width', 'height']) ws.setAttribute(at, ws.getAttribute(at) * wk);
    ws.style.margin = ws.style.margin.replace(/-?[\d.]+px/g, m => parseFloat(m) * wk + 'px');
    const [tag, intro] = [...hero.children].slice(1);
    tag.style.fontSize = '32px'; intro.style.fontSize = '17px';
    hero.style.gap = '18px';
    ngo.querySelector('svg').setAttribute('width', 150); ngo.querySelector('svg').setAttribute('height', 173);
    nga.querySelector('svg').setAttribute('width', 230); nga.querySelector('svg').setAttribute('height', 172);
    Object.assign(panel.style, { width: 'auto', height: 'auto', margin: '6px 0 0', borderRadius: '24px 24px 24px 140px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '6px', padding: '30px 10px 22px 40px' });
    panel.append(ngo, nga);
    root.append(eyebrow, hero, panel, address);
    eyebrow.style.lineHeight = '1.6';
  },
};

// Runs in the page. Turns the fixed landscape layout into one column of width W.
function REFLOW(W, PAD) {
  const root = document.querySelector('x-dc > div');
  const svgInner = e => e.tagName.toLowerCase() !== 'svg' && !!e.closest('svg');
  const els = [root, ...root.querySelectorAll('*')].filter(e => !svgInner(e));
  const info = new Map();
  for (const e of els) {
    const c = getComputedStyle(e);
    info.set(e, { r: e.getBoundingClientRect(), display: c.display, dir: c.flexDirection, pos: c.position, fs: parseFloat(c.fontSize), align: c.alignItems });
  }
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  // Frozen blocks keep their inner layout and are only scaled down: SVGs, fixed-size boxes,
  // and the positioned box that holds absolutely placed pieces (mockups, stickers).
  const frozen = new Set();
  for (const [e, i] of info) {
    if (e === root) continue;
    if (e.tagName.toLowerCase() === 'svg') frozen.add(e);
    else if (/px$/.test(e.style.width) && /px$/.test(e.style.height)) frozen.add(e);
    if (i.pos === 'absolute') {
      let a = e.parentElement;
      while (a && a !== root && getComputedStyle(a).position === 'static') a = a.parentElement;
      if (a && a !== root) frozen.add(a);
    }
  }
  const inFrozen = e => { for (let a = e.parentElement; a && a !== root; a = a.parentElement) if (frozen.has(a)) return true; return false; };
  // frozen boxes that crop their content on purpose: FIT must not shrink what they hold
  for (const e of frozen) if (getComputedStyle(e).overflow === 'hidden') e.dataset.crop = '1';
  const avail = W - 2 * PAD;
  const shrink = v => v.replace(/(\d+(?:\.\d+)?)px/g, (m, n) => (+n >= 18 ? Math.round(+n * 0.7) : +n) + 'px');

  Object.assign(root.style, { width: W + 'px', height: 'auto', padding: PAD + 'px', overflow: 'visible', gap: '22px' });
  for (const [e, i] of info) {
    if (e === root || inFrozen(e)) continue;
    const s = e.style;
    if (frozen.has(e)) continue;
    if (/px$/.test(s.width) && parseFloat(s.width) > 160) s.width = 'auto';
    // fixed heights: drop them where text could spill; keep them on small picture tiles
    if (/%$/.test(s.height) || (/px$/.test(s.height) && (parseFloat(s.height) > 320 || e.textContent.trim().length > 40))) s.height = 'auto';
    if (/px$/.test(s.minHeight) && parseFloat(s.minHeight) > 100) s.minHeight = '0';
    if (s.padding) s.padding = shrink(s.padding);
    if (s.gap) s.gap = shrink(s.gap);
    if (i.fs < 16 && ownText(e)) s.fontSize = '16px';
    if (i.fs > 40) s.fontSize = Math.round(40 + (i.fs - 40) * 0.25) + 'px';
    const kids = [...e.children].filter(k => info.has(k) && info.get(k).pos !== 'absolute' && info.get(k).display !== 'none');
    const flexRow = i.display.includes('flex') && i.dir.startsWith('row');
    const grid = i.display.includes('grid');
    // Label/value tables (first column fixed in px): keep a two-column grid, put any extra
    // columns under the value so rows stay paired.
    const label = grid && (s.gridTemplateColumns || '').match(/^\s*(\d+(?:\.\d+)?)px\s/);
    if (label) {
      const tracks = s.gridTemplateColumns.trim().split(/\s+(?![^(]*\))/).length;
      s.gridTemplateColumns = `${Math.min(+label[1], 104)}px minmax(0, 1fr)`;
      if (tracks === 3) kids.forEach((k, n) => { if (n % 3 === 2) k.style.gridColumn = '2'; });
      continue;
    }
    if ((flexRow || grid) && kids.length >= 2 && i.r.width > avail) {
      const left = Math.min(...kids.map(k => info.get(k).r.left));
      const sideBySide = kids.some(k => info.get(k).r.left > left + 8);
      Object.assign(s, { display: 'flex', gridTemplateColumns: '', gridTemplateRows: '', gridTemplateAreas: '' });
      const icon = kids.length === 2 && kids.find(k => frozen.has(k) && info.get(k).r.width < 100);
      if (icon) {
        // title + small icon (page headers): keep them on one line
        Object.assign(s, { flexDirection: 'row', flexWrap: 'nowrap', alignItems: i.align });
        for (const k of kids) { k.style.minWidth = '0'; k.style.flex = k === icon ? '0 0 auto' : '1 1 0'; }
      } else if (sideBySide) {
        const tiles = kids.every(k => frozen.has(k) || info.get(k).r.width < 140);
        Object.assign(s, { flexDirection: 'row', flexWrap: 'wrap', alignItems: grid ? 'stretch' : i.align });
        if (tiles) s.justifyContent = 'center';
        for (const k of kids) {
          const w = info.get(k).r.width, ks = k.style;
          ks.gridColumn = ''; ks.gridRow = ''; ks.minWidth = '0';
          // text-heavy blocks get a full line; small tiles share a line
          const full = !frozen.has(k) && k.textContent.trim().length > 140;
          ks.flex = frozen.has(k) || w < 140 ? '0 0 auto' : `1 1 ${full ? avail : Math.round(Math.min(w, 380) * 0.75)}px`;
        }
      } else {
        Object.assign(s, { flexDirection: 'column', alignItems: 'stretch' });
        for (const k of kids) { k.style.gridColumn = ''; k.style.gridRow = ''; k.style.flex = '0 0 auto'; if (frozen.has(k)) k.style.alignSelf = 'center'; }
      }
    } else if (i.display.includes('flex') && i.dir.startsWith('column')) {
      for (const k of kids) { k.style.flex = '0 0 auto'; if (frozen.has(k) && info.get(k).r.width < avail * 0.8 && kids.length > 1) k.style.alignSelf = 'center'; }
    }
  }
}

// Runs in the page after REFLOW: scale down anything still wider than the space it sits in.
function FIT() {
  const root = document.querySelector('x-dc > div');
  const svgInner = e => e.tagName.toLowerCase() !== 'svg' && !!e.closest('svg');
  const room = e => {
    const p = e.parentElement, c = getComputedStyle(p), r = p.getBoundingClientRect();
    return r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth);
  };
  // Each element is scaled at most once, so a box that re-grows with its parent cannot loop.
  const done = new Set(), log = [];
  for (let n = 0; n < 200; n++) {
    let hit = null, a = 0, w = 0;
    for (const e of root.querySelectorAll('*')) {
      if (done.has(e) || svgInner(e) || getComputedStyle(e).position === 'absolute' || e.parentElement.closest('[data-crop]')) continue;
      w = e.getBoundingClientRect().width; a = room(e);
      if (w > a + 1) { hit = e; break; }
    }
    if (!hit) break;
    done.add(hit);
    hit.style.zoom = (a / w).toFixed(4);
    log.push(`${(a / w).toFixed(2)} ${hit.tagName.toLowerCase()} "${hit.textContent.trim().slice(0, 30)}"`);
  }
  return { h: Math.ceil(root.getBoundingClientRect().height), log };
}

(async () => {
  const filter = process.argv[2];
  const list = BOOK.map((name, i) => ({ name, i })).filter(p => !filter || p.name.includes(filter));
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  const parts = [];
  for (const p of list) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
    await page.goto(url(`${SRC}/${p.name}.dc.html`), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(REFLOW, W, PAD);
    if (AFTER[p.name]) await page.evaluate(AFTER[p.name]);
    const { h, log } = await page.evaluate(FIT);
    const dpr = Math.min(DPR, 16000 / h);
    await page.setViewport({ width: W, height: Math.min(h, 4000), deviceScaleFactor: dpr });
    const el = await page.$('x-dc > div');
    const file = `${OUT}/XoDay-DT-${String(p.i).padStart(2, '0')}-${p.name}.jpg`;
    await el.screenshot({ path: file, type: 'jpeg', quality: 86, captureBeyondViewport: true });
    let html = await page.evaluate(() => document.querySelector('x-dc > div').outerHTML);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    for (const id of ids) html = html.split(`"${id}"`).join(`"p${p.i}-${id}"`).split(`#${id}`).join(`#p${p.i}-${id}`);
    parts.push({ ...p, h, html });
    console.log(p.name.padEnd(15), `${W}×${h}`, path.relative(ROOT, file), log.filter(l => +l.split(' ')[0] < 0.85).join(' | '));
    await page.close();
  }
  if (!filter) {
    const css = parts.map(p => `@page p${p.i}{size:${W}px ${p.h}px;margin:0}.pg${p.i}{page:p${p.i};height:${p.h}px}`).join('\n');
    const doc = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Xô Đây – Cẩm nang thương hiệu (bản điện thoại)</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Patrick+Hand&display=swap">
<style>body{margin:0}a{color:#8F3A26}.pg{overflow:hidden;break-after:page}.pg:last-child{break-after:auto}\n${css}</style></head>
<body>${parts.map(p => `<div class="pg pg${p.i}">${p.html}</div>`).join('\n')}</body></html>`;
    const tmp = path.join(require('os').tmpdir(), '_xoday_dien_thoai.html');
    fs.writeFileSync(tmp, doc);
    const page = await browser.newPage();
    await page.goto(url(tmp), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: PDF, preferCSSPageSize: true, printBackground: true });
    console.log('PDF', path.relative(ROOT, PDF), (fs.statSync(PDF).size / 1e6).toFixed(1) + ' MB');
  }
  await browser.close();
})();
