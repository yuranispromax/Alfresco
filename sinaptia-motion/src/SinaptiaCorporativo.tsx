/**
 * SINAPTIA · Video corporativo (≈1:37).
 * Quiénes somos → Propósito → Qué hacemos → Cómo trabajamos → Visión 2030 → Cierre.
 * Textos y tiempos: src/corporate.json. Paleta y tipografía: src/config.ts.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_FAMILY, loadBrandFont } from './lib/fonts';
import { COLORS, LOGO, TYPE } from './config';
import { clamp, rng, smooth } from './lib/math';
import D from './corporate.json';

loadBrandFont();

export const CORP_DURATION = D.duration;

const M = 140; // margen editorial
const F = TYPE.family;
const CYAN = COLORS.primary;

/** Aparición editorial: opacidad + desplazamiento corto, sin desenfoque. */
const rv = (t: number, at: number, d = 0.9) => smooth(at, at + d, t);
const lift = (a: number, px = 26): React.CSSProperties => ({ opacity: a, transform: `translateY(${(1 - a) * px}px)` });
const win = (t: number, from: number, to: number, fin = 0.7, fout = 0.6) => smooth(from, from + fin, t) * (1 - smooth(to - fout, to, t));


/** Texto con *palabras de acento* en cursiva serif cian. */
const ACCENT: React.CSSProperties = { fontFamily: ACCENT_FAMILY, fontStyle: 'italic', fontWeight: 500, color: COLORS.primary, letterSpacing: '-0.01em' };
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <em key={i} style={ACCENT}>{p.slice(1, -1)}</em> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
);

/* ───────────────────────── Fondo ───────────────────────── */

const NODES = (() => {
  const r = rng(7);
  return Array.from({ length: 34 }, () => ({ x: 900 + r() * 1100, y: 60 + r() * 960, ph: r() * 6.28, sp: 0.15 + r() * 0.25, s: 1.5 + r() * 2.2 }));
})();

