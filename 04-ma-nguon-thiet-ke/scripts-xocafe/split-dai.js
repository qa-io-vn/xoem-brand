// Split the long overview into parts <= 7800 px tall, cutting at section boundaries.
// node split-dai.js [page.html] [long.jpg] [outPrefix]  (defaults match summary-dai.js output)
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const [page = path.join(require('os').tmpdir(), '_xoday_summary_dai.html'), img = '01-cam-nang/XoDay-Tong-quan-dai.jpg', prefix = '01-cam-nang/tong-quan-dai/XoDay-Tong-quan'] = process.argv.slice(2);
const url = p => 'file:///' + path.resolve(p).split(path.sep).join('/');
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1600 });
  await p.goto(url(page), { waitUntil: 'networkidle0', timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  const { tops, h } = await p.evaluate(() => ({ tops: [...document.querySelectorAll('body > section, body > footer')].map(e => Math.round(e.getBoundingClientRect().top + scrollY)), h: document.body.scrollHeight }));
  // greedy: take as many whole sections as fit in MAX, else cut inside a long section at a grid row gap
  const MAX = 7800, cuts = [0];
  let start = 0;
  const bounds = [...tops.slice(1), h];
  while (h - start > MAX) {
    const fit = bounds.filter(y => y > start && y - start <= MAX);
    const next = fit.length ? Math.max(...fit) : start + MAX;
    cuts.push(next); start = next;
  }
  cuts.push(h);
  const q = await b.newPage();
  await q.goto(url(img));
  const parts = await q.evaluate(async (cuts) => {
    const im = document.querySelector('img'); await im.decode();
    const res = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const c = document.createElement('canvas'); c.width = 1080; c.height = cuts[i + 1] - cuts[i];
      c.getContext('2d').drawImage(im, 0, cuts[i], 1080, c.height, 0, 0, 1080, c.height);
      res.push(c.toDataURL('image/jpeg', 0.88));
    }
    return res;
  }, cuts);
  fs.mkdirSync(path.dirname(prefix), { recursive: true });
  parts.forEach((d, i) => fs.writeFileSync(`${prefix}-${i + 1}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
  console.log('cuts', cuts.join(' '), '->', parts.length, 'parts');
  await b.close();
})();
