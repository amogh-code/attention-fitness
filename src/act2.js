// Catch the letters: whole report. Six letters, a flash of light, and a race for a few chairs.
import { rng, race, fitRace, TYPICAL } from './engine.js';
import { stage, Spring, $, clamp, mix, tuck, wait, print, oval, box, star, at, line, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const LETTERS = 'ABDEFGHJKLMNOPRSTVXZ', FLASH = [33, 50, 83, 133, 200];
export function act2(root, done) {
  const u = rng((Date.now() ^ 0x51) >>> 0), say = $('.say', root), keys = $('.keys', root), go = $('.go', keys), count = $('.count', root), next = $('.next', root);
  let mode = 'ready', you = { ...TYPICAL }, trials = [], plan = [], set = [], shown = 0, picked = new Set(), result = null, marks = [], pulse = new Spring(1, 200, 10);
  let held = false, clock = 0, run = race(6, you, u), runLetters = u.shuffle([...LETTERS]).slice(0, 6), pos = null;
  const newRace = () => { run = race(6, you, u); runLetters = u.shuffle([...LETTERS]).slice(0, 6); clock = 0; pos = null; };
  const ring = (w, h) => { const wide = w >= 700, r = Math.min(w * .29, h * (wide ? .225 : .2), 250); return { x: w / 2, y: h * (wide ? (mode === 'type' || mode === 'marks' ? .42 : .55) : .42), r, d: r * .36 }; };
  const text = (g, c, x, y, size, col = INK) => { g.fillStyle = col; g.font = `800 ${size}px Franklin, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, x, y + size * .05); };

  const s = stage($('canvas', root), (g, w, h, dt, now) => {
    g.fillStyle = SKY; g.fillRect(0, 0, w, h);
    if (mode === 'race') return chairs(g, w, h, dt);
    const { x, y, r, d } = ring(w, h);
    if (mode === 'flash' && !shown) shown = now;
    const age = shown ? now - shown : 0, open = mode === 'flash' && age < set.ms - 7;
    if (mode === 'flash' && !open) { set.real = age; mode = 'mask'; shown = now; }
    else if (mode === 'mask' && age > 380) { mode = 'type'; root.dataset.mode = 'type'; picked.clear(); keyState(); }
    const big = r * 1.62; g.fillStyle = INK; g.fill(oval(x, y, big + 6)); g.fillStyle = mode === 'flash' && open ? BONE : LEAF; g.fill(oval(x, y, big));
    if (!open) { g.save(); g.clip(oval(x, y, big)); g.strokeStyle = INK; g.lineWidth = 3; const n = 14; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos((i + .5) / n * 6.283) * big * .6, y + Math.sin((i + .5) / n * 6.283) * big * .6, x + Math.cos((i + 1.3) / n * 6.283) * big * 1.05, y + Math.sin((i + 1.3) / n * 6.283) * big * 1.05); g.stroke(); } g.restore(); }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.283 - 1.5708 + .5236, px = x + Math.cos(a) * r * 1.12, py = y + Math.sin(a) * r * 1.12;
      g.fillStyle = INK; g.fill(oval(px, py, d + 4)); g.fillStyle = BONE; g.fill(oval(px, py, d));
      if (open) text(g, set.letters[i], px, py, d * 1.35);
      else if (mode === 'mask') { g.save(); g.clip(oval(px, py, d)); g.strokeStyle = INK; g.lineWidth = d * .16; for (let j = 0; j < 9; j++) { const q = (i * 7 + j * 5) % 11 / 11 * 6.28, o = ((i * 3 + j * 7) % 9 / 9 - .5) * d * 1.5; g.stroke(line([px + Math.cos(q) * d - Math.sin(q) * o, py + Math.sin(q) * d + Math.cos(q) * o], [px - Math.cos(q) * d - Math.sin(q) * o, py - Math.sin(q) * d + Math.cos(q) * o])); } g.restore(); }
      else if (mode === 'marks') { const ok = marks[i]; if (ok) { g.fillStyle = YEL; g.fill(oval(px, py, d)); } text(g, set.letters[i], px, py, d * 1.35, ok ? INK : 'rgb(11 61 46 / .32)'); }
    }
    if (mode === 'ready' || mode === 'next' || mode === 'flash' || mode === 'mask') { const z = d * .55 * pulse.step(dt) * (mode === 'ready' || mode === 'next' ? 1 + .1 * Math.sin(now / 260) : .5); print(g, [[star(x, y, z * 1.35, 8, .6, now / 2600), open ? RED : YEL]], open ? 2 : 4); }
  });

  // ---------- the race, slowed down thirty times, and only while you hold the light on ----------
  function chairs(g, w, h, dt) {
    const small = w < 700, floor = h * (small ? .62 : .66), n = run.seats, cw = Math.min(w / (Math.max(n, 4) + .8), 150), u0 = Math.min(cw * .36, h * .055, w / 6.6 * .42), top = h * (small ? .27 : .27), left = w / 2 - (n - 1) * cw / 2;
    if (held) clock = Math.min(400, clock + dt * 1000 / 14);
    g.fillStyle = held ? '#BFE7EE' : '#3F9DB8'; g.fillRect(0, 0, w, h); g.fillStyle = LEAF; g.fillRect(0, floor, w, h - floor); g.fillStyle = INK; g.fillRect(0, floor - 2, w, 5);
    g.fillStyle = held ? BONE : '#6DB7CB'; g.save(); g.globalAlpha = held ? .9 : .35; g.beginPath(); g.moveTo(w / 2 - 20, 0); g.lineTo(w / 2 + 20, 0); g.lineTo(w * .5 + Math.min(w * .5, 460), floor); g.lineTo(w * .5 - Math.min(w * .5, 460), floor); g.fill(); g.restore();
    const cy = floor - u0 * .4;
    for (let i = 0; i < n; i++) { const x = left + i * cw, a = u0 * 1.15; print(g, [[box(x - a, cy - a * .28, a * 2, a * .3, 4), YEL], [box(x - a, cy - a * 1.9, a * .24, a * 3, 3), YEL], [box(x + a * .74, cy, a * .24, a * 1.1, 3), YEL], [box(x - a * .9, cy - a * 1.75, a * .5, a * .2, 3), YEL]], 3.5); }
    if (!pos) pos = run.runs.map((_, i) => ({ x: new Spring(w / 2 + (i - 2.5) * Math.min(w / 6.6, 150), 120, 13), y: new Spring(top, 130, 11) }));
    let sat = 0, out = 0;
    for (const r of run.runs) {
      const p = pos[r.i], in_ = clock >= r.at, k = clamp(clock / r.at, 0, 1), x0 = w / 2 + (r.i - 2.5) * Math.min(w / 6.6, 150);
      if (in_ && r.seat >= 0) { p.x.to = left + r.seat * cw + u0 * .1; p.y.to = cy - u0 * 1.25; sat++; }
      else if (in_) { p.x.to = x0 < w / 2 ? -80 : w + 80; p.y.to = floor + u0 * .6; p.x.k = 26; out++; }
      else { p.x.to = x0; p.y.to = mix(top, floor - u0 * 5.2, k); }
      const x = p.x.step(dt), y = p.y.step(dt); print(g, [[oval(x, y, u0), in_ && r.seat < 0 ? PINK : BONE]], 4); text(g, runLetters[r.i], x, y, u0 * 1.3);
      g.strokeStyle = INK; g.lineWidth = 4; g.stroke(line([x - u0 * .35, y + u0 + 3], [x - u0 * .4, y + u0 * 1.45])); g.stroke(line([x + u0 * .35, y + u0 + 3], [x + u0 * .4, y + u0 * 1.45]));
    }
    lamp.textContent = clock ? `${(clock / 1000).toFixed(2)} s` : 'Hold for light';
    if (clock >= 400 && held && !chairs.over) { chairs.over = 1; held = false; }
  }
  const lamp = $('.lamp', root), press = v => { if (v && (clock >= 400 || run.runs.every(r => clock >= r.at))) newRace(); chairs.over = 0; held = v; lamp.classList.toggle('on', v); };
  lamp.addEventListener('pointerdown', e => { lamp.setPointerCapture(e.pointerId); press(true); }); for (const x of ['pointerup', 'pointercancel', 'blur']) lamp.addEventListener(x, () => press(false));
  lamp.addEventListener('contextmenu', e => e.preventDefault());
  lamp.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } }); lamp.addEventListener('keyup', () => press(false));

  // ---------- the test ----------
  keys.querySelector('.grid').innerHTML = [...LETTERS].map(l => `<button type="button" data-l="${l}" aria-pressed="false">${l}</button>`).join('');
  const keyState = () => { keys.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.l))); go.textContent = picked.size ? 'Done' : 'None'; };
  const tap = l => { if (mode !== 'type') return; picked.has(l) ? picked.delete(l) : picked.size < 6 && picked.add(l); keyState(); };
  keys.addEventListener('click', e => { const l = e.target.dataset?.l; if (l) tap(l); });
  const submit = async () => {
    if (mode !== 'type') return; marks = set.letters.map(l => picked.has(l)); trials.push({ n: 6, ms: set.real, score: marks.filter(Boolean).length }); mode = 'marks'; root.dataset.mode = 'marks';
    await wait(750); if (trials.length < plan.length) { mode = 'next'; root.dataset.mode = 'next'; pulse.v = 6; count.textContent = `${plan.length - trials.length}`; } else finish();
  };
  go.onclick = submit;
  const finish = () => { result = fitRace(trials); you = result; newRace(); mode = 'race'; root.dataset.mode = 'race'; count.textContent = ''; say.textContent = `You have ${result.K.toFixed(1)} chairs.`; tuck(false); done(result); };
  const open = () => {
    if (mode === 'ready') { plan = u.shuffle([...FLASH, ...FLASH, ...FLASH]); plan.unshift(200); trials = []; tuck(true); root.dataset.mode = 'next'; }
    if (mode !== 'ready' && mode !== 'next') return; const ms = plan[trials.length]; set = { letters: u.shuffle([...LETTERS]).slice(0, 6), ms, real: 0 }; mode = 'wait'; pulse.v = -7; count.textContent = ''; say.textContent = '';
    setTimeout(() => { shown = 0; mode = 'flash'; }, 550 + u() * 250);
  };
  s.canvas.addEventListener('pointerdown', open);
  s.canvas.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); open(); } });
  addEventListener('keydown', e => { if (mode !== 'type' || !s.on || e.metaKey || e.ctrlKey) return; const l = e.key.toUpperCase(); if (LETTERS.includes(l) && l.length === 1) tap(l); else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') submit(); });
  $('.skip', root).onclick = () => { you = { ...TYPICAL }; newRace(); mode = 'race'; root.dataset.mode = 'race'; count.textContent = ''; say.textContent = 'Most minds have 3 or 4 chairs.'; };
  $('.replay', root).onclick = () => { mode = 'ready'; root.dataset.mode = 'ready'; say.textContent = ''; count.textContent = ''; };
  return { get mode() { return mode; }, get set() { return set; }, get trials() { return trials; }, tap, submit, open };
}
