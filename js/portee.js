// Gravure : transforme une suite musicale en portée SVG. Échelle : 10 unités par interligne.
import { SIGNES } from '../vendor/gravure/signes.js';
import { suite, diat, lire, alteration, pulsation } from './noyau.js';
const S = (k, x, y, c = '', e = 1) => `<path ${c ? `class="${c}" ` : ''}transform="translate(${r(x)} ${r(y)})${e !== 1 ? ` scale(${e})` : ''}" d="${SIGNES[k][1]}"/>`, r = v => Math.round(v * 100) / 100;
const L = (x1, y1, x2, y2, e = 1.3) => `<path class="l" stroke-width="${e}" d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}"/>`;
const BAS = { sol: 30, fa: 18, rythme: 30 }; // rang de la ligne du bas : mi4 en clé de sol, sol2 en clé de fa
const AVANCE = { r: 54, b: 42, n: 33, c: 25, d: 20 }, TETE = 11.8;
// Hauteur des altérations à la clé, en rangs depuis la ligne du bas (clé de sol) ; deux rangs plus bas en clé de fa.
const CLEDIESES = [8, 5, 9, 6, 3, 7, 4], CLEBEMOLS = [4, 7, 3, 6, 2, 5, 1];

/**
 * o : { cle:'sol'|'fa'|'rythme', s:'suite', armure, mesure, txt:[sous chaque note], noms, marque:{i:classe}, large, titre }
 * Chaque note est un <g class="no" data-i="rang"> où rang compte notes et silences.
 */
