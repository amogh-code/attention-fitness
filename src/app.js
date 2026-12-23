import { act1 } from './act1.js'; import { act2 } from './act2.js'; import { act3 } from './act3.js'; import { act4 } from './act4.js'; import { act5 } from './act5.js'; import { bill } from './bill.js';
import { $, $$, calm, tuck } from './kit.js';
const me = {}, poster = $('#bill canvas'), redraw = () => bill(poster, me);
const acts = window.lab = {
  a1: act1($('#pea'), r => { me.missed ??= r.missed; redraw(); }),
  a2: act2($('#letters'), r => { me.K = r.K; redraw(); }),
  a3: act3($('#doves'), k => { me.hold = k; redraw(); }),
  a4: act4($('#car'), c => { me.cost = c; redraw(); }),
  a5: act5($('#eyes'), () => {}), me,
};
new IntersectionObserver(e => e.some(x => x.isIntersecting) && tuck(false), { threshold: .3 }).observe($('#eyes')); const calmEnd = new IntersectionObserver(e => e.some(x => x.isIntersecting) && tuck(false)); calmEnd.observe($('#bill')); calmEnd.observe($('#end'));
document.fonts.ready.then(redraw); Promise.all([document.fonts.load('40px Oi'), document.fonts.load('700 30px Franklin')]).then(redraw);
$$('[data-next]').forEach(b => b.addEventListener('click', () => $(b.dataset.next).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' })));
$('#save').onclick = () => poster.toBlob(async b => {
  const f = new File([b], 'one-mind.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});
