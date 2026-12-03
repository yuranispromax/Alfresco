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
  background: '#03060B', // fondo
  backgroundLift: '#0A1724', // halo de profundidad
  fiber: '#1C3A4E', // ramificaciones en reposo
  primary: '#36C9C6', // impulso / luz principal
  secondary: '#4C7DFF', // luz secundaria / cresta
  highlight: '#EAF8FF', // núcleo del destello
  text: '#EEF4F8',
  textSoft: '#9FB3C2',
};

/**
 * Logo original. Copiar el archivo a public/brand/ y poner su nombre en `src`.
 * Se muestra con object-fit: contain → sin redibujar ni deformar.
 * Mientras `src` sea null se muestra un marcador provisional.
 */
export const LOGO = {
  src: null as string | null, // p. ej. 'brand/sinaptia-logo.png'
  maxWidth: 620,
  maxHeight: 300,
};

export const TYPE = {
  family: 'Inter, system-ui, sans-serif',
  introSize: 50,
  wordSize: 96,
  sloganSize: 36,
};

export const VIDEO = { width: 1920, height: 1080, fps: timeline.fps };
