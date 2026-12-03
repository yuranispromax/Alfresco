/**
 * Reloj de escena: permite que la versión completa "congele" el estado de la red
 * (t) mientras los pulsos siguen vivos (tp) y la cámara recorre la red (cam).
 */
import React, { createContext, useContext } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Camera, cameraAt } from './camera';

export type Clock = { t: number; tp: number; cam: Camera; spark: number; level?: number };
const Ctx = createContext<Clock | null>(null);

export const ClockProvider: React.FC<{ value: Clock; children: React.ReactNode }> = ({ value, children }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);

export function useClock(): Clock {
  const c = useContext(Ctx);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (c) return c;
  const t = f / fps;
  return { t, tp: t, cam: cameraAt(t), spark: 0 };
}
