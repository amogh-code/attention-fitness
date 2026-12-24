// The crowd thinks here, off to the side, so the page never stutters.
import { loadNet, gaze, crowd, rng } from './engine.js';
let net = null;
const ready = Promise.all([fetch('gaze.json').then(r => { if (!r.ok) throw 0; return r.json(); }), fetch('gaze.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })]).then(([m, b]) => { net = loadNet(m, b); });
ready.catch(() => postMessage({ failed: true }));
onmessage = async ({ data: { id, px, w, h, people } }) => {
  try { await ready; } catch { return; }
  const t0 = performance.now(), m = gaze(net, px, w, h), paths = crowd(m, people, 5, rng(41)), len = new Uint16Array(people); let n = 0; paths.forEach((p, i) => n += len[i] = p.length);
  const f = new Float32Array(n * 4); let o = 0; for (const p of paths) for (const g of p) { f[o++] = g.x; f[o++] = g.y; f[o++] = g.t; f[o++] = g.end; }
  const ms = performance.now() - t0;
  // what has been seen after 1, 2 ... 5 seconds, as light
  const W = 96, H = Math.round(W * h / w), light = []; const sum = new Float32Array(W * H), soft = []; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) soft.push([x, y, Math.exp(-(x * x + y * y) / 9)]);
  for (let s = 1; s <= 5; s++) { for (let i = 0; i < n; i++) { const t = f[i * 4 + 2]; if (t > s * 1000 || t <= (s - 1) * 1000 && !(s === 1 && t === 0)) continue; const X = f[i * 4] * W | 0, Y = f[i * 4 + 1] * H | 0; for (const [a, b, v] of soft) { const x = X + a, y = Y + b; if (x >= 0 && y >= 0 && x < W && y < H) sum[y * W + x] += v; } }
    let top = 1e-9; for (const v of sum) if (v > top) top = v; const d = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) d[i * 4 + 3] = 255 * Math.min(1, (sum[i] / top * 1.9) ** .7); light.push(d); }
  postMessage({ id, f, len, light, W, H, ms, map: m.map, mw: m.w, mh: m.h }, [f.buffer, len.buffer, ...light.map(l => l.buffer)]);
};
