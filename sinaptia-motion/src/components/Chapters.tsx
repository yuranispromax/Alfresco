/**
 * Capítulos "necesidad → solución": cada dolor del cliente se resuelve con datos
 * que llevan a una decisión. Contenido editable en src/chapters.json.
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { COLORS, TYPE } from '../config';
import { clamp, smooth } from '../lib/math';
import PLAN from '../chapters.json';

type Need = { kicker: string; text: string; voice: string; voiceDur: number; dur: number };
export type Chapter = {
  type: string; kicker: string; title: string; body?: string; items?: string[];
  dato?: string; decision?: string; need?: Need; voice: string; voiceDur: number; dur: number; character?: string;
};

/** Personajes de marca: NEO (consultor) y LITA (asistente virtual con IA). */
const CHARACTERS: Record<string, { src: string; label: string; role: string; ratio: number }> = {
  neo: { src: 'brand/characters/neo.png', label: 'NEO', role: 'Consultor Sinaptia', ratio: 504 / 1459 },
  lita: { src: 'brand/characters/lita.png', label: 'LITA', role: 'Asistente virtual con IA', ratio: 489 / 1503 },
};

const Character: React.FC<{ id: string; lt: number; at: number; x: number; h: number; delay?: number; compact?: boolean }> = ({ id, lt, at, x, h, delay = 0, compact }) => {
  const c = CHARACTERS[id];
  const a = smooth(at + delay, at + delay + 1.2, lt);
  if (a <= 0) return null;
  const w = h * c.ratio;
  const bob = Math.sin((lt + delay) * 1.1) * 4;
  const la = smooth(at + delay + 0.8, at + delay + 1.8, lt);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: 975 - h, width: w, height: h }}>
      {/* luz de piso */}
      <div style={{ position: 'absolute', left: -w * 0.4, right: -w * 0.4, bottom: -26, height: 60, borderRadius: '50%', background: `radial-gradient(ellipse, ${COLORS.primary}55 0%, ${COLORS.primary}00 70%)`, opacity: a }} />
      <Img
        src={staticFile(c.src)}
        style={{
          width: w, height: h, opacity: a, transform: `translateY(${(1 - a) * 36 + bob}px)`,
          filter: `blur(${(1 - a) * 8}px) drop-shadow(0 0 28px ${COLORS.primary}40) brightness(${0.9 + 0.1 * a})`,
        }}
      />
      <div style={{ position: 'absolute', left: '50%', bottom: -52, transform: 'translateX(-50%)', display: 'flex', alignItems: 'baseline', gap: 10, whiteSpace: 'nowrap', opacity: la }}>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 22, letterSpacing: '0.24em', color: COLORS.primary }}>{c.label}</span>
        {!compact && <span style={{ fontFamily: TYPE.body, fontWeight: 400, fontSize: 18, color: COLORS.textSoft }}>{c.role}</span>}
      </div>
    </div>
  );
};

const CharacterSlot: React.FC<{ who?: string; lt: number; at: number }> = ({ who, lt, at }) => {
  if (!who) return null;
  if (who === 'both')
    return (
      <>
        <Character id="lita" lt={lt} at={at} x={1470} h={760} compact />
        <Character id="neo" lt={lt} at={at} x={1720} h={790} delay={0.35} compact />
      </>
    );
  return <Character id={who} lt={lt} at={at} x={1600} h={860} />;
};
export const CHAPTERS = PLAN.chapters as Chapter[];
export const CHAPTER_STARTS = CHAPTERS.reduce<number[]>((a, _c, i) => (a.push(i ? a[i - 1] + CHAPTERS[i - 1].dur : 0), a), []);
export const CHAPTERS_TOTAL = CHAPTERS.reduce((a, c) => a + c.dur, 0);

