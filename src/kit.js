// The stage: canvases that only run while you can see them, springs, ink and the cast.
export const INK = '#0B3D2E', RED = '#C8102E', YEL = '#FFC21A', PINK = '#F9B7C2', SKY = '#7CC6D9', BONE = '#FFF3D6', LEAF = '#2F8F5B';
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const tuck = v => { document.body.classList.toggle('playing', !!v); window.Amogh?.tuck?.(v); };
export const typing = e => e.metaKey || e.ctrlKey || e.altKey || !!e.target.closest?.('button, a, input, label, summary');       // leave real controls alone
// Colours change by walking round the colour wheel, so the halfway point is a real colour and not mud.
const wheel = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A) * 57.29578]; };
export const blend = (a, b, t) => { t = clamp(t, 0, 1); if (t === 0) return a; if (t === 1) return b; const p = wheel(a), q = wheel(b), turn = ((q[2] - p[2] + 540) % 360) - 180; return `oklch(${mix(p[0], q[0], t)} ${mix(p[1], q[1], t)} ${p[2] + turn * t})`; };

export class Spring {                                     // weight: heavier things have lower k
  constructor(x = 0, k = 210, c = 15) { this.x = this.to = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) { if (calm.matches) { this.x = this.to; this.v = 0; return this.x; } for (let i = 0; i < 4; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * dt / 4; this.x += this.v * dt / 4; } return this.x; }
}

// Each stage has a front canvas, redrawn only when something moves, and a backdrop behind it that is painted once per key.
export function stage(canvas, draw) {
  const g = canvas.getContext('2d'), s = { w: 0, h: 0, t: 0, g, canvas, draw, on: false, gone: null, rest: false, d: 1 };
  let id = 0, last = 0, slow = 0, cap = 2, back = null, key = null;
  const size = () => { const r = canvas.getBoundingClientRect(); s.d = Math.min(cap, devicePixelRatio || 1); s.w = r.width; s.h = r.height; canvas.width = Math.round(r.width * s.d); canvas.height = Math.round(r.height * s.d); key = null; s.rest = false; if (s.w) paint(performance.now(), 0); };
  const paint = (now, dt) => { g.setTransform(s.d, 0, 0, s.d, 0, 0); g.lineJoin = g.lineCap = 'round'; s.draw(g, s.w, s.h, dt, now); };
  s.still = (k, f) => {
    if (!back) { back = document.createElement('canvas'); back.setAttribute('aria-hidden', 'true'); back.className = 'back'; canvas.before(back); }
    if (k !== key || back.width !== canvas.width || back.height !== canvas.height) { key = k; back.width = canvas.width; back.height = canvas.height; const q = back.getContext('2d', { alpha: false }); q.setTransform(s.d, 0, 0, s.d, 0, 0); q.lineJoin = q.lineCap = 'round'; f(q); }
    g.clearRect(0, 0, s.w, s.h);
  };
  const loop = now => {
    const gap = last ? now - last : 16, dt = Math.min(.04, gap / 1000); last = now; s.t += dt; if (!s.rest) paint(now, dt);
    if (gap < 200) { slow = slow * .96 + (gap > 24 ? .04 : 0); if (slow > .55 && cap > 1.5 && s.d > 1.5) { cap = 1.5; slow = 0; size(); } }      // a slow machine gets fewer pixels before fewer frames
    id = s.on ? requestAnimationFrame(loop) : 0;
  };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(e => { const was = s.on; s.on = e[e.length - 1].isIntersecting; if (was && !s.on) s.gone?.(); if (s.on && !id) { last = 0; id = requestAnimationFrame(loop); } }).observe(canvas);
  s.at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  return s;
}
// Draws a figure once and keeps the picture. Works at any size: it looks up how big it is being drawn.
const kept = new Map();
export function keep(g, name, [x, y, w, h], f) {
  const m = g.getTransform(), z = 1.13 ** Math.ceil(Math.log(Math.hypot(m.a, m.b)) / Math.log(1.13) - .01), k = `${name}|${z.toFixed(3)}`; let c = kept.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const q = c.getContext('2d'); q.scale(z, z); q.translate(-x, -y); q.lineJoin = q.lineCap = 'round'; f(q); if (kept.size > 260) kept.delete(kept.keys().next().value); kept.set(k, c); }
  g.drawImage(c, x, y, c.width / z, c.height / z);
}

