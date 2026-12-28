import { S, garder, dues, jour, importer, effacer, synchro } from '../etat.js';
import { NOTATION } from '../noyau.js';
import { question, noter, pl, segments, raccourcis, niveau } from '../commun.js';
import { prochaine } from './apprendre.js';
import { TYPES, NIVEAUX, generer } from '../exercices.js';
import { LECONS } from '../donnees/lecons.js';
import { PIECES } from '../donnees/pieces.js';

export function reglages() { NOTATION.lettres = !!S.reg.lettres; }
const serie = () => { let n = 0, d = S.jours[jour()] ? 0 : -1; while (S.jours[jour(d)]) { n++; d--; } return n; };

export function accueil(v) {
  const l = prochaine(), d = dues().length, neuf = !Object.keys(S.lecons).length && !Object.keys(S.ex).length, g = [...jour()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), vus = Object.keys(TYPES).filter(k => S.ex[k]), T = neuf ? ['hauteur'] : vus.length ? vus : ['sol'], t = T[g % T.length], e = generer(t, (g % 1e6) * 10 + niveau(t));
  const p = PIECES.find(x => !S.pieces[x.id]) || PIECES[g % PIECES.length], lit = S.lecons['do-sol'];
  const etapes = [
    l && { h: 'lecon-' + l.id, t: neuf ? 'Commencer la première leçon' : 'Continuer les leçons', s: l.nom },
    d && { h: 'revisions', t: 'Faire les révisions du jour', s: pl(d, 'exercice') + ' à revoir' },
    lit ? { h: 'piece-' + p.id, t: 'Jouer une mélodie', s: p.nom } : { h: 'piece-au-clair', t: 'Jouer trois notes tout de suite', s: 'Au clair de la lune, guidé note à note' },
    { h: 'frapper', t: 'Frapper un rythme', s: 'Deux minutes pour tenir la pulsation' },
  ].filter(Boolean);
  v.innerHTML = `<header class="affiche"><div><h1>LeSacA Musique</h1><p>Apprends le solfège en écoutant, en chantant et en jouant, pour passer ensuite au piano, à la guitare ou à un autre instrument.</p></div><img src="icones/logo-320.png" alt="" width="160" height="160"></header>
    <div class="plateau accueil"><div><h2>Ta séance</h2><ol class="etapes">${etapes.map(x => `<li><a href="#${x.h}"><b>${x.t}</b><span>${x.s}</span></a></li>`).join('')}</ol>${neuf ? '<p class="note">Tu lis déjà les notes ? Commence par <a href="#lecon-croches">Les croches</a> ou <a href="#lecon-intervalles">Nommer un intervalle</a>.</p>' : ''}<p class="note"><a href="#progres">Mes progrès et réglages</a></p></div>
    <div><h2>Exercice du jour</h2><p class="consigne">${e.q}</p><div class="zone"></div><div class="info" aria-live="polite"></div></div></div>`;
  question(v.querySelector('.zone'), v.querySelector('.info'), e, ok => noter(e, ok)); return raccourcis(v);
}