const Background: React.FC<{ t: number }> = ({ t }) => {
  const pts = NODES.map((n) => ({ x: n.x + Math.sin(t * n.sp + n.ph) * 18, y: n.y + Math.cos(t * n.sp * 0.8 + n.ph) * 14, s: n.s }));
  const links: { a: number; b: number; o: number }[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 230) links.push({ a: i, b: j, o: 1 - d / 230 });
    }
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 80% at 78% 40%, ${COLORS.backgroundLift} 0%, ${COLORS.background} 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${CYAN}2e 1.1px, transparent 1.5px)`,
          backgroundSize: '48px 48px',
          backgroundPosition: `${-t * 3}px ${-t * 1.5}px`,
          maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, black 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, black 30%, transparent 100%)',
          opacity: 0.55,
        }}
      />
      <svg width={1920} height={1080} style={{ position: 'absolute', opacity: 0.32 }}>
        {links.map((l, i) => (
          <line key={i} x1={pts[l.a].x} y1={pts[l.a].y} x2={pts[l.b].x} y2={pts[l.b].y} stroke={COLORS.secondary} strokeWidth={1} strokeOpacity={l.o * 0.7} />
        ))}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.s} fill={i % 5 === 0 ? CYAN : COLORS.textSoft} fillOpacity={i % 5 === 0 ? 0.9 : 0.5} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── Marco corporativo ───────────────────────── */

const Chrome: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 6.0, 84.2, 1.0, 0.8);
  if (a <= 0) return null;
  const idx = D.sections.findIndex((s) => t >= s.from && t < s.to);
  const cur = D.sections[Math.max(0, idx)];
  const prog = clamp((t - cur.from) / (cur.to - cur.from));
  return (
    <AbsoluteFill style={{ opacity: a, fontFamily: F }}>
      <div style={{ position: 'absolute', left: M, top: 58, fontWeight: 600, fontSize: 20, letterSpacing: '0.42em', color: COLORS.text }}>SINAPTIA</div>
      <div style={{ position: 'absolute', right: M, top: 58, display: 'flex', gap: 38 }}>
        {D.sections.map((s, i) => {
          const on = i === idx;
          return (
            <div key={s.id} style={{ fontSize: 17, fontWeight: on ? 500 : 400, letterSpacing: '0.08em', color: on ? COLORS.text : COLORS.textSoft, opacity: on ? 1 : 0.45 }}>
              <span style={{ color: on ? CYAN : 'inherit', marginRight: 8 }}>{String(i + 1).padStart(2, '0')}</span>
              {s.label}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: M, right: M, top: 106, height: 1, background: `${COLORS.textSoft}26` }} />
      <div style={{ position: 'absolute', left: M, right: M, bottom: 100, height: 1, background: `${COLORS.textSoft}1a` }} />
      <div style={{ position: 'absolute', left: M, bottom: 58, fontSize: 17, letterSpacing: '0.14em', color: COLORS.textSoft }}>BARRANQUILLA · COLOMBIA</div>
      <div style={{ position: 'absolute', right: M, bottom: 54, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 160, height: 2, background: `${COLORS.textSoft}33` }}>
          <div style={{ width: `${prog * 100}%`, height: 2, background: CYAN }} />
        </div>
        <div style={{ fontSize: 17, letterSpacing: '0.1em', color: COLORS.textSoft }}>
          <span style={{ color: COLORS.text }}>{String(Math.max(0, idx) + 1).padStart(2, '0')}</span> / {String(D.sections.length).padStart(2, '0')}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Kicker: React.FC<{ n: number; text: string; a: number }> = ({ n, text, a }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: F, ...lift(a, 14) }}>
    <span style={{ fontSize: 22, fontWeight: 600, color: CYAN, letterSpacing: '0.1em' }}>{String(n).padStart(2, '0')}</span>
    <span style={{ width: 48 * a, height: 2, background: CYAN }} />
    <span style={{ fontSize: 20, fontWeight: 500, color: COLORS.textSoft, letterSpacing: '0.24em', textTransform: 'uppercase' }}>{text}</span>
  </div>
);

/* ───────────────────────── Personajes ───────────────────────── */

const CHAR = {
  neo: { src: 'brand/characters/neo.png', label: 'NEO', role: 'Consultor', ratio: 504 / 1459 },
  lita: { src: 'brand/characters/lita.png', label: 'LITA', role: 'Asistente con IA', ratio: 489 / 1503 },
};

const Character: React.FC<{ id: keyof typeof CHAR; t: number; at: number; x: number; h: number; floor?: number; a?: number; role?: boolean }> = ({ id, t, at, x, h, floor = 960, a: outer = 1, role = true }) => {
  const c = CHAR[id];
  const a = rv(t, at, 1.1) * outer;
  if (a <= 0) return null;
  const w = h * c.ratio;
  const la = rv(t, at + 0.7, 0.8) * outer;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: floor - h, width: w, height: h }}>
      <div style={{ position: 'absolute', left: -w * 0.35, right: -w * 0.35, bottom: -20, height: 44, borderRadius: '50%', background: `radial-gradient(ellipse, ${CYAN}40 0%, ${CYAN}00 70%)`, opacity: a }} />
      <Img src={staticFile(c.src)} style={{ width: w, height: h, opacity: a, transform: `translateY(${(1 - a) * 30 + Math.sin(t * 1.1 + x) * 3}px)`, filter: `drop-shadow(0 0 22px ${CYAN}30)` }} />
      <div style={{ position: 'absolute', left: '50%', bottom: -46, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: la, fontFamily: F, display: 'flex', gap: 10, alignItems: 'baseline' }}>
        <span style={{ fontWeight: 600, fontSize: 20, letterSpacing: '0.24em', color: CYAN }}>{c.label}</span>
        {role && <span style={{ fontSize: 17, color: COLORS.textSoft }}>{c.role}</span>}
      </div>
    </div>
  );
};

/* ───────────────────────── Escenas ───────────────────────── */

const Opening: React.FC<{ t: number }> = ({ t }) => {
  const out = 1 - smooth(5.4, 6.2, t);
  if (out <= 0) return null;
  const line = smooth(0.4, 1.8, t);
  const w = rv(t, 1.0, 1.6);
  const tag = rv(t, 2.9, 1.0);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out, fontFamily: F }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
        <div style={{ fontWeight: 600, fontSize: 124, color: COLORS.text, letterSpacing: `${0.62 - 0.28 * w}em`, paddingLeft: `${0.62 - 0.28 * w}em`, opacity: w }}>{D.opening.wordmark}</div>
        <div style={{ width: 640 * line, height: 2, background: `linear-gradient(90deg, transparent, ${CYAN}, transparent)` }} />
        <div style={{ fontSize: 28, letterSpacing: '0.18em', color: COLORS.textSoft, textTransform: 'uppercase', ...lift(tag, 12) }}>{D.opening.tagline}</div>
      </div>
    </AbsoluteFill>
  );
};

const Quienes: React.FC<{ t: number }> = ({ t }) => {
  const s = D.sections[0];
  const o = win(t, s.from, s.to);
  if (o <= 0) return null;
  const q = D.quienes;
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: F }}>
      <div style={{ position: 'absolute', left: M, top: 360, width: 940 }}>
        <Kicker n={1} text="Quiénes somos" a={rv(t, s.from + 0.2)} />
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 600, lineHeight: 1.08, color: COLORS.text, letterSpacing: '-0.025em', ...lift(rv(t, s.from + 0.5, 1.1)) }}><Rich text={q.title} /></div>
        <div style={{ marginTop: 38, fontSize: 30, fontWeight: 300, lineHeight: 1.45, color: COLORS.textSoft, maxWidth: 900, ...lift(rv(t, s.from + 1.3, 1.1)) }}>{q.body}</div>
      </div>
      <div style={{ position: 'absolute', left: 1220, top: 400, width: 560, display: 'flex', flexDirection: 'column', gap: 46 }}>
        {q.pillars.map((p, i) => {
          const a = rv(t, p.at, 0.8);
          return (
            <div key={i} style={lift(a, 18)}>
              <div style={{ height: 1, background: `${COLORS.textSoft}33`, position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: -1, height: 3, width: `${a * 100}%`, background: CYAN }} />
              </div>
              <div style={{ display: 'flex', gap: 22, marginTop: 22, alignItems: 'baseline' }}>
                <span style={{ fontSize: 20, fontWeight: 600, color: CYAN }}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div style={{ fontSize: 36, fontWeight: 500, color: COLORS.text }}>{p.name}</div>
                  <div style={{ fontSize: 22, color: COLORS.textSoft, marginTop: 6 }}>{p.desc}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Proposito: React.FC<{ t: number }> = ({ t }) => {
  const s = D.sections[1];
  const o = win(t, s.from, s.to);
  if (o <= 0) return null;
  const p = D.proposito;
  const xs = [560, 960, 1360];
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: F, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 250 }}>
        <Kicker n={2} text="Propósito" a={rv(t, s.from + 0.2)} />
      </div>
      <div style={{ position: 'absolute', top: 340, width: 1640, textAlign: 'center', fontSize: 92, fontWeight: 600, lineHeight: 1.1, color: COLORS.text, letterSpacing: '-0.03em' }}>
        <span style={{ ...lift(rv(t, s.from + 0.6, 1.0)), display: 'inline-block' }}>{p.lead}&nbsp;</span>
        {p.words.map((w, i) => {
          const a = rv(t, w.at, 0.7);
          return (
            <React.Fragment key={i}>
              <span style={{ display: 'inline-block', ...ACCENT, fontWeight: 500, ...lift(a, 20) }}>
                {w.text}
                {i === 0 ? ',' : i === 1 ? '\u00a0y' : '.'}
              </span>
              {i === 0 ? <br /> : i === 1 ? '\u00a0' : null}
            </React.Fragment>
          );
        })}
      </div>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1].map((i) => {
          const a = smooth(p.words[i].at + 0.2, p.words[i + 1].at + 0.2, t);
          return <line key={i} x1={xs[i]} y1={740} x2={xs[i] + (xs[i + 1] - xs[i]) * a} y2={740} stroke={CYAN} strokeWidth={2} strokeOpacity={0.8} />;
        })}
        {p.words.map((w, i) => {
          const a = rv(t, w.at, 0.6);
          const pulse = Math.exp(-Math.max(0, t - w.at) * 2.5);
          return (
            <g key={i} opacity={a}>
              <circle cx={xs[i]} cy={740} r={10 + 26 * pulse} fill={CYAN} fillOpacity={0.15 * pulse} />
              <circle cx={xs[i]} cy={740} r={9} fill={COLORS.background} stroke={CYAN} strokeWidth={3} />
              <circle cx={xs[i]} cy={740} r={4} fill={CYAN} />
            </g>
          );
        })}
      </svg>
      {p.words.map((w, i) => (
        <div key={i} style={{ position: 'absolute', top: 790, left: xs[i] - 150, width: 300, textAlign: 'center', fontSize: 22, letterSpacing: '0.24em', textTransform: 'uppercase', color: COLORS.textSoft, ...lift(rv(t, w.at + 0.2, 0.7), 10) }}>
          {w.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Hacemos: React.FC<{ t: number }> = ({ t }) => {
  const s = D.sections[2];
  const o = win(t, s.from, s.to);
  if (o <= 0) return null;
  const sv = D.hacemos.services;
  const active = sv.reduce((acc, x, i) => (t >= x.at ? i : acc), -1);
  const panelA = rv(t, sv[0].at - 0.6, 0.8);
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: F }}>
      <div style={{ position: 'absolute', left: M, top: 170 }}>
        <Kicker n={3} text="Qué hacemos" a={rv(t, s.from + 0.2)} />
        <div style={{ marginTop: 26, fontSize: 50, fontWeight: 600, letterSpacing: '-0.02em', color: COLORS.text, ...lift(rv(t, s.from + 0.5)) }}><Rich text={D.hacemos.title} /></div>
      </div>
      {/* Índice de servicios */}
      <div style={{ position: 'absolute', left: M, top: 380, width: 600 }}>
        {sv.map((x, i) => {
          const a = rv(t, s.from + 1.0 + i * 0.15, 0.7);
          const on = i === active;
          const end = i + 1 < sv.length ? sv[i + 1].at : s.to - 0.6;
          const fill = on ? clamp((t - x.at) / (end - x.at)) : i < active ? 1 : 0;
          return (
            <div key={i} style={{ position: 'relative', height: 76, display: 'flex', alignItems: 'center', gap: 24, ...lift(a, 14) }}>
              <span style={{ fontSize: 20, fontWeight: 600, color: on ? CYAN : COLORS.textSoft, opacity: on ? 1 : 0.6, width: 34 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ fontSize: 32, fontWeight: on ? 500 : 400, color: on ? COLORS.text : COLORS.textSoft, opacity: on ? 1 : i < active ? 0.7 : 0.45 }}>{x.name}</span>
              <div style={{ position: 'absolute', left: 58, right: 0, bottom: 0, height: 1, background: `${COLORS.textSoft}22` }}>
                <div style={{ height: 2, marginTop: -0.5, width: `${fill * 100}%`, background: on ? CYAN : `${CYAN}66` }} />
              </div>
            </div>
          );
        })}
      </div>
      {/* Panel de detalle */}
      <div
        style={{
          position: 'absolute', left: 820, top: 330, width: 960, height: 580, borderRadius: 4,
          border: `1px solid ${CYAN}2a`, background: `linear-gradient(160deg, ${COLORS.backgroundLift}cc 0%, ${COLORS.background}e6 100%)`,
          opacity: panelA, transform: `translateX(${(1 - panelA) * 30}px)`, overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, width: 4, height: '100%', background: CYAN, opacity: 0.9 }} />
        {sv.map((x, i) => {
          const next = i + 1 < sv.length ? sv[i + 1].at : 99;
          const a = rv(t, x.at, 0.55) * (1 - smooth(next - 0.35, next, t));
          if (a <= 0) return null;
          const hasChar = 'character' in x;
          const w = hasChar ? 600 : 860;
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, padding: '52px 56px', opacity: a, transform: `translateX(${(1 - a) * 24}px)` }}>
              <div style={{ fontSize: 18, letterSpacing: '0.24em', color: CYAN, textTransform: 'uppercase' }}>Solución {String(i + 1).padStart(2, '0')}</div>
              <div style={{ marginTop: 18, fontSize: 54, fontWeight: 600, letterSpacing: '-0.025em', color: COLORS.text, width: w, lineHeight: 1.05 }}>{x.name}</div>
              <div style={{ marginTop: 18, fontSize: 30, fontWeight: 300, color: COLORS.textSoft, width: w, lineHeight: 1.35 }}>{x.desc}</div>
              <div style={{ marginTop: 30, display: 'flex', flexWrap: 'wrap', gap: 10, width: w }}>
                {x.tags.map((g, k) => (
                  <span key={k} style={{ fontSize: 19, color: COLORS.text, padding: '8px 16px', border: `1px solid ${COLORS.textSoft}40`, borderRadius: 2, opacity: rv(t, x.at + 0.3 + k * 0.08, 0.4) }}>{g}</span>
                ))}
              </div>
              <div style={{ position: 'absolute', left: 56, bottom: 46, width: w, display: 'flex', alignItems: 'stretch', gap: 0, opacity: rv(t, x.at + 1.4, 0.7) }}>
                <div style={{ flex: 1, borderTop: `1px solid ${COLORS.textSoft}40`, paddingTop: 14 }}>
                  <div style={{ fontSize: 15, letterSpacing: '0.24em', color: COLORS.textSoft }}>DATO</div>
                  <div style={{ fontSize: 21, color: COLORS.text, marginTop: 6, lineHeight: 1.3 }}>{x.dato}</div>
                </div>
                <div style={{ width: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', color: CYAN, fontSize: 30 }}>→</div>
                <div style={{ flex: 1, borderTop: `2px solid ${CYAN}`, paddingTop: 14 }}>
                  <div style={{ fontSize: 15, letterSpacing: '0.24em', color: CYAN }}>DECISIÓN</div>
                  <div style={{ fontSize: 21, color: COLORS.text, marginTop: 6, lineHeight: 1.3 }}>{x.decision}</div>
                </div>
              </div>
              {hasChar && <Character id="lita" t={t} at={x.at + 0.3} x={810} h={500} floor={520} a={a} role={false} />}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Metodo: React.FC<{ t: number }> = ({ t }) => {
  const s = D.sections[3];
  const o = win(t, s.from, s.to);
  if (o <= 0) return null;
  const st = D.metodo.steps;
  const xs = [M, 500, 860, 1220];
  const y = 640;
  const line = smooth(st[0].at - 0.4, st[3].at + 0.4, t);
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: F }}>
      <div style={{ position: 'absolute', left: M, top: 250, width: 1200 }}>
        <Kicker n={4} text="Cómo trabajamos" a={rv(t, s.from + 0.2)} />
        <div style={{ marginTop: 34, fontSize: 68, fontWeight: 600, letterSpacing: '-0.025em', color: COLORS.text, lineHeight: 1.08, ...lift(rv(t, s.from + 0.5, 1.1)) }}><Rich text={D.metodo.title} /></div>
      </div>
      <div style={{ position: 'absolute', left: M, top: y, width: xs[3] - M, height: 2, background: `${COLORS.textSoft}26` }}>
        <div style={{ width: `${line * 100}%`, height: 2, background: CYAN }} />
      </div>
      {st.map((x, i) => {
        const a = rv(t, x.at, 0.6);
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: y - 11, width: 320 }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', marginLeft: -11, background: a > 0.5 ? CYAN : COLORS.background, border: `2px solid ${a > 0 ? CYAN : COLORS.textSoft + '55'}`, boxShadow: a > 0.5 ? `0 0 18px ${CYAN}88` : 'none' }} />
            <div style={{ marginTop: 30, ...lift(a, 14) }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: CYAN }}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{ fontSize: 36, fontWeight: 500, color: COLORS.text, marginTop: 8 }}>{x.name}</div>
              <div style={{ fontSize: 22, color: COLORS.textSoft, marginTop: 10, lineHeight: 1.35, width: 300 }}>{x.desc}</div>
            </div>
          </div>
        );
      })}
      <Character id="neo" t={t} at={s.from + 0.8} x={1690} h={720} floor={940} />
    </AbsoluteFill>
  );
};

const Vision: React.FC<{ t: number }> = ({ t }) => {
  const s = D.sections[4];
  const o = win(t, s.from, s.to);
  if (o <= 0) return null;
  const v = D.vision;
  return (
    <AbsoluteFill style={{ opacity: o, fontFamily: F }}>
      <div style={{ position: 'absolute', left: M - 10, top: 150, fontSize: 380, fontWeight: 600, color: 'transparent', WebkitTextStroke: `2px ${CYAN}`, opacity: 0.16 * rv(t, s.from + 0.2, 1.5), letterSpacing: '-0.02em', lineHeight: 1 }}>2030</div>
      <div style={{ position: 'absolute', left: M, top: 280, width: 1150 }}>
        <Kicker n={5} text="Visión 2030" a={rv(t, s.from + 0.2)} />
        <div style={{ marginTop: 36, fontSize: 72, fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.025em', color: COLORS.text, ...lift(rv(t, s.from + 0.6, 1.1)) }}><Rich text={v.title} /></div>
        <div style={{ marginTop: 32, fontSize: 30, fontWeight: 300, lineHeight: 1.45, color: COLORS.textSoft, maxWidth: 900, ...lift(rv(t, s.from + 1.4, 1.1)) }}>{v.body}</div>
      </div>
      <div style={{ position: 'absolute', left: M, top: 790, width: 1150 }}>
        <div style={{ fontSize: 17, letterSpacing: '0.24em', color: COLORS.textSoft, ...lift(rv(t, s.from + 3.0), 8) }}>NUESTROS VALORES</div>
        <div style={{ marginTop: 18, display: 'flex', gap: 0 }}>
          {v.values.map((x, i) => (
            <div key={i} style={{ flex: 1, borderTop: `2px solid ${CYAN}`, paddingTop: 14, marginRight: 14, fontSize: 24, color: COLORS.text, ...lift(rv(t, s.from + 3.3 + i * 0.25, 0.7), 12) }}>{x}</div>
          ))}
        </div>
      </div>
      <Character id="lita" t={t} at={s.from + 1.2} x={1480} h={700} floor={940} role={false} />
      <Character id="neo" t={t} at={s.from + 1.6} x={1710} h={730} floor={940} role={false} />
    </AbsoluteFill>
  );
};

const Close: React.FC<{ t: number }> = ({ t }) => {
  const c = D.close;
  const la = rv(t, c.logoIn, 1.6);
  if (la <= 0) return null;
  const ca = rv(t, c.contactIn, 1.0);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', fontFamily: F }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 45% at 50% 48%, ${COLORS.background}f0 0%, transparent 100%)`, opacity: la }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
        <Img src={staticFile(LOGO.src as string)} style={{ height: 640 - 90 * ca, width: 'auto', objectFit: 'contain', opacity: la, transform: `scale(${0.97 + 0.03 * la})` }} />
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', opacity: ca, transform: `translateY(${(1 - ca) * 10}px)` }}>
          {c.contact.map((l, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ width: 6, height: 6, borderRadius: '50%', background: CYAN }} />}
              <span style={{ fontWeight: i === 0 ? 600 : 400, fontSize: 28, color: i === 0 ? COLORS.text : COLORS.textSoft, whiteSpace: 'nowrap' }}>{l}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Composición ───────────────────────── */