export function portee(o) {
  const cle = o.cle || 'sol', arm = o.armure || 0, bas = BAS[cle], large = o.large || (globalThis.innerWidth >= 760 ? 460 : 330);
  const y = d => 40 - (d - bas) * 5, seq = suite(o.s || ''), ligneSeule = cle === 'rythme';
  // 1. Mesures et largeur minimale de chaque élément
  const mes = [{ el: [], fin: '' }]; let i = 0;
  for (const e of seq) {
    if (e.barre) { if (e.barre === '|:') { if (mes.at(-1).el.length) mes.push({ el: [], fin: '' }); mes.at(-1).debut = 1; } else { mes.at(-1).fin = e.barre; mes.push({ el: [], fin: '' }); } } else mes.at(-1).el.push({ ...e, i: i++ });
  }
  while (mes.length > 1 && !mes.at(-1).el.length) mes.pop();
  const unite = pulsation(o.mesure), unBeam = o.lig || (/\/8$/.test(o.mesure || '') ? unite : 12);
  for (const m of mes) {
    const etat = {}, t0 = m.el[0]?.t || 0; let l = m.debut ? 20 : 12;
    for (const e of m.el) {
      e.tm = e.t - t0; e.f = e.d[0]; e.pt = e.d.includes('.'); e.tri = e.d.includes('t');
      e.notes = e.frappe ? [{ d: 34 }] : e.n.map(s => { const n = lire(s), k = diat(n), av = k in etat ? etat[k] : alteration(arm, n.p), a = av === n.a ? null : n.a; etat[k] = n.a; return { d: k, a }; }).sort((a, b) => a.d - b.d);
      e.av = e.notes.some(n => n.a != null) ? 11 : 0; if (e.notes.filter(n => n.a != null).length > 1) e.av = 20;
      const t = o.txt?.[e.i]; e.w = Math.max(AVANCE[e.f] + (e.pt ? 7 : 0), t ? String(t).length * 6.4 + 7 : 0); l += e.w + e.av;
    }
    const der = m.el.at(-1); m.l = l + (der && !der.silence && 'cd'.includes(der.f) ? 5 : 0);
  }
  // 2. Lignes
  const tete = k => 12 + (ligneSeule ? 11 : 27) + Math.abs(arm) * 9.5 + (arm ? 5 : 0) + (k === 0 && o.mesure ? 24 : 0);
  const lignes = [[]]; let l = tete(0);
  for (const m of mes) { if (lignes.at(-1).length && l + m.l > large) { lignes.push([]); l = tete(1); } lignes.at(-1).push(m); l += m.l; }
  const total = lignes.map((g, k) => tete(k) + g.reduce((a, m) => a + m.l, 0) + 3), W = Math.max(...total, o.mini || 0);
  // 3. Dessin
  let Y = 0, out = '', hauteur = 0; const pos = [];
  lignes.forEach((g, k) => {
    const T = tete(k), et = lignes.length > 1 && total[k] > W * .62 || lignes.length === 1 ? (W - T - 3) / Math.max(1, total[k] - T - 3) : 1, fin = lignes.length > 1 && et === 1 ? total[k] : W;
    let d = '', haut = cle === 'sol' ? -16 : -6, creux = cle === 'sol' ? 57 : 46;
    if (ligneSeule) { d += L(0, 20, fin, 20); haut = -12; creux = 32; } else for (let j = 0; j < 5; j++) d += L(0, j * 10, fin, j * 10);
    if (ligneSeule) d += `<path d="M7 10h3v20h-3zM13 10h3v20h-3z"/>`; else d += cle === 'sol' ? S('sol', 5, 30, 'cle') : S('fa', 5, 10, 'cle');
    let x = 12 + (ligneSeule ? 11 : 27);
    for (let j = 0; j < Math.abs(arm); j++) { const rg = (arm > 0 ? CLEDIESES : CLEBEMOLS)[j] - (cle === 'fa' ? 2 : 0); d += S(arm > 0 ? 'd' : 'b', x, 40 - rg * 5, 'arm'); x += 9.5; }
    if (arm) x += 5;
    if (k === 0 && o.mesure) { const [a, b] = o.mesure.split('/'); for (const [t, yy] of [[a, 10], [b, 30]]) { const w = [...t].reduce((q, c) => q + SIGNES['c' + c][0], 0); let xx = x + 8 - w / 2; for (const c of t) { d += S('c' + c, xx, yy, 'chif'); xx += SIGNES['c' + c][0]; } } x += 24; }
    for (const m of g) {
      const larg = m.l * et, x0 = x; let xe = x + (m.debut ? 20 : 12) * (m.debut ? 1 : et);
      if (m.debut) d += reprise(x + 2, 1);
      for (const e of m.el) { xe += e.av; e.x = m.el.length === 1 && e.silence && e.f === 'r' ? x0 + larg / 2 - 6 : xe; xe += e.w * et + e.av * (et - 1); }
      const r1 = dessinerMesure(m, y, unBeam, o, ligneSeule); d += r1.d; haut = Math.min(haut, r1.haut); creux = Math.max(creux, r1.creux);
      x += larg; if (g.at(-1) === m) x = fin;
      const h = ligneSeule ? [8, 32] : [0, 40];
      if (m.fin === '||' || m.fin === ':|') { d += L(x - 5.5, h[0], x - 5.5, h[1], 1.6) + `<path d="M${r(x - 3)} ${h[0]}h3v${h[1] - h[0]}h-3z"/>`; if (m.fin === ':|') d += points(x - 11); } else if (m.fin) d += L(x - .8, h[0], x - .8, h[1], 1.6);
      m.el.forEach(e => pos.push({ ...e, k, haut: 0 }));
    }
    // liaisons à l'intérieur de la ligne
    const el = g.flatMap(m => m.el);
    el.forEach((e, j) => { const s = el[j + 1]; if (!e.lie || !e.notes.length) return; for (const n of e.notes) { const sens = e.haut ? 1 : -1, yy = (ligneSeule ? 20 : y(n.d)) + 7 * sens, x1 = e.x + 9, x2 = s ? s.x + 3 : fin; d += `<path d="M${r(x1)} ${r(yy)}Q${r((x1 + x2) / 2)} ${r(yy + 9 * sens)} ${r(x2)} ${r(yy)}Q${r((x1 + x2) / 2)} ${r(yy + 6.4 * sens)} ${r(x1)} ${r(yy)}"/>`; creux = Math.max(creux, yy + 8); } });
    if (o.txt || o.noms) { creux += 15; for (const e of el) { const t = o.txt?.[e.i]; if (t) d += `<text x="${r(e.x + 6)}" y="${r(creux)}" text-anchor="middle">${t}</text>`; } creux += 5; }
    Y += -haut + 4; out += `<g transform="translate(0 ${r(Y)})">${d}</g>`; Y += creux + 8; hauteur = Y;
  });
  return `<svg class="portee" viewBox="-3 0 ${r(W + 6)} ${r(hauteur)}" style="max-width:${Math.round((W + 6) * (o.zoom || (W < 200 ? 2.1 : 1.6)))}px" role="img" aria-label="${o.titre || { sol: 'Portée en clé de sol', fa: 'Portée en clé de fa', rythme: 'Ligne de rythme' }[cle]}">${out}</svg>`;
  function reprise(xx, g2) { return `<path d="M${r(xx - 2)} 0h3v40h-3z"/>` + L(xx + 4, 0, xx + 4, 40, 1.6) + points(xx + 9.5); }
  function points(xx) { return `<circle cx="${r(xx)}" cy="15" r="2"/><circle cx="${r(xx)}" cy="25" r="2"/>`; }
}

