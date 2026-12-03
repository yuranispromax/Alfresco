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
const SR = 48000;
const N = Math.round(T.duration * SR);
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
  const env = smooth(0.2, 5, t) * (0.55 + 0.25 * smooth(6, 14, t) + 0.35 * smooth(cres.start, cres.peak, t) * (1 - smooth(cres.peak, cres.end + 1, t)))
    * (1 - 0.45 * smooth(T.outro.dimStart, T.outro.dimEnd, t)) * (1 - smooth(T.duration - 1.6, T.duration, t));
  let s = 0;
  for (const [f, a] of pad) s += a * Math.sin(TAU * f * t + Math.sin(TAU * 0.07 * t) * 0.6) * (0.8 + 0.2 * Math.sin(TAU * 0.11 * t + f));
  const v = s * env * 0.32;
  L[i] += v; R[i] += v * 0.96;
}

// 2) Aire: ruido filtrado (paso bajo de un polo), estéreo descorrelacionado
let lpL = 0, lpR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const env = (0.02 + 0.015 * Math.sin(TAU * 0.05 * t)) * smooth(0.5, 4, t) * (1 - smooth(T.duration - 1.6, T.duration, t));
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
[220, 277.18, 329.63, 440].forEach((f, i) => addTone(T.outro.logoIn + i * 0.05, f, 0.07, 2.2, (i - 1.5) * 0.2, 0.12));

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
writeFileSync(join(root, 'public/audio/sinaptia-ambient.wav'), buf);
console.log(`audio ok · ${T.duration}s · pico normalizado`);
