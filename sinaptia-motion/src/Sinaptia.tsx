import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/inter/200.css';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import { COLORS } from './config';
import { cameraAt } from './lib/camera';
import { NeuralScene } from './components/NeuralScene';
import { Atmosphere, BrandClose, Flash, Grain, IntroText, SceneWords, Vignette } from './components/Overlays';

export const AUDIO_FILE = 'audio/sinaptia-ambient.wav';

export const Sinaptia: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = cameraAt(frame / fps);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <Atmosphere />
      {/* contenedor de cámara: leve balanceo (roll) cinematográfico */}
      <AbsoluteFill style={{ transform: `rotate(${cam.roll}deg) scale(1.02)` }}>
        <NeuralScene />
        <SceneWords />
      </AbsoluteFill>
      <Flash />
      <Vignette />
      <IntroText />
      <BrandClose />
      <Grain />
      {withAudio && <Audio src={staticFile(AUDIO_FILE)} />}
    </AbsoluteFill>
  );
};
