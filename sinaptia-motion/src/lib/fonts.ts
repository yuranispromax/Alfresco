/** Tipografía de marca: Nourd (public/fonts/) + Playfair Display cursiva para palabras de acento. */
import { continueRender, delayRender, staticFile } from 'remotion';
import '@fontsource/playfair-display/500-italic.css';
import '@fontsource/playfair-display/600-italic.css';

const WEIGHTS: [string, number][] = [
  ['nourd_light.ttf', 300],
  ['nourd_regular.ttf', 400],
  ['nourd_medium.ttf', 500],
  ['nourd_semi_bold.ttf', 600],
];

/** Estilo de las palabras de acento (cursiva serif). */
export const ACCENT_FAMILY = '"Playfair Display", Georgia, serif';

let loaded = false;
export function loadBrandFont() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Cargando Nourd + Playfair Display');
  Promise.all([
    ...WEIGHTS.map(([file, weight]) => {
      const f = new FontFace('Nourd', `url(${staticFile(`fonts/${file}`)}) format('truetype')`, { weight: String(weight) });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
    document.fonts.load('italic 500 40px "Playfair Display"'),
    document.fonts.load('italic 600 40px "Playfair Display"'),
  ])
    .then(() => continueRender(handle))
    .catch((e) => { console.error(e); continueRender(handle); });
}
