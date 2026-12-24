// Blink: a stage where one thing changes every time you close your eyes on it.
import { stage, Spring, calm, clamp, mix, ease, at, box, line, oval, star, print, rabbit, cup, hat, car, dove, curtain, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';
export const ROUNDS = ['hat', 'dove', 'moon', 'car', 'cup'];
const upright = (w, h) => w < 700 || h > w;
export function places(w, h, top, foot) {                    // where everything stands, on a wide or a tall stage
  const H = h - top - foot, tall = upright(w, h), floor = top + H * (tall ? .55 : .66), z = tall ? Math.min(w / 440, H / 420) : Math.min(w / 1250, H / 520), P = tall
    ? { rabbit: [.23, .06, .82], cup: [.5, .12, .85], hat: [.77, .07, 1], car: [.52, .4, .9], dove: [.25, -.43, .8], dove2: [.75, -.42, .95], dove3: [.8, -.18, .95] }
    : { rabbit: [.24, .05, 1.2], cup: [.4, .12, 1.15], hat: [.53, .06, 1.15], car: [.71, .15, 1.15], dove: [.3, -.42, 1.15], dove2: [.7, -.5, 1.15], dove3: [.77, -.3, 1.15] };
  const o = {}; for (const [k, [x, y, s]] of Object.entries(P)) o[k] = { x: x * w, y: floor + y * H, s: s * z }; o.moon = { x: w / 2, y: floor - H * (tall ? .27 : .37), s: z * (tall ? .74 : 1) }; return { o, floor, z };
}
const reach = { rabbit: [0, -95, 100], cup: [0, -55, 70], hat: [0, -28, 58], car: [80, -50, 118], dove: [0, 0, 48], dove2: [0, 0, 48], dove3: [0, 0, 48], moon: [0, 0, 92] };
export function scene(g, w, h, top, foot, odd) {             // odd: the one thing that is different this time
  const { o, floor, z } = places(w, h, top, foot), M = o.moon, r = 88 * M.s; g.fillStyle = PINK; g.fillRect(0, 0, w, h);
  g.fillStyle = INK; g.fill(oval(M.x, M.y, r + 5)); g.fillStyle = '#14614B'; g.fill(oval(M.x, M.y, r)); g.save(); g.clip(oval(M.x, M.y, r)); g.fillStyle = YEL; g.fill(oval(M.x, M.y, r * .55)); g.fillStyle = '#14614B'; g.fill(oval(M.x + (odd === 'moon' ? 1 : -1) * r * .34, M.y - r * .06, r * .56)); g.fillStyle = YEL; for (const [a, b, q] of [[-.62, -.4, 7], [.6, -.52, 6], [.68, .3, 8], [-.1, -.78, 5]]) g.fill(star(M.x + a * r, M.y + b * r, q * z, 4, .3)); g.restore();
  const cw = w * (upright(w, h) ? .11 : .13); curtain(g, -8, cw, floor - 24 * z, '#E8899B', w < 700 ? 2 : 4, 2); curtain(g, w - cw + 8, cw, floor - 24 * z, '#E8899B', w < 700 ? 2 : 4, -2);
  g.fillStyle = LEAF; g.fillRect(0, floor, w, h - floor); g.fillStyle = INK; g.fillRect(0, floor - 2.5, w, 5); g.strokeStyle = INK; g.lineWidth = 3; g.globalAlpha = .28; for (let i = -9; i <= 9; i++) g.stroke(line([w / 2 + i * w * .07, floor], [w / 2 + i * w * .17, h])); g.globalAlpha = 1;
  g.fillStyle = 'rgb(11 61 46 / .3)'; for (const [k, dx, a] of [['rabbit', 0, 46], ['cup', 0, 62], ['hat', 0, 52], ['car', 80, 140]]) g.fill(oval(o[k].x + (k === 'car' ? 0 : dx) * o[k].s, o[k].y + 3, a * o[k].s, 9 * o[k].s));
  at(g, o.rabbit.x, o.rabbit.y, o.rabbit.s, 0, () => rabbit(g, { wave: .8 })); at(g, o.cup.x, o.cup.y, o.cup.s, 0, () => cup(g, 96, odd === 'cup' ? 1 : 0)); at(g, o.hat.x, o.hat.y, o.hat.s, 0, () => hat(g, odd === 'hat' ? .62 : 0)); at(g, o.car.x - 80 * o.car.s, o.car.y, o.car.s, 0, () => car(g, .4, 0, odd === 'car' ? SKY : RED));
  for (const [k, a] of [['dove', .9], ['dove2', -.7], ['dove3', -1.1]]) if (!(k === 'dove2' && odd === 'dove')) at(g, o[k].x, o[k].y, o[k].s, a, () => dove(g, .45));
  // the red board the title is painted on
  g.fillStyle = RED; const p = new Path2D(), n = w < 700 ? 6 : 14, f = w / n; p.moveTo(-6, -9); p.lineTo(w + 6, -9); p.lineTo(w + 6, top); for (let i = n; i > 0; i--) p.quadraticCurveTo((i - .5) * f, top + f * .42, (i - 1) * f, top); p.lineTo(-6, top); p.closePath(); g.fill(p); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(p); g.fillStyle = YEL; g.fillRect(0, top - 15, w, 6);
}
export function blink(root) {
  const c = root.querySelector('canvas'), say = root.querySelector('p'), lid = root.querySelector('.lid'), tell = root.querySelector('.tell'), title = root.querySelector('h1'), deck = root.querySelector('.deck');
  let round = 0, odd = false, n = 0, shut = 0, phase = 0, found = false, mark = null, bad = null, spot = -1, t = 0; const ring = new Spring(0, 170, 11), what = () => ROUNDS[round % ROUNDS.length], KEYS = ['moon', 'dove', 'dove2', 'dove3', 'rabbit', 'cup', 'hat', 'car'];
  const top = () => title.offsetTop + title.offsetHeight + 26, foot = () => Math.max(0, c.clientHeight - deck.offsetTop) * (s && upright(s.w, s.h) ? 1 : .62);
  let s = null; s = stage(c, (g, w, h, dt) => {
    s ??= { still: () => {} }; t += dt; const T = top(), F = foot(); if (found) odd = calm.matches ? true : t % 1.1 < .55; const { o } = places(w, h, T, F);
    s.still(`${what()},${odd},${w},${h},${T},${F},${document.fonts.status}`, q => scene(q, w, h, T, F, odd ? what() : ''));
    const spotAt = k => { const [x, y, r] = reach[k], p = o[k]; return [p.x + (k === 'car' ? 0 : x) * p.s, p.y + y * p.s, r * p.s]; };
    if (found) { const [x, y, r] = spotAt(what() === 'dove' ? 'dove2' : what()), k = ring.step(dt); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(oval(x, y, r * k)); g.lineWidth = 6; g.strokeStyle = YEL; g.stroke(oval(x, y, r * k)); }
    if (bad) { bad.t -= dt; const [x, y, r] = spotAt(bad.k), j = Math.sin(bad.t * 50) * 6 * bad.t; for (const [lw, col] of [[14, INK], [7, BONE]]) { g.lineWidth = lw; g.strokeStyle = col; const a = r * .4; g.stroke(line([x - a + j, y - a], [x + a + j, y + a])); g.stroke(line([x + a + j, y - a], [x - a + j, y + a])); } if (bad.t <= 0) bad = null; }
    if (spot >= 0 && document.activeElement === c) { const [x, y, r] = spotAt(KEYS[spot]); g.setLineDash([10, 9]); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(oval(x, y, r)); g.setLineDash([]); }
    if (phase) {                                             // the eyelids: shut, swap, open
      shut += dt * 1000; if (phase === 1 && shut > 90) { odd = !odd; phase = 2; } if (shut > 330) phase = 0;
      const k = calm.matches ? (shut < 260 ? 1 : 0) : shut < 90 ? ease(shut / 90) : shut < 170 ? 1 : 1 - ease((shut - 170) / 160), m = h * .5; g.fillStyle = INK;
      for (const u of [0, 1]) { const p = new Path2D(), y0 = u ? h + 6 : -6, y1 = u ? mix(h + 6, m - 2, k) : mix(-6, m + 2, k), bend = (u ? 1 : -1) * h * .16 * (1 - k); p.moveTo(-6, y0); p.lineTo(-6, y1 - bend * .2); p.quadraticCurveTo(w / 2, y1 + bend, w + 6, y1 - bend * .2); p.lineTo(w + 6, y0); p.closePath(); g.fill(p); }
      if (k > .9) { g.strokeStyle = BONE; g.lineWidth = 7; for (let i = -6; i <= 6; i++) { const x = w / 2 + i * w * .07; g.stroke(line([x, m + 6], [x + i * 5, m + 38 - Math.abs(i) * 2])); } g.stroke(line([w * .05, m], [w * .95, m])); }
    }
  });
  const times = () => n === 1 ? '1 blink' : `${n} blinks`;
  const go = () => { if (found) { found = false; round++; n = 0; odd = false; tell.hidden = true; lid.textContent = 'Blink'; say.textContent = 'Something else, this time.'; return; } if (phase) return; phase = 1; shut = 0; n++; spot = -1; say.textContent = n < 2 ? 'What changed? Tap it.' : `${times()}. Tap what changes.`; tell.hidden = n < 4; };
  const win = shown => { found = true; t = 0; ring.x = 1.9; ring.to = 1; tell.hidden = true; lid.textContent = 'Another'; say.textContent = shown ? `You looked right at it ${n} times.` : `Found it, after ${times()}.`; };
  const guess = k => { if (found || phase) return; if (!n) return go(); if (k === what() || (k === 'dove2' && what() === 'dove')) win(); else { bad = { k, t: .6 }; say.textContent = 'That stayed the same.'; } };
  lid.onclick = go; tell.onclick = () => win(true);
  c.addEventListener('click', e => { if (!n || found) return go(); const [x, y] = s.at(e), { o } = places(s.w, s.h, top(), foot()); let best = null, d = 1.25; for (const k of KEYS) { const [a, b, r] = reach[k], p = o[k], q = Math.hypot(p.x + (k === 'car' ? 0 : a) * p.s - x, p.y + b * p.s - y) / Math.max(r * p.s, 26); if (q < d) { d = q; best = k; } } if (best) guess(best); });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const on = document.activeElement === c; if (e.key === ' ' && s.on && !e.target.closest('a,button,input,summary') && root.getBoundingClientRect().top > -s.h * .5) { e.preventDefault(); if (!e.repeat) go(); } else if (on && e.key.startsWith('Arrow') && n && !found) { e.preventDefault(); spot = (spot + (/Right|Down/.test(e.key) ? 1 : KEYS.length - (spot < 0 ? 0 : 1))) % KEYS.length; } else if (on && e.key === 'Enter') { e.preventDefault(); spot >= 0 ? guess(KEYS[spot]) : go(); } });
  return { s, get answer() { return what(); }, get found() { return found; }, get odd() { return odd; }, at: k => { const { o } = places(s.w, s.h, top(), foot()), [a, b] = reach[k], p = o[k]; return [p.x + (k === 'car' ? 0 : a) * p.s, p.y + b * p.s]; } };
}
