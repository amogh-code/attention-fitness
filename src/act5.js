// Hide from a thousand eyes: a picture, a tiny network that learned from real eyes, and a crowd that looks.
import { rng, firstLook } from './engine.js';
import { stage, Spring, $, $$, clamp, mix, ease, typing, rabbit, at, oval, box, print, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const PEOPLE = 1000;
export function act5(root, done) {
  const say = $('.say', root), tool = $('.tools', root), secs = $('.secs input', root), secsOut = $('.secs output', root), file = $('input[type=file]', root), note = $('.note', root), thumbs = $$('.thumb', root);
  let crew = null, asked = 0, waiting = false, broken = false, lights = [], img = null, box_ = { x: 0, y: 0, w: 1, h: 1 }, spot = { x: .4, y: .42 }, what = 'rabbit', paths = [], looks = [], play = 1, best = PEOPLE, held = false, dirty = true, grown = new Spring(1, 180, 11), px = new Spring(.4, 260, 17), py = new Spring(.42, 260, 17), moved = false, busy = 0;
  const light = document.createElement('canvas'), low = document.createElement('canvas'), lg = low.getContext('2d', { willReadFrequently: true }), dim = document.createElement('canvas'), order = rng(8).shuffle(Array.from({ length: PEOPLE }, (_, i) => i));
  const rad = () => what === 'rabbit' ? .1 : .115;                    // of the picture's longer side
  const inside = (x, y, sx = spot.x, sy = spot.y) => { const a = img.width / img.height, long = Math.max(a, 1); return Math.hypot((x - sx) * a, y - sy) < rad() * long; };

  function think() {                                                  // look at the picture afresh, with the rabbit in it
    if (!crew || !img || broken) return; const a = img.width / img.height, W = a >= 1 ? 128 : Math.round(128 * a / 8) * 8 || 8, H = a >= 1 ? Math.round(128 / a / 8) * 8 || 8 : 128; low.width = W; low.height = H;
    lg.imageSmoothingQuality = 'high'; lg.drawImage(half(), 0, 0, W, H);
    if (what === 'rabbit') { const L = Math.max(W, H); at(lg, spot.x * W, spot.y * H + rad() * L, rad() * 2 * L / 195, 0, () => rabbit(lg)); }
    const px_ = lg.getImageData(0, 0, W, H).data; dirty = false; waiting = true; crew.postMessage({ id: ++asked, px: px_, w: W, h: H, people: PEOPLE });
  }
  let small = null; const half = () => small ??= (() => { let c = document.createElement('canvas'), k = 256 / Math.max(img.width, img.height), src = img, w = img.width, h = img.height; while (w * .5 > img.width * k) { w = Math.round(w / 2); h = Math.round(h / 2); const n = document.createElement('canvas'); n.width = w; n.height = h; n.getContext('2d').drawImage(src, 0, 0, w, h); src = n; } c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; })();
  const paint = () => { const l = lights[+secs.value - 1]; if (!l) return; light.width = l.width; light.height = l.height; light.getContext('2d').putImageData(l, 0, 0); veil = null; };
  function hear({ data: d }) {                                        // the crowd reports back
    if (d.failed) { broken = true; waiting = false; root.classList.add('broken'); return; } if (d.id !== asked) return;
    waiting = false; paths = []; let o = 0; for (const n of d.len) { const p = []; for (let i = 0; i < n; i++, o += 4) p.push({ x: d.f[o], y: d.f[o + 1], t: d.f[o + 2], end: d.f[o + 3] }); paths.push(p); }
    lights = d.light.map(l => new ImageData(l, d.W, d.H)); looks = firstLook(paths, inside); step.fill(0); paint(); play = 0; busy = 0;
  }
  const hire = () => { broken = false; root.classList.remove('broken'); crew?.terminate(); crew = new Worker('crowd.worker.js'); crew.onmessage = hear; crew.onerror = () => hear({ data: { failed: true } }); dirty = true; };
  let veil = null, was = '', still = 0, pit = null, pitKey = '', lastSay = ''; const step = new Uint8Array(PEOPLE);
  const s = stage($('canvas', root), (g, w, h, dt) => {
    const calm_ = [spot.x, spot.y, what, secs.value, asked, waiting, dirty, held, broken, w, h, s.d, busy].join(); if (calm_ !== was) { was = calm_; still = 0; } else if (play >= 1) still += dt; if (still > 1.2 && img) return;
    s.still(`${w},${h}`, q => { q.fillStyle = INK; q.fillRect(0, 0, w, h); }); if (!img) return; const tight = w < 700, a = img.width / img.height, small_ = tight && h < 720, top = small_ ? say.offsetTop + say.offsetHeight + 16 : h * (tight ? .19 : .175), room = small_ ? Math.min(h * .4, $('.eyesbar', root).offsetTop - top - 108) : h * (tight ? .4 : .53), bw = Math.min(w - (tight ? 24 : 80), room * a), bh = bw / a; box_ = { x: (w - bw) / 2, y: top + (room - bh) / 2, w: bw, h: bh };
    const b = box_, T = +secs.value; if (dirty && !held) think();
    // audience
    const cols = tight ? 63 : 125, rows = Math.ceil(PEOPLE / cols), cw = Math.min((w - 24) / cols, 10.5), ay = b.y + b.h + (tight ? 20 : 22), ax = w / 2 - cols * cw / 2; if (play < 1) play = Math.min(1, play + dt / 2.6); const now = play * T * 1000; let seen = 0;
    { const k = `${asked},${waiting},${cw},${cols},${s.d},${secs.value},${ay}`, W = cols * cw + cw, HH = rows * cw + cw; if (k !== pitKey || now < pitNow) { pitKey = k; pitNow = -1; up.fill(0); pit ??= document.createElement('canvas'); pit.width = Math.ceil(W * s.d); pit.height = Math.ceil(HH * s.d); const q = pit.getContext('2d'); q.scale(s.d, s.d); for (let i = 0; i < PEOPLE; i++) q.drawImage(head(cw, false), ...seat(i, cols, cw)); }
      const q = pit.getContext('2d'); if (!waiting) for (let i = 0; i < PEOPLE; i++) { if (!up[i] && looks[order[i]] <= now) { up[i] = 1; q.drawImage(head(cw, true), ...seat(i, cols, cw)); } seen += up[i]; } pitNow = now; g.drawImage(pit, ax, ay - cw * .4, pit.width / s.d, pit.height / s.d); }
    // picture
    g.fillStyle = YEL; g.fillRect(b.x - 7, b.y - 7, b.w + 14, b.h + 14); g.fillStyle = INK; g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    px.to = spot.x; py.to = spot.y; const X = b.x + px.step(dt) * b.w, Y = b.y + py.step(dt) * b.h, R = rad() * Math.max(b.w, b.h), G = grown.step(dt), lean = clamp((spot.x - px.x) * 3, -.6, .6);
    const scene = q => { if (!face || face.width !== Math.round(b.w * s.d)) { face = document.createElement('canvas'); face.width = Math.round(b.w * s.d); face.height = Math.round(b.h * s.d); const f = face.getContext('2d'); f.imageSmoothingQuality = 'high'; f.drawImage(img, 0, 0, face.width, face.height); } q.drawImage(face, 0, 0, b.w, b.h); if (what === 'rabbit') at(q, X - b.x, Y - b.y + R, R * 2 / 195 * G, lean, () => rabbit(q)); };
    g.save(); g.translate(b.x, b.y); g.beginPath(); g.rect(0, 0, b.w, b.h); g.clip(); scene(g);
    if (!held && !waiting && paths.length) {
      const D = s.d; if (dim.width !== Math.round(b.w * D) || dim.height !== Math.round(b.h * D)) { dim.width = Math.round(b.w * D); dim.height = Math.round(b.h * D); veil = null; }
      if (!veil) { veil = 1; const q = dim.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, dim.width, dim.height); q.fillStyle = 'rgb(6 38 29 / .86)'; q.fillRect(0, 0, dim.width, dim.height); q.globalCompositeOperation = 'destination-out'; q.imageSmoothingQuality = 'high'; q.drawImage(light, 0, 0, dim.width, dim.height); }
      g.globalAlpha = ease(play * 1.2 - .1); g.drawImage(dim, 0, 0, b.w, b.h); g.globalAlpha = 1;
      if (play < 1) { g.fillStyle = YEL; for (let i = 0; i < PEOPLE; i++) { const p = paths[i]; let k = step[i]; while (k < p.length - 1 && p[k + 1].t <= now) k++; step[i] = k; const f = p[k], n = p[k + 1], m = n ? ease((now - f.end) / 35) : 0; g.fillRect((n ? mix(f.x, n.x, m) : f.x) * b.w - 1.6, (n ? mix(f.y, n.y, m) : f.y) * b.h - 1.6, 3.2, 3.2); } }
    }
    if (what === 'ring') { g.lineWidth = 9; g.strokeStyle = INK; g.stroke(oval(X - b.x, Y - b.y, R * G)); g.lineWidth = 5; g.strokeStyle = YEL; g.stroke(oval(X - b.x, Y - b.y, R * G)); }
    g.restore();
    let word = lastSay; if (held) word = what === 'rabbit' ? 'Drop it.' : 'Will they look here?'; else if (broken) word = 'The crowd got lost.'; else if (waiting) word = 'The crowd is looking.'; else if (paths.length) word = `${seen.toLocaleString('en')} of 1,000 looked.`; if (word !== lastSay) say.textContent = lastSay = word;
    if (play >= 1 && moved && !held && !busy && !waiting && !dirty) { busy = 1; const total = looks.filter(t => t <= T * 1000).length; if (what === 'rabbit' && total < best) { best = total; done(best); } $('.best', root).textContent = what === 'rabbit' && best < PEOPLE ? `Best hiding place: ${best}` : ''; }
  });
  const up = new Uint8Array(PEOPLE), seat = (i, cols, cw) => { const r = (i / cols) | 0; return [(i % cols + (r % 2 ? .75 : .25)) * cw - cw * .5 + cw * .5, r * cw * .92, cw, cw * 1.1]; }; let pitNow = -1, face = null;
  const heads = {}; function head(cw, lit) { const k = `${cw.toFixed(1)}${lit}`; return heads[k] ??= (() => { const c = document.createElement('canvas'), z = 3; c.width = Math.ceil(cw * z); c.height = Math.ceil(cw * 1.1 * z); const g = c.getContext('2d'); g.scale(c.width, c.width); g.fillStyle = lit ? YEL : '#1C5A46'; g.beginPath(); g.arc(.5, .34, .25, 0, 7); g.fill(); g.beginPath(); g.arc(.5, 1.02, .4, Math.PI, 0); g.fill(); return c; })(); }
  const go = () => { play = 0; busy = 0; }, set = e => { const [x, y] = s.at(e); spot = { x: clamp((x - box_.x) / box_.w, .04, .96), y: clamp((y - box_.y) / box_.h, .04, .96) }; };
  const c = s.canvas, over = e => { const [x, y] = s.at(e), b = box_; return x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6; };
  c.addEventListener('pointerdown', e => { if (!over(e)) return; e.preventDefault(); c.setPointerCapture(e.pointerId); held = true; moved = true; set(e); grown.to = 1.18; c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', e => { if (held) set(e); else c.style.cursor = over(e) ? 'grab' : ''; });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (!held) return; held = false; grown.to = 1; c.style.cursor = 'grab'; dirty = true; go(); });
  c.addEventListener('touchstart', e => { const t = e.touches[0]; if (over(t)) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (!s.front || typing(e)) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); moved = true; spot = { x: clamp(spot.x + d[0] * .05, .04, .96), y: clamp(spot.y + d[1] * .05, .04, .96) }; dirty = true; go(); });
  $$('button', tool).forEach(b => b.onclick = () => { what = b.dataset.tool; $$('button', tool).forEach(o => o.setAttribute('aria-pressed', o === b)); dirty = true; go(); });
  secs.oninput = () => { secsOut.textContent = `${secs.value} s`; busy = 0; play = 1; best = PEOPLE; paint(); };
  const use = (src, at_) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), q = document.createElement('canvas'); q.width = Math.round(i.naturalWidth * k); q.height = Math.round(i.naturalHeight * k); q.getContext('2d').drawImage(i, 0, 0, q.width, q.height); img = q; small = null; face = null; was = ''; best = PEOPLE; $('.best', root).textContent = what === 'rabbit' ? 'Drag the rabbit to a dull spot.' : ''; spot = at_ || { x: .5, y: .5 }; dirty = true; go(); ok(); }; i.onerror = no; i.src = src; });
  const START = { street: { x: .4, y: .42 }, museum: { x: .4, y: .42 }, lions: { x: .5, y: .42 } };
  const pickThumb = b => { thumbs.forEach(o => o.setAttribute('aria-pressed', o === b)); use(`pictures/${b.dataset.pic}.jpg`, START[b.dataset.pic]); };
  thumbs.forEach(b => b.onclick = () => pickThumb(b));
  const own = async f => { if (!f) return; const no = m => { note.textContent = m; clearTimeout(own.t); own.t = setTimeout(() => note.textContent = '', 5000); }; if (!f.type.startsWith('image/')) return no('That is not a picture. Try a JPG or PNG.'); const url = URL.createObjectURL(f); try { await use(url); thumbs.forEach(o => o.setAttribute('aria-pressed', false)); $('[data-tool=ring]', tool).click(); } catch { no('That picture would not open. Try a JPG or PNG.'); } URL.revokeObjectURL(url); };
  file.onchange = () => { own(file.files[0]); file.value = ''; }; root.addEventListener('dragover', e => e.preventDefault()); root.addEventListener('drop', e => { e.preventDefault(); own(e.dataTransfer.files[0]); });
  let begun = false; new IntersectionObserver(async e => { if (begun || !e[0].isIntersecting) return; begun = true; pickThumb(thumbs[0]); hire(); }, { rootMargin: '600px' }).observe(root); $('.retry', root).onclick = hire;
  return { s, get waiting() { return waiting || dirty; }, get looks() { return looks; }, get spot() { return spot; }, set spot(v) { spot = v; moved = true; dirty = true; go(); } };
}
