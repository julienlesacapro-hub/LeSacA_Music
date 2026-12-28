import { S, garder, activite } from '../etat.js';
import { segments, pl } from '../commun.js';
import { PIECES } from '../donnees/pieces.js';
import { portee } from '../portee.js';
import { clavier, manche } from '../instruments.js';
import { suite, midi, nom, deDiat, ecrire, lire, diat } from '../noyau.js';
import { jouer, arreter, joue, note } from '../son.js';
import { microPossible, ouvrirMicro, messageMicro, ecartClasse } from '../ecoute.js';

const NIV = ['', 'Débutant', 'Intermédiaire', 'Avancé'];
export function repertoire(v) {
  v.innerHTML = `<header class="tete"><h1>Jouer</h1><p>Choisis une mélodie et joue-la note à note, au piano, à la guitare, ou sur ton propre instrument. L’application t’attend.</p></header>
    ${[1, 2, 3].map(n => `<section><h2>${NIV[n]}</h2><ul class="liste grande">${PIECES.filter(p => p.niv === n).map(p => `<li><a href="#piece-${p.id}"><span>${p.nom}<small>${p.de}. ${p.note}</small></span><em>${S.pieces[p.id] ? (S.pieces[p.id].err ? pl(S.pieces[p.id].err, 'erreur') : 'Sans faute') : p.cle === 'fa' ? 'Clé de fa' : ''}</em></a></li>`).join('')}</ul></section>`).join('')}
    <section><h2>Librement</h2><ul class="liste grande"><li><a href="#libre"><span>Clavier et manche libres<small>Touche une note, elle s’écrit sur la portée.</small></span></a></li></ul></section>`;
}
const blanche = (m, s) => { while ([1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) m += s; return m; };

export function piece(v, id) {
  const p = PIECES.find(x => x.id === id); if (!p) { location.hash = 'jouer'; return; }
  const el = suite(p.s).filter(e => !e.barre), notes = el.map((e, i) => ({ i, n: e.n[0], m: e.n.length ? midi(e.n[0]) : null })).filter(x => x.m != null), mm = notes.map(x => x.m), guitareOk = p.cle !== 'fa';
  let k = 0, err = 0, rate = false, ins = S.reg.instrument === 'guitare' && !guitareOk ? 'piano' : S.reg.instrument, bpm = p.bpm, stop = null, parti = false, larg = innerWidth >= 760;
  const de = blanche(Math.min(...mm) - 1, -1), a = blanche(Math.max(de + 12, Math.max(...mm) + 1), 1), cases = 4;
  v.innerHTML = `<a class="retour" href="#jouer">Mélodies</a><h1 class="petit">${p.nom}</h1><p class="sous">${p.de}. ${p.note}</p>
    <div class="actions"><button data-a="ecoute">Écouter</button><button data-a="debut">Reprendre au début</button><label class="coche"><input type="checkbox" id="noms" ${S.reg.noms ? 'checked' : ''}>Noms des notes</label></div>
    <div class="scene partition"></div><div class="pupitre"><div class="haut">${segments('ins', [['piano', 'Piano'], ...(guitareOk ? [['guitare', 'Guitare']] : []), ['micro', 'Mon instrument']], ins)}</div><p class="etat" role="status"></p><div class="ins"></div></div>
    <div class="reglage"><label for="bpm">Tempo de l’écoute : <b id="tb">${bpm}</b> bpm</label><input id="bpm" type="range" min="40" max="160" value="${bpm}"></div>`;
  const $ = s => v.querySelector(s), sc = $('.scene'), etat = $('.etat'), zi = $('.ins');
  const no = i => sc.querySelector(`.no[data-i="${i}"]`);
  const ici = (defile = true) => { sc.querySelectorAll('.no').forEach(g => { const i = +g.dataset.i; g.classList.toggle('fait', k >= notes.length || i < notes[k].i); g.classList.toggle('ici', i === notes[k]?.i); }); const g = no(notes[k]?.i); if (defile && g && k) { const r = g.getBoundingClientRect(), bas = $('.pupitre').getBoundingClientRect().top; if (r.top < 20 || r.bottom > Math.min(innerHeight, bas) - 10) scrollBy({ top: r.top - Math.min(innerHeight, Math.max(bas, 200)) * .35, behavior: 'smooth' }); } };
  const graver = () => { sc.innerHTML = portee({ ...p, large: larg ? 560 : 330, zoom: 1.7, txt: S.reg.noms ? el.map(e => (e.n[0] ? nom(e.n[0], false).replace(' dièse', '♯').replace(' bémol', '♭') : '')) : null, titre: 'Partition : ' + p.nom }); ici(false); };
  const dire = t => { etat.textContent = t; };
  function poser() {
    stop?.(); stop = null; arreter();
    if (ins === 'micro') { zi.innerHTML = microPossible() ? '<button class="fort" data-a="mic">Activer le micro</button><p class="note">Joue une note à la fois ; l’octave n’est pas vérifiée. Le son est analysé sur ton appareil, sans enregistrement ni envoi.</p>' : '<p class="note">Le micro n’est pas accessible ici. Il fonctionne dans l’application ouverte depuis son adresse en https. En attendant, joue sur le piano ou la guitare de l’écran.</p>'; dire(''); } else { zi.innerHTML = ins === 'piano' ? clavier({ de, a, noms: S.reg.noms }) : manche({ cases, noms: S.reg.noms }); dire(k ? '' : 'Touche la première note, marquée sur la partition.'); }
  }
  function recu(m, exact) {
    if (k >= notes.length) return false; const c = notes[k], juste = exact ? m === c.m - (ins === 'guitare' ? 12 : 0) : true;
    if (!juste) { if (!rate) { err++; rate = true; } const e = m + (ins === 'guitare' ? 12 : 0) - c.m; dire(e > 0 ? 'Trop aigu : descends.' : 'Trop grave : monte.'); no(c.i)?.classList.add('non'); return false; }
    no(c.i)?.classList.remove('non'); rate = false; k++; ici(); if (k < notes.length) { dire(''); return true; }
    const av = S.pieces[p.id]; S.pieces[p.id] = { n: (av?.n || 0) + 1, err: av ? Math.min(av.err, err) : err, t: Date.now() }; activite(5); garder(); dire(err ? `Terminé, avec ${pl(err, 'note hésitante', 'notes hésitantes')}. Recommence en masquant les noms, ou en gardant une pulsation régulière.` : 'Terminé sans faute. Essaie maintenant sans les noms des notes, puis en rythme avec l’écoute.'); return true;
  }
  // Au micro : une note compte quand elle est stable, et une note répétée exige une nouvelle attaque.
  const oreille = () => { let st = 0, arme = true, creux = 1, pic = 0; return ({ midi: m, rms }) => { if (joue()) return; if (!arme) { creux = Math.min(creux, rms); pic = Math.max(pic * .97, rms); if (m == null || rms > creux * 1.6 + .004) { arme = true; st = 0; } } if (m == null || k >= notes.length) { st = 0; return; } const e = ecartClasse(m, notes[k].m); if (Math.abs(e) < 45) { if (arme || (k && notes[k].m % 12 !== notes[k - 1].m % 12)) st++; if (st >= 3) { recu(0, false); arme = false; st = 0; creux = rms; } } else { st = 0; arme = true; if (Math.abs(e) >= 60) dire('J’entends autre chose. Note attendue : ' + (S.reg.noms ? nom(notes[k].n) : 'regarde la portée') + '.'); } }; };
  zi.onpointerdown = e => { const b = e.target.closest('[data-m]'); if (!b) return; arreter(); note(+b.dataset.m, undefined, .8, ins === 'guitare' ? 'guitare' : 'piano'); const ok = recu(+b.dataset.m, true); b.classList.add(ok ? 'bonne' : 'appui'); setTimeout(() => b.classList.remove('bonne', 'appui'), 200); };
  zi.onclick = e => { const b = e.target.closest('[data-m]'); if (b && e.detail === 0) { note(+b.dataset.m, undefined, .8, ins === 'guitare' ? 'guitare' : 'piano'); recu(+b.dataset.m, true); } };
  v.onclick = async e => {
    const b = e.target.closest('button'), q = b?.dataset.a; if (!q) return;
    if (q === 'debut') { arreter(); k = 0; err = 0; rate = false; graver(); dire(''); sc.scrollIntoView({ block: 'nearest' }); }
    if (q === 'ecoute') { if (joue()) { arreter(); return; } const fin = () => { b.textContent = 'Écouter'; sc.querySelectorAll('.lu').forEach(g => g.classList.remove('lu')); }; jouer(p.s, { bpm, mesure: p.mesure, clics: true, decompte: 1, timbre: ins === 'guitare' ? 'guitare' : S.reg.timbre, decale: ins === 'guitare' ? -12 : 0, sur: i => sc.querySelectorAll('.no').forEach(g => g.classList.toggle('lu', +g.dataset.i === i)), fin, arret: fin }); b.textContent = 'Arrêter'; }
    if (q === 'mic') { if (stop) { stop(); stop = null; b.textContent = 'Activer le micro'; return; } b.disabled = true; try { const f = await ouvrirMicro(oreille()); if (parti || ins !== 'micro') f(); else { stop = f; b.textContent = 'Couper le micro'; dire('Je t’écoute : joue la note marquée.'); } } catch (x) { dire(messageMicro(x)); } b.disabled = false; }
  };
  v.onchange = e => { if (e.target.name === 'ins') { ins = e.target.value; S.reg.instrument = ins; S.reg.t = Date.now(); garder(); poser(); } if (e.target.id === 'noms') { S.reg.noms = e.target.checked; S.reg.t = Date.now(); garder(); graver(); if (ins !== 'micro') poser(); } };
  $('#bpm').oninput = e => { bpm = +e.target.value; $('#tb').textContent = bpm; };
  const taille = () => { if (innerWidth >= 760 !== larg) { larg = !larg; graver(); } }; addEventListener('resize', taille);
  graver(); poser(); return () => { parti = true; stop?.(); removeEventListener('resize', taille); };
}

export function libre(v) {
  const l = []; let ins = S.reg.instrument === 'guitare' ? 'guitare' : 'piano';
  v.innerHTML = `<a class="retour" href="#jouer">Mélodies</a><h1 class="petit">Clavier et manche libres</h1><div class="haut">${segments('ins', [['piano', 'Piano'], ['guitare', 'Guitare']], ins)}</div><div class="scene"></div><div class="ins libre"></div><p class="actions"><button data-a="eff">Effacer la portée</button></p><p class="note">À la guitare, la portée est écrite une octave plus haut que le son, selon l’usage.</p>`;
  const sc = v.querySelector('.scene'), zi = v.querySelector('.ins');
  const versNote = m => { for (let d = 14; d < 56; d++) for (const x of [0, 1]) { const n = ecrire(deDiat(d, x)); if (midi(n) === m) return n; } };
  const montre = () => { const d = l.slice(-6), bas = d.length && diat(lire(d.at(-1))) < 28 && ins === 'piano'; sc.innerHTML = portee({ cle: bas ? 'fa' : 'sol', s: d.map(n => n + ':n').join(' ') || 'r:r', txt: d.map(n => nom(n, false).replace(' dièse', '♯')), marque: { [d.length - 1]: 'ici' }, mini: 200 }); };
  const poser = () => { zi.innerHTML = ins === 'piano' ? clavier({ de: innerWidth < 760 ? 60 : 48, a: innerWidth < 760 ? 76 : 84, noms: true }) : manche({ cases: innerWidth < 760 ? 5 : 12, noms: true }); montre(); };
  zi.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = +b.dataset.m; note(m, undefined, 1, ins); l.push(versNote(m + (ins === 'guitare' ? 12 : 0))); b.classList.add('appui'); setTimeout(() => b.classList.remove('appui'), 180); montre(); };
  v.onchange = e => { if (e.target.name === 'ins') { ins = e.target.value; l.length = 0; poser(); } };
  v.querySelector('[data-a=eff]').onclick = () => { l.length = 0; montre(); }; poser();
}
