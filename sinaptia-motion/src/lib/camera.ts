import { TIMELINE } from '../config';
import { V3, v3, bezier, clamp, lerp, smooth, easeInOutCubic, mix3 } from './math';
import { axonById, neuronById, NETWORK_CENTER } from './network';

export const W = 1920;
export const H = 1080;
export const FOCAL = 1100;

type Seg = (typeof TIMELINE.impulse)[number];

const ease = (t: number) => lerp(t, t * t * (3 - 2 * t), 0.55);

/** Estado del impulso protagonista en el tiempo t (s). */
export function impulseAt(t: number): { pos: V3; seg: number; u: number; moving: boolean } {
  const segs = TIMELINE.impulse as Seg[];
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    if (t >= s.start) {
      const ax = axonById(s.axon);
      if (t <= s.end) {
        const u = lerp(s.from, s.to, ease((t - s.start) / (s.end - s.start)));
        return { pos: bezier(...ax.p, u), seg: i, u, moving: true };
      }
      // reposa en la neurona destino
      return { pos: neuronById(ax.b).pos, seg: i, u: s.to, moving: false };
    }
  }
  const s0 = segs[0];
  return { pos: bezier(...axonById(s0.axon).p, s0.from), seg: 0, u: s0.from, moving: false };
}

/** Progreso del impulso sobre un axón protagonista (para dejar la estela encendida). */
export function axonProgress(axonId: string, t: number): number {
  const s = (TIMELINE.impulse as Seg[]).find((x) => x.axon === axonId);
  if (!s) return 0;
  if (t < s.start) return 0;
  if (t > s.end) return s.to;
  return lerp(s.from, s.to, ease((t - s.start) / (s.end - s.start)));
}

/** Momento en que el impulso llega a cada neurona protagonista. */
export const ARRIVALS: Record<string, number> = Object.fromEntries(
  (TIMELINE.impulse as Seg[]).map((s) => [axonById(s.axon).b, s.end]),
);

function smoothedFollow(t: number): V3 {
  // promedio gaussiano hacia atrás → la cámara "persigue" el impulso con inercia
  let acc = v3(0, 0, 0);
  let wsum = 0;
  for (let k = 0; k < 14; k++) {
    const dt = k * 0.11;
    const w = Math.exp(-(k * k) / 40);
    const p = impulseAt(Math.max(0, t - dt)).pos;
    acc = v3(acc.x + p.x * w, acc.y + p.y * w, acc.z + p.z * w);
    wsum += w;
  }
  return v3(acc.x / wsum, acc.y / wsum, acc.z / wsum);
}

export type Camera = { pos: V3; focus: number; roll: number };

export function cameraAt(t: number): Camera {
  const { pullback } = TIMELINE;
  const F = smoothedFollow(t);
  // dolly de apertura: arranca muy cerca y se abre hacia la distancia de seguimiento
  const openDist = lerp(360, 640, smooth(0.0, 6.0, t));
  const drift = v3(170 + 36 * Math.sin(t * 0.21), -50 + 28 * Math.sin(t * 0.17 + 1), 0);
  const settle = Math.max(0, t - 19.4) * 14; // tras la última sinapsis, avance lento

  const w = easeInOutCubic(clamp((t - pullback.start) / (pullback.end - pullback.start)));
  const target = mix3(v3(F.x + settle, F.y, F.z), NETWORK_CENTER, w);
  const farDist = 4300 + Math.max(0, t - pullback.end) * 40;
  const dist = Math.exp(lerp(Math.log(openDist), Math.log(farDist), w));
  const pos = v3(target.x + drift.x * (1 - w * 0.85), target.y + drift.y * (1 - w), target.z - dist);
  const roll = 0.55 * Math.sin(t * 0.12 + 0.4) * (1 - 0.6 * w);
  return { pos, focus: dist, roll };
}

export type Proj = { x: number; y: number; s: number; d: number };

export function project(p: V3, cam: Camera): Proj {
  const d = p.z - cam.pos.z;
  const s = FOCAL / Math.max(d, 1e-3);
  return { x: W / 2 + (p.x - cam.pos.x) * s, y: H / 2 + (p.y - cam.pos.y) * s, s, d };
}

export const BLUR_LEVELS = [0, 1.2, 2.4, 4, 6, 8.5, 11.5, 15];

/** Desenfoque por profundidad de campo (px) → índice de capa. */
export function blurLevel(d: number, cam: Camera, extra = 0): number {
  const px = Math.min(15, (Math.abs(d - cam.focus) / cam.focus) * 9.5 + extra);
  let best = 0;
  for (let i = 0; i < BLUR_LEVELS.length; i++) if (Math.abs(BLUR_LEVELS[i] - px) < Math.abs(BLUR_LEVELS[best] - px)) best = i;
  return best;
}

/** Atenuación atmosférica y por cercanía a la lente. */
export function depthFade(d: number, cam: Camera): number {
  const near = smooth(70, 300, d);
  const far = Math.exp(-Math.max(0, d - cam.focus) / (cam.focus * 2.2));
  return near * far;
}
