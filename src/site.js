// Shared by the four pages around the tricks: the cups, and Start.
import { $, $$ } from './kit.js';
const root = document.body, seen = new Set();
const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); root.classList.toggle('big-start', seen.size > 0); }); $$('.go.main').forEach(b => io.observe(b));
// On a phone the cloth reaches the bottom of the screen, and folds up when the credit has gone.
const fold = () => { const d = document.scrollingElement, room = d.scrollHeight - innerHeight; root.classList.toggle('mid', room > 160 && d.scrollTop > 60 && d.scrollTop < room - 60); }; addEventListener('scroll', fold, { passive: true }); addEventListener('resize', fold); fold();
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && !e.defaultPrevented && !e.target.closest('a,button,summary,input,canvas')) location.href = $('.go').href; });