const voiceLevel = (tt: number) =>
  D.voices.reduce((m, v) => Math.max(m, smooth(v.at - 0.35, v.at - 0.05, tt) * (1 - smooth(v.at + v.dur, v.at + v.dur + 0.5, tt))), 0);

export const SinaptiaCorporativo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const black = smooth(D.duration - 1.2, D.duration, t) + (1 - smooth(0, 0.6, t));
  return (
    <AbsoluteFill>
      <Background t={t} />
      <Chrome t={t} />
      <Opening t={t} />
      <Quienes t={t} />
      <Proposito t={t} />
      <Hacemos t={t} />
      <Metodo t={t} />
      <Vision t={t} />
      <Close t={t} />
      <AbsoluteFill style={{ background: '#000', opacity: clamp(black) }} />
      {withAudio && (
        <Audio
          src={staticFile(D.music)}
          volume={(f) => {
            const tt = f / fps;
            const fade = smooth(0, 1.0, tt) * (1 - smooth(D.duration - 2.5, D.duration, tt));
            return (0.85 - 0.5 * voiceLevel(tt)) * fade;
          }}
        />
      )}
      {withAudio &&
        D.voices.map((v, i) => (
          <Sequence key={i} from={Math.round(v.at * fps)} layout="none">
            <Audio src={staticFile(v.file)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};
