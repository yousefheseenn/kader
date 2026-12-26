const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2] || '/workspace/kader/test/out';
const IMGS = ['kendrick', 'snoop', 'tyler', 'wayne'].map(n => `/workspace/kader/test/img/${n}.jpg`);

const JOBS = [
  { tpl: 'cover',  pal: 'paper', format: 'square',   img: 0, treat: 'natural',
    text: { kicker: '', quote: 'مش كل اللي بيلمع دهب، و مش كل اللي واقف على المسرح بيستاهل يقف', name: 'كيندريك لامار', handle: '@scene.masry' } },
  { tpl: 'type',   pal: 'white', format: 'square',   img: -1, treat: 'natural',
    text: { kicker: 'من الألبوم الجديد', quote: 'مفيش حد بيوصل و هو قاعد مستني', name: 'اسم الفنان', handle: '@scene.masry' } },
  { tpl: 'split',  pal: 'paper', format: 'portrait', img: 1, treat: 'mono',
    text: { kicker: '', quote: 'الكلام بيعدي، اللي بيفضل هو اللي عملته', name: 'سنوب دوج', handle: '@scene.masry' } },
  { tpl: 'band',   pal: 'paper', format: 'square',   img: 2, treat: 'natural',
    text: { kicker: 'حصري', quote: 'أنا مش بحاول أكون أحسن من حد، بحاول أكون أحسن من امبارح', name: 'تايلر', handle: '@scene.masry' } },
  { tpl: 'poster', pal: 'paper', format: 'portrait', img: 3, treat: 'soft',
    text: { kicker: '٢٠٢٦', quote: 'الصبر هو الفرق بين اللي وصل و اللي لسه بيحلم', name: 'ليل وين', handle: '@scene.masry' } },
  { tpl: 'noir',   pal: 'black', format: 'square',   img: 0, treat: 'mono',
    text: { kicker: 'لايف', quote: 'بني آدم بيتبني من اللي عدّى عليه', name: 'كيندريك لامار', handle: '@scene.masry' } }
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await page.goto('http://127.0.0.1:8123/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('window.__kaderReady === true', { timeout: 60000 });

  for (const j of JOBS) {
    await page.evaluate((j) => {
      const K = window.KADER;
      const f = document.querySelector('#formatSeg button[data-format="' + j.format + '"]');
      if (f) f.click();
      K.template(j.tpl);
      K.palette(j.pal);
      K.text(j.text);
      document.querySelectorAll('#treatSeg button').forEach(b => { if (b.dataset.treat === j.treat) b.click(); });
    }, j);

    if (j.img >= 0) {
      const input = await page.$('#fileInput');
      await input.uploadFile(IMGS[j.img]);
      await new Promise(r => setTimeout(r, 1200));
    }
    await new Promise(r => setTimeout(r, 700));
    const data = await page.evaluate(() => window.KADER.full());
    const buf = Buffer.from(data.split(',')[1], 'base64');
    const name = `${j.tpl}-${j.format}.png`;
    fs.writeFileSync(path.join(OUT, name), buf);
    console.log('saved', name, buf.length);
  }

  // editor screenshot
  await page.evaluate(() => {
    const K = window.KADER;
    document.querySelector('#formatSeg button[data-format="square"]').click();
    K.template('cover'); K.palette('paper');
    K.text({ kicker: '', quote: 'مش كل اللي بيلمع دهب، و مش كل اللي واقف على المسرح بيستاهل يقف', name: 'كيندريك لامار', handle: '@scene.masry' });
  });
  const input = await page.$('#fileInput');
  await input.uploadFile(IMGS[0]);
  await new Promise(r => setTimeout(r, 1400));
  await page.screenshot({ path: path.join(OUT, 'editor.png'), fullPage: false });
  await page.screenshot({ path: path.join(OUT, 'editor-full.png'), fullPage: true });
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, 'editor-mobile.png'), fullPage: false });
  console.log('saved editor.png + editor-full.png + editor-mobile.png');
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
