/**
 * Red neuronal procedural y determinista (misma semilla → mismo resultado en cada frame).
 */
import { V3, v3, rng, bezier, sub, len, add, mul, clamp } from './math';

export const RINGS = 6; // anillos de activación (del soma hacia las puntas)
export const WIDTH_CLASSES = [0.55, 1.0, 1.7, 2.8];

export type Neuron = {
  id: string;
  pos: V3;
  r: number;
  hero: boolean;
  /** paths agrupados: [ring][widthClass] → path d (coordenadas locales) */
  paths: string[][];
  extent: number;
  /** activación por la cresta de la pieza (s) */
  waveTime: number;
};

export type Axon = {
  id: string;
  a: string;
  b: string;
  p: [V3, V3, V3, V3];
  width: number;
  hero: boolean;
  samples: V3[];
  pulsePeriod: number;
  pulsePhase: number;
};

type Seg = { d: string; w: number; o: number };

function growTree(rand: () => number, r: number, depth: number, scale: number, rot: number): { segs: Seg[]; extent: number } {
  const segs: Seg[] = [];
  let maxDist = 1;
  const branch = (x: number, y: number, ang: number, L: number, w: number, lvl: number, dist: number) => {
    const ex = x + Math.cos(ang) * L;
    const ey = y + Math.sin(ang) * L;
    const bend = (rand() - 0.5) * 0.55 * L;
    const cx = (x + ex) / 2 + Math.cos(ang + Math.PI / 2) * bend;
    const cy = (y + ey) / 2 + Math.sin(ang + Math.PI / 2) * bend;
    const nd = dist + L;
    maxDist = Math.max(maxDist, nd);
    segs.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, w, o: nd });
    if (lvl <= 0) return;
    const n = rand() < 0.18 ? 3 : rand() < 0.8 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const spread = (0.28 + rand() * 0.42) * (n === 1 ? 0.4 : 1);
      const a2 = ang + (n === 1 ? (rand() - 0.5) * spread : (i / (n - 1) - 0.5) * 2 * spread) + (rand() - 0.5) * 0.2;
      branch(ex, ey, a2, L * (0.58 + rand() * 0.24), w * 0.62, lvl - 1, nd);
    }
  };
  const primaries = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < primaries; i++) {
    const ang = rot + (i / primaries) * Math.PI * 2 + (rand() - 0.5) * 0.7;
    const sx = Math.cos(ang) * r * 0.85;
    const sy = Math.sin(ang) * r * 0.85;
    branch(sx, sy, ang, scale * (0.55 + rand() * 0.6), r * 0.16, depth, 0);
  }
  segs.forEach((s) => (s.o = clamp(s.o / maxDist)));
  return { segs, extent: maxDist + r };
}

function bucketize(segs: Seg[]): string[][] {
  const out: string[][] = Array.from({ length: RINGS }, () => WIDTH_CLASSES.map(() => ''));
  for (const s of segs) {
    const ring = Math.min(RINGS - 1, Math.floor(s.o * RINGS));
    let wc = 0;
    for (let i = 0; i < WIDTH_CLASSES.length; i++) if (s.w >= WIDTH_CLASSES[i] * 0.8) wc = i;
    out[ring][wc] += s.d;
  }
  return out;
}

const rand = rng(20260317);

// ── Cadena protagonista ────────────────────────────────────────────────
const HERO: { id: string; pos: V3; r: number }[] = [
  { id: 'N0', pos: v3(0, 0, 0), r: 26 },
  { id: 'N1', pos: v3(920, -260, 520), r: 25 },
  { id: 'N2', pos: v3(1760, 190, 1120), r: 27 },
  { id: 'N3', pos: v3(2660, -120, 1640), r: 26 },
];
const UPSTREAM = { id: 'NU', pos: v3(-1250, 520, -160), r: 20 };

export const neurons: Neuron[] = [];

function makeNeuron(id: string, pos: V3, r: number, hero: boolean, depth: number, scale: number): Neuron {
  const { segs, extent } = growTree(rand, r, depth, scale, rand() * Math.PI * 2);
  return { id, pos, r, hero, paths: bucketize(segs), extent, waveTime: 0 };
}

