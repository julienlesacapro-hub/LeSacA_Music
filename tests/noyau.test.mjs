import test from 'node:test'; import assert from 'node:assert/strict';
import * as N from '../js/noyau.js'; import { TYPES, generer, rythmeAFrapper } from '../js/exercices.js'; import { portee } from '../js/portee.js'; import { juger } from '../js/frappe.js'; import { hauteur, versMidi, ecartClasse } from '../js/ecoute.js';
test('notes et intervalles', () => {
  assert.equal(N.midi('A4'), 69); assert.equal(N.midi('C4'), 60); assert.equal(N.frequence(69), 440); assert.equal(N.nom('F#4'), 'fa dièse');
  for (const [a, b, n] of [['C4', 'E4', 'tierce majeure'], ['D4', 'F4', 'tierce mineure'], ['F4', 'B4', 'quarte augmentée'], ['B3', 'F4', 'quinte diminuée'], ['C4', 'C5', 'octave juste'], ['E4', 'C5', 'sixte mineure'], ['C5', 'G4', 'quarte juste'], ['C4', 'C4', 'unisson juste']]) assert.equal(N.nomIntervalle(a, b), n);
  assert.equal(N.transposer('E4', 2, 4), 'G#4'); assert.equal(N.transposer('Bb4', 1, 2), 'C5');
});
test('gammes, armures et accords', () => {
  assert.deepEqual(N.gamme('G4', N.MAJEURE), ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5']); assert.deepEqual(N.gamme('A4', N.MINEURES.harmonique).slice(5, 7), ['F5', 'G#5']);
  assert.deepEqual([-7, -3, -2, -1, 0, 1, 2, 3, 7].map(n => N.nomTon(n)), ['do bémol majeur', 'mi bémol majeur', 'si bémol majeur', 'fa majeur', 'do majeur', 'sol majeur', 'ré majeur', 'la majeur', 'do dièse majeur']);
  assert.equal(N.nomTon(0, true), 'la mineur'); assert.equal(N.nomTon(-3, true), 'do mineur'); assert.equal(N.nomTon(3, true), 'fa dièse mineur');
  for (let n = -7; n <= 7; n++) { const t = N.tonique(n), g = N.gamme(N.ecrire({ ...t, o: 4 }), N.MAJEURE); for (const x of g) { const k = N.lire(x); assert.equal(k.a, N.alteration(n, k.p), `${n} ${x}`); } }
  assert.deepEqual(N.accord('D4', 'majeur'), ['D4', 'F#4', 'A4']);
});
test('durées', () => { assert.equal(N.temps('n.'), 18); assert.equal(N.temps('ct') * 3, 12); assert.equal(N.longueur('6/8'), 36); assert.equal(N.pulsation('6/8'), 18); assert.equal(N.pulsation('3/4'), 12); assert.deepEqual(N.attaques('C4:n~ C4:n r:n D4:n'), [0, 36]); });
test('guitare : cordes et notes', () => { assert.deepEqual(N.CORDES.map(m => N.nomMidi(m)), N.NOMCORDES); assert.deepEqual(N.surManche(59), [[2, 0], [3, 4]]); });
test('exercices : 400 tirages par type et niveau, valides et reproductibles', () => {
  for (const t of Object.keys(TYPES)) for (const niv of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const g = i * 10 + niv, e = generer(t, g), w = `${t} ${g}`; assert.deepEqual(generer(t, g), e, w); assert.ok(e.q && e.e, w); assert.ok(!/undefined|NaN/.test(JSON.stringify(e)), w + JSON.stringify(e));
    if (e.choix) { assert.equal(new Set(e.choix).size, e.choix.length, w + ' doublon ' + e.choix); assert.ok(e.r >= 0 && e.r < e.choix.length, w); }
    if (e.choixP) { assert.ok(e.choixP[e.r]); assert.equal(e.choixP[e.r].s.replace(' |', ''), e.s.s, w); assert.equal(new Set(e.choixP.map(p => N.attaques(p.s).join() + (t === 'dictee' ? p.s : ''))).size, 3, w); }
    for (const p of [e.p, e.apres, ...(e.choixP || [])]) if (p) assert.ok(!/NaN|undefined/.test(portee(p)), w);
    if (e.clavier) assert.ok(e.cible >= e.clavier.de && e.cible <= e.clavier.a, w); if (e.manche) assert.ok(N.surManche(e.cible, e.manche.cases).length, w);
    if (t === 'mesure') assert.equal(N.suite(e.p.s).filter(x => !x.barre).reduce((a, x) => a + x.dur, 0), N.longueur(e.choix[e.r]), w);
    if (t === 'intervalles') { const [a, b] = N.suite(e.p.s).map(x => x.n[0]); assert.ok(N.nomIntervalle(a, b).startsWith(e.choix[e.r]), w); }
  }
});
test('rythmes à frapper : mesures pleines', () => { for (const niv of [1, 2, 3]) for (let g = 0; g < 300; g++) { const r = rythmeAFrapper(niv, g); for (const m of N.mesures(r.s)) assert.equal(m.reduce((a, e) => a + e.dur, 0), N.longueur(r.mesure)); assert.ok(N.attaques(r.s).length > 1); } });
test('frappe : retard constant toléré, erreurs repérées', () => {
  const a = [0, .5, 1, 1.25, 1.5, 2]; assert.ok(juger(a, a.map(x => x + .09), .5).reussi); assert.ok(Math.abs(juger(a, a.map(x => x + .09), .5).retard - .09) < 1e-9);
  const r = juger(a, [0, .5, 1.12, 1.25, 1.5], .5); assert.equal(r.notes[2], 'tard'); assert.equal(r.notes[5], 'manque'); assert.ok(!r.reussi); assert.ok(!juger(a, [], .5).reussi); assert.equal(juger(a, [...a, .75, 1.75], .5).trop, 2); assert.ok(!juger(a, a.map((x, i) => i * .4), .5).reussi);
});
test('écoute : hauteur mesurée à moins de 5 centièmes, du mi grave de la guitare au do aigu', () => {
  for (const sr of [44100, 48000]) for (const m of [40, 45, 50, 55, 59, 64, 69, 76, 84]) { const f = N.frequence(m), x = new Float32Array(4096); for (let i = 0; i < x.length; i++) x[i] = .2 * Math.sin(2 * Math.PI * f * i / sr) + .15 * Math.sin(4 * Math.PI * f * i / sr) + .1 * Math.sin(6 * Math.PI * f * i / sr); const h = hauteur(x, sr); assert.ok(h.f && Math.abs(versMidi(h.f) - m) < .05, `${m} ${h.f} ${f}`); }
  assert.equal(hauteur(new Float32Array(4096), 48000).f, null); const b = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(i * i * 12.9898) * .3); assert.equal(hauteur(b, 48000).f, null);
  assert.ok(Math.abs(ecartClasse(48.1, 60) - 10) < 1e-6); assert.ok(Math.abs(ecartClasse(59.9, 72) + 10) < 1e-6);
});
