// Écoute au micro : détection de la hauteur (méthode YIN, de Cheveigné et Kawahara, 2002).
/** Fréquence fondamentale d'un signal, ou null si le son est trop faible ou n'a pas de hauteur nette. */
export function hauteur(x, sr, min = 65, max = 1100, seuil = .15) {
  let e = 0; for (const v of x) e += v * v; const rms = Math.sqrt(e / x.length); if (rms < .006) return { f: null, rms };
  const T = Math.min(Math.floor(sr / min), x.length >> 1), t0 = Math.max(2, Math.floor(sr / max)), W = x.length - T, d = new Float32Array(T + 1); d[0] = 1; let som = 0;
  for (let t = 1; t <= T; t++) { let s = 0; for (let i = 0; i < W; i += 2) { const v = x[i] - x[i + t]; s += v * v; } som += s; d[t] = som ? s * t / som : 1; }
  let t = t0; while (t <= T && d[t] >= seuil) t++; if (t > T) return { f: null, rms };
  while (t < T && d[t + 1] < d[t]) t++;
  const a = d[t - 1], b = d[t], c = d[Math.min(T, t + 1)], q = a + c - 2 * b; return { f: sr / (t + (q ? (a - c) / (2 * q) : 0)), rms };
}
export const versMidi = f => 69 + 12 * Math.log2(f / 440);
/** Écart en centièmes de demi-ton entre une hauteur entendue et une note, sans tenir compte de l'octave. */
export const ecartClasse = (m, cible) => { const d = (((m - cible) % 12) + 12) % 12; return (d > 6 ? d - 12 : d) * 100; };
export const microPossible = () => !globalThis.claude && !!globalThis.navigator?.mediaDevices?.getUserMedia;
/** Ouvre le micro et appelle sur({ midi, rms }) une vingtaine de fois par seconde. Renvoie une fonction d'arrêt. */
export async function ouvrirMicro(sur) {
  const fl = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* non géré */ }
  const c = new (globalThis.AudioContext || globalThis.webkitAudioContext)(), s = c.createMediaStreamSource(fl), a = c.createAnalyser(); a.fftSize = 4096; s.connect(a); await c.resume().catch(() => {});
  const b = new Float32Array(a.fftSize), id = setInterval(() => { a.getFloatTimeDomainData(b); const h = hauteur(b, c.sampleRate); sur({ midi: h.f ? versMidi(h.f) : null, rms: h.rms }); }, 50);
  return () => { clearInterval(id); fl.getTracks().forEach(t => t.stop()); c.close().catch(() => {}); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* non géré */ } };
}
export const messageMicro = e => (e?.name === 'NotAllowedError' ? 'Le micro est refusé. Autorise-le dans les réglages du navigateur pour cette page, puis réessaie.' : e?.name === 'NotFoundError' ? 'Aucun micro trouvé sur cet appareil.' : 'Le micro n’est pas disponible ici. Il fonctionne dans l’application ouverte depuis son adresse en https.');
