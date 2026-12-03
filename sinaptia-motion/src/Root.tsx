import React from 'react';
import { Composition } from 'remotion';
import { VIDEO, TIMELINE } from './config';
import { Sinaptia } from './Sinaptia';
import { SinaptiaFull, FULL_DURATION } from './SinaptiaFull';
import { SinaptiaCorporativo, CORP_DURATION } from './SinaptiaCorporativo';

export const Root: React.FC = () => (
  <>
    <Composition id="Sinaptia" component={Sinaptia} durationInFrames={TIMELINE.duration * VIDEO.fps} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Prueba: destello + desplazamiento de cámara + primer cruce sináptico */}
    <Composition id="SinaptiaTest8s" component={Sinaptia} durationInFrames={8 * VIDEO.fps} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Versión institucional completa: todo SINAPTIA (capítulos en src/chapters.json) */}
    <Composition id="SinaptiaCompleto" component={SinaptiaFull} durationInFrames={Math.round(FULL_DURATION * VIDEO.fps)} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Video corporativo: quiénes somos y qué hacemos (src/corporate.json) */}
    <Composition id="SinaptiaCorporativo" component={SinaptiaCorporativo} durationInFrames={Math.round(CORP_DURATION * VIDEO.fps)} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
  </>
);
