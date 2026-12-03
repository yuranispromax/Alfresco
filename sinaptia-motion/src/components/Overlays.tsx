import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, LOGO, TEXTS, TIMELINE, TYPE } from '../config';
import { clamp, fadeWindow, smooth } from '../lib/math';
import { neuronById } from '../lib/network';
import { cameraAt, project, W, H } from '../lib/camera';
import { exposure, impulseScreen } from './NeuralScene';
import { useClock } from '../lib/clock';

const useT = () => useClock().t;

/** Fondo con halo de profundidad que sigue sutilmente a la cámara. */
export const Atmosphere: React.FC = () => {
  const { t, cam } = useClock();
  const { open, dim } = exposure(t);
  const gx = 50 + Math.sin(cam.pos.x / 2600) * 10;
  const gy = 46 + Math.sin(cam.pos.y / 1800) * 6;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 65% at ${gx}% ${gy}%, ${COLORS.backgroundLift} 0%, ${COLORS.background} 70%)`,
        opacity: 0.25 + 0.75 * open * (0.55 + 0.45 * dim),
      }}
    />
  );
};

/** Destello de apertura: núcleo contenido + estría anamórfica muy suave. */
export const Flash: React.FC = () => {
  const t = useT();
  const { flash } = TIMELINE;
  if (t > flash.end) return null;
  const rise = smooth(flash.start, flash.peak, t);
  const fall = 1 - smooth(flash.peak, flash.end, t);
  const k = rise * fall;
  const p = impulseScreen(t);
  const r = 40 + 520 * rise;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute', left: p.x - r, top: p.y - r, width: r * 2, height: r * 2, borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.highlight} 0%, ${COLORS.primary}aa 9%, ${COLORS.primary}22 32%, transparent 70%)`,
          opacity: k,
        }}
      />
      <div
        style={{
          position: 'absolute', left: p.x - 900 * rise, top: p.y - 3, width: 1800 * rise, height: 6,
          background: `radial-gradient(ellipse at center, ${COLORS.highlight}cc 0%, ${COLORS.primary}55 25%, transparent 70%)`,
          filter: 'blur(2px)', opacity: k * 0.5,
        }}
      />
      <AbsoluteFill style={{ background: COLORS.primary, opacity: k * 0.06 }} />
    </AbsoluteFill>
  );
};

/** Texto de apertura, palabra por palabra. */
export const IntroText: React.FC = () => {
  const t = useT();
  const { intro } = TIMELINE;
  const words = TEXTS.intro.split(' ');
  const out = 1 - smooth(intro.out - 0.6, intro.out, t);
  if (t < intro.in - 0.1 || out <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150 }}>
      <div
        style={{
          fontFamily: TYPE.family, fontWeight: 300, fontSize: TYPE.introSize, color: COLORS.text,
          letterSpacing: '0.02em', textShadow: `0 0 24px ${COLORS.background}, 0 0 4px ${COLORS.background}`,
          transform: `translateY(${(1 - smooth(intro.in, intro.in + 2.5, t)) * 10}px)`,
        }}
      >
        {words.map((w, i) => {
          const a = smooth(intro.in + i * 0.28, intro.in + i * 0.28 + 0.9, t);
          return (
            <span key={i} style={{ display: 'inline-block', marginRight: '0.32em', opacity: a * out, filter: `blur(${(1 - a) * 8}px)` }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Palabras ancladas en el espacio 3D junto a cada neurona activada. */
export const SceneWords: React.FC = () => {
  const { t, cam } = useClock();
  return (
    <AbsoluteFill>
      {TIMELINE.words.map((w, i) => {
        const a = fadeWindow(t, w.in, 1.1, w.out - 0.9, 0.9);
        if (a <= 0.001) return null;
        const n = neuronById(w.neuron);
        const p = project({ x: n.pos.x + 230, y: n.pos.y + 6, z: n.pos.z }, cam);
        if (p.d < 80) return null;
        const scale = clamp(p.s / 1.72, 0.45, 1.25);
        const reveal = smooth(w.in, w.in + 1.4, t);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: p.x, top: p.y, transform: `translate(0, -50%) scale(${scale})`, transformOrigin: 'left center',
              fontFamily: TYPE.family, fontWeight: 300, fontSize: TYPE.wordSize, color: COLORS.text, whiteSpace: 'nowrap',
              letterSpacing: `${0.02 + (1 - reveal) * 0.14}em`, opacity: a,
              filter: `blur(${(1 - reveal) * 10}px)`,
              textShadow: `0 0 30px ${COLORS.background}, 0 0 60px ${COLORS.background}`,
            }}
          >
            {TEXTS.words[i]}
            <div style={{ height: 2, marginTop: 10, width: `${reveal * 100}%`, background: `linear-gradient(90deg, ${COLORS.primary}, transparent)`, opacity: 0.75 }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Cierre de marca: logo original intacto + eslogan. */
export const BrandClose: React.FC<{ contact?: { lines: string[]; sceneIn: number } }> = ({ contact }) => {
  const t = useT();
  const { outro } = TIMELINE;
  const ca = contact ? smooth(contact.sceneIn, contact.sceneIn + 1.2, t) : 0;
  const la = smooth(outro.logoIn, outro.logoIn + 1.6, t);
  const sa = smooth(outro.sloganIn, outro.sloganIn + 1.4, t);
  if (la <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at 50% 50%, ${COLORS.background}e6 0%, transparent 100%)`, opacity: la }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46, transform: `translateY(${(1 - la) * 14}px)` }}>
        <div style={{ opacity: la, filter: `blur(${(1 - la) * 6}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {LOGO.src ? (
            <Img src={staticFile(LOGO.src)} style={{ maxWidth: LOGO.maxWidth, maxHeight: contact ? LOGO.maxHeight - 260 * ca : LOGO.maxHeight, width: 'auto', height: 'auto', objectFit: 'contain', filter: `drop-shadow(0 0 40px ${COLORS.background})` }} />
          ) : (
            // MARCADOR PROVISIONAL — reemplazar por el logo original (config.ts → LOGO.src)
            <div style={{ fontFamily: TYPE.family, fontWeight: 200, fontSize: 104, letterSpacing: '0.34em', color: COLORS.text, paddingLeft: '0.34em' }}>SINAPTIA</div>
          )}
        </div>
        {!(LOGO.src && LOGO.includesSlogan) && <div
          style={{
            fontFamily: TYPE.family, fontWeight: 300, fontSize: TYPE.sloganSize, letterSpacing: '0.04em', color: COLORS.text,
            opacity: sa, transform: `translateY(${(1 - sa) * 10}px)`, filter: `blur(${(1 - sa) * 5}px)`,
          }}
        >
          {TEXTS.slogan}
        </div>}
        {contact && ca > 0 && (
          <div style={{ display: 'flex', gap: 22, alignItems: 'center', marginTop: -10, opacity: ca, filter: `blur(${(1 - ca) * 5}px)`, transform: `translateY(${(1 - ca) * 10}px)` }}>
            {contact.lines.map((l, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS.primary, boxShadow: `0 0 8px ${COLORS.primary}` }} />}
                <span style={{ fontFamily: TYPE.body, fontWeight: i === 0 ? 600 : 400, fontSize: 28, color: i === 0 ? COLORS.text : COLORS.textSoft, whiteSpace: 'nowrap' }}>{l}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.72) 100%)', pointerEvents: 'none' }} />
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width={W} height={H}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
