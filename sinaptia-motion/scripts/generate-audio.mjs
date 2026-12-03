/**
 * Ambiente sonoro original, sintetizado desde cero (sin muestras de terceros).
 * Lee src/timeline.json → los acentos quedan sincronizados con los pulsos.
 * Salida: public/audio/sinaptia-ambient.wav (48 kHz, estéreo, 16 bit)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = JSON.parse(readFileSync(join(root, 'src/timeline.json'), 'utf8'));
// modo "full": versión institucional con capítulos (src/chapters.json) insertados tras el alejamiento
const FULL = process.argv[2] === 'full';
const P = JSON.parse(readFileSync(join(root, 'src/chapters.json'), 'utf8'));
const S = P.splitScene;
const C = FULL ? P.chapters.reduce((a, c) => a + c.dur, 0) : 0;
const D = FULL ? S + C + (P.outroSceneEnd - S) : T.duration;
const sc = (t) => (!FULL || t < S ? t : t < S + C ? S : t - C); // tiempo de salida → tiempo de escena
const toOut = (x) => (!FULL || x < S ? x : x + C); // tiempo de escena → tiempo de salida
const SR = 48000;
const N = Math.round(D * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);

let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

// 1) Colchón grave: pad A (55 / 82.4 / 110 / 164.8 Hz) con respiración lenta
const pad = [[55, 0.32], [82.41, 0.2], [110, 0.12], [164.81, 0.05]];
const cres = T.crescendo;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const q = sc(t);
  const env = smooth(0.2, 5, q) * (0.55 + 0.25 * smooth(6, 14, q) + 0.35 * smooth(cres.start, cres.peak, q) * (1 - smooth(cres.peak, cres.end + 1, q)))
    * (1 - 0.45 * smooth(T.outro.dimStart, T.outro.dimEnd, q)) * (1 - smooth(D - 1.6, D, t));
  let s = 0;
  for (const [f, a] of pad) s += a * Math.sin(TAU * f * t + Math.sin(TAU * 0.07 * t) * 0.6) * (0.8 + 0.2 * Math.sin(TAU * 0.11 * t + f));
  const v = s * env * 0.32;
  L[i] += v; R[i] += v * 0.96;
}

// 2) Aire: ruido filtrado (paso bajo de un polo), estéreo descorrelacionado
let lpL = 0, lpR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const env = (0.02 + 0.015 * Math.sin(TAU * 0.05 * t)) * smooth(0.5, 4, t) * (1 - smooth(D - 1.6, D, t));
  lpL += 0.012 * (rnd() - lpL); lpR += 0.012 * (rnd() - lpR);
  L[i] += lpL * env * 6; R[i] += lpR * env * 6;
}

// utilidades de eventos
const addTone = (t0, f, amp, decay, pan = 0, attack = 0.004) => {
  const start = Math.round(t0 * SR), len = Math.round((decay * 6) * SR);
  for (let k = 0; k < len && start + k < N; k++) {
    const t = k / SR;
    const e = Math.min(1, t / attack) * Math.exp(-t / decay);
    const v = Math.sin(TAU * f * t) * e * amp;
    L[start + k] += v * (1 - Math.max(0, pan)); R[start + k] += v * (1 + Math.min(0, pan));
  }
};
const addSwell = (t0, t1, amp, cutoff) => {
  let lp = 0;
  const a = Math.round(t0 * SR), b = Math.round(t1 * SR);
  for (let i = a; i < b && i < N; i++) {
    const x = (i - a) / (b - a);
    const e = Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.25)), 2) * (x < 0.8 ? 1 : 1 - (x - 0.8) / 0.2);
    lp += cutoff * (rnd() - lp);
    L[i] += lp * e * amp; R[i] += lp * e * amp * 0.9;
  }
};

// 3) Destello de apertura: soplo filtrado + golpe grave contenido
addSwell(T.flash.start - 0.25, T.flash.end, 0.5, 0.05);
addTone(T.flash.peak, 42, 0.55, 0.7, 0, 0.02);
addTone(T.flash.peak, 1760, 0.05, 0.9);

// 4) Acentos sinápticos: uno por llegada del impulso (+ “tic” al salir)
const notes = [659.25, 739.99, 830.61, 987.77];
T.impulse.forEach((s, i) => {
  addTone(s.start, 2400, 0.018, 0.05, i % 2 ? 0.3 : -0.3);
  addTone(s.end, notes[i], 0.09, 1.1, (i - 1.5) * 0.25);
  addTone(s.end, notes[i] * 2.0, 0.025, 0.6, (i - 1.5) * 0.25);
  addTone(s.end, 55, 0.25, 0.35, 0, 0.01);
});

// 5) Cresta: pequeños destellos dispersos + soplo
addSwell(cres.start, cres.end + 0.5, 0.35, 0.03);
for (let k = 0; k < 26; k++) {
  const tt = cres.start + 0.4 + (k / 26) * (cres.end - cres.start - 0.8) + rnd() * 0.15;
  addTone(tt, notes[k % 4] * (k % 3 === 0 ? 2 : 1), 0.02 + 0.02 * smooth(cres.start, cres.peak, tt), 0.5, rnd() * 0.7);
}

// 6) Cierre de marca: acorde cálido de resolución
[220, 277.18, 329.63, 440].forEach((f, i) => addTone(toOut(T.outro.logoIn) + i * 0.05, f, 0.07, 2.2, (i - 1.5) * 0.2, 0.12));

// 7) Capítulos (solo versión completa): acento suave en cada cambio + acorde de contacto
if (FULL) {
  let at = S;
  P.chapters.forEach((c, i) => {
    // necesidad: tono grave y opaco · solución: destello sináptico brillante
    const sol = at + (c.need ? c.need.dur : 0);
    if (c.need) { addTone(at, 110, 0.07, 1.4, 0, 0.3); addTone(at, 164.81, 0.03, 1.2, 0, 0.3); }
    addSwell(sol - 0.6, sol + 0.5, 0.2, 0.04);
    addTone(sol, notes[i % 4], 0.07, 1.1, (i % 2 ? 0.25 : -0.25));
    addTone(sol, notes[i % 4] * 2, 0.022, 0.6, (i % 2 ? 0.25 : -0.25));
    addTone(sol, 55, 0.2, 0.35, 0, 0.01);
    if (c.decision) addTone(sol + c.voiceDur * 0.5 + 1.5, notes[(i + 2) % 4] * 1.5, 0.035, 0.7, 0.2);
    at += c.dur;
  });
  [329.63, 440, 554.37].forEach((f, i) => addTone(toOut(P.contact.sceneIn) + i * 0.06, f, 0.045, 1.6, (i - 1) * 0.2, 0.1));
}

// normalizar a -3 dBFS con limitador suave
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.7 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.tanh(L[i] * g) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[i] * g) * 32767), 46 + i * 4);
}
mkdirSync(join(root, 'public/audio'), { recursive: true });
const outName = FULL ? 'sinaptia-ambient-full.wav' : 'sinaptia-ambient.wav';
writeFileSync(join(root, 'public/audio', outName), buf);
console.log(`audio ok · ${outName} · ${D.toFixed(2)}s · pico normalizado`);
