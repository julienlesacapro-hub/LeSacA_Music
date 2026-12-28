// Pratique active : frapper un rythme, chanter une note.
import { S, garder, activite } from '../etat.js';
import { segments, pl } from '../commun.js';
import { portee } from '../portee.js';
import { rythmeAFrapper, NIVEAUX } from '../exercices.js';
import { attaques, suite, nom, midi, pulsation } from '../noyau.js';
import { jouer, arreter, contexte, joue, note } from '../son.js';
import { juger } from '../frappe.js';
import { microPossible, ouvrirMicro, messageMicro, ecartClasse } from '../ecoute.js';

export function frapper(v) {
  let r, essai = null, bpm = 66, clics = true, dep = 0;
  v.innerHTML = `<a class="retour" href="#entrainement">Retour</a><h1 class="petit">Frapper un rythme</h1><div class="haut">${segments('niv', [1, 2, 3].map(i => [i, NIVEAUX[i]]), S.frappe.niv)}</div>
    <div class="plateau"><div class="zone"><div class="scene"></div></div><div class="cote"><p class="consigne">Frappe chaque note au bon moment.</p>
    <div class="actions"><button class="fort" data-a="go">Commencer</button><button data-a="dem">Écouter le modèle</button><button data-a="neuf">Autre rythme</button></div>
    <button class="pad" data-pad><b>Frappe ici</b><span>ou avec la barre d’espace</span></button><div class="info" aria-live="polite"></div>
    <div class="reglage"><label for="bpm">Tempo : <b id="tb">66</b> bpm</label><input id="bpm" type="range" min="40" max="120" value="66"></div><label class="coche"><input type="checkbox" id="cl" checked>Garder les clics pendant le rythme</label></div></div>`;
  const $ = s => v.querySelector(s), scene = $('.scene'), info = $('.info'), pad = $('.pad'), go = $('[data-a=go]');
  const dessiner = marque => { scene.innerHTML = portee({ cle: 'rythme', mesure: r.mesure, s: r.s, marque }); };
  const surligner = i => scene.querySelectorAll('.no').forEach((g, k) => g.classList.toggle('lu', k === i));
  const neuf = () => { arreter(); r = rythmeAFrapper(S.frappe.niv, Math.floor(Math.random() * 1e8)); info.innerHTML = '<p class="note">Une mesure de clics te donne le départ. Tu peux d’abord écouter le modèle.</p>'; dessiner(); };
  const repos = () => { essai = null; pad.classList.remove('actif', 'compte'); clearTimeout(dep); pad.firstChild.textContent = 'Frappe ici'; go.textContent = 'Commencer'; surligner(-1); };
  function demarrer() {
    dessiner(); info.innerHTML = ''; const e = { l: [] }, j = jouer(r.s, { bpm, mesure: r.mesure, clics, decompte: 1, muet: true, arret: repos, fin: () => { repos(); bilan(e); } });
    if (!j) { info.innerHTML = '<p>Le son n’est pas disponible dans ce navigateur.</p>'; return; }
    essai = e; e.t0 = j.t0; e.u = j.unite; pad.classList.add('compte'); pad.firstChild.textContent = 'Écoute les clics…'; go.textContent = 'Arrêter'; pad.focus({ preventScroll: true });
    dep = setTimeout(() => { pad.classList.replace('compte', 'actif'); pad.firstChild.textContent = 'Frappe !'; }, (j.t0 - contexte().currentTime - .15) * 1000);
  }
  function bilan(e) {
    const a = attaques(r.s).map(t => t * e.u), b = juger(a, e.l, pulsation(r.mesure) * e.u), el = suite(r.s).filter(x => !x.barre), M = {}; let k = 0, liee = false;
    el.forEach((x, i) => { if (!x.silence && !liee) M[i] = b.notes[k++]; liee = x.lie; }); dessiner(M);
    const nb = t => b.notes.filter(x => x === t).length, d = [nb('tot') && `${nb('tot')} en avance`, nb('tard') && `${nb('tard')} en retard`, nb('manque') && pl(nb('manque'), 'oubliée'), b.trop && `${b.trop} en trop`].filter(Boolean).join(', ');
    info.innerHTML = `<div class="com"><p>${b.reussi ? '<b class="bon">En place.</b>' : '<b class="mal">Pas encore en place.</b>'} ${pl(b.justes, 'note juste', 'notes justes')} sur ${b.notes.length}${d ? ` ; ${d}` : ''}.</p>${b.reussi ? '' : '<p>Ralentis le tempo, écoute le modèle, puis dis le rythme à voix haute en frappant.</p>'}</div><p class="legende"><i class="juste"></i>juste <i class="tot"></i>en avance <i class="tard"></i>en retard <i class="manque"></i>oubliée</p>${Math.abs(b.retard) > .05 ? `<p class="note">Un décalage régulier de ${Math.round(Math.abs(b.retard) * 1000)} ms a été compensé : il vient souvent d’un casque ou d’une enceinte Bluetooth.</p>` : ''}`;
    if (e.l.length) { S.frappe = { ...S.frappe, n: S.frappe.n + 1, ok: S.frappe.ok + (b.reussi ? 1 : 0), t: Date.now() }; activite(3); garder(); }
  }
  const taper = () => { if (!essai) return; pad.classList.add('coup'); setTimeout(() => pad.classList.remove('coup'), 90); const c = contexte(), t = c.currentTime - (c.outputLatency || 0) - essai.t0; if (t > -.2) essai.l.push(t); };
  pad.onpointerdown = e => { e.preventDefault(); if (essai) taper(); else demarrer(); };
  const touche = e => { if (e.code !== 'Space' || e.repeat || /INPUT/.test(e.target.tagName)) return; if (essai) { e.preventDefault(); taper(); } else if (e.target === pad) { e.preventDefault(); demarrer(); } }, bloque = e => { if (e.code === 'Space' && (essai || e.target === pad)) e.preventDefault(); };
  addEventListener('keydown', touche); addEventListener('keyup', bloque);
  v.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'go') { if (essai) arreter(); else demarrer(); } if (a === 'neuf') neuf(); if (a === 'dem') { if (joue()) { arreter(); return; } dessiner(); jouer(r.s, { bpm, mesure: r.mesure, clics: true, decompte: 1, sur: surligner, fin: () => surligner(-1), arret: () => surligner(-1) }); } };
  v.onchange = e => { if (e.target.name === 'niv') { S.frappe.niv = +e.target.value; S.frappe.t = Date.now(); garder(); neuf(); } if (e.target.id === 'cl') clics = e.target.checked; };
  $('#bpm').oninput = e => { bpm = +e.target.value; $('#tb').textContent = bpm; };
  neuf(); return () => { clearTimeout(dep); removeEventListener('keydown', touche); removeEventListener('keyup', bloque); };
}

