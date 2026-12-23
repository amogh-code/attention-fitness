// Hide from a thousand eyes: a picture, a tiny network that learned from real eyes, and a crowd that looks.
import { rng, gaze, crowd, firstLook, loadNet } from './engine.js';
import { stage, Spring, $, $$, clamp, mix, ease, rabbit, at, oval, box, print, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const PEOPLE = 1000;
export async function netFrom(base = '') { const [m, b] = await Promise.all([fetch(base + 'gaze.json').then(r => r.json()), fetch(base + 'gaze.bin').then(r => r.arrayBuffer())]); return loadNet(m, b); }
export function act5(root, done) {
  const say = $('.say', root), tool = $('.tools', root), secs = $('.secs input', root), secsOut = $('.secs output', root), file = $('input[type=file]', root), thumbs = $$('.thumb', root);
  let net = null, img = null, box_ = { x: 0, y: 0, w: 1, h: 1 }, spot = { x: .4, y: .42 }, what = 'rabbit', paths = [], looks = [], play = 1, best = PEOPLE, held = false, dirty = true, grown = new Spring(1, 180, 11), px = new Spring(.4, 260, 17), py = new Spring(.42, 260, 17), moved = false, busy = 0;
  const light = document.createElement('canvas'), low = document.createElement('canvas'), lg = low.getContext('2d', { willReadFrequently: true }), dim = document.createElement('canvas'), order = rng(8).shuffle(Array.from({ length: PEOPLE }, (_, i) => i));
  const rad = () => what === 'rabbit' ? .1 : .115;                    // of the picture's longer side
  const inside = (x, y, sx = spot.x, sy = spot.y) => { const a = img.width / img.height, long = Math.max(a, 1); return Math.hypot((x - sx) * a, y - sy) < rad() * long; };

  function think() {                                                  // look at the picture afresh, with the rabbit in it
    if (!net || !img) return; const a = img.width / img.height, W = a >= 1 ? 128 : Math.round(128 * a / 8) * 8 || 8, H = a >= 1 ? Math.round(128 / a / 8) * 8 || 8 : 128; low.width = W; low.height = H;
    lg.imageSmoothingQuality = 'high'; lg.drawImage(half(), 0, 0, W, H);
    if (what === 'rabbit') { const L = Math.max(W, H); at(lg, spot.x * W, spot.y * H + rad() * L, rad() * 2 * L / 195, 0, () => rabbit(lg)); }
    const m = gaze(net, lg.getImageData(0, 0, W, H).data, W, H); paths = crowd(m, PEOPLE, 5, rng(41)); looks = firstLook(paths, inside); paint(); dirty = false;
  }
  let small = null; const half = () => small ??= (() => { let c = document.createElement('canvas'), k = 256 / Math.max(img.width, img.height), src = img, w = img.width, h = img.height; while (w * .5 > img.width * k) { w = Math.round(w / 2); h = Math.round(h / 2); const n = document.createElement('canvas'); n.width = w; n.height = h; n.getContext('2d').drawImage(src, 0, 0, w, h); src = n; } c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; })();
  function paint() {                                                  // what the crowd has seen so far, as light
    const T = +secs.value * 1000, W = 96, a = img.width / img.height, H = Math.round(W / a), sum = new Float32Array(W * H); light.width = W; light.height = H;
    for (const p of paths) for (const f of p) { if (f.t > T) break; const X = f.x * W, Y = f.y * H, r = 5; for (let y = Math.max(0, Y - r | 0); y < Math.min(H, Y + r + 1); y++) for (let x = Math.max(0, X - r | 0); x < Math.min(W, X + r + 1); x++) sum[y * W + x] += Math.exp(-((x - X) ** 2 + (y - Y) ** 2) / 9); }
    const g = light.getContext('2d'), d = g.createImageData(W, H), top = Math.max(...sum) || 1; for (let i = 0; i < sum.length; i++) d.data[i * 4 + 3] = 255 * Math.min(1, (sum[i] / top * 1.9) ** .7); g.putImageData(d, 0, 0);
  }
  const s = stage($('canvas', root), (g, w, h, dt) => {
    g.fillStyle = INK; g.fillRect(0, 0, w, h); if (!img) return; const tight = w < 700, a = img.width / img.height, top = h * (tight ? .19 : .175), room = h * (tight ? .4 : .53), bw = Math.min(w - (tight ? 24 : 80), room * a), bh = bw / a; box_ = { x: (w - bw) / 2, y: top + (room - bh) / 2, w: bw, h: bh };
    const b = box_, T = +secs.value; if (dirty && !held) think();
    // audience
    const cols = tight ? 63 : 125, rows = Math.ceil(PEOPLE / cols), cw = Math.min((w - 24) / cols, 10.5), ay = b.y + b.h + (tight ? 20 : 22), ax = w / 2 - cols * cw / 2; if (play < 1) play = Math.min(1, play + dt / 2.6); const now = play * T * 1000; let seen = 0;
    for (let i = 0; i < PEOPLE; i++) { const lit = looks[order[i]] <= now; if (lit) seen++; const r = (i / cols) | 0, c = i % cols, x = ax + (c + (r % 2 ? .75 : .25)) * cw, y = ay + r * cw * .92; g.fillStyle = lit ? YEL : '#1C5A46'; g.beginPath(); g.arc(x, y - cw * .06, cw * .25, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + cw * .62, cw * .4, Math.PI, 0); g.fill(); }
    // picture
    g.fillStyle = YEL; g.fillRect(b.x - 7, b.y - 7, b.w + 14, b.h + 14); g.fillStyle = INK; g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    px.to = spot.x; py.to = spot.y; const X = b.x + px.step(dt) * b.w, Y = b.y + py.step(dt) * b.h, R = rad() * Math.max(b.w, b.h), G = grown.step(dt), lean = clamp((spot.x - px.x) * 3, -.6, .6);
    const scene = q => { q.drawImage(img, 0, 0, b.w, b.h); if (what === 'rabbit') at(q, X - b.x, Y - b.y + R, R * 2 / 195 * G, lean, () => rabbit(q)); };
    g.save(); g.translate(b.x, b.y); g.beginPath(); g.rect(0, 0, b.w, b.h); g.clip(); scene(g);
    if (!held && paths.length) {
      const D = s.d; if (dim.width !== Math.round(b.w * D) || dim.height !== Math.round(b.h * D)) { dim.width = Math.round(b.w * D); dim.height = Math.round(b.h * D); }
      const q = dim.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, dim.width, dim.height); q.fillStyle = 'rgb(6 38 29 / .86)'; q.fillRect(0, 0, dim.width, dim.height); q.globalCompositeOperation = 'destination-out'; q.imageSmoothingQuality = 'high'; q.drawImage(light, 0, 0, dim.width, dim.height);
      g.globalAlpha = ease(play * 1.2 - .1); g.drawImage(dim, 0, 0, b.w, b.h); g.globalAlpha = 1;
      if (play < 1) { g.fillStyle = YEL; for (let i = 0; i < PEOPLE; i++) { const p = paths[i]; let k = 0; while (k < p.length - 1 && p[k + 1].t <= now) k++; const f = p[k], n = p[k + 1], m = n ? ease((now - f.end) / 35) : 0; g.fillRect((n ? mix(f.x, n.x, m) : f.x) * b.w - 1.6, (n ? mix(f.y, n.y, m) : f.y) * b.h - 1.6, 3.2, 3.2); } }
    }
    if (what === 'ring') { g.lineWidth = 9; g.strokeStyle = INK; g.stroke(oval(X - b.x, Y - b.y, R * G)); g.lineWidth = 5; g.strokeStyle = YEL; g.stroke(oval(X - b.x, Y - b.y, R * G)); }
    g.restore();
    if (held) say.textContent = what === 'rabbit' ? 'Drop it.' : 'Will they look here?'; else if (paths.length) say.textContent = `${seen.toLocaleString('en')} of 1,000 looked.`;
    if (play >= 1 && moved && !held && !busy) { busy = 1; const total = looks.filter(t => t <= T * 1000).length; if (what === 'rabbit' && total < best) { best = total; done(best); } $('.best', root).textContent = what === 'rabbit' && best < PEOPLE ? `Best hiding place: ${best}` : ''; }
  });
  const go = () => { play = 0; busy = 0; }, set = e => { const [x, y] = s.at(e); spot = { x: clamp((x - box_.x) / box_.w, .04, .96), y: clamp((y - box_.y) / box_.h, .04, .96) }; };
  const c = s.canvas, over = e => { const [x, y] = s.at(e), b = box_; return x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6; };
  c.addEventListener('pointerdown', e => { if (!over(e)) return; e.preventDefault(); c.setPointerCapture(e.pointerId); held = true; moved = true; set(e); grown.to = 1.18; c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', e => { if (held) set(e); else c.style.cursor = over(e) ? 'grab' : ''; });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (!held) return; held = false; grown.to = 1; c.style.cursor = 'grab'; dirty = true; go(); });
  c.addEventListener('touchstart', e => { const t = e.touches[0]; if (over(t)) e.preventDefault(); }, { passive: false });
  c.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); moved = true; spot = { x: clamp(spot.x + d[0] * .05, .04, .96), y: clamp(spot.y + d[1] * .05, .04, .96) }; dirty = true; go(); });
  $$('button', tool).forEach(b => b.onclick = () => { what = b.dataset.tool; $$('button', tool).forEach(o => o.setAttribute('aria-pressed', o === b)); dirty = true; go(); });
  secs.oninput = () => { secsOut.textContent = `${secs.value} s`; busy = 0; play = 1; best = PEOPLE; paint(); };
  const use = (src, at_) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), q = document.createElement('canvas'); q.width = Math.round(i.naturalWidth * k); q.height = Math.round(i.naturalHeight * k); q.getContext('2d').drawImage(i, 0, 0, q.width, q.height); img = q; small = null; best = PEOPLE; $('.best', root).textContent = ''; spot = at_ || { x: .5, y: .5 }; dirty = true; go(); ok(); }; i.onerror = no; i.src = src; });
  const START = { street: { x: .4, y: .42 }, museum: { x: .4, y: .42 }, lions: { x: .5, y: .42 } };
  const pickThumb = b => { thumbs.forEach(o => o.setAttribute('aria-pressed', o === b)); use(`pictures/${b.dataset.pic}.jpg`, START[b.dataset.pic]); };
  thumbs.forEach(b => b.onclick = () => pickThumb(b));
  const own = async f => { if (!f?.type.startsWith('image/')) return; const url = URL.createObjectURL(f); try { await use(url); thumbs.forEach(o => o.setAttribute('aria-pressed', false)); $('[data-tool=ring]', tool).click(); } catch { say.textContent = 'That picture would not open. Try a JPG or PNG.'; } URL.revokeObjectURL(url); };
  file.onchange = () => { own(file.files[0]); file.value = ''; }; root.addEventListener('dragover', e => e.preventDefault()); root.addEventListener('drop', e => { e.preventDefault(); own(e.dataTransfer.files[0]); });
  let begun = false; new IntersectionObserver(async e => { if (begun || !e[0].isIntersecting) return; begun = true; pickThumb(thumbs[0]); try { net = await netFrom(); dirty = true; go(); } catch { say.textContent = 'The crowd did not arrive. Reload to try again.'; } }, { rootMargin: '600px' }).observe(root);
  return { get looks() { return looks; }, get spot() { return spot; }, set spot(v) { spot = v; moved = true; dirty = true; go(); } };
}
