import './site.js'; import { chair, bib, rays } from './mini.js'; import { TYPICAL, scoreOdds, stopping, PHONE_COST, ALONE, QUEUE } from './engine.js';
import { $, $$, stage, Spring, clamp, mix, ease, calm, box, line, oval, print, at, dove, car, INK, YEL, SKY, PINK, LEAF, BONE, RED } from './kit.js';

// ---------- the crowd, running now ----------
const say = $('.ran p'), buttons = $$('.pick button'), view = {}; let photo = null, heat = null, paths = null, t = 0, asked = 0, who = 0, crew = null, first = true;
const cover = (g, w, h) => g.drawImage(photo, 0, 0, w, h);
const DEAD = '#14614B', blank = (g, w, h) => { g.fillStyle = DEAD; g.fillRect(0, 0, w, h); };
const SPAN = 3.2, steps = {
  photo: (g, w, h) => { if (!photo) return blank(g, w, h); cover(g, w, h); },
  heat: (g, w, h) => { if (!heat) return blank(g, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(heat, 0, 0, w, h); },
  one: (g, w, h) => { if (!paths) return blank(g, w, h); cover(g, w, h); g.fillStyle = 'rgb(6 38 29 / .5)'; g.fillRect(0, 0, w, h); const loop = SPAN + .9, p = paths[(who + Math.floor(t / loop)) % 1000], now = calm.matches ? 3000 : (t % loop) * 1000, on = p.filter(f => f.t <= now && f.t < 3000).map(f => [f.x * w, f.y * h, f.t]); if (!on.length) return; for (const [lw, c] of [[7, INK], [3.5, YEL]]) { g.lineWidth = lw; g.strokeStyle = c; g.stroke(line(...on)); } on.forEach(([x, y, a]) => { const r = 7 * (calm.matches ? 1 : ease((now - a) / 120)); g.fillStyle = INK; g.fill(oval(x, y, r + 3)); g.fillStyle = YEL; g.fill(oval(x, y, r)); }); },
  all: (g, w, h) => { if (!paths) return blank(g, w, h); cover(g, w, h); g.fillStyle = 'rgb(6 38 29 / .72)'; g.fillRect(0, 0, w, h); g.fillStyle = YEL; const now = calm.matches ? 2000 : t % (SPAN + .9) * 1000; for (const p of paths) { let f = p[0]; for (const q of p) if (q.t <= now) f = q; else break; g.fillRect(f.x * w - 1.4, f.y * h - 1.4, 2.8, 2.8); } },
};
for (const c of $$('.flow canvas')) { const k = c.dataset.step; view[k] = stage(c, (g, w, h, dt) => { if (k === 'all') t += dt; steps[k](g, w, h); if (k === 'photo' || k === 'heat') view[k] && (view[k].rest = true); }); }
const wake = () => Object.values(view).forEach(s => s.rest = false);
const lost = () => { say.textContent = 'The crowd got lost.'; crew = null; };
const hire = () => { crew = new Worker('crowd.worker.js'); crew.onerror = lost; crew.onmessage = ({ data: d }) => {
  if (d.failed) return lost(); if (d.id !== asked) return; paths = []; let o = 0; for (const n of d.len) { const p = []; for (let i = 0; i < n; i++, o += 4) p.push({ x: d.f[o], y: d.f[o + 1], t: d.f[o + 2] }); paths.push(p); }
  const c = document.createElement('canvas'); c.width = d.mw; c.height = d.mh; const g = c.getContext('2d'), im = g.createImageData(d.mw, d.mh), top = Math.max(...d.map), A = [20, 97, 75], B = [255, 194, 26], C = [255, 243, 214]; for (let i = 0; i < d.map.length; i++) { const v = (d.map[i] / top) ** .55, a = v < .7 ? A : B, b = v < .7 ? B : C, q = v < .7 ? v / .7 : (v - .7) / .3; for (let j = 0; j < 3; j++) im.data[i * 4 + j] = mix(a[j], b[j], q); im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
  heat = c; t = 0; who = Math.floor(Math.random() * 1000); wake(); say.innerHTML = `<b>${Math.round(d.ms).toLocaleString('en')} ms</b> for 1,000 people, on your device.`;
}; };
async function look(name) {
  if (!crew) hire(); const id = ++asked; buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.pic === name)); say.textContent = 'The crowd is looking.'; const i = new Image(); i.src = `pictures/${name}.jpg`; try { await i.decode(); } catch { say.textContent = 'That photo did not load.'; return; } if (id !== asked) return;
  photo = document.createElement('canvas'); photo.width = 640; photo.height = 480; photo.getContext('2d').drawImage(i, 0, 0, 640, 480); heat = paths = null; wake(); const W = 128, H = 96, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(photo, 0, 0, W, H); crew.postMessage({ id, px: g.getImageData(0, 0, W, H).data, w: W, h: H, people: 1000 });
}
buttons.forEach(b => b.onclick = () => look(b.dataset.pic)); look('street');

