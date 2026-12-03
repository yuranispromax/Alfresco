import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, TIMELINE } from '../config';
import { clamp, smooth, bezier, V3 } from '../lib/math';
import { axons, neurons, RINGS, WIDTH_CLASSES, Axon } from '../lib/network';
import {
  ARRIVALS, BLUR_LEVELS, Camera, W, H, axonProgress, blurLevel, cameraAt, depthFade, impulseAt, project,
} from '../lib/camera';

type Layers = React.ReactNode[][];

const sustainHero = 0.36;

/** Intensidad global de las fibras en reposo (oscuridad inicial → red visible → atenuación final). */
export function exposure(t: number) {
  const { outro } = TIMELINE;
  const open = 0.12 * smooth(0.6, 3.0, t) + 0.88 * smooth(2.5, 11, t);
  const dim = 1 - 0.68 * smooth(outro.dimStart, outro.dimEnd, t);
  return { open, dim };
}

export function crescendo(t: number) {
  const c = TIMELINE.crescendo;
  return smooth(c.start, c.peak, t) * (1 - smooth(c.peak, c.end, t));
}

function heroActivation(id: string, t: number, o: number): number {
  const tA = ARRIVALS[id];
  if (tA === undefined) return 0;
  const reveal = id === 'N0' ? 2.6 : 1.5;
  const tl = t - tA - o * reveal;
  if (tl < 0) return 0;
  return smooth(0, 0.3, tl) * (sustainHero + (1 - sustainHero) * Math.exp(-tl / 1.2));
}

function waveActivation(waveTime: number, t: number, o: number): number {
  const c = TIMELINE.crescendo;
  const tw = t - (c.start + waveTime) - o * 0.9;
  if (tw < 0) return 0;
  const env = 1 - smooth(c.peak + 0.6, c.end + 1.2, t);
  return smooth(0, 0.35, tw) * (0.28 + 0.66 * Math.exp(-tw / 1.4)) * env;
}

function polyline(ax: Axon, u0: number, u1: number, cam: Camera) {
  u0 = clamp(u0);
  u1 = clamp(u1);
  if (u1 - u0 < 1e-4) return null;
  const N = ax.samples.length - 1;
  const pts: V3[] = [bezier(...ax.p, u0)];
  for (let i = Math.ceil(u0 * N); i < u1 * N; i++) pts.push(ax.samples[i]);
  pts.push(bezier(...ax.p, u1));
  const pr = pts.map((p) => project(p, cam)).filter((q) => q.d > 60);
  if (pr.length < 2) return null;
  const mid = pr[Math.floor(pr.length / 2)];
  const d = 'M' + pr.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L');
  return { d, mid };
}

