# Sinaptia · sitio web

Página estática lista para publicar. Sube **la carpeta completa** (no solo el HTML) a cualquier hosting estático: Netlify, Vercel, GitHub Pages, Cloudflare Pages o el hosting de tu dominio.

```
sinaptia-web/
├── index.html                          ← página (imágenes ya incluidas dentro)
├── media/
│   ├── sinaptia-corporativo.mp4        ← video corporativo 1080p (H.264 + AAC, inicio rápido)
│   ├── sinaptia-video-poster.jpg       ← portada del video
│   ├── sinaptia-corporativo.es.vtt     ← subtítulos en español
│   └── fonts/nourd_*.woff2             ← tipografía Nourd (no se versiona en git: licencia)
└── build/build_web.py                  ← genera index.html desde el HTML original
```

## Diseño
- **Tipografía:** Nourd (textos y titulares) + Fraunces en cursiva (suave y ondulada), solo en 4 titulares (inicio, Nosotros, LITA, Contacto).
- **Video en el inicio:** se reproduce solo, silenciado y en bucle; "Activar sonido" lo reinicia con voz. En celular aparece primero.
- **Párrafos justificados** con división silábica en español.

## Paleta
| Uso | Color |
|---|---|
| Marca (logo, ERP, LITA, botón principal) | Azul del logo `#003B6F` / azul vivo `#0A55A3` |
| Detalles sobre fondos oscuros | Cian del logo `#5CE1E6` |
| Base | Arena `#FAF7F2`, tinta `#18212D` (no todo azul) |
| Acento editorial (etiquetas, cursivas, numeración) | Coral `#C8471F` |
| Llamadas a la acción (Contáctanos, demo, enviar) | Mango `#FFB547` con texto tinta |

## Tendencias 2026 aplicadas
| Tendencia | En la página |
|---|---|
| Personalización | Selector "Soy: Empresa / Colegio o universidad / IPS o salud / Comercio o servicios" que adapta el texto y el botón del inicio (se recuerda en el navegador) |
| Tipografía cinética | El titular entra palabra por palabra; el acento en cursiva tiene un brillo en movimiento |
| Microinteracciones | Brillo que sigue el cursor en tarjetas, destello en botones, línea animada en los subtítulos de sección, contadores |
| Tema claro / oscuro | Selector "Claro · Oscuro" en el encabezado (solo iconos en móvil); arranca según el sistema y recuerda la elección |
| Identidad propia | Red neuronal animada (nodos, conexiones y pulsos) detrás del inicio y del ERP, en lugar de cuadrícula y manchas genéricas |
| Explorador CRM / ERP | Lista de módulos + panel grande "Hoy → Con Sinaptia" (como el video); recorre solo mientras está a la vista, se detiene al interactuar; en celular son pestañas deslizables |
| 3D | El video se inclina con el cursor |
| Accesibilidad | Enlace "Saltar al contenido", foco visible, subtítulos, respeta "reducir movimiento" |
| Rendimiento | Sin librerías externas; video optimizado (9 MB) con inicio rápido; fuentes woff2 |

## Detalles propios de Sinaptia
| Detalle | En la página |
|---|---|
| Diagnóstico en 1 minuto (`#diagnostico`) | 4 preguntas → nivel (bien encaminada / orden a medias / caos operativo), medidor y hasta 3 recomendaciones con enlace a CRM, ERP, Asesorías o LITA; el resultado se envía por WhatsApp (310 819 8920) con las respuestas |
| LITA conversando | Chat de demostración que se escribe solo (citas, SST, ventas); marcado como "Demostración"; arranca al verse |
| Lema del logo | "Conectamos personas — datos — y decisiones." grande en el pie, con nodos que laten |
| Inicio con el video al frente | Titular en dos columnas arriba; el video ocupa todo el ancho sobre una franja oscura tipo pantalla de cine, con 6 capítulos clicables (Quiénes somos, Propósito, Qué hacemos, Cómo trabajamos, Visión 2030, Hablemos) que muestran el avance |
| NEO acompaña el Proceso | NEO animado (saluda cada ~7 s; `media/neo-saluda.webp`, animado con Runway y recortado) junto a los pasos; su globo comenta el paso que se ve o el que señalas; los pasos se encienden en coral |
| Disponibles ahora | En Contacto, con la hora de Barranquilla (UTC−5); horario supuesto L–V 8:00–18:00 y sáb 8:00–12:00 |
| Red que reacciona al cursor | Los nodos se conectan y se acercan al puntero en el inicio y el ERP |

## Correcciones de contenido
- **ISO 17001 → ISO 14001 (Gestión ambiental):** ISO 17001 no es una norma de sistema de gestión.
- **Res. 3100:** es la norma de **habilitación en salud**, no de estándares mínimos del SG-SST (esos son la Res. 0312, que ya aparece en su propia tarjeta).
- **ERP de once módulos:** se agregó *Gestión ambiental* (módulo 11), coherente con el video y la pregunta frecuente.
- Redacción: "aterriza **en** tu operación", "el primer nombre **en el que piensa**", "**Cuanto** mejor entendamos tu reto", "encontremos juntos el mejor camino", entre otras.

## Probar en local
`python3 -m http.server 8080` dentro de la carpeta → http://localhost:8080

## Regenerar
`python3 -I build/build_web.py build/sinaptia-original.html index.html` (el HTML original está en `build/`)