const GAMMES = { 1: ['C4', 'D4', 'E4', 'F4', 'G4'], 2: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], 3: ['C4', 'C#4', 'D4', 'Eb4', 'E4', 'F4', 'F#4', 'G4', 'Ab4', 'A4', 'Bb4', 'B4', 'C5'] };
export function chanter(v) {
  let cible = 'C4', niv = 1, stop = null, tenue = 0, sourd = 0, parti = false, n = 0; const ok = microPossible();
  v.innerHTML = `<a class="retour" href="#entrainement">Retour</a><h1 class="petit">Chanter une note</h1><div class="haut">${segments('niv', [1, 2, 3].map(i => [i, NIVEAUX[i]]), 1)}</div>
    <div class="plateau"><div class="zone"><div class="scene"></div></div><div class="cote"><p class="consigne">Lis la note, écoute-la si besoin, puis chante-la et tiens-la.</p><p class="sous">N’importe quelle octave convient, à la voix comme à l’instrument.</p>
    <div class="jauge-note" aria-hidden="true"><i class="centre"></i><i class="aig"></i></div><p class="lu-note" role="status">${ok ? 'Active le micro pour commencer.' : 'Le micro n’est pas accessible ici. Chante quand même : écoute la note après coup pour te corriger. La vérification au micro fonctionne dans l’application ouverte depuis son adresse en https.'}</p>
    <div class="actions">${ok ? '<button class="fort" data-a="mic">Activer le micro</button>' : ''}<button data-a="son">Écouter la note</button><button data-a="do">Donner le do</button><button data-a="neuf">Autre note</button></div><p class="note">Le son du micro est analysé sur ton appareil. Il n’est ni enregistré ni envoyé.</p><p class="bilan"></p></div></div>`;
  const $ = s => v.querySelector(s), lu = $('.lu-note'), aig = $('.aig'), jn = $('.jauge-note');
  const neuf = () => { const l = GAMMES[niv].filter(x => x !== cible); cible = l[Math.floor(Math.random() * l.length)]; tenue = 0; $('.scene').innerHTML = portee({ s: cible + ':r', txt: [nom(cible)] }); jn.className = 'jauge-note'; };
  const jouerNote = m => { sourd = performance.now() + 1500; note(m, undefined, 1.1, 'piano'); };
  const gagne = () => { n++; sourd = performance.now() + 1300; lu.textContent = `${nom(cible)} : juste !`; jn.classList.add('ok'); $('.bilan').textContent = pl(n, 'note réussie', 'notes réussies') + ' dans cette séance.'; activite(1); setTimeout(() => { if (!parti) neuf(); }, 1100); };
  const entendre = ({ midi: m }) => {
    if (performance.now() < sourd) return; if (m == null) { aig.hidden = true; tenue = Math.max(0, tenue - 1); return; }
    const e = ecartClasse(m, midi(cible)); aig.hidden = false; aig.style.left = 50 + Math.max(-48, Math.min(48, e / 300 * 48)) + '%';
    const juste = Math.abs(e) <= 50; tenue = juste ? tenue + 1 : 0; jn.classList.toggle('pres', juste); lu.textContent = juste ? 'C’est ça, tiens la note…' : Math.abs(e) > 350 ? 'Encore loin. Écoute la note, puis reprends.' : e < 0 ? 'Monte un peu.' : 'Descends un peu.'; if (tenue >= 13) gagne();
  };
  v.onclick = async e => {
    const b = e.target.closest('button'), a = b?.dataset.a; if (a === 'neuf') neuf(); if (a === 'son') jouerNote(midi(cible)); if (a === 'do') jouerNote(60);
    if (a === 'mic') { if (stop) { stop(); stop = null; b.textContent = 'Activer le micro'; aig.hidden = true; return; } b.disabled = true; try { const f = await ouvrirMicro(entendre); if (parti) f(); else { stop = f; b.textContent = 'Couper le micro'; lu.textContent = 'Je t’écoute.'; } } catch (x) { lu.textContent = messageMicro(x); } b.disabled = false; }
  };
  v.onchange = e => { if (e.target.name === 'niv') { niv = +e.target.value; neuf(); } };
  aig.hidden = true; neuf(); return () => { parti = true; stop?.(); };
}
