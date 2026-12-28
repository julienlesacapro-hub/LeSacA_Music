// Théorie musicale : notes, intervalles, armures, rythmes. Aucune dépendance au navigateur.
// Une note s'écrit 'F#4' (lettre, altération, octave) ; C4 est le do central (« do 3 » dans l'usage français).
export const LETTRES = 'CDEFGAB', NOMS = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], DEMI = [0, 2, 4, 5, 7, 9, 11];
const ALT = { '': 0, '#': 1, b: -1, '##': 2, bb: -2 }, SIGNE = { 0: '', 1: '#', '-1': 'b', 2: '##', '-2': 'bb' };
const ALTNOM = { 0: '', 1: ' dièse', '-1': ' bémol', 2: ' double dièse', '-2': ' double bémol' };
export const NOTATION = { lettres: false };
export function lire(s) { const m = /^([A-G])(##|bb|#|b)?(\d)$/.exec(s); if (!m) throw new Error('note : ' + s); return { p: LETTRES.indexOf(m[1]), a: ALT[m[2] || ''], o: +m[3] }; }
export const ecrire = n => LETTRES[n.p] + SIGNE[n.a] + n.o;
const N = x => (typeof x === 'string' ? lire(x) : x);
export const midi = x => { const n = N(x); return 12 * (n.o + 1) + DEMI[n.p] + n.a; };
export const diat = x => { const n = N(x); return n.o * 7 + n.p; };
export const deDiat = (d, a = 0) => ({ p: ((d % 7) + 7) % 7, o: Math.floor(d / 7), a });
export const frequence = (m, la = 440) => la * 2 ** ((m - 69) / 12);
/** Nom français d'une note, sans octave ; ajoute la lettre anglo-saxonne si le réglage le demande. */
export function nom(x, lettres = NOTATION.lettres) { const n = N(x); return NOMS[n.p] + ALTNOM[n.a] + (lettres ? ` (${lettre(n)})` : ''); }
export const lettre = x => { const n = N(x); return LETTRES[n.p] + { 0: '', 1: '♯', '-1': '♭', 2: '𝄪', '-2': '𝄫' }[n.a]; };
const DIESES = ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'], BEMOLS = ['do', 'ré♭', 'ré', 'mi♭', 'mi', 'fa', 'sol♭', 'sol', 'la♭', 'la', 'si♭', 'si'];
export const nomMidi = (m, bemol) => (bemol ? BEMOLS : DIESES)[((m % 12) + 12) % 12];

/* Intervalles : deg = nombre de degrés d'écart (0 = unisson), demi = nombre de demi-tons. */
export const INTERVALLES = ['unisson', 'seconde', 'tierce', 'quarte', 'quinte', 'sixte', 'septième', 'octave'];
export const parfait = deg => [0, 3, 4].includes(deg % 7);
export function qualite(deg, demi) {
  const d = demi - (12 * Math.floor(deg / 7) + DEMI[deg % 7]);
  return parfait(deg) ? { 0: 'juste', 1: 'augmentée', '-1': 'diminuée' }[d] : { 0: 'majeure', '-1': 'mineure', '-2': 'diminuée', 1: 'augmentée' }[d];
}
export const ecart = (a, b) => ({ deg: Math.abs(diat(b) - diat(a)), demi: diat(b) === diat(a) ? Math.abs(midi(b) - midi(a)) : Math.sign(diat(b) - diat(a)) * (midi(b) - midi(a)) });
export function nomIntervalle(a, b) { const { deg, demi } = ecart(a, b); const q = qualite(deg, demi); return INTERVALLES[deg] + (q ? ' ' + (deg === 0 ? q.replace('ée', 'é') : q) : ''); }
/** Note située deg degrés et demi demi-tons plus haut (ou plus bas si négatifs), bien orthographiée. */
export function transposer(x, deg, demi) { const n = N(x), r = deDiat(diat(n) + deg); r.a = midi(n) + demi - midi(r); return ecrire(r); }

/* Gammes et armures : n > 0 dièses, n < 0 bémols. */
export const ORDRE = [3, 0, 4, 1, 5, 2, 6]; // fa do sol ré la mi si
export const alteration = (n, p) => (n > 0 && ORDRE.indexOf(p) < n ? 1 : n < 0 && ORDRE.indexOf(p) >= 7 + n ? -1 : 0);
export const tonique = (n, mineur) => { const p = (((n * 4 + (mineur ? 5 : 0)) % 7) + 7) % 7; return { p, a: alteration(n, p) }; };
export const nomTon = (n, mineur) => { const t = tonique(n, mineur); return `${NOMS[t.p]}${ALTNOM[t.a]} ${mineur ? 'mineur' : 'majeur'}`; };
export const MAJEURE = [0, 2, 4, 5, 7, 9, 11, 12], MINEURES = { naturelle: [0, 2, 3, 5, 7, 8, 10, 12], harmonique: [0, 2, 3, 5, 7, 8, 11, 12], melodique: [0, 2, 3, 5, 7, 9, 11, 12] };
export const gamme = (depart, pas) => pas.map((d, i) => transposer(depart, i, d));
export const ACCORDS = { majeur: [[0, 0], [2, 4], [4, 7]], mineur: [[0, 0], [2, 3], [4, 7]], 'diminué': [[0, 0], [2, 3], [4, 6]], 'augmenté': [[0, 0], [2, 4], [4, 8]] };
export const accord = (racine, type) => ACCORDS[type].map(([d, s]) => transposer(racine, d, s));

/* Rythme : la noire vaut 12 unités, ce qui rend entiers la double (3) et le triolet de croches (4). */
export const UNITE = 12, VALEURS = { r: 48, b: 24, n: 12, c: 6, d: 3 };
export const FIGURES = { r: 'ronde', b: 'blanche', n: 'noire', c: 'croche', d: 'double croche' }, SILENCES = { r: 'pause', b: 'demi-pause', n: 'soupir', c: 'demi-soupir', d: 'quart de soupir' };
export const temps = d => { const m = /^([rbncd])(\.?)(t?)$/.exec(d); if (!m) throw new Error('durée : ' + d); return VALEURS[m[1]] * (m[2] ? 1.5 : 1) * (m[3] ? 2 / 3 : 1); };
/** Suite musicale : 'C4:n E4+G4:b. r:c x:n | …'. x = son sans hauteur, ~ en fin = liaison, | |: :| || = barres. */
export function suite(s) {
  let t = 0;
  return s.trim().split(/\s+/).map(j => {
    if (/^[|:]+$/.test(j)) return { barre: j, t };
    const m = /^([^:]+):([rbncd]\.?t?)(~?)$/.exec(j); if (!m) throw new Error('suite : ' + j);
    const e = { n: m[1] === 'r' || m[1] === 'x' ? [] : m[1].split('+'), silence: m[1] === 'r', frappe: m[1] === 'x', d: m[2], lie: !!m[3], dur: temps(m[2]), t };
    e.n.forEach(lire); t += e.dur; return e;
  });
}
export const longueur = m => { const [a, b] = m.split('/').map(Number); return a * 48 / b; };
/** Unité de pulsation : la noire, ou la noire pointée dans les mesures composées (6/8, 9/8, 12/8). */
export const pulsation = m => { const [a, b] = (m || '4/4').split('/').map(Number); return b === 8 && a % 3 === 0 && a > 3 ? 18 : 48 / b; };
/** Attaques réelles d'une suite : les silences et les notes liées à la précédente n'en produisent pas. */
export function attaques(s) { const r = []; let liee = false; for (const e of typeof s === 'string' ? suite(s) : s) { if (e.barre) continue; if (!e.silence && !liee) r.push(e.t); liee = e.lie; } return r; }
/** Découpe une suite en mesures. */
export function mesures(s) { const r = [[]]; for (const e of typeof s === 'string' ? suite(s) : s) if (e.barre) { if (r.at(-1).length) r.push([]); } else r.at(-1).push(e); return r.filter(m => m.length); }

/* Guitare : son réel des cordes à vide, de la plus aiguë (corde 1) à la plus grave (corde 6). La portée note une octave plus haut. */
export const CORDES = [64, 59, 55, 50, 45, 40], NOMCORDES = ['mi', 'si', 'sol', 'ré', 'la', 'mi'];
export const surManche = (m, cases = 4) => CORDES.flatMap((v, i) => (m - v >= 0 && m - v <= cases ? [[i + 1, m - v]] : []));
