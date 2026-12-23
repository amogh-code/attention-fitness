// Hold the doves: follow some of ten identical birds with your mind alone.
import { rng, fitTrack } from './engine.js';
import { rays } from './mini.js';
import { stage, keep, $, clamp, mix, tuck, typing, wait, dove, at, oval, line, print, box, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const N = 10, ROUNDS = 6;
export function act3(root, done) {
  const u = rng((Date.now() ^ 0x33) >>> 0), say = $('.say', root), count = $('.count', root);
  let mode = 'idle', birds = [], held = 3, rounds = [], ribbons = 1, since = 0, picks = [], k = 0, fast = 1, cur = null;
  const field = (w, h) => ({ x0: 34, x1: w - (w < 900 ? 34 : 96), y0: h * (w < 700 ? .2 : .22), y1: h * .76 }), hand = (w, h) => [w / 2, h * .9];
  const seed = (w, h) => { const f = field(w, h); birds = []; let guard = 0; while (birds.length < N && guard++ < 4000) { const b = { x: mix(f.x0, f.x1, u()), y: mix(f.y0, f.y1, u()), a: u() * 6.283, turn: 0, flap: u(), mine: false, hit: 0 }; if (birds.every(o => Math.hypot(o.x - b.x, o.y - b.y) > gap(w, h) * 1.15)) birds.push(b); } };
  const size = (w, h) => clamp(Math.min(w, h) / 520, .74, 1.6), gap = (w, h) => 58 * size(w, h);

  const s = stage($('canvas', root), (g, w, h, dt, now) => {
    if (birds.length < N) seed(w, h);
    const f = field(w, h), z = size(w, h), [hx, hy] = hand(w, h), moving = mode === 'idle' || mode === 'fly' || mode === 'show', speed = Math.sqrt((f.x1 - f.x0) * (f.y1 - f.y0)) * (mode === 'show' ? .1 : .27) * fast;
    s.still(`${w},${h}`, q => rays(q, w, h, hx, hy));
    if (moving) for (const b of birds) {
      b.turn = clamp(b.turn + (u() - .5) * dt * 26, -2.4, 2.4); b.a += b.turn * dt; let ax = 0, ay = 0;
      for (const o of birds) if (o !== b) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy), q = gap(w, h) * 1.25; if (d < q) { ax += dx / d * (q - d) * .09; ay += dy / d * (q - d) * .09; } }
      const near = 60; if (b.x < f.x0 + near) ax += (f.x0 + near - b.x) * .02; if (b.x > f.x1 - near) ax -= (b.x - f.x1 + near) * .02; if (b.y < f.y0 + near) ay += (f.y0 + near - b.y) * .02; if (b.y > f.y1 - near) ay -= (b.y - f.y1 + near) * .02;
      const vx = Math.cos(b.a) + ax, vy = Math.sin(b.a) + ay, want = Math.atan2(vy, vx); b.a += Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)) * Math.min(1, dt * 7);
      b.x = clamp(b.x + Math.cos(b.a) * speed * dt, f.x0 - 8, f.x1 + 8); b.y = clamp(b.y + Math.sin(b.a) * speed * dt, f.y0 - 8, f.y1 + 8); b.flap += dt * 2.6;
    }
    const age = (now - since) / 1000;
    if (mode === 'show') { ribbons = 1; if (age > 2.3) { mode = 'fly'; since = now; } }
    if (mode === 'fly') { ribbons = clamp(1 - age / .8, 0, 1); if (age > 6.4) { mode = 'pick'; root.dataset.mode = 'pick'; picks = []; say.textContent = `Pick your ${held}.`; } }
    const tie = (b, c, a) => { g.globalAlpha = a; for (const [lw, col] of [[8, INK], [4, c]]) { g.strokeStyle = col; g.lineWidth = lw * z; g.beginPath(); g.moveTo(hx, hy - 20); g.bezierCurveTo(mix(hx, b.x, .1), mix(hy, b.y, .5) + 30, b.x - Math.cos(b.a) * 60, b.y - Math.sin(b.a) * 60 + 30, b.x, b.y); g.stroke(); } g.globalAlpha = 1; };
    if (mode === 'idle') birds.slice(0, 3).forEach(b => tie(b, RED, 1));
    if (ribbons > 0 && (mode === 'show' || mode === 'fly')) birds.forEach(b => b.mine && tie(b, RED, ribbons));
    if (mode === 'pick' || mode === 'marks' || mode === 'over') birds.forEach(b => { if (picks.includes(b)) tie(b, mode === 'pick' ? YEL : b.mine ? RED : BONE, 1); });
    if (cur && mode === 'pick') { g.strokeStyle = INK; g.lineWidth = 5; g.stroke(oval(cur.x, cur.y, 40 * z)); }
    for (const b of birds) {
      const lost = mode === 'marks' && b.mine && !picks.includes(b), on = picks.includes(b);
      if (lost) { g.strokeStyle = RED; g.lineWidth = 5; g.stroke(oval(b.x, b.y, 36 * z)); }
      at(g, b.x, b.y, z * (1 + b.hit), b.a + Math.PI / 2, () => dove(g, b.flap, on ? (mode === 'pick' ? YEL : b.mine ? YEL : '#D9CDB2') : BONE)); b.hit *= Math.exp(-dt * 9);
    }
    // the hand that holds them
    at(g, hx, hy, z * 1.05, 0, () => keep(g, 'hand', [-56, -30, 112, 190], g => { print(g, [[box(-30, 34, 60, 120, 6), INK], [box(-34, 24, 68, 22, 5), BONE], [box(-27, -18, 54, 48, 16), BONE], [oval(-34, 4, 11, 20, .5), BONE]], 4); g.strokeStyle = INK; g.lineWidth = 3.5; for (const x of [-13, 0, 13]) g.stroke(line([x, -14], [x, 6])); }));
  });
  const round = async () => { mode = 'show'; since = performance.now(); birds.forEach(b => b.mine = false); u.shuffle(birds).slice(0, held).forEach(b => b.mine = true); picks = []; root.dataset.mode = 'fly'; count.textContent = `${ROUNDS - rounds.length}`; say.textContent = held === 1 ? 'Hold 1.' : `Hold these ${held}.`; };
  const start = () => { rounds = []; held = 3; tuck(true); round(); };
  const tap = async b => {
    if (mode !== 'pick') return; b.hit = .35; picks.includes(b) ? picks = picks.filter(x => x !== b) : picks.push(b);
    if (picks.length < held) return; const hits = picks.filter(p => p.mine).length; rounds.push({ held, of: N, hits }); mode = 'marks'; say.textContent = hits === held ? 'All of them.' : `${hits} of ${held}.`; root.dataset.mode = 'marks';
    const g = game; await wait(1700); if (g !== game) return; held = clamp(held + (hits === held ? 1 : -1), 1, 7);
    if (rounds.length < ROUNDS) round(); else { k = fitTrack(rounds); mode = 'over'; root.dataset.mode = 'over'; count.textContent = ''; say.textContent = `You can hold ${k.toFixed(1)}.`; tuck(false); if (fast === 1) done(k); }
  };
  s.canvas.addEventListener('pointerdown', e => { if (mode === 'idle') return start(); const [x, y] = s.at(e); let b = null, d = 60; for (const q of birds) { const r = Math.hypot(q.x - x, q.y - y); if (r < d) { d = r; b = q; } } if (b) tap(b); });
  addEventListener('keydown', e => {
    if (!s.front || typing(e)) return; const go = e.key === ' ' || e.key === 'Enter', d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (go && mode === 'idle') { e.preventDefault(); start(); } else if (mode === 'pick' && go) { e.preventDefault(); if (cur) tap(cur); }
    else if (mode === 'pick' && d) { e.preventDefault(); const from = cur ?? { x: s.w / 2 - d[0] * s.w, y: s.h / 2 - d[1] * s.h }; let best = null, low = 1e9; for (const b of birds) { const x = b.x - from.x, y = b.y - from.y, ahead = x * d[0] + y * d[1], side = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (b !== cur && ahead > 2 && ahead + side * 2 < low) { low = ahead + side * 2; best = b; } } if (best) cur = best; }
  });
  s.canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const [x, y] = s.at(e); cur = mode === 'pick' ? birds.find(b => Math.hypot(b.x - x, b.y - y) < 44) ?? null : null; s.canvas.style.cursor = mode === 'pick' && !cur ? 'default' : 'pointer'; });
  let game = 0; s.gone = () => { if (mode !== 'idle' && mode !== 'over') { game++; mode = 'idle'; root.dataset.mode = 'idle'; say.textContent = ''; count.textContent = ''; tuck(false); } };
  $('.faster', root).onclick = () => { fast *= 1.6; start(); };
  $('.replay', root).onclick = () => { fast = 1; start(); };
  return { s, get mode() { return mode; }, get birds() { return birds; }, tap };
}
