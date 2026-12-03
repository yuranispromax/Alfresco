import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COLORS, TYPE } from '../config';
import { clamp, smooth } from '../lib/math';
import PLAN from '../chapters.json';

export type Chapter = (typeof PLAN.chapters)[number] & { items?: string[]; body?: string };
export const CHAPTERS = PLAN.chapters as Chapter[];
export const CHAPTER_STARTS = CHAPTERS.reduce<number[]>((a, c, i) => (a.push(i ? a[i - 1] + CHAPTERS[i - 1].dur : 0), a), []);
export const CHAPTERS_TOTAL = CHAPTERS.reduce((a, c) => a + c.dur, 0);

const reveal = (lt: number, at: number, len = 0.9) => smooth(at, at + len, lt);

/** Nodo luminoso (punto sináptico) usado como viñeta. */
const Node: React.FC<{ a: number; size?: number }> = ({ a, size = 10 }) => (
  <span
    style={{
      display: 'inline-block', width: size, height: size, borderRadius: '50%', flex: 'none',
      background: `radial-gradient(circle, ${COLORS.highlight} 0%, ${COLORS.primary} 45%, ${COLORS.primary}00 100%)`,
      boxShadow: `0 0 ${14 * a}px ${COLORS.primary}`, opacity: a, transform: `scale(${0.4 + 0.6 * a})`,
    }}
  />
);

const Item: React.FC<{ a: number; children: React.ReactNode; size?: number; prefix?: string }> = ({ a, children, size = 28, prefix }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: a, filter: `blur(${(1 - a) * 6}px)`, transform: `translateX(${(1 - a) * 14}px)` }}>
    {prefix ? (
      <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: size * 0.62, color: COLORS.primary, letterSpacing: '0.1em', width: size * 1.5 }}>{prefix}</span>
    ) : (
      <Node a={a} />
    )}
    <span style={{ fontFamily: TYPE.body, fontWeight: 400, fontSize: size, color: COLORS.text, whiteSpace: 'nowrap' }}>{children}</span>
  </div>
);

const ChapterView: React.FC<{ c: Chapter; i: number; lt: number }> = ({ c, i, lt }) => {
  const out = 1 - smooth(c.dur - 0.85, c.dur - 0.05, lt);
  const kA = reveal(lt, 0.05, 0.8);
  const tA = reveal(lt, 0.3, 1.1);
  const bA = reveal(lt, 0.9, 1.0);
  const items = c.items ?? [];
  const step = Math.min(0.32, (c.voiceDur * 0.75) / Math.max(1, items.length));
  const itemA = (k: number) => reveal(lt, 1.0 + k * step, 0.7);
  const statement = c.layout === 'statement';

  let list: React.ReactNode = null;
  if (c.layout === 'chips') {
    list = (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '22px 44px', maxWidth: 980 }}>
        {items.map((s, k) => <Item key={k} a={itemA(k)} size={34}>{s}</Item>)}
      </div>
    );
  } else if (c.layout === 'list2' || c.layout === 'numbered') {
    const num = c.layout === 'numbered';
    const rows = Math.ceil(items.length / 2);
    list = (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: `repeat(${rows}, auto)`, gridAutoFlow: 'column', gap: num ? '14px 56px' : '22px 56px', maxWidth: 1000 }}>
        {items.map((s, k) => <Item key={k} a={itemA(k)} size={num ? 27 : 30} prefix={num ? String(k + 1).padStart(2, '0') : undefined}>{s}</Item>)}
      </div>
    );
  } else if (c.layout === 'list1') {
    list = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {items.map((s, k) => <Item key={k} a={itemA(k)} size={32}>{s}</Item>)}
      </div>
    );
  } else if (c.layout === 'steps') {
    const W = 1120;
    const line = smooth(0.9, 0.9 + c.voiceDur * 0.9, lt);
    list = (
      <div style={{ position: 'relative', width: W, height: 150, marginTop: 10 }}>
        <div style={{ position: 'absolute', left: 14, top: 58, height: 2, width: (W - 200) * line, background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primary}55)`, boxShadow: `0 0 10px ${COLORS.primary}` }} />
        {items.map((s, k) => {
          const a = smooth(k / items.length - 0.02, k / items.length + 0.12, line * 1.02);
          return (
            <div key={k} style={{ position: 'absolute', left: k * ((W - 200) / (items.length - 1)), top: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, opacity: a, filter: `blur(${(1 - a) * 5}px)` }}>
              <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 20, letterSpacing: '0.2em', color: COLORS.primary }}>{String(k + 1).padStart(2, '0')}</span>
              <Node a={a} size={22} />
              <span style={{ fontFamily: TYPE.body, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap' }}>{s}</span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 150, opacity: out }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, maxWidth: 1180 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: kA }}>
          <div style={{ height: 2, width: 56 * kA, background: COLORS.primary, boxShadow: `0 0 8px ${COLORS.primary}` }} />
          <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 22, letterSpacing: '0.28em', textTransform: 'uppercase', color: COLORS.primary }}>{c.kicker}</span>
        </div>
        <div
          style={{
            fontFamily: TYPE.display, fontWeight: 300, fontSize: statement ? 84 : 66, lineHeight: 1.1, color: COLORS.text, maxWidth: statement ? 1080 : 1150,
            opacity: tA, filter: `blur(${(1 - tA) * 10}px)`, letterSpacing: `${-0.01 + (1 - tA) * 0.06}em`,
            textShadow: `0 0 30px ${COLORS.background}`,
          }}
        >
          {c.title}
        </div>
        {c.body && (
          <div style={{ fontFamily: TYPE.body, fontWeight: 400, fontSize: 30, lineHeight: 1.45, color: COLORS.textSoft, maxWidth: 900, opacity: bA, transform: `translateY(${(1 - bA) * 10}px)` }}>
            {c.body}
          </div>
        )}
        {list && <div style={{ marginTop: 14 }}>{list}</div>}
      </div>
      {/* índice de capítulo */}
      <div style={{ position: 'absolute', left: 150, bottom: 84, display: 'flex', alignItems: 'center', gap: 16, opacity: 0.75 * kA }}>
        <span style={{ fontFamily: TYPE.body, fontWeight: 600, fontSize: 18, letterSpacing: '0.2em', color: COLORS.text }}>{String(i + 1).padStart(2, '0')}</span>
        <div style={{ position: 'relative', width: 220, height: 2, background: `${COLORS.text}22` }}>
          <div style={{ position: 'absolute', inset: 0, width: `${((i + clamp(lt / c.dur)) / CHAPTERS.length) * 100}%`, background: COLORS.primary }} />
        </div>
        <span style={{ fontFamily: TYPE.body, fontSize: 18, letterSpacing: '0.2em', color: COLORS.textSoft }}>{String(CHAPTERS.length).padStart(2, '0')}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Capa de capítulos: u = segundos desde el inicio de la sección. */
export const Chapters: React.FC<{ u: number }> = ({ u }) => {
  if (u < 0 || u > CHAPTERS_TOTAL) return null;
  const shade = smooth(0, 1.5, u) * (1 - smooth(CHAPTERS_TOTAL - 1.5, CHAPTERS_TOTAL, u));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${COLORS.background}f2 0%, ${COLORS.background}c8 38%, ${COLORS.background}00 72%)`, opacity: shade }} />
      {CHAPTERS.map((c, i) => {
        const lt = u - CHAPTER_STARTS[i];
        if (lt < 0 || lt > c.dur) return null;
        return <ChapterView key={i} c={c} i={i} lt={lt} />;
      })}
    </AbsoluteFill>
  );
};