/** Estado de la red durante los capítulos: la necesidad apaga, la solución enciende. */
export function chapterState(u: number): { level: number; spark: number } {
  let level = 1;
  let spark = 0;
  CHAPTERS.forEach((c, i) => {
    const lt = u - CHAPTER_STARTS[i];
    if (lt < -1 || lt > c.dur) return;
    const solAt = c.need ? c.need.dur : 0;
    if (c.need) level = Math.min(level, 1 - 0.62 * smooth(-0.6, 0.8, lt) * (1 - smooth(solAt - 0.2, solAt + 1.0, lt)));
    if (lt >= solAt) spark = Math.max(spark, (c.need ? 0.9 : 0.5) * Math.exp(-(lt - solAt) / 1.4));
  });
  return { level, spark };
}

const reveal = (lt: number, at: number, len = 0.9) => smooth(at, at + len, lt);

const Node: React.FC<{ a: number; size?: number; hollow?: boolean }> = ({ a, size = 10, hollow }) => (
  <span
    style={{
      display: 'inline-block', width: size, height: size, borderRadius: '50%', flex: 'none',
      background: hollow ? 'transparent' : `radial-gradient(circle, ${COLORS.highlight} 0%, ${COLORS.primary} 45%, ${COLORS.primary}00 100%)`,
      border: hollow ? `1.5px solid ${COLORS.textSoft}` : 'none',
      boxShadow: hollow ? 'none' : `0 0 ${14 * a}px ${COLORS.primary}`, opacity: a, transform: `scale(${0.4 + 0.6 * a})`,
    }}
  />
);

const Kicker: React.FC<{ a: number; children: React.ReactNode; muted?: boolean }> = ({ a, children, muted }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: a }}>
    <div style={{ height: 2, width: 56 * a, background: muted ? COLORS.textSoft : COLORS.primary, boxShadow: muted ? 'none' : `0 0 8px ${COLORS.primary}` }} />
    <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 22, letterSpacing: '0.26em', textTransform: 'uppercase', color: muted ? COLORS.textSoft : COLORS.primary }}>{children}</span>
  </div>
);

const Title: React.FC<{ a: number; size?: number; children: React.ReactNode; color?: string; max?: number }> = ({ a, size = 64, children, color = COLORS.text, max = 1150 }) => (
  <div style={{ fontFamily: TYPE.display, fontWeight: 300, fontSize: size, lineHeight: 1.12, color, maxWidth: max, opacity: a, filter: `blur(${(1 - a) * 10}px)`, letterSpacing: `${-0.01 + (1 - a) * 0.05}em`, textShadow: `0 0 30px ${COLORS.background}` }}>
    {children}
  </div>
);

const Chips: React.FC<{ items: string[]; lt: number; at: number; span: number; size?: number }> = ({ items, lt, at, span, size = 26 }) => {
  const step = Math.min(0.28, span / Math.max(1, items.length));
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 36px', maxWidth: 1150 }}>
      {items.map((s, k) => {
        const a = reveal(lt, at + k * step, 0.6);
        return (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: a, filter: `blur(${(1 - a) * 5}px)` }}>
            <Node a={a} size={8} />
            <span style={{ fontFamily: TYPE.body, fontSize: size, color: COLORS.text, whiteSpace: 'nowrap' }}>{s}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Diagrama Dato → Decisión: un pulso recorre la conexión y enciende la decisión. */
const DataDecision: React.FC<{ dato: string; decision: string; lt: number; at: number }> = ({ dato, decision, lt, at }) => {
  const a = reveal(lt, at, 0.7);
  const line = smooth(at + 0.4, at + 1.6, lt);
  const b = reveal(lt, at + 1.4, 0.7);
  const W = 1150;
  const L = 180;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, width: W, marginTop: 8 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: a, width: (W - L) / 2 - 26 }}>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 18, letterSpacing: '0.26em', color: COLORS.textSoft }}>DATO</span>
        <span style={{ fontFamily: TYPE.body, fontSize: 27, lineHeight: 1.3, color: COLORS.text }}>{dato}</span>
      </div>
      <div style={{ position: 'relative', width: L, height: 20, flex: 'none', opacity: a }}>
        <div style={{ position: 'absolute', top: 9, left: 0, height: 2, width: L, background: `${COLORS.primary}33` }} />
        <div style={{ position: 'absolute', top: 9, left: 0, height: 2, width: L * line, background: COLORS.primary, boxShadow: `0 0 10px ${COLORS.primary}` }} />
        {line > 0 && line < 1 && (
          <div style={{ position: 'absolute', top: 2, left: L * line - 8, width: 16, height: 16, borderRadius: '50%', background: `radial-gradient(circle, ${COLORS.highlight}, ${COLORS.primary}00 70%)` }} />
        )}
        <div style={{ position: 'absolute', right: -2, top: 3, width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderLeft: `11px solid ${COLORS.primary}`, opacity: b }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: b, filter: `blur(${(1 - b) * 5}px)`, width: (W - L) / 2 }}>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 18, letterSpacing: '0.26em', color: COLORS.primary }}>DECISIÓN</span>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 28, lineHeight: 1.3, color: COLORS.text, textShadow: `0 0 18px ${COLORS.primary}55` }}>{decision}</span>
      </div>
    </div>
  );
};