export function progres(v) {
  const L = LECONS.filter(l => S.lecons[l.id]).length, s = serie(), jrs = [...Array(28)].map((_, i) => [jour(i - 27), S.jours[jour(i - 27)] || 0]);
  const barre = (n, t, x, sous = '') => `<div class="lb"><span>${t}${sous ? `<small>${sous}</small>` : ''}</span><i><b style="width:${x ? n / x * 100 : 0}%"></b></i><em>${n} / ${x}</em></div>`;
  const ex = Object.entries(TYPES).filter(([k]) => S.ex[k]?.n).sort((a, b) => S.ex[a[0]].ok / S.ex[a[0]].n - S.ex[b[0]].ok / S.ex[b[0]].n);
  v.innerHTML = `<header class="tete"><h1>Mes progrès</h1><p>${s > 1 ? `${s} jours d’affilée.` : s ? 'Séance du jour faite.' : 'Une petite séance aujourd’hui ?'}</p></header>
  <section><h2>Quatre dernières semaines</h2><div class="jours" role="img" aria-label="${pl(jrs.filter(x => x[1]).length, 'jour actif', 'jours actifs')} sur les 28 derniers">${jrs.map(([d, n]) => `<i class="n${n > 25 ? 3 : n > 8 ? 2 : n ? 1 : 0}" title="${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} : ${n ? 'actif' : 'repos'}"></i>`).join('')}</div></section>
  <section><h2>Parcours</h2>${barre(L, 'Leçons', LECONS.length)}${barre(PIECES.filter(p => S.pieces[p.id]).length, 'Mélodies jouées', PIECES.length)}${S.frappe.n ? barre(S.frappe.ok, 'Rythmes frappés', S.frappe.n) : ''}${ex.map(([k, t]) => barre(S.ex[k].ok, t.nom, S.ex[k].n, NIVEAUX[niveau(k)])).join('')}${ex.length ? '<p class="note">Exercices rangés du plus fragile au plus sûr.</p>' : ''}</section>
  <section class="regl"><h2>Réglages</h2><label><input type="checkbox" id="r-lettres" ${S.reg.lettres ? 'checked' : ''}>Ajouter les lettres anglo-saxonnes aux noms des notes (do = C)</label><label><input type="checkbox" id="r-noms" ${S.reg.noms ? 'checked' : ''}>Afficher les noms des notes dans les mélodies</label><h3>Son des exemples</h3>${segments('timbre', [['piano', 'Piano'], ['guitare', 'Guitare'], ['pur', 'Son simple']], S.reg.timbre)}</section>
  <section><h2>Sauvegarde</h2><p>${synchro === 'compte' ? 'Ta progression est liée à ton compte Claude : tu la retrouves sur tes autres appareils.' : 'Ta progression est enregistrée sur cet appareil. Pour la transférer, copie-la ici puis colle-la sur l’autre appareil.'}</p>
    <div class="actions"><button data-a="copier">Copier ma progression</button><button data-a="coller">Importer</button><button data-a="effacer">Tout effacer</button></div><textarea id="sauv" rows="4" hidden aria-label="Progression à copier ou à coller"></textarea><p id="msg" role="status"></p></section>
  <section class="apropos"><h2>Sur quoi s’appuie la méthode</h2>
    <p><b>Entendre, chanter et compter, pas seulement lire.</b> Une méta-analyse de 92 études sur le déchiffrage trouve un effet favorable de l’entraînement de l’oreille, de la lecture guidée, des activités créatives et du chant ou solfège (<a href="https://consensus.app/papers/details/w:323f979f-3b32-495b-8ceb-7c84cdaf626e/">Mishra, 2013</a>). L’effet moyen reste modeste. Pour le rythme, les systèmes de comptage, le mouvement et les exercices rythmiques aident (<a href="https://consensus.app/papers/details/w:314312a1-bdb4-45e1-a5ce-38e1cc97717c/">Mishra, 2016</a>).</p>
    <p><b>Jouer tôt.</b> Insister sur la notation trop tôt, sans jouer d’oreille, peut limiter le musicien ; négliger la lecture aussi (<a href="https://consensus.app/papers/details/w:d8d39e18-b242-4e5e-92ec-d8937e72be79/">McPherson et Gabrielsson, 2002</a>). D’où les mélodies à jouer dès les premières leçons. Ce texte parle d’enfants débutants : l’appliquer à un adulte autonome est une extrapolation.</p>
    <p><b>Espacer les séances.</b> Répartir l’apprentissage aide à retenir (<a href="https://consensus.app/papers/details/w:14cfe6df-714a-424f-8b5c-1ff92565bac4/">Cepeda et coll., 2006</a> ; en classe : <a href="https://consensus.app/papers/details/w:d642f7a6-59ec-493a-9809-39b10cf828d6/">Mawson et coll., 2025</a>).</p>
    <p><b>Choix de l’application, sans étude à l’appui :</b> l’ordre des leçons, les seuils de changement de niveau, les intervalles de révision (1, 3, 7, 16 et 35 jours) et la tolérance du jugement rythmique (15 % d’une pulsation, entre 60 et 120 ms).</p>
    <p>Le la de référence est à 440 Hz (<a href="https://www.iso.org/fr/standard/3601.html">norme ISO 16</a>). La guitare s’écrit une octave au-dessus de sa hauteur réelle (<a href="https://en.wikipedia.org/wiki/Clef">usage de la clé de sol</a>). Le piano et la guitare que tu entends sont des sons de synthèse, pas des enregistrements.</p>
    <p><a href="#licences">Licences</a>. <a href="https://github.com/julienlesacapro-hub/LeSacA_Music">Code de l’application</a>.</p></section>`;
  const z = v.querySelector('#sauv'), msg = v.querySelector('#msg');
  v.onchange = e => { const k = e.target.name === 'timbre' ? 'timbre' : e.target.id?.slice(2); if (!(k in S.reg)) return; S.reg[k] = k === 'timbre' ? e.target.value : e.target.checked; S.reg.t = Date.now(); garder(); reglages(); };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'copier') { z.hidden = false; z.value = JSON.stringify(S); z.select(); try { await navigator.clipboard.writeText(z.value); msg.textContent = 'Copié.'; } catch { msg.textContent = 'Sélectionne le texte et copie-le.'; } }
    if (a === 'coller') { if (z.hidden || !z.dataset.i) { z.hidden = false; z.value = ''; z.dataset.i = 1; z.focus(); msg.textContent = 'Colle ta progression, puis appuie de nouveau sur Importer.'; } else { try { importer(z.value); } catch { msg.textContent = 'Ce texte n’est pas une progression valide.'; } } }
    if (a === 'effacer') { if (b.dataset.sur) effacer(); else { b.dataset.sur = 1; b.textContent = 'Confirmer : tout effacer'; } }
  };
}
