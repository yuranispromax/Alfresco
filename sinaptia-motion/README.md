# SINAPTIA · Motion graphic de presentación (Remotion)

Pieza de 40 s · 1920 × 1080 · 30 fps · H.264. Recorrido continuo por una red neuronal: destello → impulso → tres sinapsis ("Personas", "Datos", "Decisiones") → apertura del plano → cresta de luz → logo + eslogan.

## Uso rápido

```bash
npm install
export BROWSER_BIN=/ruta/a/chrome-headless-shell   # opcional; vacío = Remotion descarga el suyo
npm run studio        # editor visual con línea de tiempo
npm run render:test   # prueba de 8 s → out/sinaptia-prueba-8s.mp4
npm run render        # pieza completa → out/sinaptia-40s-1920x1080-30fps.mp4
npm run still         # fotograma del cierre (verificar legibilidad)
```

## Qué editar

| Qué | Dónde |
|---|---|
| Textos (intro, 3 palabras, eslogan) | `src/config.ts` → `TEXTS` |
| Colores | `src/config.ts` → `COLORS` |
| Logo | `public/brand/` + `src/config.ts` → `LOGO.src` |
| Tipografía y tamaños | `src/config.ts` → `TYPE` |
| Tiempos (destello, impulsos, palabras, alejamiento, cresta, cierre) | `src/timeline.json` |
| Forma de la red (posiciones, densidad, semilla) | `src/lib/network.ts` |
| Movimiento de cámara y profundidad de campo | `src/lib/camera.ts` |
| Audio | `scripts/generate-audio.mjs` (se regenera en cada render desde `timeline.json`) |

### Logo original
1. Copiar el PNG/SVG con transparencia a `public/brand/` (p. ej. `sinaptia-logo.png`).
2. En `src/config.ts`: `LOGO.src = 'brand/sinaptia-logo.png'`.
3. Se muestra con `object-fit: contain` dentro de `maxWidth × maxHeight`: proporción intacta, sin redibujar.

### Extraer colores del logo
```bash
ffmpeg -i public/brand/sinaptia-logo.png -vf "palettegen=max_colors=6:reserve_transparent=1" paleta.png
```
Copiar los HEX dominantes a `COLORS.primary` (impulso) y `COLORS.secondary` (cresta).

## Estructura de la secuencia

| Tiempo | Escena |
|---|---|
| 0–6 s | Oscuridad → destello → el impulso recorre una ramificación y revela la primera neurona. "Todo empieza con una conexión." |
| 6–24 s | La cámara sigue el impulso por tres conexiones; cada sinapsis enciende una palabra anclada en el espacio 3D. |
| 24–34 s | Alejamiento logarítmico: las tres conexiones forman parte de la misma red. Cresta de luz breve. |
| 34–40 s | La red baja de intensidad y se desenfoca; aparece el logo y el eslogan, legible hasta el final. |

## Audio
Sintetizado desde cero por `scripts/generate-audio.mjs` (sin muestras de terceros): colchón grave, aire filtrado, golpe suave en el destello, acentos tonales en cada sinapsis y acorde de resolución en el logo. La pieza es comprensible sin sonido.

## Locución (voz colombiana)
Líneas: "Todo empieza… con una conexión." · "Personas." · "Datos." · "Decisiones." · "Sinaptia. Conectamos personas, datos y decisiones."

1. Colocar los MP3 en `public/audio/voice/` (`vo-01-intro.mp3` … `vo-05-cierre.mp3`).
2. Opción A — sin re-renderizar: `bash scripts/mix-voice.sh` (mezcla con *ducking* del ambiente sobre el MP4 ya renderizado).
3. Opción B — dentro de Remotion (activo por defecto): `src/config.ts` → `VOICE.enabled` (tiempos en `VOICE.lines[].at`) y `npm run render`.

La pieza sigue siendo comprensible sin sonido: todas las líneas existen como texto en pantalla.

## Versión institucional completa (`SinaptiaCompleto`, ~2:24)
Misma apertura (impulso → Personas · Datos · Decisiones → alejamiento) y luego **13 capítulos** sobre la red viva, con locución, antes del cierre con logo y contacto.

| # | Capítulo |
|---|---|
| 01 | Quiénes somos · Hecho en Barranquilla |
| 02 | Misión |
| 03 | Ecosistema: 7 líneas de servicio |
| 04 | CRM |
| 05 | ERP · 11 módulos |
| 06 | Educación (LMS) |
| 07 | Automatización · IPS ocupacionales |
| 08 | Asesorías SST · Calidad · Talento Humano + Diseño web |
| 09 | LITA · asistente virtual con IA |
| 10 | Normas: ISO 9001 · 45001 · 14001 · PESV · Habilitación |
| 11 | Cómo trabajamos: 4 pasos |
| 12 | Valores |
| 13 | Visión 2030 |
| — | Cierre: logo + WhatsApp, correo, Instagram, ciudad |

- Textos, viñetas, duración y voz de cada capítulo: `src/chapters.json`.
- Render: `npm run render:full` → `out/sinaptia-completo-1920x1080-30fps.mp4`.
- Tipografías de marca: Sora (titulares) y Plus Jakarta Sans (texto).
- Fuente del contenido: web de Sinaptia, paleta y captions en la carpeta SINAPTIA del Drive.
