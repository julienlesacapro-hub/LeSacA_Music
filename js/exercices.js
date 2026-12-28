// Exercices reproductibles : generer(type, g) rend toujours le même énoncé. Le dernier chiffre de g est le niveau (1 à 3).
import { NOMS, FIGURES, SILENCES, INTERVALLES, midi, diat, deDiat, ecrire, lire, nom, transposer, nomIntervalle, qualite, accord, nomTon, temps, longueur, surManche } from './noyau.js';
export const FAMILLES = { lire: 'Lire', rythme: 'Rythme', ecouter: 'Écouter', jouer: 'Vers l’instrument', theorie: 'Intervalles, gammes, accords' };
export const TYPES = {
  sol: { f: 'lire', nom: 'Notes en clé de sol', d: 'Nommer la note affichée.' },
  fa: { f: 'lire', nom: 'Notes en clé de fa', d: 'La clé de la main gauche du piano et de la basse.' },
  durees: { f: 'rythme', nom: 'Valeur des figures', d: 'Compter les temps et compléter une mesure.' },
  mesure: { f: 'rythme', nom: 'Trouver la mesure', d: '2/4, 3/4, 4/4 ou 6/8 ?' },
  rythme: { f: 'rythme', nom: 'Reconnaître un rythme', d: 'Écouter, puis choisir la bonne écriture.' },
  hauteur: { f: 'ecouter', nom: 'Grave ou aigu', d: 'Comparer des sons.' },
  oreille: { f: 'ecouter', nom: 'Intervalles à l’oreille', d: 'Reconnaître la distance entre deux notes.' },
  mode: { f: 'ecouter', nom: 'Accords à l’oreille', d: 'Majeur ou mineur, puis diminué et augmenté.' },
  dictee: { f: 'ecouter', nom: 'Dictée mélodique', d: 'Écouter une petite mélodie, choisir la portée.' },
  clavier: { f: 'jouer', nom: 'De la portée au piano', d: 'Toucher sur le clavier la note écrite.' },
  manche: { f: 'jouer', nom: 'De la portée à la guitare', d: 'Trouver la note écrite sur le manche.' },
  intervalles: { f: 'theorie', nom: 'Intervalles écrits', d: 'Nommer la distance entre deux notes.' },
  armures: { f: 'theorie', nom: 'Armures', d: 'Trouver la tonalité à partir de la clé.' },
  accords: { f: 'theorie', nom: 'Accords écrits', d: 'Nommer l’accord de trois sons.' },
};
export const NIVEAUX = ['', 'Débutant', 'Intermédiaire', 'Avancé'];
export const niveauDe = g => g % 10, nouvelleGraine = niv => Math.floor(Math.random() * 1e8) * 10 + niv;
function hasard(g) { let a = (g * 2654435761) >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const o = { n: k => Math.floor(f() * k), un: l => l[o.n(l.length)], mele: l => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = o.n(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; } }; return o; }
/** Réponse + leurres mélangés ; ordre : garde l'ordre d'origine des choix si vrai. */
const parmi = (h, juste, tous, k = 4) => { const l = h.mele(tous.filter(x => x !== juste)).slice(0, k - 1), c = h.mele([juste, ...l]); return { choix: c, r: c.indexOf(juste) }; };
const nat = (a, b) => { const r = []; for (let d = diat(a); d <= diat(b); d++) r.push(ecrire(deDiat(d))); return r; };
const LIGNES = { sol: ['mi', 'sol', 'si', 'ré', 'fa'], fa: ['sol', 'si', 'ré', 'fa', 'la'] }, INTER = { sol: ['fa', 'la', 'do', 'mi'], fa: ['la', 'do', 'mi', 'sol'] }, RANG = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième'];
function ou(n, cle) { const k = diat(n) - (cle === 'sol' ? 30 : 18); if (k < -1 || k > 9) return k < 0 ? 'La note est sous la portée, avec des lignes supplémentaires.' : 'La note est au-dessus de la portée, avec des lignes supplémentaires.'; if (k === -1) return 'Elle est juste sous la première ligne.'; if (k === 9) return 'Elle est posée sur la cinquième ligne.'; return k % 2 ? `Elle est dans l’interligne ${(k + 1) / 2}. Interlignes, de bas en haut : ${INTER[cle].join(', ')}.` : `Elle est sur la ${RANG[k / 2]} ligne. Lignes, de bas en haut : ${LIGNES[cle].join(', ')}.`; }
const lecture = cle => (h, niv) => {
  const l = cle === 'sol' ? [nat('C4', 'G4'), nat('C4', 'G5'), nat('A3', 'C6')] : [nat('F3', 'C4'), nat('G2', 'C4'), nat('E2', 'E4')], n = h.un(l[niv - 1]);
  return { q: 'Quelle est cette note ?', p: { cle, s: n + ':r' }, choix: NOMS, notes: true, r: lire(n).p, s: { s: n + ':b' }, e: `C’est un **${nom(n)}**. ${ou(n, cle)}` };
};
const nb = t => ({ .25: 'un quart de temps', .5: 'un demi-temps', .75: 'trois quarts de temps', 1: '1 temps', 1.5: '1 temps et demi' }[t] || `${Math.floor(t)} temps${t % 1 ? ' et demi' : ''}`);
const figure = d => (d.includes('.') ? FIGURES[d[0]] + ' pointée' : FIGURES[d[0]]);
/* Cellules rythmiques d'une pulsation (ou plus), par niveau. */
const CELL = [null, ['n', 'n', 'c c', 'b', 'S'], ['n', 'c c', 'c c', 'n. c', 'S', 'b'], ['n', 'c c', 'd d d d', 'c d d', 'd d c', 'c. d', 'z c']], CELL3 = ['c c c', 'n c', 'n.', 'c c c'];
const jeton = (d, son = 'x') => (d === 'S' ? 'r:n' : d === 'z' ? 'r:c' : `${son}:${d}`);
function remplir(h, cells, total) { for (;;) { const r = []; let t = 0; while (t < total) { const c = h.un(cells), l = c.split(' ').reduce((a, d) => a + temps(d === 'S' ? 'n' : d === 'z' ? 'c' : d), 0); if (t + l > total) { if (h.n(6) === 0) break; continue; } r.push(c); t += l; } if (t === total && r[0] !== 'S') return r.join(' ').split(' ').map(d => jeton(d)); } }
const suiteAttaques = l => { let t = 0; const r = []; for (const j of l) { const [a, d] = j.split(':'); if (a !== 'r') r.push(t); t += temps(d); } return r.join(); };
/** Rythme à frapper : deux mesures (quatre au niveau 1 n'apporteraient rien de plus). */
export function rythmeAFrapper(niv, g) { const h = hasard(g), m = niv === 1 ? h.un(['4/4', '3/4', '2/4']) : niv === 2 ? h.un(['4/4', '3/4']) : h.un(['4/4', '6/8']), n = m === '2/4' ? 4 : 2, l = [...Array(n)].map(() => remplir(h, m === '6/8' ? CELL3 : CELL[niv], longueur(m)).join(' ')); return { mesure: m, s: l.join(' | ') + ' ||' }; }
const QUAL = { 1: 'un écart d’un demi-ton', 2: 'un écart d’un ton' };
const REPERES = { 'seconde mineure': 'deux touches voisines, très serrées', 'seconde majeure': 'le début de « Frère Jacques » (do, ré)', 'tierce mineure': 'le bas d’un accord mineur', 'tierce majeure': 'le bas d’un accord majeur (do, mi)', 'quarte juste': 'le premier saut de « La Marseillaise », au milieu de « enfants »', 'quarte augmentée': 'le triton, instable', 'quinte juste': 'le premier saut de « Ah ! vous dirai-je, maman » (do, sol)', 'sixte mineure': 'une tierce majeure renversée', 'sixte majeure': 'une tierce mineure renversée', 'septième mineure': 'une octave moins un ton', 'septième majeure': 'une octave moins un demi-ton', 'octave juste': 'la même note, plus aiguë' };
const INT = { '2m': [1, 1], '2M': [1, 2], '3m': [2, 3], '3M': [2, 4], '4J': [3, 5], '4A': [3, 6], '5J': [4, 7], '6m': [5, 8], '6M': [5, 9], '7m': [6, 10], '7M': [6, 11], '8J': [7, 12] };
const nomInt = ([d, s]) => INTERVALLES[d] + ' ' + qualite(d, s);
const nomAccord = (r, t) => `${nom(r)} ${t}`;