// ---------- ink: every shape is one thick outline with flat colour laid slightly off it, like a stone print ----------
export function print(g, parts, line = 5, off = 1.5) {      // parts: [[Path2D, colour], ...] drawn as one body
  g.strokeStyle = g.fillStyle = INK; g.lineWidth = line * 2; for (const [p] of parts) { g.stroke(p); g.fill(p); }
  g.save(); g.translate(off, off); for (const [p, c] of parts) { g.fillStyle = c; g.fill(p); } g.restore();
}
export const oval = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); return p; };
export const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const line = (...pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p; };
const shape = d => new Path2D(d);
export function star(x, y, r, n = 8, q = .55, a = 0) { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const t = a + i * Math.PI / n, d = i % 2 ? r * q : r; p[i ? 'lineTo' : 'moveTo'](x + Math.sin(t) * d, y - Math.cos(t) * d); } p.closePath(); return p; }
export function at(g, x, y, s, r, f) { g.save(); g.translate(x, y); if (r) g.rotate(r); Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); f(g); g.restore(); }

// ---------- the cast ----------
// Rabbit: feet at 0,0, about 190 tall.
const R = { ears: [oval(-15, -158, 9, 34, -.12), oval(13, -158, 9, 34, .16)], inner: [oval(-15, -156, 4, 24, -.12), oval(13, -156, 4, 24, .16)], head: oval(0, -106, 31, 28), body: oval(0, -44, 36, 44), feet: [oval(-17, -4, 19, 9), oval(17, -4, 19, 9)], tie: shape('M0-74 L-19-86 L-19-62Z M0-74 L19-86 L19-62Z') };
export function rabbit(g, o = {}) { const wave = Math.round((o.wave || 0) * 12) / 12, look = Math.round((o.look || 0) * 5) / 5; keep(g, `rabbit${wave},${look}`, [-84, -200, 168, 214], q => rabbit_(q, { wave, look })); }
function rabbit_(g, { wave, look, colour = BONE }) {
  const arm = new Path2D(); arm.addPath(oval(0, -18, 8, 21), new DOMMatrix().translate(31, -56).rotate(150 * wave + 20));
  const arm2 = new Path2D(); arm2.addPath(oval(0, 16, 8, 19), new DOMMatrix().translate(-31, -58).rotate(18));
  print(g, [...R.ears, R.feet[0], R.feet[1], arm, arm2, R.body, R.head].map(p => [p, colour]), 4.5);
  g.fillStyle = PINK; R.inner.forEach(p => g.fill(p)); g.fillStyle = RED; g.fill(R.tie); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(R.tie);
  g.fillStyle = INK; for (const x of [-11, 11]) g.fill(oval(x + look * 5, -110, 3.6, 5)); g.fillStyle = PINK; g.fill(oval(look * 4, -98, 5, 3.6));
}
// Dove seen from above, nose up, about 60 wide. flap runs 0 to 1.
export function dove(g, flap, colour = BONE) { const n = Math.round(Math.abs(Math.sin(flap * Math.PI)) * 9); keep(g, `dove${n}${colour}`, [-42, -38, 84, 76], q => dove_(q, Math.asin(n / 9) / Math.PI, colour)); }
function dove_(g, flap, colour) {
  const f = .55 + .45 * Math.abs(Math.sin(flap * Math.PI)), wing = s => { const p = new Path2D(); p.moveTo(0, -10); p.quadraticCurveTo(s * 22 * f, -22, s * 34 * f, 4); p.quadraticCurveTo(s * 18 * f, 2, 0, 10); return p; };
  print(g, [[wing(1), colour], [wing(-1), colour], [shape('M-4 14 L-11 31 L0 27 L11 31 L4 14Z'), colour], [oval(0, 0, 8, 19), colour], [oval(0, -19, 6.5, 7), colour]], 2.6, 1);
  g.fillStyle = YEL; g.fill(shape('M-3-25 L0-32 L3-25Z'));
}
export function cup(g, w, dots) { const n = Math.round(dots * 40) / 40; keep(g, `cup${w.toFixed(1)},${n}`, [-w * .66, -w * 1.32, w * 1.32, w * 1.52], q => cup_(q, w, n)); }
function cup_(g, w, dots) {                                  // mouth at 0,0, about 1.15 w tall
  const h = w * 1.12, a = w / 2, b = w * .33, body = shape(`M${-a} 0 L${-b} ${-h} Q0 ${-h - w * .1} ${b} ${-h} L${a} 0 Q0 ${w * .13} ${-a} 0Z`);
  print(g, [[body, BONE], [box(-a - 4, -w * .13, w + 8, w * .15, w * .07), BONE]], 4.5);
  g.save(); g.clip(body);
  const thin = clamp(1 - dots * 2, 0, 1), fat = clamp(dots * 2 - 1, 0, 1); g.fillStyle = INK; if (thin) for (let i = -3; i <= 3; i++) { const x = i * w * .17; g.beginPath(); g.moveTo(x * 1.35 - w * .04 * thin, 0); g.lineTo(x * .9 - w * .025 * thin, -h * 1.2); g.lineTo(x * .9 + w * .025 * thin, -h * 1.2); g.lineTo(x * 1.35 + w * .04 * thin, 0); g.fill(); }
  if (fat) for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) g.fill(oval((i + (r % 2) / 2) * w * .24, -h * (.24 + r * .24), w * .055 * fat));
  g.restore();
  print(g, [[box(-a - 4, -w * .13, w + 8, w * .15, w * .07), YEL]], 3.5, 1);
}
export function hat(g, squash = 0) { keep(g, `hat${squash.toFixed(2)}`, [-56, -72, 112, 84], q => hat_(q, squash)); }
function hat_(g, squash) {                                   // brim at 0,0, about 90 wide
  const h = 62 * (1 - squash * .72); print(g, [[box(-28 - squash * 8, -h, 56 + squash * 16, h, 5), INK], [box(-46, -9, 92, 12, 6), INK]], 3, 0); g.fillStyle = RED; g.fill(box(-28 - squash * 6, -20 * (1 - squash * .5), 56 + squash * 12, 11 * (1 - squash * .4)));
}
export function car(g, turn, dip = 0, colour = RED, phone = 0) {   // back wheel at 0,0, front bumper near x=205
  g.save(); g.rotate(dip * .035); g.translate(0, dip * 2); keep(g, `car${colour}${phone ? 1 : 0}`, [-54, -118, 270, 106], q => body(q, colour, phone)); g.restore();
  for (const x of [0, 154]) at(g, x, -20, 1, turn % 6.2832, () => keep(g, 'wheel', [-27, -27, 54, 54], q => { q.fillStyle = INK; q.fill(oval(0, 0, 25)); q.fillStyle = BONE; q.fill(oval(0, 0, 13)); q.strokeStyle = INK; q.lineWidth = 4; for (let i = 0; i < 3; i++) at(q, 0, 0, 1, i * Math.PI / 3, () => q.stroke(line([-13, 0], [13, 0]))); }));
}
function body(g, colour, phone) {
  print(g, [[shape('M-44-22 L-40-62 L4-66 L22-108 L104-108 L122-64 L186-58 Q202-54 202-22 Z'), colour], [box(194, -34, 14, 12, 4), YEL]], 4.5);
  g.fillStyle = SKY; g.strokeStyle = INK; g.lineWidth = 4; for (const p of [shape('M18-66 L31-98 L60-98 L60-66Z'), shape('M69-66 L69-98 L97-98 L110-66Z')]) { g.fill(p); g.stroke(p); }
  g.save(); g.clip(shape('M69-66 L69-98 L97-98 L110-66Z')); at(g, 84, -34, .34, 0, () => rabbit(g, { look: phone ? .2 : 1 })); g.restore();
  g.fillStyle = YEL; g.fill(oval(192, -45, 7, 8)); g.stroke(oval(192, -45, 7, 8)); g.fillStyle = colour === RED ? BONE : RED; g.fill(box(-41, -50, 9, 16, 2));
}
export function curtain(g, x, w, h, colour, folds, sway) {   // one drape hanging from the top
  g.fillStyle = colour; const p = new Path2D(); p.moveTo(x, -10); p.lineTo(x + w, -10); const f = w / folds;
  p.lineTo(x + w, h); for (let i = folds; i > 0; i--) p.quadraticCurveTo(x + (i - .5) * f + sway, h + f * .45, x + (i - 1) * f, h); p.closePath(); g.fill(p);
  g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(p); g.lineWidth = 2.5; for (let i = 1; i < folds; i++) { g.beginPath(); g.moveTo(x + i * f, -10); g.quadraticCurveTo(x + i * f + sway * .5, h * .5, x + i * f, h - f * (i % 2 ? .9 : .3)); g.stroke(); }
}
