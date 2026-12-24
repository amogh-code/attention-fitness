// Puts the shared head, menu and foot around each page in src/pages and writes docs/.
import { readFileSync, writeFileSync } from 'node:fs';
const SITE = 'https://amogh-code.github.io/attention-fitness/', cup = '<svg viewBox="0 0 48 46" aria-hidden="true"><circle class="pea" cx="24" cy="38" r="5.5"/><g class="cup"><path d="M14 8Q24 4 34 8L39 37H9Z"/><path class="stripe" d="M19 8 17 34M24 7V34M29 8 31 34"/><rect x="6" y="32" width="36" height="8" rx="4"/></g></svg>';
const PAGES = {
  index: { name: 'Home', href: './', colour: '#C8102E', title: 'Attention Fitness: find out what you miss', say: 'Five magic tricks that show you what your attention misses.', script: 'start' },
  product: { name: 'Product', href: 'product.html', colour: '#C8102E', title: 'You miss what is right in front of you: Attention Fitness', say: 'What Attention Fitness is, what you do in it, and the poster you leave with.', script: 'product' },
  about: { name: 'About', href: 'about.html', colour: '#FFC21A', title: 'You can learn what you skip: Attention Fitness', say: 'Why Attention Fitness exists, what we believe, and what it cannot do.', script: 'about' },
  made: { name: 'How it’s made', href: 'made.html', colour: '#0B3D2E', title: 'Nothing up our sleeve: how Attention Fitness is made', say: 'The method, the data, the checks and the trade-offs behind five tricks on your attention.', script: 'made' },
};
export const menu = here => `<nav class="cups" aria-label="Pages">${Object.entries(PAGES).map(([k, p]) => `<a href="${p.href}"${k === here ? ' aria-current="page"' : ''}>${cup}<span>${k === 'made' ? '<span class="long">How it’s made</span><span class="short" aria-hidden="true">Made</span>' : p.name}</span></a>`).join('')}<a class="go" href="play.html" data-touch>Start</a></nav>`;
for (const [k, p] of Object.entries(PAGES)) writeFileSync(`docs/${k}.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">${k === 'index' ? '\n<script>if(location.search||location.hash)location.replace(\'play.html\'+location.search+location.hash)</script>' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.say}">
<meta name="author" content="Amogh Sai Krishnan">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.say}">
<meta property="og:image" content="${SITE}pictures/share.png">
<meta property="og:url" content="${SITE}${k === 'index' ? '' : p.href}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${p.colour}">
<link rel="icon" href="icon.svg">
<link rel="preload" href="fonts/oi.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/franklin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="site.css">
</head>
<body class="page ${k}">
${menu(k)}
${readFileSync(`src/pages/${k}.html`, 'utf8').trim()}
<noscript><p class="nojs">The pictures and tricks need JavaScript. The words do not.</p></noscript>
<script src="${p.script}.js" defer></script>
<script src="https://amogh-code.github.io/signature.js" defer></script>
</body>
</html>
`);
