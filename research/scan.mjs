// Does the simulated crowd look where real people looked? Tunes the glance rules on training photos,
// then scores them on 140 photos the network has never seen.
import fs from 'node:fs'; import { loadNet, gaze, crowd, firstLook, rng, SCAN } from '../src/engine.js';
const dir = process.argv[2], J = JSON.parse(fs.readFileSync(dir + '/people.json')), px = fs.readFileSync(dir + '/imgs.u8'), W = 128, H = 96;
const net = loadNet(JSON.parse(fs.readFileSync('docs/gaze.json')), fs.readFileSync('docs/gaze.bin').buffer.slice(0));
const image = i => { const o = new Uint8Array(W * H * 4); for (let k = 0; k < W * H; k++) for (let c = 0; c < 3; c++) o[k * 4 + c] = px[(i * W * H + k) * 3 + c]; return o; };
const maps = new Map(), map = i => { if (!maps.has(i)) maps.set(i, gaze(net, image(i), W, H)); return maps.get(i); };
const py = new Float32Array(fs.readFileSync(dir + '/python_maps.f32').buffer.slice(0)); let gapMax = 0; J.test.slice(0, 20).forEach((i, n) => map(i).map.forEach((v, k) => gapMax = Math.max(gapMax, Math.abs(v - py[n * 768 + k]) / Math.max(...py.subarray(n * 768, n * 768 + 768)))));
console.log('largest difference from the Python network, share of peak:', gapMax.toFixed(3));
const JUMP = 35, real = i => J.people[i].map(p => { let t = 0; return p.map(([x, y, d]) => { const f = { x, y, t }; t += d + JUMP; return f; }); });
function rings(list, seed) { const u = rng(seed), out = []; for (const i of list) for (let k = 0; k < 6; k++) { let x, y; if (k % 2) { x = .1 + .8 * u(); y = .12 + .76 * u(); } else { const m = map(i); let r = u(), j = 0; while ((r -= m.map[j]) > 0 && j < 767) j++; x = (j % m.w + .5) / m.w; y = ((j / m.w | 0) + .5) / m.h; } out.push({ i, x, y }); } return out; }
function score(list, s, times, people, seed) {
  const R = rings(list, seed), sims = new Map(), A = [], B = [];
  for (const { i, x, y } of R) { if (!sims.has(i)) sims.set(i, crowd(map(i), people, 3, rng(i + 1), s)); const inside = (a, b) => Math.hypot((a - x) * 4 / 3, b - y) < .1 * 4 / 3; const a = firstLook(sims.get(i), inside), b = firstLook(real(i), inside); for (const t of times) { A.push(a.filter(v => v <= t).length / a.length); B.push(b.filter(v => v <= t).length / b.length); } }
  const m = v => v.reduce((p, q) => p + q, 0) / v.length, ma = m(A), mb = m(B), cov = m(A.map((v, k) => (v - ma) * (B[k] - mb))), r = cov / Math.sqrt(m(A.map(v => (v - ma) ** 2)) * m(B.map(v => (v - mb) ** 2)));
  return { r, off: m(A.map((v, k) => Math.abs(v - B[k]))), bias: ma - mb, rmse: Math.sqrt(m(A.map((v, k) => (v - B[k]) ** 2))), n: A.length };
}
const train = Object.keys(J.people).map(Number).filter(i => !J.test.includes(i)).slice(0, 70); let best = { ...SCAN }, low = score(train, best, [1000, 2000, 3000], 150, 5).rmse;
if (process.argv[3] === 'tune') { for (let lap = 0; lap < 2; lap++) for (const [k, vs] of Object.entries({ sharp: [1, 1.2, 1.4, 1.7], reach: [.1, .14, .2, .3, .45], back: [.004, .02, .04], cling: [0, 1, 2, 4, 8, 16], pause: [210, 230, 260, 300], spread: [.35, .5] })) for (const v of vs) { const t = { ...best, [k]: v }, q = score(train, t, [1000, 2000, 3000], 150, 5).rmse; if (q < low) { low = q; best = t; } } console.log('tuned', best, low); }
for (const t of [1000, 2000, 3000]) console.log(t, 'ms', score(J.test, best, [t], 1000, 99));
// How well does one half of the real viewers predict the other half? That is as good as any model could look here.
{ const A = [], B = []; for (const { i, x, y } of rings(J.test, 99)) { const f = firstLook(real(i), (a, b) => Math.hypot((a - x) * 4 / 3, b - y) < .1 * 4 / 3).map(v => v <= 3000), half = f.length >> 1; A.push(f.slice(0, half).filter(Boolean).length / half); B.push(f.slice(half).filter(Boolean).length / (f.length - half)); }
  const m = v => v.reduce((p, q) => p + q, 0) / v.length, ma = m(A), mb = m(B); console.log('half the viewers against the other half', { r: m(A.map((v, k) => (v - ma) * (B[k] - mb))) / Math.sqrt(m(A.map(v => (v - ma) ** 2)) * m(B.map(v => (v - mb) ** 2))), off: m(A.map((v, k) => Math.abs(v - B[k]))) }); }