const GEN = {
  sol: lecture('sol'), fa: lecture('fa'),
  durees(h, niv) {
    if (niv === 1 || (niv === 2 && h.n(3) === 0)) {
      const sil = h.n(3) === 0, d = h.un(niv === 1 ? ['r', 'b', 'n'] : ['r', 'b', 'n', 'c', 'b.']), v = temps(d) / 12, l = [...new Set([v, 4, 2, 1, .5, 3])], c = parmi(h, nb(v), l.map(nb));
      const s = sil && !d.includes('.'); return { q: s ? 'Quand la noire vaut un temps, combien de temps dure ce silence ?' : 'Quand la noire vaut un temps, combien de temps dure cette figure ?', p: { cle: 'rythme', s: (s ? 'r:' : 'x:') + d }, ...c, e: s ? `C’est ${d === 'c' || d === 'n' ? 'un' : 'une'} **${SILENCES[d]}** : ${nb(v)} de silence, comme la ${FIGURES[d]}.` : `C’est une **${figure(d)}** : elle dure ${nb(v)}.` };
    }
    if (niv === 2) {
      for (;;) { const l = [0, 0, 0].map(() => h.un(['b', 'n', 'n.', 'c', 'b.', 'n'])), v = l.reduce((a, d) => a + temps(d), 0) / 12; if (v % 1) continue; const c = parmi(h, nb(v), [2, 3, 4, 5, 6].map(nb)); return { q: 'Combien de temps durent ces figures, mises bout à bout ?', p: { cle: 'rythme', lig: 12, s: l.map(d => 'x:' + d).join(' ') }, ...c, e: `${l.map(d => `${figure(d)} (${nb(temps(d) / 12)})`).join(', ')} : au total **${nb(v)}**.` }; }
    }
    for (;;) { // compléter la mesure
      const m = h.un(['4/4', '3/4', '4/4', '2/4']), l = remplir(h, ['n', 'c c', 'c. d', 'n. c', 'd d d d', 'b'], longueur(m)), k = h.n(l.length), d = l[k].split(':')[1]; if (l.length < 2 || l[k][0] === 'r') continue;
      const reste = l.map((x, i) => (i === k ? 'r:MANQUE' : x)), av = reste.slice(0, k), ap = reste.slice(k + 1), c = parmi(h, d, ['b', 'n', 'c', 'n.', 'd', 'c.']);
      const t = [...av, ...ap].reduce((a, x) => a + temps(x.split(':')[1]), 0) / 12;
      return { q: `Il manque une seule figure pour remplir cette mesure à ${m}. Laquelle ?`, p: { cle: 'rythme', mesure: m, s: [...av, ...ap].join(' ') + ' |' }, choix: c.choix.map(figure), r: c.r, e: `Les figures présentes totalisent ${nb2(t)}. La mesure à ${m} en contient ${longueur(m) / 12} : il manque ${nb(temps(d) / 12)}, soit une **${figure(d)}**.` };
    }
  },
  mesure(h, niv) {
    const c = ['2/4', '3/4', '4/4', ...(niv === 3 ? ['6/8'] : [])], m = h.un(c); let l;
    // 3/4 et 6/8 ont la même durée totale : on impose des croches, dont le groupement tranche.
    for (;;) { l = remplir(h, m === '6/8' ? CELL3 : CELL[Math.min(niv, 2)].filter(x => x !== 'S'), longueur(m)); const s = l.join(' '); if (niv < 3 || m === '2/4' || m === '4/4') break; if (m === '6/8' ? s.includes('x:c x:c x:c') : /x:c x:c/.test(s) && !s.includes('.')) break; }
    const t = longueur(m) / 12;
    return { q: 'Quel chiffrage convient à cette mesure ?', p: { cle: 'rythme', lig: m === '6/8' ? 18 : 12, s: l.join(' ') + ' |' }, choix: c, r: c.indexOf(m), s: { s: l.join(' '), mesure: m, clics: true, bpm: m === '6/8' ? 56 : 84 }, e: m === '6/8' ? 'La mesure contient six croches, groupées **par trois** : c’est du **6/8**, qui se bat à deux temps ternaires. En 3/4, les croches seraient groupées par deux.' : `La mesure dure ${t} noires : c’est du **${m}**.${niv === 3 && m === '3/4' ? ' Les croches vont par deux ; par trois, ce serait du 6/8.' : ''}` };
  },
  rythme(h, niv) {
    const m = niv === 1 ? h.un(['2/4', '3/4']) : h.un(['3/4', '4/4']), v = [], vus = new Set(); while (v.length < 3) { const l = remplir(h, CELL[niv].filter(c => c !== 'b' || niv === 1), longueur(m)), k = suiteAttaques(l); if (!vus.has(k)) { vus.add(k); v.push(l.join(' ')); } }
    const r = h.n(3), s = v[r]; return { q: 'Écoute, puis choisis le rythme joué. Une mesure de clics donne la pulsation.', ecoute: true, s: { s, mesure: m, bpm: niv === 3 ? 60 : 72, clics: true, decompte: 1 }, choixP: v.map(x => ({ cle: 'rythme', mesure: m, s: x + ' |' })), r, e: 'Pour vérifier, frappe la pulsation du pied et relis le rythme en le chantant sur « ta ».' };
  },
  hauteur(h, niv) {
    if (niv === 3) { const b = 55 + h.n(14), l = h.mele([0, 1 + h.n(3), 4 + h.n(2)]).map(x => b + x), r = l.indexOf(Math.max(...l)); return { q: 'Trois sons se suivent. Lequel est le plus aigu ?', ecoute: true, midis: l, choix: ['Le premier', 'Le deuxième', 'Le troisième'], r, e: `Le plus aigu est **le ${['premier', 'deuxième', 'troisième'][r]}**. Fredonne chaque son : tu sens la voix monter ou descendre.` }; }
    const a = 57 + h.n(12), k = niv === 1 ? h.un([-12, -9, -7, -5, 5, 7, 9, 12]) : h.un([-3, -2, -1, 0, 1, 2, 3]), r = k > 0 ? 0 : k < 0 ? 1 : 2;
    return { q: 'Deux sons se suivent. Le second est…', ecoute: true, midis: [a, a + k], choix: ['plus aigu', 'plus grave', ...(niv === 2 ? ['identique'] : [])], r, e: k ? `Le second son est **plus ${k > 0 ? 'aigu' : 'grave'}**${Math.abs(k) < 3 ? ` : ${QUAL[Math.abs(k)]}` : ''}.` : 'Les deux sons sont **identiques** : on parle d’unisson.' };
  },
  oreille(h, niv) {
    const l = niv === 1 ? ['2M', '5J', '8J'] : niv === 2 ? ['2M', '3m', '3M', '4J', '5J', '8J'] : Object.keys(INT), k = h.un(l), a = h.un(nat('C4', 'A4')), b = transposer(a, ...INT[k]), c = niv === 1 ? { choix: l.map(x => nomInt(INT[x])), r: l.indexOf(k) } : parmi(h, nomInt(INT[k]), l.map(x => nomInt(INT[x])));
    const desc = niv === 3 && h.n(3) === 0, s = desc ? `${b}:b ${a}:b` : `${a}:b ${b}:b`;
    return { q: 'Quel intervalle entends-tu ?', ecoute: true, s: { s, bpm: 96 }, ...c, apres: { s: s.replaceAll(':b', ':r') }, e: `C’est une **${nomInt(INT[k])}**${desc ? ' descendante' : ''}, de ${nom(desc ? b : a)} à ${nom(desc ? a : b)}. Repère : ${REPERES[nomInt(INT[k])]}.` };
  },
  mode(h, niv) {
    const l = ['majeur', 'mineur', 'diminué', 'augmenté'].slice(0, niv + 1), t = h.un(l), r = h.un(nat('C4', 'A4')), a = accord(r, t), s = `${a.join(':n ')}:n ${a.join('+')}:b.`;
    return { q: 'Quel accord entends-tu ?', ecoute: true, s: { s, bpm: 88 }, choix: l, r: l.indexOf(t), apres: { s: a.join('+') + ':r' }, e: `C’est un accord **${t}** : ${a.map(x => nom(x)).join(', ')}. ${{ majeur: 'Sa première tierce est majeure (deux tons).', mineur: 'Sa première tierce est mineure (un ton et demi).', 'diminué': 'Deux tierces mineures superposées : il paraît serré et instable.', 'augmenté': 'Deux tierces majeures superposées : il paraît suspendu.' }[t]}` };
  },
  dictee(h, niv) {
    const g = nat('C4', 'C5'), nN = [4, 5, 6][niv - 1], faire = () => { let i = h.un([0, 2, 4]); const l = [i]; while (l.length < nN) { const p = niv === 1 ? h.un([-1, 1]) : niv === 2 ? h.un([-1, 1, 1, -1, 2, -2]) : h.un([-1, 1, 2, -2, 3, -3, 4]); if (i + p >= 0 && i + p < 8) { i += p; l.push(i); } } return l; };
    const base = faire(), v = [base], vus = new Set([base.join()]); while (v.length < 3) { const x = [...base], k = 1 + h.n(nN - 1); x[k] = Math.max(0, Math.min(7, x[k] + h.un(niv === 1 ? [-2, 2] : [-1, 1, -2, 2]))); if (h.n(2)) { const j = 1 + h.n(nN - 1); x[j] = Math.max(0, Math.min(7, x[j] + h.un([-1, 1]))); } if (!vus.has(x.join())) { vus.add(x.join()); v.push(x); } }
    const o = h.mele([0, 1, 2]), r = o.indexOf(0), s = x => x.map((i, k) => `${g[i]}:${k === nN - 1 ? 'b' : 'n'}`).join(' ');
    return { q: `Écoute la mélodie, puis choisis la bonne portée. Elle commence sur ${nom(g[base[0]])}.`, ecoute: true, s: { s: s(base), bpm: 76 }, choixP: o.map(i => ({ s: s(v[i]) })), r, e: `La mélodie est : **${base.map(i => nom(g[i])).join(', ')}**. Compare les portées note à note : où la ligne monte-t-elle, où descend-elle ?` };
  },
  clavier(h, niv) {
    const cle = niv === 3 && h.n(2) ? 'fa' : 'sol', [a, b, de, fin] = cle === 'fa' ? ['C3', 'E4', 48, 64] : niv === 1 ? ['C4', 'C5', 60, 72] : ['C4', 'E5', 60, 76]; let n = h.un(nat(a, b));
    if (niv === 3 && h.n(3)) { const x = lire(n), al = h.un([1, -1]); if (!(al > 0 && [2, 6].includes(x.p)) && !(al < 0 && [0, 3].includes(x.p))) n = ecrire({ ...x, a: al }); }
    return { q: 'Touche cette note sur le clavier.', p: { cle, s: n + ':r' }, clavier: { de, a: fin }, cible: midi(n), s: { s: n + ':b' }, e: `C’est un **${nom(n)}**. ${lire(n).a ? 'Les touches noires sont les dièses et les bémols. ' : ''}Repère : le do est à gauche de chaque groupe de deux touches noires.` };
  },
  manche(h, niv) {
    let n = h.un(niv === 1 ? nat('B4', 'G5') : nat('E3', 'G5')); if (niv === 3 && h.n(3)) { const x = lire(n); if (![2, 6].includes(x.p)) n = ecrire({ ...x, a: 1 }); }
    const m = midi(n) - 12, l = surManche(m), t = ([c, f]) => `corde ${c}, ${f ? 'case ' + f : 'à vide'}`;
    return { q: 'Trouve cette note sur le manche.', p: { s: n + ':r' }, manche: { cases: 4 }, cible: m, s: { s: n + ':b', decale: -12, timbre: 'guitare' }, e: `C’est un **${nom(n)}** : ${l.map(t).join(' ; ou ')}. La corde 1 est la plus fine, dessinée en haut.` };
  },
  intervalles(h, niv) {
    if (niv === 1) { const d = 1 + h.n(7), a = h.un(nat('C4', 'F4')), b = ecrire(deDiat(diat(a) + d)), c = INTERVALLES.slice(1), up = h.n(4) > 0; return { q: 'Quel est cet intervalle ?', p: { s: up ? `${a}:r ${b}:r` : `${b}:r ${a}:r` }, choix: c, r: d - 1, s: { s: up ? `${a}:b ${b}:b` : `${b}:b ${a}:b`, bpm: 96 }, e: `On compte les noms de notes, la première et la dernière comprises : ${nat(a, b).map(x => nom(x)).join(', ')}. Cela fait ${d + 1} : c’est une **${INTERVALLES[d]}**.` }; }
    for (;;) {
      const a = h.un(nat('C4', 'A4')), x = lire(a); if (niv === 3 && h.n(2)) x.a = h.un([1, -1]); const k = h.un(niv === 2 ? ['2m', '2M', '3m', '3M'] : Object.keys(INT)), A = ecrire(x); let b; try { b = transposer(A, ...INT[k]); lire(b); } catch { continue; } if (Math.abs(lire(b).a) > 1 || (niv === 2 && Math.abs(midi(b) - midi(A)) < 1)) continue;
      const c = niv === 2 ? { choix: ['2m', '2M', '3m', '3M'].map(z => nomInt(INT[z])) } : parmi(h, nomInt(INT[k]), Object.values(INT).map(nomInt)); c.r = c.choix.indexOf(nomInt(INT[k])); const d = INT[k][1];
      return { q: 'Nomme cet intervalle, avec sa qualité.', p: { s: `${A}:r ${b}:r` }, ...c, s: { s: `${A}:b ${b}:b`, bpm: 96 }, e: `De ${nom(A)} à ${nom(b)}, on compte ${INT[k][0] + 1} noms de notes et ${d} demi-ton${d > 1 ? 's' : ''} : c’est une **${nomIntervalle(A, b)}**.` };
    }
  },
  armures(h, niv) {
    const max = [0, 2, 4, 7][niv], n = h.n(2 * max + 1) - max, min = niv === 3 && h.n(2) === 1, tous = [...Array(2 * max + 1)].map((_, i) => nomTon(i - max, min)), c = parmi(h, nomTon(n, min), tous), cle = niv === 3 && h.n(3) === 0 ? 'fa' : 'sol';
    const maj = nomTon(n), regle = !n ? 'Sans dièse ni bémol à la clé, la gamme majeure est celle de do.' : n > 0 ? `Le dernier dièse est ${NOMS[[3, 0, 4, 1, 5, 2, 6][n - 1]]} : la tonique majeure est un demi-ton au-dessus, donc ${maj}.` : n === -1 ? 'Un seul bémol : c’est fa majeur, à retenir par cœur.' : `L’avant-dernier bémol donne la tonique majeure : ${maj}.`;
    return { q: `Quelle est la tonalité ${min ? 'mineure' : 'majeure'} de cette armure ?`, p: { cle, armure: n, s: 'r:r', mini: 130 }, ...c, e: `${regle}${min ? ` La relative mineure est une tierce mineure plus bas : **${nomTon(n, true)}**.` : ''}` };
  },
  accords(h, niv) {
    for (;;) {
      const t = h.un(niv === 3 ? ['majeur', 'mineur', 'diminué'] : ['majeur', 'mineur']), r = niv === 1 ? h.un(t === 'majeur' ? ['C4', 'F4', 'G4'] : ['D4', 'E4', 'A4']) : ecrire({ ...lire(h.un(nat('C4', 'A4'))), a: h.n(3) ? 0 : h.un([1, -1]) }); let a = accord(r, t); if (a.some(x => Math.abs(lire(x).a) > 1) || [...'EB'].some(l => a.some(x => x.startsWith(l + '#'))) || [...'CF'].some(l => a.some(x => x.startsWith(l + 'b')))) continue;
      const inv = niv === 3 ? h.n(3) : 0, B = [...a]; for (let i = 0; i < inv; i++) { const x = lire(B.shift()); B.push(ecrire({ ...x, o: x.o + 1 })); }
      const J = nomAccord(r, t), leur = niv === 1 ? ['C4', 'F4', 'G4'].map(x => nomAccord(x, 'majeur')).concat(['D4', 'E4', 'A4'].map(x => nomAccord(x, 'mineur'))) : [nomAccord(r, t === 'majeur' ? 'mineur' : 'majeur'), nomAccord(a[1], t), nomAccord(a[2], t === 'diminué' ? 'mineur' : t)], c = parmi(h, J, leur);
      return { q: niv === 3 ? 'Quel est cet accord ? Il peut être renversé.' : 'Quel est cet accord ?', p: { s: B.join('+') + ':r' }, ...c, s: { s: `${B.join(':n ')}:n ${B.join('+')}:b.`, bpm: 96 }, e: `Les notes sont ${B.map(x => nom(x)).join(', ')}.${inv ? ` En empilant des tierces, on retrouve ${a.map(x => nom(x)).join(', ')} : l’accord est au ${inv === 1 ? 'premier' : 'second'} renversement.` : ''} La fondamentale est ${nom(r)} et la tierce est ${t === 'majeur' ? 'majeure' : 'mineure'}${t === 'diminué' ? ', la quinte diminuée' : ''} : c’est **${J}**.` };
    }
  },
};
const nb2 = t => (t % 1 === 0 ? `${t} temps` : `${String(t).replace('.', ',')} temps`);
export function generer(type, g) { const niv = Math.max(1, Math.min(3, niveauDe(g))); return { type, g, ...GEN[type](hasard(g), niv) }; }
