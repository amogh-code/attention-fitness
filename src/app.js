import { act1 } from './act1.js'; import { act2 } from './act2.js'; import { act3 } from './act3.js'; import { act4 } from './act4.js'; import { act5 } from './act5.js'; import { bill } from './bill.js';
import { $, $$, calm, tuck, at, cup, dove, car, rabbit } from './kit.js'; import { bib } from './mini.js';
let me = {}; try { me = JSON.parse(localStorage.getItem('af-me')) || {}; localStorage.setItem('af-seen', 1); } catch { }
const poster = $('#bill canvas'), save = $('#save'), clear = $('#clear'), glide = q => $(q).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
const redraw = () => { bill(poster, me); const n = ['missed', 'K', 'hold', 'cost'].filter(k => me[k] !== undefined).length; save.textContent = n ? 'Keep the poster' : 'Play a trick to fill it'; clear.hidden = !n; };
const got = (k, v) => { me[k] = v; try { localStorage.setItem('af-me', JSON.stringify(me)); } catch { } redraw(); };
const acts = [act1($('#pea'), r => me.missed ?? got('missed', r.missed)), act2($('#letters'), r => got('K', r.K)), act3($('#doves'), k => got('hold', k)), act4($('#car'), c => got('cost', c)), act5($('#eyes'), () => {})];
window.lab = { a1: acts[0], a2: acts[1], a3: acts[2], a4: acts[3], a5: acts[4], get me() { return me; } };

// The trick that fills the screen is the one the keyboard plays.
const sections = $$('.act'), nav = $$('.wings a');
const front = new IntersectionObserver(es => es.forEach(e => { const i = sections.indexOf(e.target), on = e.isIntersecting; acts[i].s.front = on; nav[i].toggleAttribute('aria-current', on); if (on && !document.body.classList.contains('playing')) tuck(false); }), { threshold: .6 }); sections.forEach(s => front.observe(s));
const icons = [g => at(g, 32, 53, 1, 0, () => cup(g, 36, 0)), g => bib(g, 'A', 32, 32, 20), g => at(g, 32, 34, .84, .5, () => dove(g, .5)), g => at(g, 14, 47, .2, 0, () => car(g, 0)), g => at(g, 32, 57, .28, 0, () => rabbit(g))];
const drawIcons = () => nav.forEach((a, i) => { const c = $('canvas', a), g = c.getContext('2d'); c.width = c.height = 128; g.scale(2, 2); g.lineJoin = g.lineCap = 'round'; icons[i](g); });
nav.forEach(a => a.onclick = e => { e.preventDefault(); glide(a.hash); }); $$('[data-next]').forEach(b => b.addEventListener('click', () => { b.blur(); glide(b.dataset.next); }));
document.addEventListener('click', e => { if (e.detail && e.target.closest?.('.act button')) e.target.closest('button').blur(); });      // after a mouse click, the keyboard goes back to the trick
const ending = new IntersectionObserver(e => e.some(x => x.isIntersecting) && tuck(false)); ending.observe($('#bill')); ending.observe($('#end'));
redraw(); drawIcons(); Promise.all([document.fonts.load('40px Oi'), document.fonts.load('700 30px Franklin')]).then(() => { redraw(); drawIcons(); });
clear.onclick = () => { me = {}; try { localStorage.removeItem('af-me'); } catch { } redraw(); };
save.onclick = () => {
  if (clear.hidden) return glide('#pea');
  poster.toBlob(async b => {
    const f = new File([b], 'one-mind.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); save.textContent = 'Saved'; setTimeout(redraw, 1800);
  });
};
