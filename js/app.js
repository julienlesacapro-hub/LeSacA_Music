import { accueil, progres, reglages } from './vues/accueil.js';
import { apprendre, lecon } from './vues/apprendre.js';
import { repertoire, piece, libre } from './vues/jouer.js';
import { menu, seance, revisions } from './vues/entrainement.js';
import { frapper, chanter } from './vues/pratique.js';
import { outils, metronome, accordeur } from './vues/outils.js';
import { licences } from './vues/licences.js';
import { connecter, surMaj } from './etat.js';
import { arreter } from './son.js';

const NAV = [['accueil', 'Accueil', 'M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z'], ['apprendre', 'Leçons', 'M3 4c3.5-.8 6.5-.3 8.2 1.2V20C9.5 18.6 6.5 18.2 3 18.9zM21 4c-3.5-.8-6.5-.3-8.2 1.2V20c1.7-1.4 4.7-1.8 8.2-1.1z'], ['entrainement', 'S’entraîner', 'M20 3v13.2a3.3 3.3 0 1 1-2-3V8L10 9.7v8.5a3.3 3.3 0 1 1-2-3V5.6z'], ['jouer', 'Jouer', 'M3 4h18v16H3zM5 6v12h3v-5H7V6zm5 7v5h4v-5h-1V6h-2v7zm6 0v5h3V6h-2v7z'], ['outils', 'Outils', 'M9 2h6l4.5 20h-15zM10.6 4 7.5 17.5h3.3l5.3-8.7L15 4zm2.5 13.5h3.4l-.9-4z']];
const VUES = { accueil: [accueil, 0], progres: [progres, 0], licences: [licences, 0], apprendre: [apprendre, 1], entrainement: [menu, 2], exercices: [v => seance(v, ''), 2], revisions: [revisions, 2], frapper: [frapper, 2], chanter: [chanter, 2], jouer: [repertoire, 3], libre: [libre, 3], outils: [outils, 4], metronome: [metronome, 4], accordeur: [accordeur, 4] };
const PREF = [['lecon-', lecon, 1], ['ex-', seance, 2], ['piece-', piece, 3]];
const nav = document.querySelector('nav'), main = document.querySelector('main');
nav.innerHTML = NAV.map(([h, t, p]) => `<a href="#${h}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${p}"/></svg><span>${t}</span></a>`).join('');
let nettoyer = null, courant = '';
function aller() {
  let h = 'accueil'; try { h = decodeURIComponent(location.hash.slice(1)) || h; } catch { /* adresse mal formée */ }
  arreter(); nettoyer?.(); nettoyer = null; courant = h; reglages();
  const p = PREF.find(x => h.startsWith(x[0])), [vue, n] = p ? [v => p[1](v, h.slice(p[0].length)), p[2]] : Object.hasOwn(VUES, h) ? VUES[h] : VUES.accueil;
  const v = document.createElement('div'); v.className = 'vue'; main.replaceChildren(v);
  [...nav.children].forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0); nettoyer = vue(v) || null; main.focus({ preventScroll: true });
}
addEventListener('hashchange', aller);
document.addEventListener('visibilitychange', () => { if (document.hidden) arreter(); });
// Une synchronisation ne redessine que les écrans de synthèse, jamais un exercice en cours.
surMaj(() => { if (['progres', 'apprendre', 'entrainement', 'jouer'].includes(courant)) aller(); });
aller();
connecter();
// Mode hors ligne (indisponible dans claude.ai, dont le cadre interdit les service workers).
try { if (!window.claude && location.protocol.startsWith('http')) navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* cadre restreint */ }
