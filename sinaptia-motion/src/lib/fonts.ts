/** Tipografía de marca Nourd (archivos en public/fonts/). */
import { continueRender, delayRender, staticFile } from 'remotion';

const WEIGHTS: [string, number][] = [
  ['nourd_light.ttf', 300],
  ['nourd_regular.ttf', 400],
  ['nourd_medium.ttf', 500],
  ['nourd_semi_bold.ttf', 600],
];

let loaded = false;
export function loadNourd() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Cargando Nourd');
  Promise.all(
    WEIGHTS.map(([file, weight]) => {
      const f = new FontFace('Nourd', `url(${staticFile(`fonts/${file}`)}) format('truetype')`, { weight: String(weight) });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => { console.error(e); continueRender(handle); });
}
