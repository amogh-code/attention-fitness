// The attention engine. Pure functions, no dependencies, no network.

// ---------- chance ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  u.normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  u.exp = rate => -Math.log(1 - u()) / rate;
  u.int = n => Math.floor(u() * n);
  u.shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = u.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return u;
}
const choose = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
export const median = list => { const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };

// ---------- the race for a few seats (Bundesen's Theory of Visual Attention) ----------
// Every letter runs at speed C / n once t0 has passed. The first K home get a seat. The rest are never seen.
export const TYPICAL = { K: 3.53, C: 44, t0: 23 };                       // Wilms and Nielsen 2014, 91 adults aged 60 to 75

export function race(n, { K, C, t0 }, u) {                                // arrival times in ms, and who sat down
  const seats = Math.floor(K) + (u() < K % 1 ? 1 : 0);
  const runs = Array.from({ length: n }, (_, i) => ({ i, at: t0 + u.exp(C / n / 1000) }));
  [...runs].sort((a, b) => a.at - b.at).forEach((r, place) => { r.place = place; r.seat = place < seats ? place : -1; });
  return { seats, runs };
}
export function scoreOdds(n, ms, { K, C, t0 }) {                          // chance of 0, 1 ... n letters caught
  const p = 1 - Math.exp(-C / n / 1000 * Math.max(0, ms - t0)), out = new Array(n + 1).fill(0);
  const lo = Math.floor(K), part = K - lo;
  for (let f = 0; f <= n; f++) { const q = choose(n, f) * p ** f * (1 - p) ** (n - f); out[Math.min(f, lo)] += q * (1 - part); out[Math.min(f, lo + 1)] += q * part; }
  return out;
}
// trials: [{ n, ms, score }]. Weighs every combination of K, C and t0 and returns the average and spread.
export function fitRace(trials) {
  let total = 0; const cells = [];
  for (let K = .5; K <= 6; K += .1) for (let c = 0; c <= 24; c++) for (let t0 = 0; t0 <= 60; t0 += 6) {
    const C = 8 * 20 ** (c / 24), m = { K, C, t0 };
    let l = -.5 * ((K - 3.5) / 1.4) ** 2 - .5 * (Math.log(C / 50) / .7) ** 2 - .5 * ((t0 - 20) / 16) ** 2;
    for (const t of trials) l += Math.log(scoreOdds(t.n, t.ms, m)[t.score] * .97 + .03 / (t.n + 1));
    cells.push([l, m]);
  }
  const top = Math.max(...cells.map(c => c[0])), sum = { K: 0, C: 0, t0: 0, KK: 0 };
  for (const [l, m] of cells) { const w = Math.exp(l - top); total += w; sum.K += w * m.K; sum.C += w * m.C; sum.t0 += w * m.t0; sum.KK += w * m.K * m.K; }
  const K = sum.K / total; return { K, C: sum.C / total, t0: sum.t0 / total, sdK: Math.sqrt(Math.max(0, sum.KK / total - K * K)) };
}

// ---------- following several things at once ----------
// You truly hold k of them and guess the rest. rounds: [{ held, of, hits }]
export function trackOdds(k, held, of) {
  const out = new Array(held + 1).fill(0), lo = Math.floor(k), part = k - lo;
  for (const [cap, w] of [[lo, 1 - part], [lo + 1, part]]) {
    if (!w) continue; const m = Math.min(held, cap), left = held - m;
    for (let g = 0; g <= left; g++) out[m + g] += w * choose(left, g) * choose(of - m - left, left - g) / choose(of - m, left);
  }
  return out;
}
export function fitTrack(rounds) {
  let total = 0, sum = 0;
  for (let k = 0; k <= 7; k += .1) { let l = 0; for (const r of rounds) l += Math.log(trackOdds(k, r.held, r.of)[r.hits] * .97 + .03 / (r.held + 1)); const w = Math.exp(l); total += w; sum += w * k; }
  return sum / total;
}

// ---------- two things at once ----------
// Median delay of the second answer, 522 adults (Eisenberg et al. 2019 data): gap between the two signals in ms, reply in ms.
export const QUEUE = [[50, 931], [150, 838], [300, 716], [800, 552]];
export const PHONE_COST = (931 - 552) / 1000;
export const ALONE = .75;                                                 // s, foot to brake when half expecting it (Green 2000)
const GRIP = .7 * 9.81;
export const stopping = (kmh, wait) => { const v = kmh / 3.6; return v * wait + v * v / (2 * GRIP); };
export function speedAt(kmh, wait, metres) {                              // how fast you still are when you reach something
  const v = kmh / 3.6, left = metres - v * wait; if (left <= 0) return kmh;
  const s = v * v - 2 * GRIP * left; return s <= 0 ? 0 : Math.sqrt(s) * 3.6;
}

