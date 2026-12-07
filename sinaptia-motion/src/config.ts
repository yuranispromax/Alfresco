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
  /** Tipografía de marca: Nourd + Playfair Display cursiva de acento (igual que la web). */
  family: '"Nourd", "Helvetica Neue", Arial, sans-serif',
  display: '"Nourd", "Helvetica Neue", Arial, sans-serif',
  body: '"Nourd", "Helvetica Neue", Arial, sans-serif',
  introSize: 50,
  wordSize: 96,
  sloganSize: 36,
};

export const VIDEO = { width: 1920, height: 1080, fps: timeline.fps };

/**
 * Locución (voz colombiana). Archivos en public/audio/voice/.
 * `enabled: false` → la pieza se renderiza solo con el ambiente.
 * `at` = segundo en que arranca cada línea (sincronizado con timeline.json).
 */
export const VOICE = {
  enabled: true,
  volume: 1.0,
  ambientDuck: 0.55, // volumen del ambiente mientras hay voz
  lines: [
    { file: 'audio/voice/vo-01-intro.mp3', at: 2.7, dur: 2.9 },
    { file: 'audio/voice/vo-02-personas.mp3', at: 7.9, dur: 1.0 },
    { file: 'audio/voice/vo-03-datos.mp3', at: 13.7, dur: 0.8 },
    { file: 'audio/voice/vo-04-decisiones.mp3', at: 19.7, dur: 1.1 },
    { file: 'audio/voice/vo-05-cierre.mp3', at: 34.7, dur: 5.1 },
  ],
};
