// Dessine le logo (le sac des applications LeSacA, une clé de sol qui en sort à moitié) et les icônes.
// Usage : node outils/logo.mjs   (Playwright doit être disponible)
import { createRequire } from 'module'; import fs from 'fs'; import { SIGNES } from '../vendor/gravure/signes.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const R = new URL('../', import.meta.url).pathname, sac = 'data:image/png;base64,' + fs.readFileSync(R + 'outils/logo/sac-vide.png').toString('base64');
// Bord du panneau avant du sac : tout ce qui est dessous repasse devant la clé.
const AVANT = 'M280 425 Q512 491 744 425 L800 1024 L224 1024 Z';
// Clé complète (haut à y = -43,9, bas à y = 26) : seule sa moitié haute dépasse du sac.
const CLE = SIGNES.sol[1], cle = `<g transform="translate(512 450) rotate(6) scale(8.6) translate(-14.5 1)" stroke-linejoin="round">
  <path d="${CLE}" transform="translate(1.4 1.4)" fill="#2b1405" stroke="#2b1405" stroke-width="4" opacity=".45" filter="url(#flou)"/>
  <path d="${CLE}" fill="#f8f4ea" stroke="#f8f4ea" stroke-width="4.6"/><path d="${CLE}" fill="url(#encre)" stroke="url(#encre)" stroke-width="1.1"/></g>`;
const defs = `<defs><clipPath id="avant"><path d="${AVANT}"/></clipPath><filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="flou2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="ombre" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <linearGradient id="encre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d2a66"/><stop offset="1" stop-color="#260c2c"/></linearGradient>
  <linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3f8f"/><stop offset=".5" stop-color="#602a68"/><stop offset="1" stop-color="#2f1036"/></linearGradient></defs>`;
const dessin = `<image href="${sac}" width="1024" height="1024"/>${cle}
  <path d="M300 420 Q512 482 724 420" fill="none" stroke="#3a2210" stroke-width="22" opacity=".35" filter="url(#flou2)"/>
  <image href="${sac}" width="1024" height="1024" clip-path="url(#avant)"/>`;
// Le sac occupe x 162-862 et y 39-888 dans l'image source : on le recentre.
const svg = (fond, e) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${defs}${fond ? '<rect width="1024" height="1024" fill="url(#fond)"/>' : ''}
  <g transform="translate(512 512) scale(${e}) translate(-512 -464)">${fond ? '<ellipse cx="512" cy="880" rx="290" ry="26" fill="#1a0520" opacity=".55" filter="url(#ombre)"/>' : ''}${dessin}</g></svg>`;
const b = await chromium.launch();
for (const [nom, n, fond, e] of [['icone-512', 512, 1, .96], ['icone-192', 192, 1, .96], ['icone-180', 180, 1, .96], ['icone-32', 32, 1, 1.08], ['masque-512', 512, 1, .8], ['logo-160', 160, 0, 1.18], ['logo-320', 320, 0, 1.18]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block;width:${n}px;height:${n}px}</style>${svg(fond, e)}`);
  await p.waitForTimeout(200); await p.screenshot({ path: `${R}icones/${nom}.png`, omitBackground: true }); await p.close();
}
await b.close();
