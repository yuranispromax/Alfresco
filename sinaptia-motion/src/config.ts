/**
 * SINAPTIA · Configuración editable
 * ---------------------------------
 * Textos, colores, logo y tiempos se ajustan aquí y en src/timeline.json.
 */
import timeline from './timeline.json';

export const TIMELINE = timeline;

export const TEXTS = {
  intro: 'Todo empieza con una conexión.',
  words: ['Personas', 'Datos', 'Decisiones'],
  slogan: 'Conectamos personas, datos y decisiones',
};

/**
 * Paleta. Sustituir por los HEX del logo original de SINAPTIA
 * (ver README → "Extraer colores del logo").
 */
export const COLORS = {
  // Tomados del logo original (sinaptia fondo.png): cian #5CE1E6 · azul marino #003B6F · blanco
  background: '#02060C', // fondo (azul marino casi negro)
  backgroundLift: '#00213F', // halo de profundidad (azul marino de marca, oscurecido)
  fiber: '#16456E', // ramificaciones en reposo (azul marino de marca, aclarado)
  primary: '#5CE1E6', // impulso / luz principal (cian del logo)
  secondary: '#3C86C8', // luz de la cresta (azul marino de marca, iluminado)
  highlight: '#F2FDFF', // núcleo del destello (blanco del logo)
  text: '#FFFFFF',
  textSoft: '#A9C3D6',
};

/**
 * Logo original. Copiar el archivo a public/brand/ y poner su nombre en `src`.
 * Se muestra con object-fit: contain → sin redibujar ni deformar.
 * Mientras `src` sea null se muestra un marcador provisional.
 */
export const LOGO = {
  src: 'brand/sinaptia-logo.png' as string | null, // extraído de 'sinaptia fondo.png' con scripts/extract-logo.py
  maxWidth: 900,
  maxHeight: 760,
  /** El logo original ya contiene el eslogan → no se duplica como texto. */
  includesSlogan: true,
};

export const TYPE = {
  family: 'Inter, system-ui, sans-serif',
  introSize: 50,
  wordSize: 96,
  sloganSize: 36,
};

export const VIDEO = { width: 1920, height: 1080, fps: timeline.fps };
