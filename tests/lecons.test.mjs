import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as N from '../js/noyau.js'; import { LECONS } from '../js/donnees/lecons.js'; import { LEXIQUE } from '../js/donnees/lexique.js'; import { PIECES } from '../js/donnees/pieces.js'; import { TYPES, generer } from '../js/exercices.js'; import { portee } from '../js/portee.js'; import { midiDiagramme } from '../js/instruments.js'; import { SIGNES } from '../vendor/gravure/signes.js';
const R = new URL('..', import.meta.url).pathname, app = fs.readFileSync(R + 'js/app.js', 'utf8');
const pleines = (s, m, ou) => N.mesures(s).forEach((x, i) => assert.equal(x.reduce((a, e) => a + e.dur, 0), N.longueur(m), `${ou}, mesure ${i + 1}`));
const ecran = h => LECONS.some(l => 'lecon-' + l.id === h) || PIECES.some(p => 'piece-' + p.id === h) || new RegExp(`\\b${h}: \\[`).test(app);
test('leçons : portées, réponses, exercices et liens valides', () => {
  assert.equal(new Set(LECONS.map(l => l.id)).size, LECONS.length);
  for (const l of LECONS) l.e.forEach((x, i) => {
    const ou = `${l.id} étape ${i + 1}`; if (x.ex) { assert.ok(TYPES[x.ex], ou); generer(x.ex, x.g); assert.ok(x.g % 10 >= 1 && x.g % 10 <= 3, ou); return; }
    assert.ok(x.t || x.q, ou); if (x.q) assert.ok(x.e && (x.choix ? x.r >= 0 && x.r < x.choix.length : x.cible), ou);
    if (x.p) { const sv = portee(x.p), n = N.suite(x.p.s).filter(e => !e.barre); assert.ok(!/NaN|undefined/.test(sv), ou); if (x.p.mesure) pleines(x.p.s, x.p.mesure, ou); if (x.p.txt) { assert.ok(x.p.txt.length <= n.length, ou); // les noms écrits sous les notes sont les bons
      n.forEach((e, j) => { const m = /^(do|ré|mi|fa|sol|la|si)( dièse| bémol|♯)?$/.exec(x.p.txt[j] || ''); if (m && e.n.length) assert.equal(N.nom(e.n[0]).replace(' dièse', '♯'), m[0].replace(' dièse', '♯'), ou); }); } }
    for (const [m, t] of Object.entries(x.cl?.marque || {})) if (/^(do|ré|mi|fa|sol|la|si)♯?$/.test(t)) assert.equal(N.nomMidi(+m), t, ou);
    for (const [c, t] of Object.entries(x.gt?.marque || {})) if (/^(do|ré|mi|fa|sol|la|si)$/.test(t)) { const [k, f] = c.split('-').map(Number); assert.equal(N.nomMidi(N.CORDES[k - 1] + f), t, ou); }
    const k = x.k || {}; if (k.int) assert.equal(N.nomIntervalle(k.int[0], k.int[1]), k.int[2], ou); if (k.ton) assert.equal(N.nomTon(k.ton[0], k.ton[2]), k.ton[1], ou);
    const txt = (x.t || '') + (x.e || ''); for (const [, h] of txt.matchAll(/\[\[([^|]+)\|/g)) assert.ok(ecran(h), `${ou} : ${h}`); for (const [, s] of txt.matchAll(/\{(\w+)\}/g)) assert.ok(SIGNES[s], ou + s); assert.equal((txt.match(/\*\*/g) || []).length % 2, 0, ou);
  });
});
test('diagrammes d’accords : les notes sont celles de l’accord annoncé', () => {
  const A = { C: ['C4', 'majeur'], 'C (do)': ['C4', 'majeur'], Am: ['A4', 'mineur'], 'Am (la mineur)': ['A4', 'mineur'], Em: ['E4', 'mineur'], G: ['G4', 'majeur'], D: ['D4', 'majeur'], E: ['E4', 'majeur'] };
  for (const l of LECONS) for (const x of l.e) for (const [n, p, d] of x.ac || []) { assert.ok(A[n], n); assert.equal(p.length, 6); assert.equal(d.length, 6); const veut = new Set(N.accord(...A[n]).map(y => N.midi(y) % 12)), a = new Set(midiDiagramme(p).map(m => m % 12)); assert.deepEqual([...a].sort(), [...veut].sort(), n); [...p].forEach((c, i) => assert.equal(/[1-9]/.test(c), d[i] !== '0', n)); }
});
test('degrés de la gamme de do', () => { const x = LECONS.find(l => l.id === 'degres').e[0], t = ['majeur', 'mineur', 'mineur', 'majeur', 'majeur', 'mineur', 'diminué']; N.suite(x.p.s).forEach((e, i) => assert.deepEqual(e.n, N.accord(e.n[0], t[i]))); });
test('mélodies : mesures pleines, jouables au clavier et sur le manche', () => { for (const p of PIECES) { pleines(p.s, p.mesure, p.id); assert.ok(!/NaN|undefined/.test(portee(p))); if (p.cle !== 'fa') for (const e of N.suite(p.s)) for (const n of e.n || []) assert.ok(N.surManche(N.midi(n) - 12).length, p.id + n); } });
test('lexique : liens, ordre et doublons', () => { assert.deepEqual(LEXIQUE.filter(x => x[2] && !LECONS.some(l => l.id === x[2])), []); assert.equal(new Set(LEXIQUE.map(x => x[0])).size, LEXIQUE.length); const n = LEXIQUE.map(x => x[0]); assert.deepEqual(n, [...n].sort((a, b) => a.localeCompare(b, 'fr'))); });