// ---------- where a crowd looks ----------
// A tiny picture network (about 60,000 numbers) trained on 15 people's real eye movements over 560 photos.
export function loadNet(meta, bytes) {
  const v = new Int8Array(bytes); let at = 0;
  return meta.layers.map(({ k, a, b, scale, bias }) => { const n = k * k * a * b, w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = v[at + i] * scale[i % b]; at += n; return { k, a, b, w, bias }; });
}
function conv(x, h, w, L, stride = 1, dil = 1, relu = true) {
  const { k, a, b, w: W, bias } = L, H2 = Math.ceil(h / stride), W2 = Math.ceil(w / stride), out = new Float32Array(H2 * W2 * b), e = (k >> 1) * dil;
  for (let y = 0; y < H2; y++) for (let c = 0; c < W2; c++) {
    const o = (y * W2 + c) * b;
    for (let q = 0; q < b; q++) out[o + q] = bias[q];
    for (let i = 0; i < k; i++) { const yy = y * stride - e + i * dil; if (yy < 0 || yy >= h) continue;
      for (let j = 0; j < k; j++) { const xx = c * stride - e + j * dil; if (xx < 0 || xx >= w) continue;
        const s = (yy * w + xx) * a, p = (i * k + j) * a * b;
        for (let m = 0; m < a; m++) { const g = x[s + m]; if (g === 0) continue; const f = p + m * b; for (let q = 0; q < b; q++) out[o + q] += g * W[f + q]; } } }
    if (relu) for (let q = 0; q < b; q++) if (out[o + q] < 0) out[o + q] = 0;
  }
  return { x: out, h: H2, w: W2 };
}
// rgba pixels, any size whose sides divide by 8. Returns a map (a quarter of the size) that adds up to 1.
export function gaze(net, rgba, w, h) {
  const X = new Float32Array(w * h * 6);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const cx = (x + .5) / w * 2 - 1, cy = (y + .5) / h * 2 - 1, o = i * 6;
    for (let c = 0; c < 3; c++) X[o + c] = (rgba[i * 4 + c] / 255 - .45) * 2;
    X[o + 3] = cx * cx; X[o + 4] = cy; X[o + 5] = cy * cy;
  }
  const a = conv(X, h, w, net[0], 2), b = conv(a.x, a.h, a.w, net[1], 2); let c = conv(b.x, b.h, b.w, net[2], 2);
  c = conv(c.x, c.h, c.w, net[3], 1, 2); const d = conv(c.x, c.h, c.w, net[4], 1, 4); for (let i = 0; i < d.x.length; i++) d.x[i] += c.x[i];
  const n = b.h * b.w, J = new Float32Array(n * 72);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x, s = ((y >> 1) * d.w + (x >> 1)) * 48; J.set(b.x.subarray(i * 24, i * 24 + 24), i * 72); J.set(d.x.subarray(s, s + 48), i * 72 + 24); }
  const e = conv(J, b.h, b.w, net[5]), z = conv(e.x, b.h, b.w, net[6], 1, 1, false).x;
  let top = -1e9, sum = 0; for (const v of z) if (v > top) top = v;
  const map = new Float32Array(n); for (let i = 0; i < n; i++) sum += map[i] = Math.exp(z[i] - top); for (let i = 0; i < n; i++) map[i] /= sum;
  return { map, w: b.w, h: b.h };
}
// Sends people over the map one glance at a time. SCAN is tuned on the training photos (research/scan.mjs).
export const SCAN = { sharp: 1.4, reach: .45, back: .04, cling: 1, pause: 260, spread: .5, jump: 35 };
export function crowd({ map, w, h }, people, seconds, u, s = SCAN) {
  const n = w * h, long = Math.max(w, h), base = new Float32Array(n), sum = new Float64Array(n), out = [];
  for (let i = 0; i < n; i++) base[i] = map[i] ** s.sharp;
  const size = 2 * long + 1, near = new Float32Array(size * size), seen = new Float32Array(size * size);
  for (let y = -long; y <= long; y++) for (let x = -long; x <= long; x++) { const d = Math.hypot(x, y) / long, i = (y + long) * size + x + long; near[i] = Math.exp(-.5 * (d / s.reach) ** 2) + .02 + s.cling * Math.exp(-.5 * (d / .07) ** 2); seen[i] = 1 - Math.exp(-.5 * (d / s.back) ** 2); }
  const stay = new Float32Array(n);
  for (let p = 0; p < people; p++) {
    let x = Math.min(w - 1, Math.max(0, Math.round(w / 2 - .5 + u.normal() * w * .03))), y = Math.min(h - 1, Math.max(0, Math.round(h / 2 - .5 + u.normal() * h * .04))), t = 0; const path = []; stay.fill(1);
    while (t < seconds * 1000) {
      const pause = s.pause * Math.exp(u.normal() * s.spread); path.push({ x: (x + u()) / w, y: (y + u()) / h, t, end: t + pause }); t += pause + s.jump;
      let acc = 0; for (let j = 0, i = 0; j < h; j++) { let q = (j - y + long) * size - x + long; for (let k = 0; k < w; k++, i++, q++) { stay[i] *= seen[q]; sum[i] = acc += base[i] * near[q] * stay[i]; } }
      const r = u() * acc; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
      x = lo % w; y = (lo / w) | 0;
    }
    out.push(path);
  }
  return out;
}
// Everyone's eyes start in the middle, so the very first glance does not count as looking.
export const firstLook = (paths, inside) => paths.map(p => { const f = p.find((f, i) => i && inside(f.x, f.y)); return f ? f.t : Infinity; });