for (const h of HERO) neurons.push(makeNeuron(h.id, h.pos, h.r, true, 4, 150));
neurons.push(makeNeuron(UPSTREAM.id, UPSTREAM.pos, UPSTREAM.r, false, 3, 120));

// ── Red de fondo ──────────────────────────────────────────────────────
const CAM_OFFSET_Z = -620;
const camPathPts: V3[] = [];
for (let i = 0; i < HERO.length - 1; i++) {
  for (let k = 0; k <= 10; k++) {
    const p = HERO[i].pos, q = HERO[i + 1].pos;
    camPathPts.push(v3(p.x + (q.x - p.x) * (k / 10), p.y + (q.y - p.y) * (k / 10), p.z + (q.z - p.z) * (k / 10) + CAM_OFFSET_Z * 0.6));
  }
}
const heroPts = [...HERO.map((h) => h.pos), UPSTREAM.pos];

let tries = 0;
while (neurons.length < 92 && tries < 6000) {
  tries++;
  const p = v3(-2900 + rand() * 8600, -2300 + rand() * 4600, -700 + rand() * 4600);
  if (camPathPts.some((c) => len(sub(c, p)) < 520)) continue;
  if (heroPts.some((c) => len(sub(c, p)) < 560)) continue;
  if (neurons.some((n) => len(sub(n.pos, p)) < 430)) continue;
  const r = 13 + rand() * 13;
  neurons.push(makeNeuron(`B${neurons.length}`, p, r, false, rand() < 0.5 ? 3 : 2, 90 + rand() * 90));
}

// ── Axones ────────────────────────────────────────────────────────────
export const axons: Axon[] = [];
const byId = (id: string) => neurons.find((n) => n.id === id)!;

function makeAxon(id: string, a: Neuron, b: Neuron, hero: boolean, width: number): Axon {
  const d = sub(b.pos, a.pos);
  const L = len(d);
  const jit = () => v3((rand() - 0.5) * L * 0.38, (rand() - 0.5) * L * 0.38, (rand() - 0.5) * L * 0.2);
  const p0 = add(a.pos, mul(d, (a.r * 0.9) / L));
  const p3 = add(b.pos, mul(d, (-b.r * 1.6) / L));
  const p1 = add(add(a.pos, mul(d, 0.3)), jit());
  const p2 = add(add(a.pos, mul(d, 0.7)), jit());
  const samples: V3[] = [];
  const N = hero ? 64 : 28;
  for (let i = 0; i <= N; i++) samples.push(bezier(p0, p1, p2, p3, i / N));
  return { id, a: a.id, b: b.id, p: [p0, p1, p2, p3], width, hero, samples, pulsePeriod: 2.6 + rand() * 4.5, pulsePhase: rand() * 10 };
}

axons.push(makeAxon('A0', byId('NU'), byId('N0'), true, 2.4));
axons.push(makeAxon('A1', byId('N0'), byId('N1'), true, 2.6));
axons.push(makeAxon('A2', byId('N1'), byId('N2'), true, 2.6));
axons.push(makeAxon('A3', byId('N2'), byId('N3'), true, 2.6));

const linked = new Set<string>(['NU|N0', 'N0|N1', 'N1|N2', 'N2|N3']);
for (const n of neurons) {
  const near = neurons
    .filter((m) => m !== n)
    .map((m) => ({ m, d: len(sub(m.pos, n.pos)) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n.hero ? 3 : 2);
  for (const { m, d } of near) {
    if (d > 1500) continue;
    const key = [n.id, m.id].sort().join('|');
    const key2 = [m.id, n.id].join('|');
    if (linked.has(key) || linked.has(key2) || linked.has(`${n.id}|${m.id}`)) continue;
    linked.add(key);
    axons.push(makeAxon(`X${axons.length}`, n, m, false, 1.3 + rand() * 0.6));
  }
}

// ── Tiempo de activación de la cresta (propagación desde la cadena) ───
const center = v3(1300, -40, 820);
for (const n of neurons) {
  const dist = len(sub(n.pos, center));
  n.waveTime = dist / 1500 + rand() * 0.5;
}

export const neuronById = byId;
export const axonById = (id: string) => axons.find((a) => a.id === id)!;
export const NETWORK_CENTER = center;
