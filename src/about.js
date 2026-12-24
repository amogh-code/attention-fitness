import './site.js'; import { chair, bib } from './mini.js'; import { $, stage, Spring, clamp, INK, YEL, SKY, PINK, LEAF, BONE, RED, box, calm } from './kit.js';
const L = 'KEVHOS', geo = (w, h) => { const u = Math.min(w / 15, h / 8.2), cw = Math.min(w / 4.6, u * 3.3), y = h * .78; return { u, y, top: h * .2, seat: i => w / 2 + (i - 1.5) * cw + u * .1, wait: i => w / 2 + (i - 2.5) * w / 6.4 }; };
const room = (g, w, h, y, u) => { g.fillStyle = SKY; g.fillRect(0, 0, w, h); g.fillStyle = LEAF; g.fillRect(0, y + u * .9, w, h); g.fillStyle = INK; g.fillRect(0, y + u * .9 - 2, w, 4); };
const pair = () => Array.from({ length: 6 }, () => ({ x: new Spring(0, 120, 12), y: new Spring(0, 120, 10) }));
const settle = (s, list) => { s.idle = list.every(b => Math.abs(b.x.v) + Math.abs(b.y.v) < 1 && Math.abs(b.x.to - b.x.x) + Math.abs(b.y.to - b.y.x) < .4); };

// The usual advice: push as hard as you like, there are still four chairs.
{ const root = $('.usual'), say = $('p', root), b = pair(); let force = 0, tries = 0, order = [0, 1, 2, 3, 4, 5], t = 9, fresh = true;
  const s = stage($('canvas', root), (g, w, h, dt) => {
    const { u, y, top, seat, wait } = geo(w, h); t += dt; force += ((t < 1.1 ? 1 : 0) - force) * Math.min(1, dt * 6); room(g, w, h, y, u);
    const jit = t < 1.1 && !calm.matches ? Math.sin(t * 60) * 3 : 0; for (let i = 0; i < 4; i++) chair(g, seat(i) - u * .1 + jit, y, u);
    b.forEach((p, i) => { const place = order.indexOf(i), in_ = tries && place < 4; p.x.to = in_ ? seat(place) : tries && t < .45 ? seat(place - 2) + u * 1.2 : wait(i); p.y.to = in_ ? y - u * 1.3 : tries && t < .45 ? y - u * 3.1 : top; if (fresh) { p.x.x = p.x.to; p.y.x = p.y.to; } bib(g, L[i], p.x.step(dt), p.y.step(dt), u); }); fresh = false;
    const W = w * .56, X = (w - W) / 2, Y = h - 24; g.fillStyle = INK; g.fill(box(X - 4, Y - 4, W + 8, 20, 10)); g.fillStyle = BONE; g.fill(box(X, Y, W, 12, 6)); g.fillStyle = RED; if (force > .02) g.fill(box(X, Y, W * clamp(force, .03, 1), 12, 6));
  });
  $('button', root).onclick = () => { tries++; t = 0; order = order.slice(1).concat(order[0]); say.textContent = ['Still four chairs.', 'Harder! Still four.', 'Four. Every time.'][Math.min(2, tries - 1)]; };
}
// Our take: four chairs, and you decide who sits.
{ const root = $('.mine'), say = $('p', root), b = pair(), who = [-1, -1, -1, -1]; let turn = 0, fresh = true;
  const s = stage($('canvas', root), (g, w, h, dt) => { const { u, y, top, seat, wait } = geo(w, h); room(g, w, h, y, u); for (let i = 0; i < 4; i++) chair(g, seat(i) - u * .1, y, u);
    b.forEach((p, i) => { const c = who.indexOf(i); p.x.to = c < 0 ? wait(i) : seat(c); p.y.to = c < 0 ? top : y - u * 1.3; if (fresh) { p.x.x = p.x.to; p.y.x = p.y.to; } bib(g, L[i], p.x.step(dt), p.y.step(dt), u, c < 0 ? BONE : YEL); }); fresh = false; });
  const words = () => { const n = who.filter(x => x >= 0).length, out = [...L].filter((_, i) => !who.includes(i)); say.textContent = n === 4 ? `You skip ${out.join(' and ')}, on purpose.` : n ? `${4 - n} ${n === 3 ? 'chair' : 'chairs'} left.` : 'Tap the letters that matter.'; };
  const tap = i => { const c = who.indexOf(i); if (c >= 0) who[c] = -1; else { let f = who.indexOf(-1); if (f < 0) { f = turn; turn = (turn + 1) % 4; } who[f] = i; } words(); };
  $('canvas', root).addEventListener('click', e => { const [x, y] = s.at(e); let d = 1e9, k = 0; b.forEach((p, i) => { const q = Math.hypot(p.x.x - x, p.y.x - y); if (q < d) { d = q; k = i; } }); if (d < Math.max(44, geo(s.w, s.h).u * 2)) tap(k); });
  $('canvas', root).addEventListener('keydown', e => { const i = L.indexOf(e.key.toUpperCase()); if (i >= 0 && e.key.length === 1 && !e.metaKey && !e.ctrlKey) tap(i); }); $('button', root).onclick = () => { who.fill(-1); words(); }; words();
}
const wipe = $('.wipe'), r = $('input', wipe); const slide = () => wipe.style.setProperty('--x', `${r.value}%`); r.oninput = slide; slide();
