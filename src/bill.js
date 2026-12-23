// The playbill: your own poster, drawn from what you did tonight.
import { stopping, TYPICAL, PHONE_COST, ALONE } from './engine.js';
import { rabbit, at, print, oval, star, box, curtain, dove, hat, line, INK, RED, YEL, PINK, SKY, BONE, LEAF } from './kit.js';
export function bill(c, me) {
  const W = 1080, H = 1440, g = c.getContext('2d'); c.width = W; c.height = H; g.lineJoin = g.lineCap = 'round';
  g.fillStyle = RED; g.fillRect(0, 0, W, H); g.fillStyle = '#A80C25'; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.beginPath(); g.moveTo(W / 2, 560); g.lineTo(W / 2 + Math.cos(a) * 1500, 560 + Math.sin(a) * 1500); g.lineTo(W / 2 + Math.cos(a + .12) * 1500, 560 + Math.sin(a + .12) * 1500); g.fill(); }
  g.strokeStyle = YEL; g.lineWidth = 12; g.strokeRect(34, 34, W - 68, H - 68); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(50, 50, W - 100, H - 100);
  const big = (t, x, y, s, col = BONE, max = 900) => { const face = /\d/.test(t) ? z => `900 ${z}px Franklin` : z => `${z}px Oi`; g.font = face(s); const k = Math.min(1, max / g.measureText(t).width); g.font = face(s * k); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.fillText(t, x + 5, y + 6); g.fillStyle = col; g.fillText(t, x, y); };
  const small = (t, x, y) => { g.font = '700 31px Franklin'; g.textAlign = 'center'; g.fillStyle = BONE; g.fillText(t, x, y); };
  big('Tonight,', W / 2, 158, 74, YEL); big('one mind', W / 2, 262, 104);
  print(g, [[oval(W / 2, 560, 222), YEL]], 7); at(g, W / 2, 764, 1.72, 0, () => rabbit(g, { wave: 1 }));
  for (const [x, y, a] of [[190, 430, -.5], [890, 430, .5], [170, 690, -.9], [910, 690, .9]]) at(g, x, y, 1.75, a, () => dove(g, .7));
  const cells = [[me.K ? me.K.toFixed(1) : '?', 'chairs for letters'], [me.hold ? me.hold.toFixed(1) : '?', 'doves held at once'], [me.missed === undefined ? '?' : `${me.missed} of 4`, 'changes missed'], [me.cost === undefined ? '?' : `+${(stopping(50, ALONE + me.cost) - stopping(50, ALONE)).toFixed(1)} m`, 'phone, at 50 km/h']];
  cells.forEach(([n, t], i) => { const x = i % 2 ? 775 : 305, y = i < 2 ? 960 : 1160; big(n, x, y, 104, i % 3 ? SKY : YEL, 400); small(t, x, y + 50); });
  g.font = '700 27px Franklin'; g.fillStyle = BONE; g.textAlign = 'center'; g.fillText('amogh-code.github.io/attention-fitness', W / 2, 1340);
}
