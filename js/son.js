// Son : synthèse Web Audio (piano additif, corde pincée, métronome), sans fichier audio.
import { suite, midi, frequence, pulsation, longueur } from './noyau.js';
let ctx = null, sortie = null, seance = null, bruit = null; const cordes = new Map();
export function audio() {
  if (!ctx) {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return null;
    // Sur iPhone, le type « playback » évite que le bouton silencieux coupe le son (Safari 16.4 et plus).
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* non géré */ }
    ctx = new C({ latencyHint: 'interactive' }); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; sortie = ctx.createGain(); sortie.gain.value = .8; sortie.connect(c).connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
export const contexte = () => ctx;
const HARM = [1, .55, .32, .2, .12, .08, .05, .03];
/** Joue une note (numéro midi, réel accepté) à l'instant t, pendant dur secondes. */
export function note(m, t, dur, timbre = 'piano', vol = 1, dest = sortie) {
  const c = audio(); if (!c) return; t = Math.max(t ?? c.currentTime, c.currentTime); const g = c.createGain(), f = frequence(m), fin = t + dur;
  g.connect(dest || sortie);
  if (timbre === 'guitare') {
    const s = c.createBufferSource(); s.buffer = corde(m); s.connect(g); g.gain.setValueAtTime(.62 * vol, t); g.gain.setValueAtTime(.62 * vol, fin); g.gain.exponentialRampToValueAtTime(.001, fin + .12); s.start(t); s.stop(fin + .15); return;
  }
  if (timbre === 'pur') { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.3 * vol, t + .03); g.gain.setValueAtTime(.3 * vol, Math.max(t + .03, fin - .05)); g.gain.linearRampToValueAtTime(.0001, fin); o.start(t); o.stop(fin + .02); return; }
  // Les partiels aigus d'une corde de piano s'éteignent plus vite que le fondamental.
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, fin); g.gain.exponentialRampToValueAtTime(.001, fin + .18);
  const vie = Math.max(.5, 3.4 - (m - 40) * .035);
  HARM.forEach((a, k) => { const ff = f * (k + 1) * Math.sqrt(1 + .0003 * (k + 1) ** 2); if (ff > 9000) return; const o = c.createOscillator(), h = c.createGain(); o.frequency.value = ff; o.connect(h).connect(g); h.gain.setValueAtTime(.0001, t); h.gain.exponentialRampToValueAtTime(.26 * a, t + .006); h.gain.exponentialRampToValueAtTime(.0004, t + vie / (1 + k * .55)); o.start(t); o.stop(fin + .2); });
}
/** Corde pincée (algorithme de Karplus-Strong), calculée une fois par hauteur. */
function corde(m) {
  if (cordes.has(m)) return cordes.get(m);
  const sr = ctx.sampleRate, f = frequence(m), n = Math.floor(sr * 2.6), b = ctx.createBuffer(1, n, sr), x = b.getChannelData(0), per = sr / f - .5, N = Math.floor(per), fr = per - N, l = new Float32Array(N + 1); let p = 0, av = 0;
  for (let i = 0; i <= N; i++) { av = .5 * av + .5 * (Math.random() * 2 - 1); l[i] = av; }
  let prec = 0, max = 0;
  for (let i = 0; i < n; i++) { const a = l[p], q = l[(p + 1) % (N + 1)], v = a * fr + q * (1 - fr); x[i] = v; const s = .9965 * (.5 * v + .5 * prec); prec = v; l[p] = s; p = (p + 1) % (N + 1); max = Math.max(max, Math.abs(v)); }
  for (let i = 0; i < n; i++) x[i] = x[i] / max * Math.min(1, (n - i) / (sr * .3));
  cordes.set(m, b); return b;
}
export function clic(t, fort, dest = sortie, vol = 1) { const c = audio(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = fort ? 1760 : 1175; o.connect(g).connect(dest || sortie); g.gain.setValueAtTime((fort ? .5 : .32) * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.start(t); o.stop(t + .06); }
export function toc(t, dest = sortie, vol = 1) {
  const c = audio(); if (!c) return; if (!bruit) { bruit = c.createBuffer(1, c.sampleRate * .1, c.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * .012)); }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = bruit; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.value = 2.2 * vol; s.connect(f).connect(g).connect(dest || sortie); s.start(t);
}
export function arreter() { if (!seance) return; const s = seance; seance = null; cancelAnimationFrame(s.raf); clearTimeout(s.min); try { s.g.gain.cancelScheduledValues(0); s.g.gain.setTargetAtTime(0, ctx.currentTime, .015); setTimeout(() => s.g.disconnect(), 150); } catch { /* déjà coupé */ } s.arret?.(); }
export const joue = () => !!seance;
/**
 * Joue une suite. o : { bpm (pulsations par minute), mesure, timbre, decale (demi-tons), clics (métronome), decompte (mesures), sur(i), fin(), arret() }.
 * Renvoie { t0, unite } : instant audio du début de la suite et durée d'une unité en secondes ; null si le son est indisponible.
 */
export function jouer(s, o = {}) {
  arreter(); const c = audio(); if (!c) { o.fin?.(); return null; }
  const l = suite(s), u = 60 / (o.bpm || 80) / pulsation(o.mesure), g = c.createGain(); g.connect(sortie);
  const lm = longueur(o.mesure || '4/4'), p = pulsation(o.mesure), t0 = c.currentTime + .12 + (o.decompte || 0) * lm * u, el = l.filter(e => !e.barre), total = el.length ? el.at(-1).t + el.at(-1).dur : 0;
  if (o.clics || o.decompte) for (let t = -(o.decompte || 0) * lm; t < (o.clics ? total : 0) - .01; t += p) clic(t0 + t * u, ((t % lm) + lm) % lm < .01, g);
  let liee = false; el.forEach((e, i) => {
    if (!e.silence && !liee) { let d = e.dur, j = i; while (el[j].lie && el[j + 1]) d += el[++j].dur; if (e.frappe) { if (!o.muet) toc(t0 + e.t * u, g); } else if (!o.muet) e.n.forEach(n => note(midi(n) + (o.decale || 0), t0 + e.t * u, d * u * .94, o.timbre, e.n.length > 1 ? .7 : 1, g)); } liee = e.lie; });
  const moi = seance = { g, arret: o.arret }; let der = -1;
  const suivre = () => { if (seance !== moi) return; const t = (c.currentTime - t0) / u; let k = -1; for (let i = 0; i < el.length && el[i].t <= t + .01; i++) k = i; if (k !== der && k >= 0 && t < total) { der = k; o.sur?.(k); } moi.raf = requestAnimationFrame(suivre); }; if (o.sur) suivre();
  moi.min = setTimeout(() => { if (seance === moi) { moi.arret = null; arreter(); o.fin?.(); } }, (t0 - c.currentTime + total * u + .25) * 1000);
  return { t0, unite: u, total };
}