function dessinerMesure(m, y, unBeam, o, ligne) {
  let d = '', haut = 0, creux = 0; const corps = new Map(), groupes = [];
  // Ligatures : croches et doubles voisines d'une même pulsation
  let g = null; for (const e of m.el) { const c = Math.floor(e.tm / unBeam + 1e-6), lig = !e.silence && 'cd'.includes(e.f); if (lig && g && g.c === c) g.l.push(e); else { g = lig ? { c, l: [e] } : null; if (g) groupes.push(g); } }
  const yy = n => (ligne ? 20 : y(n.d));
  const sens = l => { if (ligne) return true; const t = l.flatMap(e => e.notes.map(n => 20 - y(n.d))), a = Math.max(...t), b = Math.min(...t); return Math.abs(a) < Math.abs(b) || (Math.abs(a) === Math.abs(b) && a < 0); }; // vrai : hampe vers le haut
  for (const e of m.el) {
    let s = '';
    if (e.silence) { s = S({ r: 'pr', b: 'pb', n: 'pn', c: 'pc', d: 'pd' }[e.f], e.x, e.f === 'r' && !ligne ? 10 : 20); if (e.pt) s += S('point', e.x + 13, 15); corps.set(e, s); continue; }
    e.haut = sens([e]);
    for (const [j, n] of e.notes.entries()) {
      const Yn = yy(n), dec = j && n.d - e.notes[j - 1].d === 1 && !e.notes[j - 1].dec ? TETE - 1 : 0; n.dec = dec;
      if (!ligne) { for (let q = 50; q <= Yn; q += 10) s += L(e.x - 4, q, e.x + (e.f === 'r' ? 21 : 16), q, 1.7); for (let q = -10; q >= Yn; q -= 10) s += L(e.x - 4, q, e.x + (e.f === 'r' ? 21 : 16), q, 1.7); }
      s += S(e.f === 'r' ? 'ronde' : e.f === 'b' ? 'blanche' : 'noire', e.x + dec, Yn);
      if (n.a != null) s += e.notes.filter(z => z.a != null).indexOf(n) % 2 ? alter(n.a, e.x - 21, Yn) : alter(n.a, e.x - 11.5, Yn);
      if (e.pt) s += S('point', e.x + (e.f === 'r' ? 20 : 15) + (dec ? 11 : 0), Yn % 10 ? Yn : Yn - 5);
      haut = Math.min(haut, Yn - 8); creux = Math.max(creux, Yn + 8);
    }
    corps.set(e, s);
  }
  const hampe = e => { const a = e.notes.map(yy); return e.haut ? { x: e.x + TETE - .7, de: Math.max(...a) - 1.7, bout: Math.min(...a) - 35 } : { x: e.x + .7, de: Math.min(...a) + 1.7, bout: Math.max(...a) + 35 }; };
  const enGroupe = new Set();
  for (const { l } of groupes) {
    if (l.length < 2) continue; const h = sens(l); l.forEach(e => { e.haut = h; enGroupe.add(e); });
    const H = l.map(hampe), s = h ? -1 : 1, n = H.length - 1, dx = H[n].x - H[0].x, p = Math.max(-9, Math.min(9, (H[n].bout - H[0].bout) * .5)) / dx;
    let b = H[0].bout; H.forEach(q => { const v = q.bout - s * 6 - p * (q.x - H[0].x); b = h ? Math.min(b, v) : Math.max(b, v); });
    const Yb = xx => b + p * (xx - H[0].x), barre = (x1, x2, k) => { const dy = -s * k * 7.5, e2 = -s * 5; return `<path d="M${r(x1)} ${r(Yb(x1) + dy)}L${r(x2)} ${r(Yb(x2) + dy)}V${r(Yb(x2) + dy + e2)}L${r(x1)} ${r(Yb(x1) + dy + e2)}Z"/>`; };
    let t = barre(H[0].x - .6, H[n].x + .6, 0);
    l.forEach((e, j) => { corps.set(e, corps.get(e) + L(H[j].x, H[j].de, H[j].x, Yb(H[j].x), 1.3)); if (e.f === 'd') { if (l[j + 1]?.f === 'd') t += barre(H[j].x - .6, H[j + 1].x + .6, 1); else if (l[j - 1]?.f !== 'd') t += j ? barre(H[j].x - 9, H[j].x + .6, 1) : barre(H[j].x - .6, H[j].x + 9, 1); } haut = Math.min(haut, Yb(H[j].x) - 2); creux = Math.max(creux, Yb(H[j].x) + 2); });
    if (l.length === 3 && l.every(e => e.tri)) { const xm = (H[0].x + H[n].x) / 2, yt = Yb(xm) + (h ? -5 : 15); t += `<text class="tri" x="${r(xm)}" y="${r(yt)}" text-anchor="middle">3</text>`; haut = Math.min(haut, yt - 12); creux = Math.max(creux, yt + 3); }
    d += t;
  }
  for (const e of m.el) {
    let s = corps.get(e);
    if (!e.silence && e.f !== 'r' && !enGroupe.has(e)) {
      const q = hampe(e); if (!ligne) q.bout = e.haut ? Math.min(q.bout, 20) : Math.max(q.bout, 20);
      s += L(q.x, q.de, q.x, q.bout, 1.3); if ('cd'.includes(e.f)) s += S({ c: 'croche', d: 'double' }[e.f] + (e.haut ? '' : '_'), q.x - .6, q.bout);
      haut = Math.min(haut, q.bout - 2); creux = Math.max(creux, q.bout + 2);
    }
    d += `<g class="no ${o.marque?.[e.i] || ''}" data-i="${e.i}">${s}</g>`;
  }
  return { d, haut, creux };
}
function alter(a, x, y) { return S({ 1: 'd', '-1': 'b', 0: 'n' }[a] || 'n', x, y, 'alt'); }
/** Dessin isolé d'un signe (leçons, lexique). */
export const signe = (k, t = 34) => { const [w] = SIGNES[k]; return `<svg class="signe" viewBox="${-2} -42 ${w + 4} 70" height="${t}" aria-hidden="true"><path d="${SIGNES[k][1]}"/></svg>`; };
