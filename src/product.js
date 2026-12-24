import './site.js'; import { blink } from './blink.js'; import { bill } from './bill.js'; import { $ } from './kit.js';
window.toy = blink($('.blink'));
const p = $('.get canvas'), example = () => bill(p, { K: 3.6, hold: 4.2, missed: 3, cost: .36 }); example(); Promise.all([document.fonts.load('40px Oi'), document.fonts.load('700 30px Franklin')]).then(example);
