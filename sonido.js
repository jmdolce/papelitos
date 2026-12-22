/* Sonidos hechos con código: vidrio, papel, bruma y campanitas. Sin archivos. */
let C = null, sal = null, ruido = null, fuegoN = null, mudo = false;
export function silencio(x) { mudo = x; if (sal) sal.gain.setTargetAtTime(x ? 0 : .75, C.currentTime, .05); if (x) fuego(null); }
/* iPhone solo deja sonar después de un toque */
export function despertar() {
  if (mudo) return; try {
    if (!C) { C = new (window.AudioContext || window.webkitAudioContext)(); sal = C.createGain(); sal.gain.value = .75; const k = C.createDynamicsCompressor(); sal.connect(k); k.connect(C.destination); ruido = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = ruido.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = u * .97 + (Math.random() * 2 - 1) * .12; d[i] = u * 2.2 + (Math.random() * 2 - 1) * .18; } }
    if (C.state !== 'running') C.resume();
  } catch { C = null; }
}
const vale = () => C && !mudo && C.state === 'running';
function tono(f, v, dur, cuando = 0, tipo = 'sine') { const t = C.currentTime + cuando, o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + .05); }
function soplo(f, q, v, dur, cuando = 0, hasta = f, tipo = 'bandpass') { const t = C.currentTime + cuando, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(hasta, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(sal); s.start(t, Math.random()); s.stop(t + dur + .05); }
export const son = {
  vidrio(v = 1) { if (!vale()) return; const b = 1900 + Math.random() * 500;[1, 2.32, 3.86, 5.1].forEach((k, i) => tono(b * k, .11 * v / (i + 1), .9 / (i * .7 + 1))); },
  papel(v = 1) { if (!vale()) return; for (let i = 0; i < 3; i++) soplo(2600 + Math.random() * 2600, .8, .13 * v, .07 + Math.random() * .05, i * .055); },
  doblar() { if (!vale()) return; soplo(3200, .7, .3, .2, 0, 5200); soplo(2600, .7, .26, .2, .2, 4600); soplo(700, .8, .16, .5, .42, 1700); },
  desplegar() { if (!vale()) return; soplo(2400, .7, .3, .24, 0, 5200); soplo(3000, .7, .3, .22, .22, 5600); },
  campanas() { if (!vale()) return;[523, 659, 784, 1047, 1319].forEach((f, i) => { tono(f, .1, 2.2, i * .085); tono(f * 2.01, .035, 1.4, i * .085); }); },
  sello() { if (!vale()) return; tono(74, .7, .35); tono(52, .5, .45); soplo(500, .7, .5, .12); son.acorde(); },
  acorde() { [392, 494, 587, 784, 988].forEach((f, i) => tono(f, .075, 2.6, .16 + i * .05, 'triangle')); },
  quiebre() { if (!vale()) return; soplo(2100, 1.4, .5, .05); soplo(900, 1, .45, .09, .02); tono(180, .16, .09); soplo(3600, 1.2, .2, .06, .07); },
  candado() { if (!vale()) return;[640, 1130, 1710].forEach((f, i) => tono(f, .16 / (i + 1), .35, 0, 'triangle')); soplo(3800, 1, .3, .08); son.campanas(); },
  fosforo() { if (!vale()) return; soplo(5200, .6, .5, .35, 0, 2200); soplo(900, .5, .3, .9, .25, 380); },
  nacer() { if (!vale()) return; soplo(260, .8, .6, 1.5, 0, 900); tono(220, .06, 1.7); tono(330, .05, 1.5, .3); tono(440, .05, 1.3, .7); }
};
export function fuego(tono_) {
  if (!C) return; const t = C.currentTime; if (!tono_ || mudo) { if (fuegoN) { const n = fuegoN; fuegoN = null; n.g.gain.setTargetAtTime(0, t, .22); clearInterval(n.i); setTimeout(() => n.s.stop(), 1600); } return; }
  if (!vale()) return; if (!fuegoN) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = ruido; s.loop = true; b.type = 'lowpass'; b.frequency.value = 240; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(sal); s.start(); fuegoN = { s, b, g, i: setInterval(() => vale() && Math.random() < .35 && tono(1100 + Math.random() * 1500, .012, 1.4), 150) }; }
  fuegoN.g.gain.setTargetAtTime(tono_ === 'azul' ? .5 : .8, t, .15); fuegoN.b.frequency.setTargetAtTime(tono_ === 'azul' ? 420 : 1100, t, .12); if (tono_ === 'rojo') soplo(260, .6, .5, 1.4, 0, 900);
}
