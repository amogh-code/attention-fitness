// Follow the pea. The whole show is one function of time, so it can be played, stopped and dragged backwards.
import { rng } from './engine.js';
import { stage, Spring, $, $$, clamp, mix, ease, blend, wait, tuck, typing, print, oval, box, star, at, rabbit, cup, curtain, hat, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';

const SWAPS = 17, START = .55;
export function plan(seed) {                                       // who trades places with whom, and when
  const u = rng(seed), moves = []; let t = START, last = '';
  for (let i = 0; i < SWAPS; i++) { let a, b; do { [a, b] = u.shuffle([0, 1, 2]); } while (last === `${Math.min(a, b)}${Math.max(a, b)}` && u() < .8); last = `${Math.min(a, b)}${Math.max(a, b)}`; const d = mix(.74, .5, i / SWAPS); moves.push({ a, b, t, d }); t += d + .05; }
  return { moves, end: t + .15 };
}
export function seats({ moves }, t) {                              // where cup 0, 1, 2 stand at time t: [x slot, depth]
  const at = [0, 1, 2], pos = [[0, 0], [1, 0], [2, 0]];
  for (const m of moves) {
    const A = at.indexOf(m.a), B = at.indexOf(m.b), k = clamp((t - m.t) / m.d, 0, 1), e = ease(k), z = Math.sin(e * Math.PI);
    pos[A] = [mix(m.a, m.b, e), z]; pos[B] = [mix(m.b, m.a, e), -z];
    if (k < 1) break; at[A] = m.b; at[B] = m.a; pos[A][1] = pos[B][1] = 0;
  }
  return pos;
}

function scenery(g, w, h, table, k) {
  g.fillStyle = blend(PINK, SKY, k); g.fillRect(0, 0, w, table + 5);
  const mx = w * .5, my = h * (w < 700 ? .33 : .4), mr = Math.min(w * .17, h * .13), sky = Math.min(w * .3, h * .25);      // the moon fattens
  g.fillStyle = INK; g.fill(oval(mx, my, sky + 5)); g.fillStyle = '#14614B'; g.fill(oval(mx, my, sky)); g.save(); g.clip(oval(mx, my, sky));
  g.fillStyle = YEL;   g.fill(oval(mx, my, mr)); g.fillStyle = '#14614B'; g.fill(oval(mx - mix(mr * .62, mr * 2.1, k), my - mr * .12, mr * 1.02)); g.fillStyle = YEL; for (const [a, b, r] of [[-.62, -.4, 7], [.6, -.52, 6], [.68, .3, 8], [-.72, .34, 5], [-.1, -.78, 5]]) g.fill(star(mx + a * sky, my + b * sky, r, 4, .3)); g.restore();
  drapes(g, w, table, k);
  g.fillStyle = blend(LEAF, RED, k); g.fillRect(0, table, w, h - table); g.fillStyle = INK; g.fillRect(0, table - 2.5, w, 5);
  g.strokeStyle = INK; g.lineWidth = 3; g.globalAlpha = .28; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * .07, table); g.lineTo(w / 2 + i * w * .17, h); g.stroke(); } g.globalAlpha = 1;
}
function drapes(g, w, table, k) { const H = innerHeight, sky = Math.min(w * .3, H * .25), dw = Math.max(34, w * .5 - sky * 1.32), side = blend('#E8899B', '#3F9DB8', k), n = w < 700 ? 2 : 4, W = w < 700 ? w * .13 : dw * .62; curtain(g, -8, W, table - 26, side, n, 2); curtain(g, w - W + 8, W, table - 26, side, n, -2); }

