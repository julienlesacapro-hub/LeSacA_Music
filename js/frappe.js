// Jugement d'un rythme frappé. Tous les instants sont en secondes, comptés depuis le début de la suite.
export const TOLERANCE = b => Math.min(.12, Math.max(.06, b * .15)); // b = durée d'une pulsation ; choix de l'application
/**
 * attendus : instants théoriques ; frappes : instants mesurés ; battement : durée d'une pulsation.
 * Un retard constant (enceinte Bluetooth, écran) est retiré avant de juger : c'est la médiane des écarts, plafonnée à 0,15 s.
 */
export function juger(attendus, frappes, battement) {
  const tol = TOLERANCE(battement), large = Math.max(tol * 1.6, .16);
  const apparier = dec => { const pris = new Set(), r = attendus.map(a => { let k = -1, m = large; frappes.forEach((f, i) => { const e = Math.abs(f - dec - a); if (!pris.has(i) && e < m) { m = e; k = i; } }); if (k < 0) return null; pris.add(k); return frappes[k] - dec - a; }); return { r, trop: frappes.length - pris.size }; };
  const med = l => { const s = [...l].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
  // Les écarts au plus proche voisin donnent le retard constant, puis on apparie une seconde fois.
  const proches = frappes.map(f => attendus.map(a => f - a).sort((x, y) => Math.abs(x) - Math.abs(y))[0]).filter(e => Math.abs(e) < .3), retard = proches.length >= 3 ? Math.max(-.15, Math.min(.15, med(proches))) : 0;
  const { r, trop } = apparier(retard), notes = r.map(e => (e === null ? 'manque' : Math.abs(e) <= tol ? 'juste' : e < 0 ? 'tot' : 'tard'));
  const justes = notes.filter(n => n === 'juste').length;
  return { notes, ecarts: r, trop, retard, justes, reussi: justes / attendus.length >= .8 && trop <= Math.floor(attendus.length / 6) };
}
