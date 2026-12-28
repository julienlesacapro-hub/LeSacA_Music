// Clavier et manche de guitare, affichés ou jouables.
import { CORDES, NOMCORDES, nomMidi, NOTATION, LETTRES, DEMI } from './noyau.js';
const NOIRE = m => [1, 3, 6, 8, 10].includes(m % 12);
const etiq = (m, noms) => (!noms ? '' : NOTATION.lettres ? `${nomMidi(m)}<small>${LETTRES[DEMI.indexOf(m % 12)]}</small>` : nomMidi(m));
/** o : { de, a (numéros midi de touches blanches), noms, marque:{midi:texte}, inerte } */
export function clavier(o) {
  const bl = [], no = []; for (let m = o.de; m <= o.a; m++) (NOIRE(m) ? no : bl).push(m);
  const w = 100 / bl.length, tag = o.inerte ? 'span' : 'button', t = (m, st, c) => { const k = o.marque && m in o.marque; return `<${tag} class="${c}${k ? ' marque' : ''}" data-m="${m}" ${o.inerte ? '' : `aria-label="Touche ${o.secret ? (c === 'noire' ? 'noire' : 'blanche') + ' ' + (1 + (c === 'noire' ? no : bl).indexOf(m)) : nomMidi(m)}"`} style="${st}"><i>${k ? o.marque[m] : c === 'noire' ? '' : etiq(m, o.noms)}</i></${tag}>`; };
  return `<div class="clavier" ${o.inerte ? 'role="img" aria-label="Clavier de piano"' : 'role="group" aria-label="Clavier de piano"'} style="--n:${bl.length}">${bl.map((m, i) => t(m, `left:${i * w}%;width:${w}%`, 'blanche')).join('')}${no.map(m => { const i = bl.findIndex(b => b > m); return i < 1 ? '' : t(m, `left:${i * w - w * .31}%;width:${w * .62}%`, 'noire'); }).join('')}</div>`;
}
/** Manche vu comme une tablature : corde la plus aiguë en haut. o : { cases, marque:{'corde-case':texte}, noms, inerte } */
export function manche(o = {}) {
  const n = o.cases ?? 4, tag = o.inerte ? 'span' : 'button';
  return `<div class="manche" ${o.inerte ? 'role="img" aria-label="Manche de guitare, corde aiguë en haut"' : 'role="group" aria-label="Manche de guitare, corde aiguë en haut"'} style="--n:${n}">${CORDES.map((v, i) => `<div class="corde" style="--e:${1 + i * .55}px">${[...Array(n + 1)].map((_, f) => { const c = `${i + 1}-${f}`, k = o.marque && c in o.marque; return `<${tag} class="${f ? 'case' : 'vide'}${k ? ' marque' : ''}" data-m="${v + f}" data-p="${c}" ${o.inerte ? '' : `aria-label="Corde ${i + 1}, ${f ? 'case ' + f : 'à vide'}"`}><i>${k ? o.marque[c] : o.noms && !NOIRE((v + f) % 12) ? nomMidi(v + f) : !f ? NOMCORDES[i] : ''}</i></${tag}>`; }).join('')}</div>`).join('')}<div class="cases" aria-hidden="true">${[...Array(n + 1)].map((_, f) => `<span>${f || 'à vide'}</span>`).join('')}</div></div>`;
}
/** Diagramme d'accord : pos = cases de la corde 6 (grave) à la corde 1 ; 'x' = corde non jouée. Doigts facultatifs. */
export function diagramme(nom, pos, doigts = '') {
  let d = ''; for (let i = 0; i < 6; i++) d += `<path class="l" d="M${10 + i * 12} 16V64"/>`; for (let i = 0; i < 5; i++) d += `<path class="l" stroke-width="${i ? 1 : 4}" d="M10 ${16 + i * 12}H70"/>`;
  [...pos].forEach((c, i) => { const x = 10 + i * 12; d += c === 'x' ? `<path class="l" d="M${x - 3} 6l6 6m0-6l-6 6"/>` : c === '0' ? `<circle class="l" cx="${x}" cy="9" r="3" fill="none"/>` : `<circle cx="${x}" cy="${10 + c * 12}" r="5"/>${doigts[i] > 0 ? `<text class="bl" x="${x}" y="${12.8 + c * 12}" text-anchor="middle">${doigts[i]}</text>` : ''}`; });
  return `<figure class="diag"><svg viewBox="0 0 80 70" role="img" aria-label="Accord ${nom} : cordes 6 à 1, cases ${[...pos].join(' ')}">${d}</svg><figcaption>${nom}</figcaption></figure>`;
}
export const midiDiagramme = pos => [...pos].flatMap((c, i) => (c === 'x' ? [] : [CORDES[5 - i] + +c]));