export function act1(root, done) {
  let show = plan(5), t = 0, mode = 'ready', pick = -1, over = -1, found = false; const lift = [0, 1, 2].map(() => new Spring(0, 170, 13)), tilt = [0, 1, 2].map(() => new Spring(0, 150, 9)), hop = new Spring(0, 220, 9);
  const head = $('h1', root), say = $('.say', root), ask = $('.ask', root), again = $('.rewind', root), rail = $('input', again), next = $('.next', root);
  const geo = (w, h) => { const table = h * (w < 700 ? .66 : .68), size = Math.min(w * .235, h * .23, 190); return { table, size, gap: Math.min(w * .3, size * 1.55), y: table + size * .42 }; };

  const s = stage($('canvas', root), (g, w, h, dt, now) => {
    const { table, size, gap, y } = geo(w, h), k = clamp((t - 1) / (show.end - 1.6), 0, 1), slow = now / 1000;
    if (mode === 'play') { t += dt; if (t >= show.end) { t = show.end; mode = 'pick'; root.dataset.mode = 'pick'; say.textContent = 'Where is it?'; } }
    const step = Math.round(k * 150) / 150; s.still(`${step},${w},${h}`, q => scenery(q, w, h, table, step));
    // a white rabbit crosses, stops, waves and leaves
    const enter = 3, stay = show.end * .5, leave = show.end - 1.2, scale = Math.min(size / 88, 1.75);
    if (t > enter && t < leave) {
      const mid = w * .5, away = w * .5 + 130 * scale, p = t < stay - .3 ? (t - enter) / (stay - .3 - enter) : t < stay + 1.1 ? 1 : 1 + (t - stay - 1.1) / (leave - stay - 1.1), x = mid - away + away * p, walking = p !== 1, b = Math.abs(Math.sin(t * 7));
      at(g, x, table + 6 - (walking ? b * 14 * scale : 0), scale, walking ? Math.sin(t * 7) * .06 : 0, () => rabbit(g, { wave: walking ? 0 : .75 + .25 * Math.sin(t * 13), look: walking ? 1 : 0 }));
    }
    if (t > enter && t < leave) { const y0 = table - 2.5; g.clearRect(0, y0, w, h - y0); drapes(g, w, table, step); }
    // cups and the pea
    const pos = seats(show, t), order = [0, 1, 2].sort((a, b) => pos[a][1] - pos[b][1]), X = i => w / 2 + (pos[i][0] - 1) * gap;
    const drop = mode === 'ready' ? 0 : clamp(t / .35, 0, 1); hop.step(dt);
    const pea = (x, up) => { g.fillStyle = 'rgb(11 61 46 / .3)'; g.fill(oval(x, y + 3, size * .13, size * .04)); print(g, [[oval(x, y - size * .12 - up, size * .125), YEL]], 3.5); g.fillStyle = BONE; g.fill(oval(x - size * .035, y - size * .16 - up, size * .03)); };
    for (const i of order) {
      const z = pos[i][1], sc = 1 + z * .13, x = X(i), yy = y + z * size * .2, up = lift[i].step(dt), r = tilt[i].step(dt), ready = mode === 'ready' && i === 1 ? size * .78 : 0, raise = Math.max(up * size, ready * (1 - ease(drop)));
      if (i === 1 && (mode === 'ready' || up > .08 || drop < 1)) pea(x, mode === 'ready' ? Math.abs(Math.sin(slow * 3.4)) * size * .16 : 0);
      g.fillStyle = 'rgb(11 61 46 / .3)'; g.fill(oval(x, yy + 4, size * .6 * sc * (1 - Math.min(.4, raise / size * .4)), size * .1));
      at(g, x, yy - raise, sc, r + Math.sin((pos[i][0] % 1) * Math.PI * 2) * .05, () => cup(g, size, k));
    }
  });

  const press = i => {
    if (mode === 'ready') { mode = 'play'; t = 0; root.dataset.mode = 'play'; tuck(true); tilt[i].v = 3; lift[i].v = 2.4; return; }
    if (mode !== 'pick') { tilt[i].v = i ? 2.5 : -2.5; return; }
    lift.forEach(l => l.to = 0); pick = i; found = i === 1; lift[i].to = .95; mode = 'open'; if (!found) setTimeout(() => lift[1].to = .95, 480);
    say.textContent = found ? 'You found it.' : 'It was here.';
    setTimeout(() => { if (mode === 'open') root.dataset.mode = 'ask'; }, 1250);
  };
  s.canvas.addEventListener('pointerdown', e => { const [x] = s.at(e), { gap } = geo(s.w, s.h); const pos = seats(show, t); let b = 0, d = 1e9; pos.forEach((p, i) => { const q = Math.abs(s.w / 2 + (p[0] - 1) * gap - x); if (q < d) { d = q; b = i; } }); if (mode === 'pick' && d > gap * .7) return; press(mode === 'ready' ? 1 : b); });
  addEventListener('keydown', e => {
    if (!s.front || typing(e)) return;
    if (mode === 'ready' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(1); }
    else if (mode === 'pick' && '123'.includes(e.key)) { const p = seats(show, t); press([0, 1, 2].find(i => Math.round(p[i][0]) === +e.key - 1)); }
    else if (mode === 'rewind' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); rail.dataset.held = 1; t = clamp(t + (e.key === 'ArrowLeft' ? -.12 : .12), 0, show.end); rail.value = t; }
  });
  s.canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const { gap } = geo(s.w, s.h), x = s.at(e)[0]; over = mode === 'pick' ? [0, 1, 2].find(i => Math.abs(s.w / 2 + (seats(show, t)[i][0] - 1) * gap - x) < gap * .5) ?? -1 : -1; if (mode === 'pick') lift.forEach((l, i) => l.to = i === over ? .07 : 0); });

  // what else changed?
  const TRUE = ['rabbit', 'moon', 'cloth', 'curtain'];
  $$('.chip', ask).forEach(b => { b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); icon(b); });
  addEventListener('keydown', e => { if (root.dataset.mode !== 'ask' || !s.front) return; const c = $$('.chip', ask)[+e.key - 1]; if (c) c.click(); else if (e.key === 'Enter' && !typing(e)) $('.go', ask).click(); });
  $('.go', ask).onclick = async () => {
    const on = $$('.chip[aria-pressed=true]', ask).map(b => b.dataset.what), hits = on.filter(x => TRUE.includes(x)).length, made = on.length - hits, missed = 4 - hits;
    mode = 'rewind'; root.dataset.mode = 'rewind'; lift.forEach(l => l.to = 0); tuck(false);
    say.textContent = missed ? `You missed ${missed} of 4.` : 'You caught all 4.'; if (made) say.textContent += made > 1 ? ` And saw ${made} that never happened.` : ' And saw 1 that never happened.';
    done({ found, missed, made }); rail.max = show.end; const from = t;
    for (let i = 1; i <= 70; i++) { if (mode !== 'rewind' || rail.dataset.held) break; t = mix(from, show.end * .52, ease(i / 70)); rail.value = t; await wait(16); }
  };
  rail.addEventListener('pointerdown', () => rail.dataset.held = 1); rail.oninput = () => { rail.dataset.held = 1; t = +rail.value; };
  $('.replay', root).onclick = () => { delete rail.dataset.held; show = plan(Date.now() % 9973); t = 0; mode = 'ready'; root.dataset.mode = 'ready'; $$('.chip', ask).forEach(b => b.setAttribute('aria-pressed', false)); say.textContent = ''; };
  s.gone = () => { if (mode === 'play' || mode === 'pick' || mode === 'open') { t = 0; mode = 'ready'; root.dataset.mode = 'ready'; say.textContent = ''; lift.forEach(l => l.to = 0); tuck(false); } };
  return { s, force: v => { t = v; }, get t() { return t; }, get mode() { return mode; }, show: () => show, press };
}

function icon(b) {
  const c = $('canvas', b), g = c.getContext('2d'); c.width = c.height = 200; g.lineJoin = g.lineCap = 'round'; g.translate(100, 100);
  ({
    rabbit: () => at(g, 0, 88, .92, 0, () => rabbit(g, { wave: .8 })),
    moon: () => { print(g, [[oval(0, 0, 62), YEL]], 5); },
    cloth: () => { print(g, [[box(-80, -34, 160, 100, 4), RED]], 5); g.fillStyle = LEAF; g.fill(new Path2D('M-78-32H78L-78 64Z')); g.fillStyle = INK; g.fillRect(-84, -40, 168, 8); },
    curtain: () => { curtain(g, -70, 140, 62, PINK, 4, 0); g.save(); g.beginPath(); g.rect(0, -100, 100, 200); g.clip(); curtain(g, -70, 140, 62, SKY, 4, 0); g.restore(); },
    candle: () => { print(g, [[box(-17, -18, 34, 96, 5), BONE]], 5); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(new Path2D('M0-20V-34M2-48q-18-14 0-26q16-12 2-26')); },
    hat: () => at(g, 0, 52, 1.55, 0, () => hat(g)),
  })[b.dataset.what]();
}
