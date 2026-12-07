/** Tipografía corporativa: Inter (misma familia que la página web). */
import { continueRender, delayRender } from 'remotion';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';

let loaded = false;
export function loadBrandFont() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Cargando Inter');
  Promise.all([300, 400, 500, 600].map((w) => document.fonts.load(`${w} 40px Inter`)))
    .then(() => continueRender(handle))
    .catch((e) => { console.error(e); continueRender(handle); });
}
