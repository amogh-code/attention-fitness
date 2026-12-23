import { mount, chair, bib } from './mini.js'; import { bill } from './bill.js';
import { $, $$, stage, Spring, calm, ease, INK, SKY, LEAF, BONE, PINK, YEL } from './kit.js';
$$('[data-mini]').forEach(mount);

// Start and Skip
let back = false; try { back = !!localStorage.getItem('af-seen'); } catch { }
if (back) $('.skip').textContent = 'Welcome back. Skip this.';
const leave = () => { location.href = 'play.html'; };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if ((e.key === 'Enter' && !e.target.closest('a,button,summary')) || e.key === 'Escape') leave(); });
const thumb = $('.thumb-start'), hero = $('.hero .go'), last = $('.last .go'), seen = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); thumb.classList.toggle('off', seen.has(last)); }); io.observe(last);

// One guess: how many chairs?
const c = $('#guess canvas'), why = $('#guess .why'), hop = Array.from({ length: 6 }, () => new Spring(0, 130, 12)); let pick = 0, over = 0, told = 0, clock = 0;
const TRUTH = 3.5, L = 'KEVHOS', geo = (w, h) => ({ u: Math.min(w / 16, h / 6.4), cw: w / 6.15, y: h * .74 });
const s = stage(c, (g, w, h, dt) => {
  const { u, cw, y } = geo(w, h); if (told) clock += dt; g.fillStyle = SKY; g.fillRect(0, 0, w, h); g.fillStyle = LEAF; g.fillRect(0, y + u * .8, w, h); g.fillStyle = INK; g.fillRect(0, y + u * .8 - 2, w, 4);
  for (let i = 0; i < 6; i++) { const x = w / 2 + (i - 2.5) * cw, on = i < (over || pick); g.globalAlpha = on ? 1 : .32; chair(g, x, y, u); g.globalAlpha = 1; const goal = told && clock > i * .16 ? (i < TRUTH ? 1 : 0) : 0; hop[i].to = goal; const k = hop[i].step(dt); if (told && i >= 4) continue; if (i === 3 && told) { g.save(); g.beginPath(); g.rect(0, 0, x, h); g.clip(); } if (told) bib(g, L[i], x + u * .1, -u * 2 + (y - u * 1.3 + u * 2) * k, u); if (i === 3 && told) g.restore(); }
});
const choose = n => { pick = n; if (told) return; told = 1; why.textContent = n === 3 || n === 4 ? 'You got it. About three and a half.' : 'About three and a half.'; c.setAttribute('aria-label', 'Three and a half chairs are taken.'); $('#guess .src').hidden = false; $$('#guess .nums button').forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', +b.textContent === n); }); };
c.addEventListener('pointermove', e => { if (!told && e.pointerType === 'mouse') over = Math.min(6, Math.floor(s.at(e)[0] / (s.w / 6)) + 1); }); c.addEventListener('pointerleave', () => over = 0);
c.addEventListener('click', e => { const n = Math.min(6, Math.max(1, Math.floor(s.at(e)[0] / (s.w / 6)) + 1)); over = 0; choose(n); }); $$('#guess .nums button').forEach(b => b.onclick = () => choose(+b.textContent));

// The poster you leave with
const p = $('.get canvas'), example = () => bill(p, { K: 3.6, hold: 4.2, missed: 3, cost: .36 }); example(); Promise.all([document.fonts.load('40px Oi'), document.fonts.load('700 30px Franklin')]).then(example);
// Phone: dots under the swipe
const rail = $('.steps'), dots = $$('.pips i'); rail.addEventListener('scroll', () => { const i = Math.round(rail.scrollLeft / (rail.scrollWidth - rail.clientWidth || 1) * 2); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
