/**
 * SINAPTIA · versión institucional completa.
 * 0 → split: misma apertura de la pieza de 40 s (impulso, Personas/Datos/Decisiones, alejamiento).
 * split → split+C: 13 capítulos (src/chapters.json) sobre la red viva; la cámara la recorre.
 * Final: atenuación, logo original, eslogan y contacto.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/inter/200.css';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import { loadBrandFont } from './lib/fonts';
loadBrandFont();
import '@fontsource/sora/300.css';
import '@fontsource/sora/400.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import { COLORS, VOICE } from './config';
import { Camera, cameraAt } from './lib/camera';
import { v3 } from './lib/math';
import { smooth } from './lib/math';
import { Clock, ClockProvider } from './lib/clock';
import { NeuralScene } from './components/NeuralScene';
import { Atmosphere, BrandClose, Flash, Grain, IntroText, SceneWords, Vignette } from './components/Overlays';
import { CHAPTERS, CHAPTER_STARTS, CHAPTERS_TOTAL, Chapters, chapterState } from './components/Chapters';
import PLAN from './chapters.json';

const S = PLAN.splitScene;
const C = CHAPTERS_TOTAL;
export const FULL_DURATION = S + C + (PLAN.outroSceneEnd - S);
const toOut = (sceneT: number) => (sceneT < S ? sceneT : sceneT + C);

/** Cámara de capítulos: parte y vuelve exactamente al encuadre del alejamiento. */
function chapterCam(u: number): Camera {
  const base = cameraAt(S);
  const e = smooth(0, 4, u) * (1 - smooth(C - 4, C, u));
  const ph = (u / C) * Math.PI * 2;
  const pos = v3(
    base.pos.x - 950 * e + 520 * Math.sin(ph) * e,
    base.pos.y + 180 * Math.sin(ph * 1.5) * e,
    base.pos.z + 1350 * e + 300 * Math.sin(ph * 0.5) * e,
  );
  return { pos, focus: base.focus - 1350 * e - 300 * Math.sin(ph * 0.5) * e, roll: base.roll + 0.35 * Math.sin(ph) * e };
}

function clockAt(t: number): Clock {
  if (t < S) return { t, tp: t, cam: cameraAt(t), spark: 0 };
  if (t < S + C) {
    const u = t - S;
    const { level, spark } = chapterState(u);
    return { t: S, tp: t, cam: chapterCam(u), spark, level };
  }
  const sc = t - C;
  return { t: sc, tp: t, cam: cameraAt(sc), spark: 0 };
}

/** Voces: apertura + capítulos + cierre + contacto (tiempos de salida). */
const VOICES: { file: string; at: number; dur: number }[] = [
  ...VOICE.lines.map((l) => ({ ...l, at: toOut(l.at) })),
  ...CHAPTERS.flatMap((c, i) => [
    ...(c.need ? [{ file: c.need.voice, at: S + CHAPTER_STARTS[i] + 0.5, dur: c.need.voiceDur }] : []),
    { file: c.voice, at: S + CHAPTER_STARTS[i] + (c.need ? c.need.dur + 0.4 : 0.6), dur: c.voiceDur },
  ]),
  { file: PLAN.contact.voice, at: toOut(PLAN.contact.voiceAtScene), dur: PLAN.contact.voiceDur },
];

export const SinaptiaFull: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const clock = clockAt(t);
  return (
    <ClockProvider value={clock}>
      <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
        <Atmosphere />
        <AbsoluteFill style={{ transform: `rotate(${clock.cam.roll}deg) scale(1.02)` }}>
          <NeuralScene />
          <SceneWords />
        </AbsoluteFill>
        <Flash />
        <Vignette />
        <IntroText />
        <Chapters u={t - S} />
        <BrandClose contact={PLAN.contact} />
        <Grain />
        {withAudio && (
          <Audio
            src={staticFile('audio/sinaptia-ambient-full.wav')}
            volume={(f) => {
              const tt = f / fps;
              return VOICES.some((v) => tt > v.at - 0.25 && tt < v.at + v.dur + 0.35) ? VOICE.ambientDuck : 1;
            }}
          />
        )}
        {withAudio &&
          VOICES.map((v, i) => (
            <Sequence key={i} from={Math.round(v.at * fps)} layout="none">
              <Audio src={staticFile(v.file)} volume={VOICE.volume} />
            </Sequence>
          ))}
      </AbsoluteFill>
    </ClockProvider>
  );
};
