// Takes every screenshot on the Product and About pages from the real tricks, played by a script.
// Serve docs/ first (npm start -- -p 8099), then: node tools/pictures.mjs. Needs Playwright.
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), OUT = new URL('../docs/shots/', import.meta.url), URL_ = process.env.SITE || 'http://localhost:8099/play.html'; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
for (const [end, o] of [['', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }], ['-p', { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
  const c = await b.newContext(o), p = await c.newPage(), v = o.viewport; await p.route('**/signature.js', r => r.abort()); await p.goto(URL_); await p.waitForTimeout(900); await p.addStyleTag({ content: '.wings,.hint{display:none!important}' });
  const shot = async n => { const png = (await p.screenshot()).toString('base64'); const w = await p.evaluate(async d => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86).split(',')[1]; }, png); writeFileSync(new URL(`${n}${end}.webp`, OUT), Buffer.from(w, 'base64')); console.log(n + end, (w.length * .75 / 1024 | 0) + ' kB'); };
  const go = s => p.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: 'instant' }), s).then(() => p.waitForTimeout(700)), press = (x, y) => o.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const mode = (a, m) => p.waitForFunction(([a, m]) => lab[a].mode === m, [a, m], { timeout: 30000 });
  // the pea: watch, miss, see
  await p.evaluate(() => { lab.a1.press(1); }); await p.waitForTimeout(700); if (!end) await shot('before'); await p.waitForTimeout(4650); await shot('watch'); await mode('a1', 'pick'); if (!end) { await p.evaluate(() => document.querySelector('#pea .say').style.visibility = 'hidden'); await shot('after'); await p.evaluate(() => document.querySelector('#pea .say').style.visibility = ''); }
  await p.evaluate(() => lab.a1.press(1)); await p.waitForTimeout(1900); await p.click('[data-what=moon]'); await p.waitForTimeout(400); await shot('miss'); await p.click('.ask .go'); await p.waitForTimeout(2200); await shot('see');
  // letters: three caught
  await go('#letters'); await press(v.width / 2, v.height * .45); await mode('a2', 'type'); for (const l of (await p.evaluate(() => lab.a2.set.letters)).slice(0, 3)) await p.click(`[data-l=${l}]`); await p.click('.keys .go'); await p.waitForTimeout(350); await shot('letters');
  await go('#doves'); await press(v.width / 2, v.height / 2); await p.waitForTimeout(900); await shot('doves');
  await go('#car'); await p.click('#car .skip'); await p.waitForTimeout(3000); await shot('car');
  await go('#eyes'); await p.waitForTimeout(5200); await shot('eyes'); await c.close();
}
await b.close();