export const NeuralScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const { open, dim } = exposure(t);
  const cres = crescendo(t);
  const outroBlur = 3.5 * smooth(TIMELINE.outro.dimStart, TIMELINE.outro.dimEnd + 0.6, t);
  const layers: Layers = BLUR_LEVELS.map(() => []);
  const push = (lvl: number, n: React.ReactNode) => layers[lvl].push(n);

  // ── Neuronas ──────────────────────────────────────────────────────
  for (const n of neurons) {
    const p = project(n.pos, cam);
    if (p.d < 70) continue;
    const radius = n.extent * p.s;
    if (p.x + radius < -60 || p.x - radius > W + 60 || p.y + radius < -60 || p.y - radius > H + 60) continue;
    const fade = depthFade(p.d, cam);
    if (fade < 0.01) continue;
    const lvl = blurLevel(p.d, cam, outroBlur);
    const baseOp = (n.hero ? 0.7 : 0.55) * open * dim * fade;
    const litColor = n.hero ? COLORS.primary : COLORS.secondary;

    const ringLit: number[] = [];
    for (let r = 0; r < RINGS; r++) {
      const o = (r + 0.5) / RINGS;
      const a = Math.max(n.hero ? heroActivation(n.id, t, o) : 0, waveActivation(n.waveTime, t, o) * (n.hero ? 0.6 : 1));
      ringLit.push(a * fade * dim);
    }
    // N0 se revela con la llegada del impulso, aunque la red siga oscura
    const reveal = n.id === 'N0' ? smooth(ARRIVALS.N0 - 1.2, ARRIVALS.N0 + 2.2, t) * 0.55 * fade : 0;
    const baseOpacity = Math.max(baseOp, reveal);

    const strokes: React.ReactNode[] = [];
    for (let r = 0; r < RINGS; r++) {
      for (let w = 0; w < WIDTH_CLASSES.length; w++) {
        const d = n.paths[r][w];
        if (!d) continue;
        strokes.push(
          <path key={`b${r}${w}`} d={d} stroke={COLORS.fiber} strokeWidth={WIDTH_CLASSES[w]} strokeOpacity={baseOpacity} fill="none" strokeLinecap="round" />,
        );
        if (ringLit[r] > 0.01) {
          strokes.push(
            <path key={`l${r}${w}`} d={d} stroke={litColor} strokeWidth={WIDTH_CLASSES[w] * 1.05} strokeOpacity={Math.min(1, ringLit[r])} fill="none" strokeLinecap="round" />,
          );
        }
      }
    }
    const core = ringLit[0];
    push(
      lvl,
      <g key={n.id} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.s.toFixed(4)})`}>
        {core > 0.01 && <circle r={n.r * 7} fill="url(#bloom)" opacity={core * 0.55} />}
        {strokes}
        <circle r={n.r} fill="url(#somaBase)" opacity={Math.min(1, baseOpacity * 1.4)} />
        {core > 0.01 && <circle r={n.r * 1.02} fill={n.hero ? 'url(#somaLit)' : 'url(#somaLit2)'} opacity={Math.min(1, core * 1.2)} />}
      </g>,
    );

    // destello sináptico al recibir el impulso
    const tA = ARRIVALS[n.id];
    if (tA !== undefined && t >= tA && t < tA + 2.2) {
      const k = t - tA;
      const burst = Math.exp(-k / 0.45) * dim;
      const rr = n.r * (2.5 + 7 * (1 - Math.exp(-k / 0.35)));
      push(
        Math.max(0, lvl - 1),
        <g key={`burst${n.id}`} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.s.toFixed(4)})`}>
          <circle r={rr} fill="url(#bloom)" opacity={burst * 0.9} />
          <circle r={n.r * 1.6} fill="url(#core)" opacity={burst} />
        </g>,
      );
    }
  }

  // ── Axones ────────────────────────────────────────────────────────
  const amb = (0.08 + 0.22 * smooth(5, 14, t) + 0.85 * cres) * dim;
  for (const ax of axons) {
    const chunks = ax.hero ? 8 : 4;
    for (let c = 0; c < chunks; c++) {
      const pl = polyline(ax, c / chunks, (c + 1) / chunks + 0.004, cam);
      if (!pl) continue;
      const fade = depthFade(pl.mid.d, cam);
      if (fade < 0.01) continue;
      const lvl = blurLevel(pl.mid.d, cam, outroBlur);
      const op = (ax.hero ? 0.7 : 0.5) * open * dim * fade;
      push(lvl, <path key={`${ax.id}c${c}`} d={pl.d} stroke={COLORS.fiber} strokeOpacity={op} strokeWidth={ax.width * pl.mid.s} fill="none" strokeLinecap="round" />);
    }

    const lit = (u0: number, u1: number, color: string, opacity: number, wMul: number, key: string, extraBlur = 0) => {
      if (opacity < 0.01) return;
      const pl = polyline(ax, u0, u1, cam);
      if (!pl) return;
      const fade = depthFade(pl.mid.d, cam);
      const lvl = Math.min(BLUR_LEVELS.length - 1, blurLevel(pl.mid.d, cam, outroBlur) + extraBlur);
      push(lvl, <path key={key} d={pl.d} stroke={color} strokeOpacity={Math.min(1, opacity * fade)} strokeWidth={ax.width * wMul * pl.mid.s} fill="none" strokeLinecap="round" />);
    };
    const head = (u: number, size: number, opacity: number, key: string) => {
      const q = project(bezier(...ax.p, u), cam);
      if (q.d < 70 || opacity < 0.01) return;
      const fade = depthFade(q.d, cam);
      const lvl = Math.max(0, blurLevel(q.d, cam, outroBlur) - 1);
      push(
        lvl,
        <g key={key} transform={`translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) scale(${q.s.toFixed(4)})`} opacity={opacity * fade}>
          <circle r={size * 9} fill="url(#bloom)" />
          <circle r={size * 2.2} fill="url(#core)" />
        </g>,
      );
    };

    if (ax.hero) {
      const seg = TIMELINE.impulse.find((s) => s.axon === ax.id)!;
      const u = axonProgress(ax.id, t);
      if (u > seg.from) {
        const sustain = (0.34 + 0.45 * cres) * dim;
        lit(seg.from, u, COLORS.primary, sustain, 1.0, `${ax.id}sus`);
        const moving = t >= seg.start && t <= seg.end + 0.15;
        if (moving) {
          lit(u - 0.16, u, COLORS.primary, 0.55, 2.4, `${ax.id}tr1`, 1);
          lit(u - 0.06, u, COLORS.highlight, 0.85, 1.2, `${ax.id}tr2`);
          head(u, 6, 1 - smooth(seg.end, seg.end + 0.15, t), `${ax.id}head`);
        }
      }
      // antes de arrancar, punto latente en el origen del primer impulso
      if (ax.id === 'A0' && t < seg.start) head(seg.from, 5, smooth(0.5, 0.9, t), 'A0spark');
    } else if (amb > 0.02) {
      const cycle = ((t + ax.pulsePhase) / ax.pulsePeriod) % 1.4;
      if (cycle <= 1) {
        lit(cycle - 0.12, cycle, cres > 0.15 ? COLORS.secondary : COLORS.primary, amb * 0.8, 1.4, `${ax.id}p`);
        head(cycle, 3, amb * 0.9, `${ax.id}ph`);
      }
    }
  }

  const vis = layers
    .map((nodes, i) => ({ nodes, i }))
    .filter((l) => l.nodes.length)
    .reverse();

  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id="bloom">
            <stop offset="0" stopColor={COLORS.primary} stopOpacity={0.55} />
            <stop offset="0.35" stopColor={COLORS.primary} stopOpacity={0.16} />
            <stop offset="1" stopColor={COLORS.primary} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="core">
            <stop offset="0" stopColor={COLORS.highlight} stopOpacity={1} />
            <stop offset="0.45" stopColor={COLORS.primary} stopOpacity={0.7} />
            <stop offset="1" stopColor={COLORS.primary} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="somaBase" cx="0.42" cy="0.4">
            <stop offset="0" stopColor="#3B6077" />
            <stop offset="0.7" stopColor={COLORS.fiber} />
            <stop offset="1" stopColor={COLORS.fiber} stopOpacity={0.6} />
          </radialGradient>
          <radialGradient id="somaLit" cx="0.42" cy="0.4">
            <stop offset="0" stopColor={COLORS.highlight} />
            <stop offset="0.45" stopColor={COLORS.primary} />
            <stop offset="1" stopColor={COLORS.primary} stopOpacity={0.5} />
          </radialGradient>
          <radialGradient id="somaLit2" cx="0.42" cy="0.4">
            <stop offset="0" stopColor={COLORS.highlight} stopOpacity={0.8} />
            <stop offset="0.5" stopColor={COLORS.secondary} />
            <stop offset="1" stopColor={COLORS.secondary} stopOpacity={0.4} />
          </radialGradient>
        </defs>
      </svg>
      {vis.map(({ nodes, i }) => (
        <svg
          key={i}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, overflow: 'visible', mixBlendMode: 'screen', filter: BLUR_LEVELS[i] ? `blur(${BLUR_LEVELS[i]}px)` : undefined }}
        >
          {nodes}
        </svg>
      ))}
    </AbsoluteFill>
  );
};

export function impulseScreen(t: number) {
  return project(impulseAt(t).pos, cameraAt(t));
}
