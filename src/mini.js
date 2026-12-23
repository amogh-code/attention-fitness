// The five tricks as small loops, for the start page and How it works. Same cast, no test inside.
import { plan, seats } from './act1.js';
import { stage, keep, calm, blend, clamp, mix, ease, print, oval, box, star, line, at, rabbit, cup, dove, hat, car, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const show = plan(5), LOOP = show.end + 1.6;
export function pea(g, w, h, time) {                       // the whole show, over and over
  const t = calm.matches ? show.end * .5 : time % LOOP, k = clamp((t - 1) / (show.end - 1.6), 0, 1), back = t > show.end + .8 ? ease((t - show.end - .8) / .8) : 0, q = k * (1 - back), table = h * .66, size = Math.min(w * .2, h * .27), gap = size * 1.55, y = table + size * .42;
  g.fillStyle = blend(PINK, SKY, q); g.fillRect(0, 0, w, table); const mx = w / 2, my = h * .36, sky = Math.min(w * .3, h * .3), mr = sky * .52;
  g.fillStyle = INK; g.fill(oval(mx, my, sky + 4)); g.fillStyle = '#14614B'; g.fill(oval(mx, my, sky)); g.save(); g.clip(oval(mx, my, sky)); g.fillStyle = YEL; g.fill(oval(mx, my, mr)); g.fillStyle = '#14614B'; g.fill(oval(mx - mix(mr * .62, mr * 2.1, q), my - mr * .12, mr * 1.02)); g.restore();
  const side = blend('#E8899B', '#3F9DB8', q), cw = w * .13; g.fillStyle = side; g.strokeStyle = INK; g.lineWidth = 3; for (const x of [-4, w - cw + 4]) { const p = box(x, -8, cw, table - 6, 0); g.fill(p); g.stroke(p); g.stroke(line([x + cw / 2, 0], [x + cw / 2, table - 30])); }
  const a = 2.4, b = show.end - .8, z = size / 92; if (t > a && t < b) { const p = (t - a) / (b - a), j = Math.abs(Math.sin(t * 7)); at(g, mix(-70 * z, w + 70 * z, p), table + 6 - j * 12 * z, z, Math.sin(t * 7) * .06, () => rabbit(g, { look: 1, wave: p > .4 && p < .6 ? .8 : 0 })); }
  g.fillStyle = blend(LEAF, RED, q); g.fillRect(0, table, w, h - table); g.fillStyle = INK; g.fillRect(0, table - 2, w, 4);
  const pos = seats(show, Math.min(t, show.end)), up = t < .5 ? 1 - ease(t / .4) : t > show.end + .8 ? ease((t - show.end - .8) / .5) : 0;
  for (const i of [0, 1, 2].sort((m, n) => pos[m][1] - pos[n][1])) { const x = w / 2 + (pos[i][0] - 1) * gap, yy = y + pos[i][1] * size * .2; if (i === 1 && up > .02) print(g, [[oval(x, y - size * .12, size * .12), YEL]], 3); at(g, x, yy - (i === 1 ? up * size * .75 : 0), 1 + pos[i][1] * .13, 0, () => cup(g, size, q)); }
}
export function letters(g, w, h, time) {                    // a flash, then who got a chair
  const t = calm.matches ? 2.6 : time % 4.4, n = 4, u = Math.min(w / 13.5, h / 9), floor = h * .8, cw = Math.min(w / 5, u * 3), left = w / 2 - 1.5 * cw, L = 'KEVHOS', seat = [2, -1, 0, 3, -1, 1], open = t > .5 && t < 1.2;
  g.fillStyle = open ? '#BFE7EE' : SKY; g.fillRect(0, 0, w, h); g.fillStyle = LEAF; g.fillRect(0, floor, w, h); g.fillStyle = INK; g.fillRect(0, floor - 2, w, 4);
  if (open || t > 1.2) { g.fillStyle = BONE; g.globalAlpha = open ? .9 : .3; g.beginPath(); g.moveTo(w / 2 - 12, 0); g.lineTo(w / 2 + 12, 0); g.lineTo(w * .92, floor); g.lineTo(w * .08, floor); g.fill(); g.globalAlpha = 1; }
  for (let i = 0; i < n; i++) chair(g, left + i * cw, floor - u * .4, u);
  for (let i = 0; i < 6; i++) { const k = ease((t - .8 - i * .07) / .7), x0 = w / 2 + (i - 2.5) * w / 6.6, y0 = h * .22, s = seat[i], x = s < 0 ? x0 + (i < 3 ? -1 : 1) * w * k : mix(x0, left + s * cw + u * .1, k), y = s < 0 ? y0 + k * h * .2 : mix(y0, floor - u * 1.65, k) - Math.sin(k * Math.PI) * h * .1; bib(g, L[i], x, y, u); }
}
export const chair = (g, x, y, u) => at(g, x, y, 1, 0, () => keep(g, `chair${u.toFixed(1)}`, [-u * 1.4, -u * 2.5, u * 2.8, u * 4], q => chair_(q, 0, 0, u)));
const chair_ = (g, x, y, u) => { const a = u * 1.15; print(g, [[box(x - a, y - a * .28, a * 2, a * .3, 4), YEL], [box(x - a, y - a * 1.9, a * .24, a * 3, 3), YEL], [box(x + a * .74, y, a * .24, a * 1.1, 3), YEL], [box(x - a * .9, y - a * 1.75, a * .5, a * .2, 3), YEL]], 3); };
export const bib = (g, c, x, y, r, col = BONE) => at(g, x, y, 1, 0, () => keep(g, `bib${c}${r.toFixed(1)}${col}`, [-r - 5, -r - 5, r * 2 + 10, r * 2 + 10], q => bib_(q, c, 0, 0, r, col)));
const bib_ = (g, c, x, y, r, col) => { print(g, [[oval(x, y, r), col]], 3.5); g.fillStyle = INK; g.font = `800 ${r * 1.3}px Franklin, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, x, y + r * .07); };
export function rays(g, w, h, hx, hy) { g.fillStyle = PINK; g.fillRect(0, 0, w, h); g.fillStyle = '#F4A3AF'; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + .1, L = w + h; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * L, hy + Math.sin(a) * L); g.lineTo(hx + Math.cos(a + .17) * L, hy + Math.sin(a + .17) * L); g.fill(); } }
export function doves(g, w, h, time) {
  const t = calm.matches ? 1 : time, hx = w / 2, hy = h * .93, z = Math.min(w, h) / 330, tie = calm.matches ? 1 : clamp(1.3 - Math.abs((t % 6) - 1.2) * .8, 0, 1) + clamp((t % 6 - 5) * 1.2, 0, 1);
  keep(g, `rays${w},${h}`, [0, 0, w, h], q => rays(q, w, h, hx, hy));
  const P = i => { const p = i * 1.9, f = s => [w * (.5 + .4 * Math.sin(s * (.31 + i * .031) + p)), h * (.4 + .27 * Math.sin(s * (.43 - i * .02) + p * 2.1))]; const [x, y] = f(t), [X, Y] = f(t + .05); return [x, y, Math.atan2(Y - y, X - x)]; };
  const B = [0, 1, 2, 3, 4, 5, 6].map(P); g.globalAlpha = Math.min(1, tie); for (const [x, y] of B.slice(0, 3)) for (const [lw, c] of [[8, INK], [4, RED]]) { g.strokeStyle = c; g.lineWidth = lw * z; g.beginPath(); g.moveTo(hx, hy - 16); g.quadraticCurveTo(mix(hx, x, .2), mix(hy, y, .6), x, y); g.stroke(); } g.globalAlpha = 1;
  B.forEach(([x, y, a], i) => at(g, x, y, z * 1.15, a + Math.PI / 2, () => dove(g, t * 2.4 + i * .3)));
  at(g, hx, hy, z, 0, () => { print(g, [[box(-30, 34, 60, 90, 6), INK], [box(-34, 24, 68, 22, 5), BONE], [box(-27, -18, 54, 48, 16), BONE], [oval(-34, 4, 11, 20, .5), BONE]], 4); });
}
export function road(g, w, h, time) {
  const t = calm.matches ? 9 : time % 5, z = Math.min(w / 700, h / 420), nose = 208 * z, x0 = nose + 40 * z, far = w * .82;
  g.fillStyle = YEL; g.fillRect(0, 0, w, h); [[h * .42, .2, SKY], [h * .84, 1, RED]].forEach(([y, late, c], i) => { g.fillStyle = BONE; g.fillRect(0, y - 6, w, 58 * z); g.fillStyle = INK; g.fillRect(0, y - 9, w, 4); g.fillRect(0, y + 58 * z - 6, w, 4); const stop = far + (i ? w * .1 : -30 * z), d = ease(t / (2.2 + late * .5)) * (stop - x0), over = i && x0 + d > far; at(g, over ? x0 + d + 24 * z : far + 26 * z, y + 26 * z, z * 1.2, 0, () => hat(g, over ? 1 : 0)); at(g, x0 + d - nose, y + 25 * z, z, 0, () => car(g, d / 25 / z, 0, c, i)); if (i) at(g, x0 + d - nose + 84 * z, y - 114 * z, z, -.12, () => { print(g, [[box(-17, -52, 34, 58, 6), INK]], 3, 0); g.fillStyle = PINK; g.fillRect(-12, -45, 24, 40); }); });
}
const photo = {}; const pic = n => { if (!photo[n]) { photo[n] = new Image(); photo[n].src = `pictures/${n}.jpg`; } return photo[n]; };
const dots = Array.from({ length: 260 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt(i / 260); return [Math.cos(a) * r, Math.sin(a) * r, (i * 37 % 100) / 100]; });
export function eyes(g, w, h, time) {                       // the rabbit moves, and the looks go after it
  const t = calm.matches ? 1.9 : time % 6, i = pic('street'), hid = ease((t - 2.6) / .7) - ease((t - 5.3) / .7), X = w * mix(.42, .9, hid), Y = h * mix(.52, .9, hid), s = Math.max(w / 1000, h / 750), R = Math.min(w, h) * .24;
  g.fillStyle = INK; g.fillRect(0, 0, w, h); if (i.complete && i.naturalWidth) keep(g, `street${w},${h}`, [0, 0, w, h], q => { q.drawImage(i, (w - 1000 * s) / 2, (h - 750 * s) / 2, 1000 * s, 750 * s); q.fillStyle = 'rgb(6 38 29 / .35)'; q.fillRect(0, 0, w, h); });
  at(g, X, Y + R / 2, R / 195 * (1 + .1 * Math.sin(hid * Math.PI)), 0, () => rabbit(g, { wave: hid < .1 ? .7 : 0 })); g.fillStyle = YEL;
  const near = ease(t / 1.4) * (1 - hid); for (const [a, b, c] of dots) { const j = Math.sin(t * 3 + c * 40) * 4; g.fillRect(mix(w * (.52 + a * .5), X + a * R * .45, c < .8 ? near : 0) + j, mix(h * (.5 + b * .4), Y - R * .1 + b * R * .5, c < .8 ? near : 0) - j, 3, 3); }
}
export const minis = { pea, letters, doves, road, eyes };
export const mount = canvas => { let t0 = 0; const f = minis[canvas.dataset.mini]; return stage(canvas, (g, w, h, dt) => { t0 += dt; f(g, w, h, t0 + (+canvas.dataset.from || 0)); }); };
