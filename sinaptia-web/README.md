# Sinaptia · sitio web

Página estática lista para publicar. Sube **la carpeta completa** (no solo el HTML) a cualquier hosting estático: Netlify, Vercel, GitHub Pages, Cloudflare Pages o el hosting de tu dominio.

```
sinaptia-web/
├── index.html                          ← página (imágenes ya incluidas dentro)
└── media/
    ├── sinaptia-corporativo.mp4        ← video corporativo 1080p (H.264 + AAC, inicio rápido)
    ├── sinaptia-video-poster.jpg       ← portada del video
    └── sinaptia-corporativo.es.vtt     ← subtítulos en español
```

## Qué cambió respecto al HTML original
- **Tipografía:** Manrope + Sora → **Inter** en toda la página (titulares y textos).
- **Video en el inicio:** reemplaza la imagen del encabezado y se reproduce solo al abrir la página (silenciado y en bucle, como exigen los navegadores). En celular aparece primero, arriba del titular.
- **Botón "Activar sonido"** sobre el video: lo reinicia con voz y controles; al terminar vuelve al modo silencioso en bucle.
- Subtítulos en español disponibles desde los controles del reproductor.

## Probar en local
Abre `index.html` en el navegador, o sirve la carpeta: `python3 -m http.server 8080` → http://localhost:8080

## Actualizar el video
Reemplaza `media/sinaptia-corporativo.mp4` conservando el nombre. Para generarlo desde el proyecto Remotion:
`cd ../sinaptia-motion && npm run render:corporativo`, y luego optimízalo para web:
`ffmpeg -i out/sinaptia-corporativo-1920x1080-30fps.mp4 -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart ../sinaptia-web/media/sinaptia-corporativo.mp4`
