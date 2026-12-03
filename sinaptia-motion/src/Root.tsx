import React from 'react';
import { Composition } from 'remotion';
import { VIDEO, TIMELINE } from './config';
import { Sinaptia } from './Sinaptia';

export const Root: React.FC = () => (
  <>
    <Composition id="Sinaptia" component={Sinaptia} durationInFrames={TIMELINE.duration * VIDEO.fps} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Prueba: destello + desplazamiento de cámara + primer cruce sináptico */}
    <Composition id="SinaptiaTest8s" component={Sinaptia} durationInFrames={8 * VIDEO.fps} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
  </>
);