/** Cadena de nodos conectados (Personas → Datos → Decisiones, o los 4 pasos). */
const NodeChain: React.FC<{ items: string[]; lt: number; at: number; span: number; numbered?: boolean; size?: number }> = ({ items, lt, at, span, numbered, size = 30 }) => {
  const W = 1120;
  const line = smooth(at, at + span, lt);
  const gap = (W - 220) / (items.length - 1);
  return (
    <div style={{ position: 'relative', width: W, height: numbered ? 140 : 110, marginTop: 10 }}>
      <div style={{ position: 'absolute', left: 10, top: numbered ? 52 : 18, height: 2, width: (W - 220) * line, background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primary}66)`, boxShadow: `0 0 10px ${COLORS.primary}` }} />
      {items.map((s, k) => {
        const a = smooth(k / (items.length - 1) - 0.06, k / (items.length - 1) + 0.04, line);
        return (
          <div key={k} style={{ position: 'absolute', left: k * gap, top: 0, display: 'flex', flexDirection: 'column', gap: 12, opacity: a, filter: `blur(${(1 - a) * 5}px)` }}>
            {numbered && <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 20, letterSpacing: '0.2em', color: COLORS.primary }}>{String(k + 1).padStart(2, '0')}</span>}
            <Node a={a} size={22} />
            <span style={{ fontFamily: TYPE.body, fontSize: size, color: COLORS.text, whiteSpace: 'nowrap' }}>{s}</span>
          </div>
        );
      })}
    </div>
  );
};

const ChapterView: React.FC<{ c: Chapter; i: number; lt: number }> = ({ c, i, lt }) => {
  const out = 1 - smooth(c.dur - 0.8, c.dur - 0.05, lt);
  const solAt = c.need ? c.need.dur : 0;
  const ls = lt - solAt; // tiempo dentro de la solución
  const items = c.items ?? [];
  let body: React.ReactNode;

  if (c.type === 'pair' && c.need) {
    const n = c.need;
    const nIn = reveal(lt, 0.1, 1.0);
    const nOut = 1 - smooth(solAt - 0.55, solAt + 0.1, lt);
    const sweep = smooth(solAt - 0.3, solAt + 0.6, lt);
    body = (
      <>
        {nOut > 0 && (
          <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 150, opacity: nOut }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30, maxWidth: 1180, transform: `translateY(${-(1 - nOut) * 30}px)` }}>
              <Kicker a={nIn} muted>La necesidad · {n.kicker}</Kicker>
              <Title a={nIn} size={56} color={COLORS.textSoft} max={1150}>{n.text}</Title>
            </div>
          </AbsoluteFill>
        )}
        {sweep > 0 && sweep < 1 && (
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1300, background: `linear-gradient(90deg, transparent ${sweep * 100 - 18}%, ${COLORS.primary}22 ${sweep * 100}%, transparent ${sweep * 100 + 4}%)` }} />
        )}
        {ls > -0.1 && (
          <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 150 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26, maxWidth: 1180 }}>
              <Kicker a={reveal(ls, 0.0, 0.7)}>{c.kicker}</Kicker>
              <Title a={reveal(ls, 0.2, 1.0)} size={62}>{c.title}</Title>
              <div style={{ marginTop: 4 }}><Chips items={items} lt={ls} at={0.9} span={c.voiceDur * 0.45} size={items.length > 8 ? 22 : 25} /></div>
              <div style={{ height: 1, width: 1150, background: `${COLORS.text}14`, marginTop: 10, opacity: reveal(ls, c.voiceDur * 0.45, 0.6) }} />
              <DataDecision dato={c.dato!} decision={c.decision!} lt={ls} at={c.voiceDur * 0.5} />
            </div>
          </AbsoluteFill>
        )}
        <CharacterSlot who={c.character} lt={lt} at={solAt + 0.3} />
      </>
    );
  } else {
    const tA = reveal(lt, 0.3, 1.1);
    const bA = reveal(lt, 1.0, 1.0);
    const big = c.type === 'manifesto' || c.type === 'vision';
    body = (
      <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 150 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, maxWidth: 1200 }}>
          <Kicker a={reveal(lt, 0.05, 0.8)}>{c.kicker}</Kicker>
          <Title a={tA} size={big ? 76 : 64} max={1150}>{c.title}</Title>
          {c.body && (
            <div style={{ fontFamily: TYPE.body, fontSize: 30, lineHeight: 1.45, color: c.type === 'manifesto' ? COLORS.primary : COLORS.textSoft, maxWidth: 950, opacity: bA, transform: `translateY(${(1 - bA) * 10}px)` }}>
              {c.body}
            </div>
          )}
          {c.type === 'manifesto' && <NodeChain items={items} lt={lt} at={c.voiceDur * 0.55} span={2.2} size={34} />}
          {c.type === 'steps' && <NodeChain items={items} lt={lt} at={1.6} span={c.voiceDur * 0.8} numbered />}
          {c.type === 'vision' && <div style={{ marginTop: 6 }}><Chips items={items} lt={lt} at={c.voiceDur * 0.25} span={c.voiceDur * 0.35} /></div>}
        </div>
        <CharacterSlot who={c.character} lt={lt} at={0.6} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {body}
      <div style={{ position: 'absolute', left: 150, bottom: 84, display: 'flex', alignItems: 'center', gap: 16, opacity: 0.75 * reveal(lt, 0, 0.8) }}>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 18, letterSpacing: '0.2em', color: COLORS.text }}>{String(i + 1).padStart(2, '0')}</span>
        <div style={{ position: 'relative', width: 220, height: 2, background: `${COLORS.text}22` }}>
          <div style={{ position: 'absolute', inset: 0, width: `${((i + clamp(lt / c.dur)) / CHAPTERS.length) * 100}%`, background: COLORS.primary }} />
        </div>
        <span style={{ fontFamily: TYPE.body, fontSize: 18, letterSpacing: '0.2em', color: COLORS.textSoft }}>{String(CHAPTERS.length).padStart(2, '0')}</span>
      </div>
    </AbsoluteFill>
  );
};

export const Chapters: React.FC<{ u: number }> = ({ u }) => {
  if (u < 0 || u > CHAPTERS_TOTAL) return null;
  const shade = smooth(0, 1.5, u) * (1 - smooth(CHAPTERS_TOTAL - 1.5, CHAPTERS_TOTAL, u));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${COLORS.background}f2 0%, ${COLORS.background}c8 40%, ${COLORS.background}00 74%)`, opacity: shade }} />
      {CHAPTERS.map((c, i) => {
        const lt = u - CHAPTER_STARTS[i];
        if (lt < 0 || lt > c.dur) return null;
        return <ChapterView key={i} c={c} i={i} lt={lt} />;
      })}
    </AbsoluteFill>
  );
};
