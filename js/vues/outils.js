import { S, garder } from '../etat.js';
import { lien, segments } from '../commun.js';
import { CORDES, NOMCORDES, nomMidi, frequence } from '../noyau.js';
import { audio, clic, note } from '../son.js';
import { microPossible, ouvrirMicro, messageMicro } from '../ecoute.js';

export function outils(v) {
  v.innerHTML = `<header class="tete"><h1>Outils</h1><p>À garder ouverts à côté de ton instrument.</p></header><ul class="liste grande">
    ${lien('metronome', 'Métronome', 'Tempo, mesure et subdivisions.')}${lien('accordeur', 'Accordeur', 'Au micro, ou à l’oreille avec les notes de référence.')}${lien('libre', 'Clavier et manche libres', 'Cherche une note et lis-la sur la portée.')}${lien('apprendre', 'Lexique', 'En bas de la page des leçons.')}</ul>`;
}
const MOTS = [[60, 'Très lent (Largo)'], [76, 'Lent (Adagio)'], [108, 'Allant (Andante)'], [120, 'Modéré (Moderato)'], [168, 'Vif (Allegro)'], [999, 'Très rapide (Presto)']];
export function metronome(v) {
  let bpm = 72, temps = 4, div = 1, id = null, t = 0, n = 0, taps = [], ecran = 0;
  v.innerHTML = `<a class="retour" href="#outils">Outils</a><h1 class="petit">Métronome</h1><div class="metro"><div class="battements" aria-hidden="true"></div><p class="geant" id="b">72</p><p class="sous" id="mot"></p>
    <div class="regle"><button data-d="-1" aria-label="Ralentir">−</button><input id="bpm" type="range" min="40" max="208" value="72" aria-label="Tempo en battements par minute"><button data-d="1" aria-label="Accélérer">+</button></div>
    <div class="actions"><button class="fort" data-a="go">Démarrer</button><button data-a="tap">Taper le tempo</button></div>
    <h2>Temps par mesure</h2>${segments('temps', [1, 2, 3, 4, 5, 6].map(x => [x, x]), 4)}<h2>Subdivision</h2>${segments('div', [[1, 'Noires'], [2, 'Croches'], [3, 'Triolets'], [4, 'Doubles']], 1)}<p class="note">Les noms italiens décrivent un caractère : les limites en bpm varient d’un métronome à l’autre.</p></div>`;
  const $ = s => v.querySelector(s), bat = $('.battements');
  const montrer = () => { $('#b').textContent = bpm; $('#bpm').value = bpm; $('#mot').textContent = MOTS.find(m => bpm < m[0])[1]; }, points = () => { bat.innerHTML = '<i></i>'.repeat(temps); };
  const regler = x => { bpm = Math.max(40, Math.min(208, Math.round(x))); montrer(); };
  // Les clics sont programmés un peu en avance sur l'horloge audio : le tempo ne dépend pas de l'affichage.
  const tour = () => { const c = audio(); while (t < c.currentTime + .15) { const temp = Math.floor(n / div) % temps, plein = n % div === 0; clic(t, plein && temp === 0 && temps > 1, undefined, plein ? 1.2 : .4); if (plein) setTimeout(() => { if (id) [...bat.children].forEach((p, i) => p.classList.toggle('ici', i === temp)); }, Math.max(0, (t - c.currentTime) * 1000)); t += 60 / bpm / div; n++; } };
  const arret = () => { clearInterval(id); id = null; try { ecran?.release?.(); } catch { /* déjà libéré */ } ecran = 0; };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) regler(bpm + +b.dataset.d);
    if (b.dataset.a === 'go') { if (id) { arret(); b.textContent = 'Démarrer'; [...bat.children].forEach(p => p.classList.remove('ici')); return; } const c = audio(); if (!c) return; b.textContent = 'Arrêter'; t = c.currentTime + .1; n = 0; id = setInterval(tour, 40); try { const w = await navigator.wakeLock?.request('screen'); if (id) ecran = w; else w?.release(); } catch { /* écran non retenu */ } }
    if (b.dataset.a === 'tap') { const x = performance.now(); if (taps.length && x - taps.at(-1) > 2000) taps = []; taps.push(x); taps = taps.slice(-6); if (taps.length > 2) regler(60000 * (taps.length - 1) / (taps.at(-1) - taps[0])); }
  };
  v.onchange = e => { if (e.target.name === 'temps') { temps = +e.target.value; n = 0; points(); } if (e.target.name === 'div') { div = +e.target.value; n = 0; } };
  $('#bpm').oninput = e => regler(+e.target.value); montrer(); points();
  const cache = () => { if (document.hidden && id) { arret(); $('[data-a=go]').textContent = 'Démarrer'; } }; document.addEventListener('visibilitychange', cache);
  return () => { arret(); document.removeEventListener('visibilitychange', cache); };
}
export function accordeur(v) {
  const ok = microPossible(); let stop = null, parti = false, hist = [], sourd = 0;
  v.innerHTML = `<a class="retour" href="#outils">Outils</a><h1 class="petit">Accordeur</h1><div class="plateau"><div class="zone"><div class="scene cadran"><p class="geant" id="nt">–</p><div class="jauge-note" aria-hidden="true"><i class="centre"></i><i class="aig" hidden></i></div><p id="ec" role="status">${ok ? 'Active le micro et joue une corde.' : 'Le micro n’est pas accessible ici : accorde à l’oreille avec les cordes ci-contre. L’accordeur au micro fonctionne dans l’application ouverte depuis son adresse en https.'}</p></div>${ok ? '<p class="actions"><button class="fort" data-a="mic">Activer le micro</button></p>' : ''}</div>
    <div class="cote"><h2 class="premier">Cordes de la guitare</h2><p class="sous">Écoute la référence, puis tends ou détends la corde jusqu’à entendre la même hauteur.</p><div class="cordes">${CORDES.map((m, i) => `<button data-n="${m}"><b>${NOMCORDES[i]}</b><small>corde ${i + 1}</small></button>`).reverse().join('')}</div>
    <h2>Diapason</h2><div class="cordes"><button data-n="69"><b>la</b><small id="hz"></small></button></div><div class="reglage"><label for="la">Référence du la : <b id="lv"></b> Hz</label><input id="la" type="range" min="430" max="446" value="${S.reg.la}"></div><p class="note">La norme ISO 16 fixe le la à 440 Hz. Certains orchestres jouent un peu plus haut.</p></div></div>`;
  const $ = s => v.querySelector(s), aig = $('.aig'), jn = $('.jauge-note'), decal = () => 12 * Math.log2(S.reg.la / 440), montrer = () => { $('#lv').textContent = S.reg.la; $('#hz').textContent = S.reg.la + ' Hz'; };
  const entendre = ({ midi: m }) => {
    if (performance.now() < sourd || m == null) return; hist.push(m - decal()); hist = hist.slice(-7); const tri = [...hist].sort((a, b) => a - b), x = tri[tri.length >> 1]; if (Math.abs(x - hist.at(-1)) > .6) return;
    const p = Math.round(x), c = Math.round((x - p) * 100); $('#nt').textContent = nomMidi(p); aig.hidden = false; aig.style.left = 50 + c * .96 + '%'; const j = Math.abs(c) <= 5; jn.classList.toggle('pres', j); $('#ec').textContent = `${frequence(x, S.reg.la).toFixed(1).replace('.', ',')} Hz : ${j ? 'juste' : c < 0 ? `trop bas de ${-c} centièmes, tends la corde` : `trop haut de ${c} centièmes, détends la corde`}`;
  };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { sourd = performance.now() + 2300; hist = []; note(+b.dataset.n + decal(), undefined, 2, b.dataset.n === '69' ? 'pur' : 'guitare'); }
    if (b.dataset.a === 'mic') { if (stop) { stop(); stop = null; b.textContent = 'Activer le micro'; return; } b.disabled = true; try { const f = await ouvrirMicro(entendre); if (parti) f(); else { stop = f; b.textContent = 'Couper le micro'; $('#ec').textContent = 'Joue une corde à la fois.'; } } catch (x) { $('#ec').textContent = messageMicro(x); } b.disabled = false; }
  };
  $('#la').oninput = e => { S.reg.la = +e.target.value; S.reg.t = Date.now(); montrer(); garder(); }; montrer(); return () => { parti = true; stop?.(); };
}
