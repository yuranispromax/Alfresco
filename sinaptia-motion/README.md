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

## Versión institucional completa (`SinaptiaCompleto`, ~3:08)
**Eje narrativo:** la razón de ser de Sinaptia es encontrar soluciones a través de **datos y decisiones**. Cada capítulo parte de una **necesidad real del cliente** (la red se apaga) y la resuelve con una **solución Sinaptia** (la red se enciende), cerrando con el par **Dato → Decisión**.

| # | Necesidad del cliente | Solución | Dato → Decisión |
|---|---|---|---|
| 01 | — Manifiesto: "Cada empresa tiene datos. Pocas los convierten en decisiones." | Personas → Datos → Decisiones | — |
| 02 | Pedidos por WhatsApp, citas en cuaderno | CRM | Contactos en tiempo real → a quién llamar hoy |
| 03 | Inventario y gestión en Excel y carpetas | ERP · 11 módulos | Indicadores y alertas → actuar a tiempo |
| 04 | Norma en el papel, auditoría sin evidencia | Asesorías SST/Calidad/TH + ISO, PESV, habilitación | Evidencia trazable → auditorías sin sorpresas |
| 05 | No se ve dónde se pierde tiempo y dinero | Automatización (incl. IPS) | Cuellos de botella → qué automatizar primero |
| 06 | Compradores sin respuesta | LITA (IA) + web | Intereses del comprador → clientes listos para cerrar |
| 07 | Notas en Excel, comunicación en WhatsApp | Educación (LMS) | Seguimiento académico → intervenir a tiempo |
| 08 | Cómo trabajamos | Diagnóstico → Configuración → Capacitación → Acompañamiento | — |
| 09 | Hecho en Barranquilla · Visión 2030 · Valores | — | — |
| — | Cierre: logo + WhatsApp, correo, Instagram, ciudad | | |

- Textos, viñetas, Dato/Decisión y voces: `src/chapters.json` (voces en `public/audio/voice/v2/`).
- Render: `npm run render:full` → `out/sinaptia-completo-1920x1080-30fps.mp4`.
- Tipografía de marca: **Nourd** (`public/fonts/`, cargada en `src/lib/fonts.ts`).
- Personajes: **NEO** (consultor; razón de ser y cómo trabajamos) y **LITA** (asistente con IA; su solución y el cierre de visión). Recortes en `public/brand/characters/`; se asignan con `character` en `src/chapters.json` (`neo`, `lita`, `both`).

## Video corporativo (≈1:37) — `SinaptiaCorporativo`

Pieza institucional enfocada en **quiénes somos y qué hacemos**, con estética editorial (retícula, índice de secciones, Nourd).

| Tramo | Sección | Contenido |
|---|---|---|
| 0–6 s | Apertura | Wordmark SINAPTIA · "Somos Sinaptia" |
| 6–19 s | 01 Quiénes somos | Tecnología y consultoría de Barranquilla · 3 pilares |
| 19–27 s | 02 Propósito | Conectamos personas, datos y decisiones |
| 27–64 s | 03 Qué hacemos | CRM, ERP, Asesoría normativa, Automatización, LITA, Educación (cada una con Dato → Decisión) |
| 64–74 s | 04 Cómo trabajamos | Diagnóstico → Configuración → Capacitación → Acompañamiento (NEO) |
| 74–84 s | 05 Visión 2030 | Referente tecnológico en Colombia · valores (LITA + NEO) |
| 84–97 s | Cierre | Logo original + contacto |

- Textos, tiempos y voces: `src/corporate.json`. Locución: `public/audio/voice/corp/`. Música: `public/audio/sinaptia-corporativo-musica.mp3`.
- Render: `npm run render:corporativo` (con `BROWSER_BIN` definido).
