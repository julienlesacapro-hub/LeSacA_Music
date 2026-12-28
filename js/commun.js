// Petits composants partagés : décor, question à l'écran, textes, dates.
import { portee, signe } from './portee.js';
import { clavier, manche, diagramme, midiDiagramme } from './instruments.js';
import { jouer, arreter, note, audio } from './son.js';
import { SIGNES } from '../vendor/gravure/signes.js';
import { deDiat, ecrire, midi, suite } from './noyau.js';
import { S, garder, activite, programmer } from './etat.js';
import { NIVEAUX, niveauDe } from './exercices.js';
export const pl = (n, s, p = s + 's') => `${n} ${Math.abs(n) > 1 ? p : s}`;
export const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
export const lien = (href, t, d, e = '') => `<li><a href="#${href}"><span>${t}<small>${d}</small></span><em>${e}</em></a></li>`;
export const riche = t => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[([^|\]]+)\|(.+?)\]\]/g, '<a href="#$1">$2</a>').replace(/ ?\{(\w+)\}/g, (_, k) => (SIGNES[k] ? ' ' + signe(k, 30) : ''));
export const segments = (nom, l, val) => `<div class="segments">${l.map(([v, t]) => `<label><input type="radio" name="${nom}" value="${v}" ${String(v) === String(val) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const versNote = m => { for (let d = 7; d < 70; d++) for (const a of [0, 1]) { const n = ecrire(deDiat(d, a)); if (midi(n) === m) return n; } };

/** Dessin d'une étape ou d'un exercice. */
export function decor(e, plus = {}) {
  const c = [e.p && portee({ ...e.p, ...plus.p }), e.apres && plus.apres && portee(e.apres), e.cl && clavier({ ...e.cl, secret: !!e.cible, ...plus.cl }), e.clavier && clavier({ ...e.clavier, secret: true, ...plus.cl }), e.gt && manche({ ...e.gt, ...plus.gt }), e.manche && manche({ ...e.manche, ...plus.gt }), e.ac && `<div class="accords">${e.ac.map((a, i) => `<button data-ac="${i}">${diagramme(...a)}</button>`).join('')}</div>`].filter(Boolean);
  const son = (extrait(e) && (!e.q || e.ecoute || plus.fini)) ? `<button class="ecouter" data-son><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>${e.ecoute && !plus.fini ? 'Écouter' : e.dit || (e.ecoute || plus.fini ? 'Réécouter' : 'Écouter')}</span></button>` : '';
  return c.length || son ? `<div class="scene${e.ecoute && !plus.fini ? ' oreille' : ''}">${c.join('')}${son}</div>` : '';
}
/** Extrait sonore d'une étape : son explicite, sinon la portée elle-même. */
function extrait(e) { return e.midis ? { s: e.midis.map(m => versNote(m) + ':b').join(' '), bpm: 100 } : e.son || e.s || (e.p && !e.p.muet && !e.muet && suite(e.p.s).some(x => x.n?.length || x.frappe) ? { bpm: 92, ...e.p } : null); }
/** Rend un décor vivant : bouton d'écoute avec suivi, touches et cases sonores, accords. */
export function animer(zone, e, surTouche) {
  zone.onclick = ev => {
    const b = ev.target.closest('[data-son],[data-m],[data-ac]'); if (!b) return;
    if (b.dataset.ac) { const m = midiDiagramme(e.ac[b.dataset.ac][1]), t = audio()?.currentTime; if (t != null) m.forEach((x, i) => note(x, t + .03 + i * .035, 2, 'guitare', .7)); return; }
    if (b.dataset.m) { const g = !!b.closest('.manche'); note(+b.dataset.m, undefined, .7, g ? 'guitare' : 'piano'); b.classList.add('appui'); setTimeout(() => b.classList.remove('appui'), 180); surTouche?.(+b.dataset.m, b); return; }
    ecouter(zone, e);
  };
}
export function ecouter(zone, e) {
  const x = extrait(e), b = zone.querySelector('[data-son]'); if (!x) return;
  if (b?.classList.contains('en-cours')) { arreter(); return; }
  const n = suite(x.s).filter(y => !y.barre).length, no = [...(zone.querySelector('.portee')?.querySelectorAll('.no') || [])], suivi = no.length === n, net = () => { no.forEach(g => g.classList.remove('lu')); b?.classList.remove('en-cours'); };
  jouer(x.s, { timbre: S.reg.timbre, ...x, sur: suivi ? i => no.forEach((g, k) => g.classList.toggle('lu', k === i)) : null, fin: net, arret: net }); b?.classList.add('en-cours');
}

/** Affiche une question (leçon ou exercice) et appelle fin(juste). auto : lance l'écoute si le navigateur le permet. */
export function question(zone, info, e, fin, auto = false) {
  zone.innerHTML = decor(e); zone.hidden = !zone.innerHTML; let clos = false;
  const conclure = (ok, txt, m) => {
    clos = true; arreter(); let plus = { fini: true, apres: true };
    if (e.cible) { const M = {}; const g = !!(e.gt || e.manche); zone.querySelectorAll('[data-m]').forEach(k => { const v = +k.dataset.m, c = e.classe ? v % 12 === e.cible % 12 : v === e.cible; if (c) M[g ? k.dataset.p : v] = '✓'; else if (v === m && !g) M[v] = '✗'; }); plus = { ...plus, cl: { marque: M }, gt: { marque: M } }; }
    if (!e.choixP) { zone.innerHTML = decor(e, plus); zone.hidden = !zone.innerHTML; }
    zone.querySelectorAll('.marque').forEach(k => k.classList.add(k.textContent === '✗' ? 'non' : 'oui')); animer(zone, e);
    info.insertAdjacentHTML('beforeend', `<div class="com"><p>${ok ? '<b class="bon">Exact.</b> ' : '<b class="mal">Pas tout à fait.</b> '}${riche(txt)}</p></div>`); fin(ok);
  };
  animer(zone, e, e.cible ? m => { if (!clos) conclure(e.classe ? m % 12 === e.cible % 12 : m === e.cible, e.e, m); } : null);
  if (e.ecoute && auto && navigator.userActivation?.hasBeenActive !== false) ecouter(zone, e);
  if (e.cible) { info.innerHTML = ''; return; }
  info.innerHTML = `<div class="choix${e.notes ? ' notes' : ''}${e.choixP ? ' portees' : ''}">${(e.choixP ? e.choixP.map((p, i) => portee({ ...p, large: 330, titre: 'Proposition ' + (i + 1) })) : e.choix.map(riche)).map((c, i) => `<button data-c="${i}">${c}</button>`).join('')}</div>`;
  info.firstChild.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || clos) return; const ok = +b.dataset.c === e.r;
    info.querySelectorAll('.choix button').forEach((d, i) => { d.disabled = true; if (i === e.r) d.classList.add('juste'); }); if (!ok) b.classList.add('faux'); conclure(ok, e.e);
  };
}
/** Clavier de l'ordinateur : les chiffres choisissent une réponse. Renvoie une fonction de nettoyage. */
export function raccourcis(v) { const f = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return; if (/^[1-9]$/.test(ev.key)) v.querySelectorAll('.choix button')[ev.key - 1]?.click(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }

export const niveau = type => S.ex[type]?.niv || 1;
export function fixerNiveau(type, niv) { const x = S.ex[type] || { ok: 0, n: 0 }; S.ex[type] = { ...x, niv, h: '', t: Date.now() }; garder(); }
/** Enregistre un résultat ; un échec part en révision. Le niveau suit les dix dernières réponses. Renvoie un message éventuel. */
export function noter(e, ok) {
  const x = S.ex[e.type] || { ok: 0, n: 0, niv: 1 }, niv = x.niv || 1, y = { ...x, niv, ok: x.ok + (ok ? 1 : 0), n: x.n + 1, h: x.h || '', t: Date.now() }; let msg = '';
  if (niveauDe(e.g) === niv) {
    y.h = (y.h + (ok ? 1 : 0)).slice(-10); const r = [...y.h].filter(c => c === '1').length;
    if (y.h.length === 10 && r >= 9 && niv < 3) { y.niv++; y.h = ''; msg = `Neuf bonnes réponses sur dix : tu passes au niveau ${NIVEAUX[y.niv].toLowerCase()}.`; } else if (y.h.length >= 8 && r <= 3 && niv > 1) { y.niv--; y.h = ''; msg = `On consolide au niveau ${NIVEAUX[y.niv].toLowerCase()}, puis on remontera.`; }
  }
  S.ex[e.type] = y; if (!ok) S.rev[e.type + ':' + e.g] = programmer({ type: e.type, g: e.g }, false);
  activite(2); garder(); return msg;
}
