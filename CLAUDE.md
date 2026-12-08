# SINAPTIA · memoria del proyecto

Este repositorio es **solo de Sinaptia**. No incluir aquí nada de MiRed ni del tablero de compras de Alfresco (sus ramas se borraron; la usuaria guardó respaldos en zip fuera del repositorio).

## Cómo trabajar con la usuaria
- Responder en **español**, directo: sin saludos, sin despedidas, sin preguntas innecesarias (elegir la opción más profesional y ejecutar).
- Respuestas breves, con **negritas**, tablas o listas.
- Rama principal: **`main`** (rama por defecto en GitHub). Subir ahí solo cuando ella lo pida.
- Nunca compartir datos personales de la usuaria con servicios externos. Las claves (API keys) van por el formulario seguro, nunca por el chat.

## Qué es Sinaptia
Empresa de **Barranquilla, Colombia** ("Orgullosamente barranquilleros"): tecnología, consultoría e inteligencia artificial para la Costa Caribe.
- **Servicios:** CRM por sectores (6), ERP de **11 módulos** (incluye *Gestión ambiental*), automatización, asesoría normativa (ISO 9001, ISO 45001, ISO 14001, PESV, SG-SST Res. 0312, habilitación en salud Res. 3100), plataformas educativas, páginas web, software a la medida.
- **Personajes:** **LITA** (asistente de IA, atención 24/7) y **NEO**.
- **Lema del inicio web:** "Del caos operativo al *control de tu negocio*."

## Identidad visual
- **Tipografía:** **Nourd** (textos y titulares) + **Fraunces cursiva** (ejes SOFT 100 + WONK 1: suave y ondulada; reemplazó a Playfair porque "la usa todo el mundo") para palabras de acento (`*palabra*` en el video, `<em class="sv-accent">` en la web).
- Nourd tiene derechos reservados (Alfredo Marco Pradil): **se necesita licencia web** antes de publicar. Sus archivos `.ttf/.woff2` **no se versionan**; hay que subirlos de nuevo en cada entorno (`sinaptia-motion/public/fonts/nourd_*.ttf`, `sinaptia-web/media/fonts/nourd_*.woff2`).
- Colores: el azul del logo **combina, no domina**. Base arena `#FAF7F2` + tinta `#18212D`; azul logo `#003B6F` / azul vivo `#0A55A3` para marca, ERP y LITA; cian `#5CE1E6` sobre oscuro; coral `#C8471F` en etiquetas y cursivas; mango `#FFB547` en botones principales. Paleta en el paso 16 de `build_web.py`. (El video aún usa el verde azulado anterior.)

## `sinaptia-web/` · sitio web
- `index.html` se **genera**: `python3 -I sinaptia-web/build/build_web.py sinaptia-web/build/sinaptia-original.html sinaptia-web/index.html`. No editar `index.html` a mano: todo cambio va en `build_web.py` (reemplazos exactos con `rep()` que verifican que el texto exista).
- Lo hecho: video corporativo reproduciéndose solo en el inicio (silenciado, botón "Activar sonido"), selector de tema **Claro / Oscuro**, selector "Soy: Empresa / Colegio o universidad / IPS o salud / Comercio o servicios", banda de cifras (11 · 6 · 8 · 24/7) y cinta de servicios, titular animado, párrafos justificados, accesibilidad, textos corregidos.
- Rediseño anti-plantilla: CRM y ERP como **explorador** (lista + panel "Hoy → Con Sinaptia"), **red neuronal animada** de fondo (inicio y ERP) en vez de cuadrícula/manchas/círculo punteado, y cursiva de acento **solo en 4 titulares** (inicio, Nosotros, LITA, Contacto).
- Detalles propios: **diagnóstico en 1 minuto** (`#diagnostico`, antes de Proceso; resultado a WhatsApp 573108198920), **LITA conversando** (chat de demostración), **lema del logo** grande en el pie y **red neuronal que reacciona al cursor**. Segunda ronda: **NEO animado** saludando junto a los pasos del Proceso (`media/neo-saluda.webp`, comenta el paso visible) y **"Disponibles ahora"** con hora de Barranquilla. **Inicio con el video como protagonista:** titular arriba, video a todo el ancho sobre franja oscura y **capítulos clicables**. Descartados por la usuaria (no volver a proponer): antes/después deslizable ("muy genérico"), franjas en zigzag y NEO deslizándose por una línea. Textos de preguntas, niveles y chats redactados por Claude: pendientes de validar.
- Foto del equipo: `media/equipo-barranquilla.webp`, generada con IA (tres profesionales costeños, río Magdalena y puente Pumarejo al fondo; la pantalla del portátil muestra un "Panel de gestión" en español). La tarjeta flotante dice "Tecnología hecha en · La Puerta de Oro de Colombia".
- Entregables: carpeta completa `sinaptia-web/` (zip) y una versión de un solo archivo con todo incrustado (video en Blob para que arranque también en celular).
- **Aún no está publicada**: publicar solo cuando ella apruebe.

## `sinaptia-motion/` · videos (Remotion 4)
- **SinaptiaCorporativo** (97 s, 1920×1080, 30 fps): quiénes somos → propósito → qué hacemos (6 servicios, dato → decisión, LITA) → método (4 pasos, NEO) → visión 2030 → cierre con contacto. Datos en `src/corporate.json`; render con `npm run render:corporativo` (pasar `--browser-executable` del Chromium disponible).
- Otras composiciones: `Sinaptia` (40 s) y `SinaptiaCompleto`.
- **Voz:** "Esperanza" de Runway (español). La voz "Luz" de ElevenLabs quedó pendiente porque la clave no era válida.
- Música generada con Runway; baja de volumen cuando habla la voz.
- Versión web del video: `sinaptia-web/media/sinaptia-corporativo.mp4` (H.264 CRF 22 + AAC, `+faststart`), con portada y subtítulos `.vtt`.

## Pendientes por confirmar con la usuaria
1. Licencia web de **Nourd**.
2. Textos redactados por Claude que ella no ha validado: frases del selector "Soy…", textos de las cifras, celda "¿Otro proceso? Lo desarrollamos a tu medida".
3. Si el ERP realmente tiene el módulo **Gestión ambiental** y si son **8** frentes de asesoría.
4. El método tiene **4 pasos en el video y 5 en la web**: unificar.
5. Confirmar el **horario de atención** (la web supone L–V 8:00–18:00 y sáb 8:00–12:00).
6. Publicar el sitio (hosting estático: Netlify, Vercel, GitHub Pages o el dominio propio).
