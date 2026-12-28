import { S, garder, activite, programmer, dues, jour } from '../etat.js';
import { question, noter, lien, dateFr, pl, niveau, fixerNiveau, segments, raccourcis } from '../commun.js';
import { TYPES, FAMILLES, NIVEAUX, generer, nouvelleGraine } from '../exercices.js';

export function menu(v) {
  const n = dues().length, etat = k => (S.ex[k] ? `${NIVEAUX[niveau(k)]}<br>${S.ex[k].ok} sur ${S.ex[k].n}` : '');
  const fr = lien('frapper', 'Frapper un rythme', 'Lis, frappe en mesure, et vois si tu es en avance ou en retard.', S.frappe.n ? `${S.frappe.ok} sur ${S.frappe.n}` : ''), ch = lien('chanter', 'Chanter une note', 'Le micro vérifie la justesse de ta voix, ou de ton instrument.');
  v.innerHTML = `<header class="tete"><h1>S’entraîner</h1><p>Dix minutes par jour valent mieux qu’une longue séance par semaine. Commence par les révisions.</p></header><ul class="liste grande">
    ${lien('revisions', 'Révisions du jour', 'Tes exercices ratés reviennent à intervalles croissants.', n ? n + ' à revoir' : 'À jour')}
    ${lien('exercices', 'Exercices mélangés', 'Tous les thèmes déjà abordés, en insistant sur les plus fragiles.')}</ul>
    ${Object.entries(FAMILLES).map(([f, t]) => `<section><h2>${t}</h2><ul class="liste grande">${f === 'rythme' ? fr : f === 'ecouter' ? ch : ''}${Object.entries(TYPES).filter(([, x]) => x.f === f).map(([k, x]) => lien('ex-' + k, x.nom, x.d, etat(k))).join('')}</ul></section>`).join('')}`;
}
const cadre = titre => `<a class="retour" href="#entrainement">Retour</a><h1 class="petit">${titre}</h1><div class="haut"></div><div class="plateau"><div class="zone"></div><div class="cote"><div class="texte"></div><div class="info" aria-live="polite"></div><div class="actions"></div></div></div>`;
const parts = v => ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
/** Tire un thème parmi ceux déjà pratiqués (ou les quatre premiers) : plus il est fragile, plus il sort. */
function choisir() { let c = Object.keys(TYPES).filter(k => S.ex[k]); if (c.length < 3) c = [...new Set([...c, 'sol', 'durees', 'hauteur', 'clavier'])]; const l = c.map(k => { const x = S.ex[k] || { ok: 0, n: 0 }; return [k, 1.15 - (x.ok + 1) / (x.n + 2)]; }); let r = Math.random() * l.reduce((a, x) => a + x[1], 0); return (l.find(x => (r -= x[1]) < 0) || l[0])[0]; }

export function seance(v, type) {
  if (type && !TYPES[type]) { location.hash = 'entrainement'; return; }
  const suite = [0, 0]; v.innerHTML = cadre(type ? TYPES[type].nom : 'Exercices mélangés'); const P = parts(v), [zone, texte, info, act] = P, haut = v.querySelector('.haut');
  const niv = () => { if (type) haut.innerHTML = segments('niv', [1, 2, 3].map(i => [i, NIVEAUX[i]]), niveau(type)); }; niv();
  haut.onchange = e => { fixerNiveau(type, +e.target.value); nouveau(true); };
  function nouveau(auto) {
    const t = type || choisir(), e = generer(t, nouvelleGraine(niveau(t)));
    texte.innerHTML = `<p class="consigne">${e.q}</p><p class="sous">${type ? '' : TYPES[t].nom + '. '}${suite[1] ? `Séance : ${pl(suite[0], 'réussi')} sur ${suite[1]}.` : ''}</p>`; act.innerHTML = '<button data-a="suiv">Passer</button>';
    question(zone, info, e, ok => { suite[1]++; if (ok) suite[0]++; const m = noter(e, ok); if (m) niv(); info.insertAdjacentHTML('beforeend', `${m ? `<p class="palier" role="status">${m}</p>` : ''}${ok ? '' : '<p class="note">Cet exercice reviendra dans tes révisions.</p>'}`); act.innerHTML = '<button class="fort" data-a="suiv">Exercice suivant</button>'; act.firstChild.focus({ preventScroll: true }); }, auto);
  }
  act.onclick = e => { if (e.target.closest('button')) nouveau(true); }; nouveau(false); return raccourcis(v);
}
export function revisions(v) {
  v.innerHTML = cadre('Révisions'); const [zone, texte, info, act] = parts(v);
  function suivant(auto) {
    const l = dues().filter(([, r]) => TYPES[r.type]);
    if (!l.length) { const pro = Object.values(S.rev).filter(r => !r.fini).map(r => r.due).sort()[0]; v.innerHTML = `<div class="fini"><h1>Rien à revoir aujourd’hui</h1><p>${pro ? `Prochaine révision le ${dateFr(pro + 'T12:00')}.` : 'Les exercices ratés arriveront ici.'}</p><div class="actions"><a class="btn fort" href="#exercices">Faire des exercices</a><a class="btn" href="#jouer">Jouer une mélodie</a></div></div>`; return; }
    const [id, r] = l[0], e = generer(r.type, r.g); texte.innerHTML = `<p class="consigne">${e.q}</p><p class="sous">${TYPES[r.type].nom}. Encore ${l.length} à revoir.</p>`; act.innerHTML = '';
    question(zone, info, e, ok => {
      programmer(r, ok); if (ok && r.b >= 5) r.fini = 1; if (!ok) r.due = jour(1); S.rev[id] = r; activite(2); garder();
      info.insertAdjacentHTML('beforeend', `<p class="note">${r.fini ? 'Acquis : cet exercice ne reviendra plus.' : `Prochaine révision le ${dateFr(r.due + 'T12:00')}.`}</p>`); act.innerHTML = '<button class="fort">Continuer</button>'; act.firstChild.focus({ preventScroll: true });
    }, auto);
  }
  act.onclick = e => { if (e.target.closest('button')) suivant(true); }; suivant(false); return raccourcis(v);
}
