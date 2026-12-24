// Stop the car: the same foot, with and without a phone to answer. The queue in between is the whole trick.
import { rng, median, stopping, speedAt, ALONE, PHONE_COST } from './engine.js';
import { stage, keep, Spring, $, $$, clamp, mix, ease, tuck, typing, wait, car, hat, rabbit, at, box, oval, line, print, star, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

export function act4(root, done) {
  const u = rng((Date.now() ^ 0x44) >>> 0), say = $('.say', root), count = $('.count', root), pedal = $('.pedal', root), phone = $('.phone', root), card = $('.card', phone), dial = $('.dial input', root), kmh = $('.dial output', root);
  let mode = 'idle', road = 0, v = 1, turn = 0, drop = 0, trial = null, alone = [], both = [], plan = [], cost = PHONE_COST, mine = false, shot = 0, cardOn = 0, cardAt = 0, cards = 0, run = 0, drawn = ''; const dip = new Spring(0, 130, 9);
  const s = stage($('canvas', root), (g, w, h, dt, now) => {
    if (mode === 'result') return result(g, w, h, dt); drawn = '';
    const small = w < 700, y = h * (small ? .53 : .62), z = clamp(Math.min(w / 560, h / 640), .62, 1.25);
    if (trial && trial.at && now >= trial.at && !trial.seen) { trial.seen = now; drop = 0; }
    if (trial?.seen) drop = Math.min(1, drop + dt * 9);
    if (trial?.hit) { v = Math.max(0, v - dt * 3.6); if (trial.pull) { trial.pull = 0; dip.to = 2.2; } if (!v) dip.to = 0; } else v = Math.min(1, v + dt * 2);
    const pace = 430 * z; road += v * pace * dt; turn += v * pace * dt / (25 * z); dip.step(dt);
    const X = w * (small ? .1 : .2), hill = 840;
    s.still(`drive${w},${h}`, g => { g.fillStyle = YEL; g.fillRect(0, 0, w, h); const sun = [w * .74, y - h * .28, Math.min(w, h) * .13]; g.fillStyle = RED; g.fill(oval(...sun)); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(oval(...sun)); g.fillStyle = BONE; g.fillRect(0, y - 3, w, h); g.fillStyle = INK; g.fillRect(0, y - 5, w, 5); });
    const hills = (name, a, o, c, m) => { const H = a * 1.9; for (let x = -((road * o) % hill); x < w; x += hill) at(g, x, y - 4, 1, 0, () => keep(g, `hill${name}${a.toFixed(1)}`, [0, -H, hill, H], g => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 4; const p = new Path2D(); p.moveTo(-8, 8); for (let q = -8; q <= hill + 8; q += 8) { const f = q / hill * 6.2832; p.lineTo(q, -a - Math.sin(f * m + 1) * a * .5 - Math.sin(f * (m + 2)) * a * .24); } p.lineTo(hill + 8, 8); g.fill(p); g.stroke(p); })); };
    hills('far', h * .085, .12, SKY, 1); hills('near', h * .05, .3, LEAF, 2);
    g.strokeStyle = g.fillStyle = INK; const post = 300 * z; for (let i = -1; i < w / post + 2; i++) { const x = i * post - road * .75 % post; g.fillRect(x - 3.5 * z, y - 96 * z, 7 * z, 96 * z - 3); g.fillRect(x - 18 * z, y - 86 * z, 36 * z, 4 * z); }
    for (let i = -1; i < w / (110 * z) + 2; i++) g.fillRect(i * 110 * z - road % (110 * z), y + 34 * z, 58 * z, 7 * z);
    const bump = Math.sin(road / 23) * 1.6 * v;
    at(g, X + 44 * z, y + 24 * z + bump, z, 0, () => car(g, turn, dip.x, RED, mode === 'phone'));
    if (trial?.seen) { const stopX = X + 44 * z + 232 * z, from = w + 60, slide = trial.hit ? 1 : 0; const hx = trial.x ??= Math.min(w - 50 * z, stopX + 190 * z); trial.x -= v * pace * dt * .55; const flat = trial.x < stopX ? 1 : 0; if (flat) trial.x = stopX; const by = mix(-60, y + 26 * z, 1 - (1 - drop) ** 2); at(g, hx, by, z * 1.25, (1 - drop) * 2, () => hat(g, flat * .6)); if (drop < 1 || !trial.hit) { g.strokeStyle = RED; g.lineWidth = 6 * z; g.stroke(star(hx, by - 38 * z, 72 * z, 12, .8, now / 500)); } }
    if (v < .02 || !trial?.hit) shot = 0; 
  });

  // ---------- two cars, one hat ----------
  const slide = new Spring(0, 40, 9);
  function result(g, w, h, dt) {
    const now_ = `${$('.crash', root).offsetTop},${dial.value},${run},${w},${h},${cost},${s.d}`; if (now_ === drawn && run === 1) return; drawn = now_;
    const small = w < 700, S = +dial.value, base = ALONE, a = stopping(S, base), b = stopping(S, base + cost), far = Math.max(28, b + 14), z = clamp(w / 1150, .42, .95), nose = 208 * z, x0 = nose + 12 + 44 * z, px = (w - x0 - 34) / far;
    run = Math.min(1, run + dt / 1.9); const T = run * 9;
    const where = wait => { const v = S / 3.6, t = T; if (t < wait) return v * t; const q = 6.867, d = Math.min(t - wait, v / q); return v * wait + v * d - .5 * q * d * d; };
    s.still(`crash${w},${h}`, q => { q.fillStyle = YEL; q.fillRect(0, 0, w, h); });
    const low = small ? Math.min(h * .58, $('.crash', root).offsetTop - 44 * z - 42) : h * .56, lanes = [[small ? Math.min(h * .39, low - 108) : h * .34, base, false], [low, base + cost, true]], hatX = x0 + (a + 1.2) * px, late = speedAt(S, base + cost, a + 1.2);
    for (const [y, wt, ph] of lanes) {
      const d = where(wt); g.fillStyle = BONE; g.fillRect(0, y - 6, w, 44 * z + 14); g.fillStyle = INK; g.fillRect(0, y - 9, w, 5); g.fillRect(0, y + 44 * z + 6, w, 5);
      g.font = `600 ${small ? 12 : 14}px Franklin`; g.textAlign = 'center'; g.textBaseline = 'top'; for (let m = 0; m <= far; m += far > 90 ? 20 : 10) { const x = x0 + m * px; g.fillRect(x - 1.5, y + 44 * z + 8, 3, 9); if (ph) g.fillText(m ? `${m} m` : '0', x, y + 44 * z + 22); }
      const thought = Math.min(d, S / 3.6 * wt) * px; g.fillStyle = ph ? RED : LEAF; g.fillRect(x0, y + 22 * z, thought, 9 * z); g.fillStyle = INK; for (let x = x0 + thought; x < x0 + d * px; x += 14 * z) g.fillRect(x, y + 24 * z, 8 * z, 5 * z);
      const over = ph && x0 + d * px > hatX - 26 * z; at(g, over ? Math.max(hatX, x0 + d * px + 20 * z) : hatX + 24 * z, y + 26 * z, z * 1.15, 0, () => hat(g, over ? 1 : 0));
      at(g, x0 + d * px - nose, y + 25 * z, z, 0, () => car(g, d * px / 25 / z, run < 1 && T > wt && T < wt + S / 25 ? 2 : 0, ph ? RED : SKY, ph));
      if (ph) at(g, x0 + d * px - nose + 84 * z, y - 112 * z, z, -.12, () => { print(g, [[box(-17, -52, 34, 58, 6), INK]], 3, 0); g.fillStyle = PINK; g.fillRect(-12, -45, 24, 40); });
    }
    kmh.textContent = `${S} km/h`; say.textContent = `${mine ? 'Your' : 'A'} phone costs ${Math.max(0, b - a).toFixed(b - a < 10 ? 1 : 0)} metres.`; $('.impact', root).textContent = late > 1 ? `Hits the hat at ${Math.round(late)} km/h.` : 'Just misses the hat.';
  }
  dial.oninput = () => { run = 1; }; dial.addEventListener('pointerdown', () => run = 1);

  // ---------- the test ----------
  let answer = null; const deal = () => { card.dataset.suit = u() < .5 ? 'heart' : 'moon'; card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); cardAt = performance.now(); cardOn = 1; };
  const reply = what => { if (!cardOn) return; cardOn = 0; const ok = card.dataset.suit === what; card.classList.remove('in'); if (trial) trial.right = ok; phone.classList.toggle('no', !ok); answer?.(); };
  $$('[data-suit]', $('.replies', phone)).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); reply(b.dataset.suit); }));
  const brake = () => {
    if (mode === 'idle') return start(); if (!trial || trial.hit) return; const now = performance.now(); pedal.classList.add('on'); setTimeout(() => pedal.classList.remove('on'), 140);
    if (!trial.seen) { trial.early = 1; say.textContent = 'Wait for the hat.'; clearTimeout(brake.t); brake.t = setTimeout(() => say.textContent = '', 1100); return; } trial.hit = now; trial.pull = 1; trial.rt = now - trial.seen; trial.end?.();
  };
  pedal.addEventListener('pointerdown', e => { e.preventDefault(); brake(); }); s.canvas.addEventListener('pointerdown', () => { if (mode === 'idle') start(); });
  addEventListener('keydown', e => { if (!s.front || e.repeat || !['alone', 'phone'].includes(mode)) return; if (e.key === ' ') { e.preventDefault(); brake(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); reply('heart'); } else if (e.key === 'ArrowRight') { e.preventDefault(); reply('moon'); } });
  addEventListener('keydown', e => { if (!s.front || typing(e)) return; if (mode === 'idle' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setTimeout(start); } else if (mode === 'result' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); dial.value = +dial.value + (e.key === 'ArrowLeft' ? -5 : 5); run = 1; } });
  s.gone = () => { if (mode === 'alone' || mode === 'phone') { game++; trial = null; cardOn = 0; mode = 'idle'; root.dataset.mode = 'idle'; say.textContent = ''; count.textContent = ''; tuck(false); } };
  let game = 0;
  async function start() {
    const me = ++game; alone = []; both = []; tuck(true); mode = 'alone'; root.dataset.mode = 'alone'; say.textContent = 'Hat falls? Brake.'; document.activeElement?.blur();
    const total = 6 + 12; let left = total;
    const one = async (gap, ph) => {
      count.textContent = left--; trial = { gap }; drop = 0; const lead = 900 + u.exp(1 / 700); await wait(Math.min(lead, 2800)); if (me !== game) return;
      let settle; const replied = new Promise(r => settle = r); answer = settle; if (ph) deal(); else settle();
      if (gap !== null) { trial.at = performance.now() + gap; await Promise.race([new Promise(r => trial.end = r), wait(2600 + gap)]); if (!trial.hit) { trial.hit = performance.now(); trial.miss = 1; trial.pull = 1; } }
      await Promise.race([replied, wait(2000)]); cardOn = 0; card.classList.remove('in'); if (me !== game) return;
      if (gap !== null && !trial.miss && trial.rt > 120) (ph ? (gap < 400 ? both : []) : alone).push(trial.rt); await wait(gap === null ? 250 : 750); trial = null;
    };
    for (let i = 0; i < 6; i++) { await one(0, false); if (me !== game) return; if (i === 1) say.textContent = ''; }
    mode = 'phone'; root.dataset.mode = 'phone'; say.textContent = 'Now answer your phone too.'; await wait(1900);
    for (const g of [null, 90, ...u.shuffle([90, 90, 90, 150, 150, 150, 700, 700, null, null])]) { await one(g, true); if (me !== game) return; if (left === 9) say.textContent = ''; }
    const c = (median(both) - median(alone)) / 1000; count.textContent = ''; if (both.length >= 3 && alone.length >= 3) { mine = true; cost = Math.max(0, c); done(cost); } show();
  }
  const show = () => { game++; trial = null; mode = 'result'; root.dataset.mode = 'result'; run = 0; tuck(false); };
  $('.skip', root).onclick = show; $('.replay', root).onclick = () => { start(); };
  return { s, get mode() { return mode; }, get trial() { return trial; }, get cost() { return cost; }, brake, reply, card };
}