// ---------- three small sums ----------
const type = (g, s, x, y, z, col = INK, a = 'center', w = 800) => { g.font = `${w} ${z}px Franklin, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
const dial = (id, draw, word) => { const f = $(id), r = $('input', f), p = $('p', f), v = new Spring(+r.value, 160, 17); let was = ''; const s = stage($('canvas', f), (g, w, h, dt) => { v.to = +r.value; const x = v.step(dt), k = `${x.toFixed(2)},${w},${h},${document.fonts.status}`; if (k === was) return; was = k; g.clearRect(0, 0, w, h); draw(g, w, h, x); }); r.oninput = () => p.textContent = word(+r.value); r.oninput(); return s; };
const caught = ms => scoreOdds(6, ms, TYPICAL).reduce((a, p, i) => a + p * i, 0);
dial('#race', (g, w, h, x) => {
  const l = 34, b = h - 34, X = m => l + m / 200 * (w - l - 16), Y = n => b - n / 6 * (b - 14); g.fillStyle = SKY; g.fillRect(0, 0, w, h); g.fillStyle = PINK; g.fillRect(l, 14, w - l - 16, Y(TYPICAL.K) - 14);
  g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([9, 8]); g.stroke(line([l, Y(TYPICAL.K)], [w - 16, Y(TYPICAL.K)])); g.setLineDash([]); type(g, 'no chairs left', w - 24, Y(5), 15, INK, 'right');
  const pts = []; for (let m = 0; m <= 200; m += 4) pts.push([X(m), Y(caught(m))]); g.lineWidth = 11; g.stroke(line(...pts)); g.lineWidth = 5; g.strokeStyle = YEL; g.stroke(line(...pts)); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(line([l, 14], [l, b], [w - 16, b]));
  for (const n of [0, 2, 4, 6]) type(g, n, l - 14, Y(n), 15); type(g, '0', l, b + 17, 14); type(g, '200 ms', w - 16, b + 17, 14, INK, 'right'); bib(g, Math.round(caught(x) * 10) / 10 + '', X(x), Y(caught(x)), 17);
}, v => `A flash of ${v} ms: you catch about ${caught(v).toFixed(1)} of 6.`);
const luck = k => (5 - k) ** 2 / (10 - k);
dial('#luck', (g, w, h, x) => {
  const held = Math.round(x), lucky = luck(held), z = Math.min(w / 420, h / 300), hx = w / 2, hy = h * 1.02; rays(g, w, h, hx, hy); const P = i => [w * (.1 + (i % 5) * .2), h * (i < 5 ? .22 : .5) + (i % 2) * 14];
  for (let i = 0; i < held; i++) { const [a, b] = P(i); for (const [lw, c] of [[8, INK], [4, RED]]) { g.lineWidth = lw * z; g.strokeStyle = c; const p = new Path2D(); p.moveTo(hx, hy); p.quadraticCurveTo(mix(hx, a, .3), mix(hy, b, .7), a, b); g.stroke(p); } }
  for (let i = 0; i < 10; i++) { const [a, b] = P(i); at(g, a, b, z * 1.15, (i % 3 - 1) * .4, () => dove(g, .45, i < held ? YEL : BONE)); }
  const y = h * .84, W = w * .8, X = w * .1, u = W / 5; g.fillStyle = INK; g.fill(box(X - 4, y - 18, W + 8, 36, 12)); g.fillStyle = BONE; g.fill(box(X, y - 14, W, 28, 9)); g.save(); g.clip(box(X, y - 14, W, 28, 9)); g.fillStyle = YEL; g.fillRect(X, y - 14, u * held, 28); g.fillStyle = SKY; g.fillRect(X + u * held, y - 14, u * lucky, 28); g.restore(); if (held) type(g, held, X + u * held / 2, y + 1, 17); if (lucky > .3) type(g, `luck ${lucky.toFixed(1)}`, X + u * (held + lucky / 2), y + 1, lucky < .9 ? 12 : 15);
}, v => v === 5 ? 'Hold all 5: no luck in it.' : `Hold ${v}, and guessing finds ${luck(v).toFixed(1)} more. We take that out.`);
dial('#stop', (g, w, h, v) => {
  const V = v / 3.6, a = V * ALONE, b = V * PHONE_COST, c = stopping(v, 0), sum = a + b + c, full = Math.max(48, sum * 1.04), l = 14, X = m => l + m / full * (w - 28), y = h * .5; g.fillStyle = YEL; g.fillRect(0, 0, w, h); g.fillStyle = BONE; g.fillRect(0, y - 6, w, 70); g.fillStyle = INK; g.fillRect(0, y - 9, w, 4); g.fillRect(0, y + 64, w, 4);
  let x = 0; for (const [m, col, name] of [[a, LEAF, 'react'], [b, RED, 'phone'], [c, SKY, 'brake']]) { const q = X(x), n = X(x + m) - q; g.fillStyle = INK; g.fillRect(q, y + 8, n, 42); g.fillStyle = col; g.fillRect(q + 3, y + 11, Math.max(1, n - 6), 36); if (n > 44) type(g, name, q + n / 2, y + 30, 15, col === SKY ? INK : BONE); type(g, m.toFixed(1), q + n / 2, y + 88, 16); x += m; }
  const z = Math.min(.52, w / 700); at(g, Math.min(X(sum), w - 8) - 205 * z, y - 9, z, 0, () => car(g, v / 6, 0, RED, 1)); type(g, 'metres', w - 14, h - 16, 14, INK, 'right');
}, v => `At ${v} km/h the phone adds ${(v / 3.6 * PHONE_COST).toFixed(1)} metres.`);

// ---------- 522 adults ----------
{ let done = 0; stage($('.queue canvas'), (g, w, h, dt) => { done = calm.matches ? 1 : Math.min(1, done + dt / 1.1); const small = w < 520, l = small ? 70 : 150, row = (h - 20) / 4; g.clearRect(0, 0, w, h);
  QUEUE.forEach(([gap, ms], i) => { const y = 10 + row * (i + .5), W = (w - l - 12) * ms / 1000 * ease(done * 1.6 - i * .2), hh = Math.min(54, row * .66); type(g, small ? `${gap} ms` : `${gap} ms apart`, l - 14, y, small ? 14 : 19, BONE, 'right', 700); g.fillStyle = i ? SKY : RED; if (W > 8) g.fill(box(l, y - hh / 2, W, hh, 8)); if (W > 90) type(g, `${ms} ms`, l + W - 14, y + 1, small ? 18 : 24, i ? INK : BONE, 'right', 900); });
}); }
