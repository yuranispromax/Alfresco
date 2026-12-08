"""Genera sinaptia-web/index.html a partir del HTML original de Sinaptia.

Uso: python3 -I build/build_web.py <html_original> <index_salida>

Cambios que aplica:
- Tipografía: Nourd (textos y titulares) + Playfair Display cursiva para palabras de acento.
- Video corporativo en el inicio (reproducción automática silenciada + "Activar sonido").
- Banda de cifras con contadores y cinta de servicios en movimiento.
- Correcciones de texto y normativas; módulo 11 del ERP (Gestión ambiental).
- Párrafos justificados con división silábica en español.
- Dinamismo: barra de progreso, menú activo según la sección, brillo que sigue el cursor
  en tarjetas, inclinación 3D del video, parallax suave y destello en botones.
"""
import re
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n >= 1, ('no encontrado', old[:100])
    s = s.replace(old, new) if count == 0 else s.replace(old, new, count)


SANS = '"Nourd", "Helvetica Neue", Arial, sans-serif'

# ───────────── 1. Tipografía: Nourd + cursiva de acento ─────────────
rep('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@400;500;600;700;800&display=swap',
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,600&display=swap')
rep('"Manrope", sans-serif', SANS, 0)
rep('"Sora", sans-serif', SANS, 0)
assert 'Manrope' not in s and 'Sora' not in s

# ───────────── 2. Correcciones de texto ─────────────
FIXES = [
    # Normativa: ISO 17001 no es una norma de sistema de gestión; la Res. 3100 de 2019 es de habilitación en salud.
    ('>ISO 17001</span>', '>ISO 14001</span>'),
    ('<h3 class="mt-5 text-lg font-bold">Sistema de gestión</h3>', '<h3 class="mt-5 text-lg font-bold">Gestión ambiental</h3>'),
    ('Te acompañamos en la estructuración documental y operativa según los requisitos aplicables.',
     'Estructuramos tu sistema de gestión ambiental: aspectos, impactos, requisitos legales y controles.'),
    ('Estándares mínimos del SG-SST</h3>', 'Habilitación en salud</h3>'),
    ('Evaluamos, planificamos y organizamos las evidencias del sistema de seguridad y salud.',
     'Preparamos a tu IPS para cumplir las condiciones de habilitación, con evidencias organizadas y al día.'),
    ('Implementamos el sistema con estándares, responsabilidades y seguimiento.',
     'Implementamos el SG-SST con los estándares mínimos, responsables definidos y seguimiento continuo.'),
    # Redacción
    ('Cumplimiento normativo que sí aterriza a tu operación', 'Cumplimiento normativo que sí aterriza en tu operación'),
    ('Ser el primer nombre que una empresa piensa cuando necesita ordenar su operación.',
     'Ser el primer nombre en el que piensa una empresa cuando necesita ordenar su operación.'),
    ('Escuchar, entender y acompañar hace que la implementación tenga impacto real.',
     'Escuchar, entender y acompañar es lo que hace que la implementación tenga impacto real.'),
    ('ayudémonos a encontrar el mejor camino', 'encontremos juntos el mejor camino'),
    ('Entre mejor entendamos tu reto, mejor podremos proponerte una solución.',
     'Cuanto mejor entendamos tu reto, más precisa será la solución que te propongamos.'),
    ('Soporte continuo, ajustes a tus módulos y asesoría en el proceso según el módulo del ERP adquirido.',
     'Soporte continuo, ajustes a tus módulos y asesoría en los procesos asociados a cada módulo contratado.'),
    # Coherencia con el ERP de once módulos (incluye Gestión ambiental)
    ('Cada uno de los diez módulos del ERP', 'Cada uno de los once módulos del ERP'),
]
for a, b in FIXES:
    rep(a, b)

# ───────────── 3. ERP: módulo 11 + celda de cierre ─────────────
m = re.search(r'(<article class="reveal bg-foreground p-7[^"]*"[^>]*>(?:(?!</article>).)*?>Inventario</h3>.*?</article>)', s, re.S)
assert m, 'artículo Inventario'
inv = m.group(1)
amb = (inv.replace('>Inventario</h3>', '>Gestión ambiental</h3>')
          .replace('>10</span>', '>11</span>')
          .replace('Diferencias entre lo que dice el sistema y lo que existe realmente.',
                   'Aspectos ambientales, residuos y requisitos legales sin seguimiento.')
          .replace('Controlamos entradas, salidas y existencias para mantener datos confiables.',
                   'Registramos aspectos, impactos y controles ambientales, con evidencia lista para ISO 14001.'))
assert amb != inv
cta = ('<article class="reveal sv-erp-cta p-7" style="transition-delay:0ms">'
       '<span class="sv-erp-cta-k">¿Otro proceso?</span>'
       '<h3 class="text-xl font-bold">Lo desarrollamos <em class="sv-accent">a tu medida</em>.</h3>'
       '<p class="mt-4 text-sm leading-6 text-background/70">Si tu operación necesita un módulo que no está en la lista, lo diseñamos e integramos con el resto del sistema.</p>'
       '<a href="#contacto" class="sv-erp-cta-a">Cuéntanos tu proceso →</a></article>')
s = s.replace(inv, inv + amb + cta, 1)

# ───────────── 4. Acentos en cursiva en los titulares ─────────────
def accent(full, word, close='</h2>'):
    """Pone en cursiva `word` dentro del titular `full`."""
    global s
    old = '>' + full + close
    assert s.count(old) == 1, ('titular', full)
    s = s.replace(old, '>' + full.replace(word, f'<em class="sv-accent">{word}</em>', 1) + close)

rep('Del caos operativo al <span class="text-gradient">control de tu negocio.</span>',
    'Del caos operativo al <span class="text-gradient sv-accent-hero">control de tu negocio.</span>')
# Cursiva de acento solo en 4 titulares clave (inicio, Nosotros, LITA, Contacto): si está en todos, deja de destacar
accent('Convertimos el caos operativo en control.', 'control')
# accent('La plataforma tecnológica de referencia en Colombia.', 'referencia')
# accent('Nacimos en Barranquilla para transformar la Costa Caribe.', 'Costa Caribe')
# accent('Valores que se notan en cada solución', 'cada solución')
# accent('Partimos de tecnología creada por nosotros', 'por nosotros')
# accent('Un CRM hecho para tu tipo de negocio', 'tu tipo de negocio')
# accent('Tu sistema de gestión integral, sin papeles.', 'sin papeles')
# accent('Cumplimiento normativo que sí aterriza en tu operación', 'sí aterriza')
# accent('Cinco pasos para llegar a la mejor solución', 'mejor solución')
# accent('Organizaciones que confían en Sinaptia', 'confían')
# accent('Preguntas frecuentes', 'frecuentes')
rep('Conoce a <span class="text-primary">LITA.</span>', 'Conoce a <span class="text-primary sv-accent">LITA.</span>')
rep('Nosotros te ayudamos a construir la solución.</span>',
    'Nosotros te ayudamos a construir la <em class="sv-accent">solución</em>.</span>')

# ───────────── 5. Inicio: el video reemplaza la imagen ─────────────
rep('lg:grid-cols-[1.02fr_.98fr]', 'lg:grid-cols-[1.02fr_.98fr] sv-hero-grid')
pat = re.compile(r'<div class="reveal-scale relative" style="transition-delay:160ms">.*?Tecnología que se adapta a ti</p></div></div>', re.S)
found = pat.findall(s)
assert len(found) == 1, len(found)
s = s.replace(found[0], '''<div class="reveal-scale relative sv-hero-media" style="transition-delay:160ms">
<div class="sv-hero-glow" aria-hidden="true"></div>
<div class="sv-hero-video shadow-soft" id="sv-tilt">
<video id="sv-video" autoplay muted loop playsinline preload="auto" poster="media/sinaptia-video-poster.jpg" aria-label="Video corporativo de Sinaptia: quiénes somos y qué hacemos">
<source src="media/sinaptia-corporativo.mp4" type="video/mp4">
<track kind="captions" src="media/sinaptia-corporativo.es.vtt" srclang="es" label="Español">
</video>
<button type="button" class="sv-sound" id="sv-sound" aria-label="Activar sonido y reproducir desde el inicio"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.4 18.4a9 9 0 0 0 0-12.8"></path></svg>Activar sonido</button>
</div></div>''')

# ───────────── 6. Banda de cifras + cinta de servicios ─────────────
TAGS = ['CRM', 'ERP', 'Automatización', 'LITA · IA', 'ISO 9001', 'ISO 45001', 'ISO 14001', 'PESV',
        'Plataformas educativas', 'Páginas web', 'Software a la medida']
def track():
    return ''.join(f'<span>{t}</span><i aria-hidden="true">✦</i>' for t in TAGS)
band = f'''<section class="sv-band" aria-label="Sinaptia en cifras">
<div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
<div class="sv-stats">
<div class="sv-stat reveal"><b data-count="11">11</b><span>módulos en el ERP, <em class="sv-accent">una sola</em> base de datos</span></div>
<div class="sv-stat reveal" style="transition-delay:90ms"><b data-count="6">6</b><span>sectores con CRM <em class="sv-accent">especializado</em></span></div>
<div class="sv-stat reveal" style="transition-delay:180ms"><b data-count="8">8</b><span>frentes de asesoría <em class="sv-accent">normativa</em></span></div>
<div class="sv-stat reveal" style="transition-delay:270ms"><b data-count="24" data-suffix="/7">24/7</b><span>atención con LITA, nuestra <em class="sv-accent">IA</em></span></div>
</div>
</div>
<div class="sv-marquee" aria-hidden="true"><div class="sv-track">{track()}{track()}</div></div>
</section>
'''
rep('<section id="nosotros"', band + '<section id="nosotros"')

# ───────────── 7. Kickers con línea animada ─────────────
s = s.replace('class="reveal text-xs font-bold uppercase tracking-[0.25em] text-primary"',
              'class="reveal sv-kicker text-xs font-bold uppercase tracking-[0.25em] text-primary"')

# ───────────── 8. Párrafos justificados ─────────────
def justify(m):
    cls, rest, inner = m.group(1), m.group(2), m.group(3)
    text = re.sub(r'<[^>]+>', '', inner)
    if len(text.strip()) < 70 or 'uppercase' in cls or 'sv-justify' in cls:
        return m.group(0)
    return f'<p class="{cls} sv-justify"{rest}>{inner}</p>'
s = re.sub(r'<p class="([^"]*)"([^>]*)>((?:(?!</?p[ >]).)*?)</p>', justify, s, flags=re.S)

# ───────────── 9. Estilos ─────────────
CSS = '''
<style>
/* ── Tipografía: Nourd + Playfair Display cursiva ── */
@font-face { font-family: "Nourd"; src: url("media/fonts/nourd_light.woff2") format("woff2"); font-weight: 300; font-display: swap; }
@font-face { font-family: "Nourd"; src: url("media/fonts/nourd_regular.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Nourd"; src: url("media/fonts/nourd_medium.woff2") format("woff2"); font-weight: 500; font-display: swap; }
@font-face { font-family: "Nourd"; src: url("media/fonts/nourd_semi_bold.woff2") format("woff2"); font-weight: 600 900; font-display: swap; }
h1, h2, h3 { letter-spacing: -0.015em; }
.sv-accent { font-family: "Playfair Display", Georgia, serif; font-style: italic; font-weight: 500; letter-spacing: -0.01em; }
h1 .sv-accent-hero { font-family: "Playfair Display", Georgia, serif; font-style: italic; font-weight: 600; letter-spacing: -0.02em;
  background-size: 220% auto; animation: sv-shine 7s ease-in-out infinite alternate; padding-right: .06em; }
h2 em.sv-accent { color: var(--primary); }
#erp h2 em.sv-accent, .sv-erp-cta em.sv-accent { color: oklch(0.78 0.12 195); }
@keyframes sv-shine { from { background-position: 0% 50%; } to { background-position: 100% 50%; } }

/* ── Párrafos justificados (división silábica en español) ── */
.sv-justify { text-align: justify; text-justify: inter-word; -webkit-hyphens: auto; hyphens: auto; hyphenate-limit-chars: 7 3 3; }
.text-center .sv-justify, .sv-justify.text-center { text-align-last: center; }

/* ── Barra de progreso de lectura ── */
.sv-progress { position: fixed; inset: 0 0 auto 0; height: 3px; z-index: 70; transform-origin: 0 50%; transform: scaleX(0);
  background: var(--gradient-brand); pointer-events: none; }

/* ── Encabezado compacto y menú activo ── */
header > div { transition: padding .3s ease; }
header.sv-scrolled > div { padding-top: .6rem; padding-bottom: .6rem; }
header nav a { position: relative; }
header nav a::after { content: ""; position: absolute; left: 0; right: 0; bottom: -6px; height: 2px; border-radius: 2px; background: var(--primary);
  transform: scaleX(0); transition: transform .35s cubic-bezier(.2,.7,.2,1); }
header nav a.sv-active { color: var(--primary); }
header nav a.sv-active::after, header nav a:hover::after { transform: scaleX(1); }

/* ── Video del inicio ── */
@media (min-width: 1024px) { .sv-hero-grid { grid-template-columns: .86fr 1.14fr; } }
@media (max-width: 1023px) { .sv-hero-grid > :last-child { order: -1; } }
.sv-hero-media { perspective: 1400px; }
.sv-hero-glow { position: absolute; inset: 8% 6% -6%; border-radius: 2rem; background: var(--gradient-brand); filter: blur(48px); opacity: .32;
  animation: sv-breathe 6s ease-in-out infinite; }
@keyframes sv-breathe { 50% { opacity: .5; transform: scale(1.03); } }
.sv-hero-video { position: relative; overflow: hidden; border-radius: 1.75rem; background: #02060C; border: 1px solid var(--border);
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .5s cubic-bezier(.2,.7,.2,1); will-change: transform; }
.sv-hero-video video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; background: #02060C; }
.sv-sound { position: absolute; right: .9rem; top: .9rem; z-index: 2; display: inline-flex; align-items: center; gap: .5rem;
  padding: .55rem 1rem; border-radius: 999px; border: 1px solid rgba(255,255,255,.25); background: rgba(2,6,12,.62);
  color: #fff; font: 600 .8125rem/1 var(--font-sans); cursor: pointer; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  transition: background .2s, transform .2s; animation: sv-pulse-ring 2.4s ease-out infinite; }
@keyframes sv-pulse-ring { 0% { box-shadow: 0 0 0 0 rgba(92,225,230,.45); } 100% { box-shadow: 0 0 0 14px rgba(92,225,230,0); } }
.sv-sound:hover { background: var(--primary); transform: translateY(-1px); }
.sv-sound:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.sv-sound svg { width: 1rem; height: 1rem; }
.sv-sound[hidden] { display: none; }
@media (max-width: 640px) { .sv-hero-video { border-radius: 1.1rem; } .sv-sound { right: .6rem; top: .6rem; padding: .45rem .8rem; } }

/* ── Banda de cifras + cinta ── */
.sv-band { position: relative; padding: 3.5rem 0 2.75rem; overflow: hidden; }
.sv-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.sv-stat { display: flex; flex-direction: column; gap: .55rem; padding: 1.9rem 1.5rem; border-left: 1px solid var(--border); }
.sv-stat:first-child { border-left: 0; padding-left: 0; }
.sv-stat b { font-size: clamp(2.6rem, 4.6vw, 3.9rem); line-height: 1; font-weight: 600; letter-spacing: -0.03em;
  background: var(--gradient-brand); -webkit-background-clip: text; background-clip: text; color: transparent; font-variant-numeric: tabular-nums; }
.sv-stat span { font-size: .95rem; line-height: 1.45; color: var(--muted-foreground); max-width: 15rem; }
.sv-stat span em { color: var(--foreground); }
@media (max-width: 900px) {
  .sv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .sv-stat:nth-child(odd) { border-left: 0; padding-left: 0; }
  .sv-stat:nth-child(n+3) { border-top: 1px solid var(--border); }
}
.sv-marquee { margin-top: 2.25rem; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.sv-track { display: flex; width: max-content; align-items: center; gap: 2.2rem; animation: sv-marquee 42s linear infinite; }
.sv-track span { font-size: clamp(1.4rem, 2.6vw, 2.1rem); font-weight: 500; color: var(--foreground); white-space: nowrap; letter-spacing: -0.01em; }
.sv-track span:nth-of-type(3n+2) { font-family: "Playfair Display", Georgia, serif; font-style: italic; color: var(--primary); }
.sv-track i { font-style: normal; font-size: .9rem; color: var(--primary); opacity: .7; }
.sv-marquee:hover .sv-track { animation-play-state: paused; }
@keyframes sv-marquee { to { transform: translateX(-50%); } }

/* ── Kickers con línea ── */
.sv-kicker { display: inline-flex; align-items: center; gap: .7rem; }
.sv-kicker::before { content: ""; width: 0; height: 2px; border-radius: 2px; background: var(--gradient-brand); transition: width .9s .25s cubic-bezier(.2,.7,.2,1); }
.sv-kicker.in::before { width: 1.9rem; }

/* ── ERP: celda de cierre ── */
.sv-erp-cta { position: relative; display: flex; flex-direction: column; justify-content: center;
  background: linear-gradient(150deg, color-mix(in oklab, var(--primary) 28%, var(--foreground)) 0%, var(--foreground) 85%); }
.sv-erp-cta-k { font-size: .72rem; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: oklch(0.78 0.12 195); margin-bottom: .9rem; }
.sv-erp-cta-a { margin-top: 1.2rem; font-size: .875rem; font-weight: 600; color: oklch(0.85 0.1 195); }
.sv-erp-cta-a:hover { text-decoration: underline; text-underline-offset: 4px; }
@media (min-width: 1024px) { .sv-erp-cta { grid-column: span 1; } }

/* ── Brillo que sigue el cursor en las tarjetas ── */
.sv-spot { position: relative; isolation: isolate; }
.sv-spot::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1; opacity: 0;
  background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 16%, transparent), transparent 60%);
  transition: opacity .35s ease; }
.sv-spot:hover::before { opacity: 1; }

/* ── Destello en botones ── */
.sv-btn { position: relative; overflow: hidden; isolation: isolate; }
.sv-btn::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 45%; z-index: -1; pointer-events: none;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,.38), transparent); transform: skewX(-18deg); transition: left .7s ease; }
.sv-btn:hover::after { left: 120%; }

/* ── Movimiento reducido ── */
@media (prefers-reduced-motion: reduce) {
  .sv-track, .sv-hero-glow, h1 .sv-accent-hero, .sv-sound { animation: none !important; }
  .sv-hero-video { transform: none !important; }
  .sv-kicker::before { transition: none; }
}
</style>
</head>'''
rep('</head>', CSS)

# ───────────── 10. Comportamiento ─────────────
JS = '''<div class="sv-progress" aria-hidden="true"></div>
<script>
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('header');

  /* Video del inicio */
  var v = document.getElementById('sv-video'), b = document.getElementById('sv-sound');
  if (v && b) {
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
    var kick = function(){ var p = v.play(); if (p && p.catch) p.catch(function(){}); };
    kick(); v.addEventListener('canplay', kick, { once: true });
    ['pointerdown', 'touchstart', 'scroll', 'keydown'].forEach(function(ev){
      window.addEventListener(ev, function(){ if (v.paused && v.muted) kick(); }, { once: true, passive: true }); });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden && v.paused && v.muted) kick(); });
    b.addEventListener('click', function(){ v.muted = false; v.loop = false; v.currentTime = 0; v.controls = true; v.play(); b.hidden = true; });
    v.addEventListener('ended', function(){ v.muted = true; v.loop = true; v.controls = false; b.hidden = false; v.play(); });
  }

  /* Inclinación 3D del video según el cursor */
  var tilt = document.getElementById('sv-tilt');
  if (tilt && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var area = tilt.parentElement;
    area.addEventListener('pointermove', function(e){
      var r = area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
    area.addEventListener('pointerleave', function(){ tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }

  /* Brillo que sigue el cursor */
  document.querySelectorAll('main article, .module-card').forEach(function(el){
    if (el.querySelector('.module-card')) return;
    el.classList.add('sv-spot');
    el.addEventListener('pointermove', function(e){
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Destello en botones principales */
  document.querySelectorAll('a.rounded-full, button.rounded-full').forEach(function(a){
    if (/bg-gradient-brand|bg-primary|bg-foreground/.test(a.className)) a.classList.add('sv-btn');
  });

  /* Contadores */
  function count(el){
    var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end + suf; return; }
    var t0 = null, dur = 1400;
    function step(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + suf; if (k < 1) requestAnimationFrame(step); }
    el.textContent = '0' + suf; requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { count(e.target); io.unobserve(e.target); } }); }, { threshold: .6 });
    nums.forEach(function(n){ io.observe(n); });
  }

  /* Menú activo según la sección visible */
  var links = [].slice.call(document.querySelectorAll('header nav a[href^="#"]'));
  var map = {};
  links.forEach(function(a){ var id = a.getAttribute('href').slice(1); if (id) (map[id] = map[id] || []).push(a); });
  var alias = { crm: 'soluciones', erp: 'soluciones', asesorias: 'soluciones', diagnostico: 'proceso' };
  var secs = [].slice.call(document.querySelectorAll('main section[id]'));

  /* Progreso, encabezado, parallax y menú activo */
  var bar = document.querySelector('.sv-progress');
  var glows = reduce ? [] : [].slice.call(document.querySelectorAll('.animate-pulse-glow, .blur-3xl'));
  var ticking = false;
  function frame(){
    ticking = false;
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    header.classList.toggle('sv-scrolled', y > 40);
    glows.forEach(function(g, i){ g.style.translate = '0 ' + (y * (i % 2 ? .08 : -.06)).toFixed(1) + 'px'; });
    var cur = null;
    secs.forEach(function(sec){ if (sec.getBoundingClientRect().top < window.innerHeight * .35) cur = alias[sec.id] || sec.id; });
    if (cur && !map[cur]) cur = null;
    links.forEach(function(a){ a.classList.toggle('sv-active', cur !== null && a.getAttribute('href') === '#' + cur); });
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();
})();
</script>
</body>'''
rep('</body>', JS)

# ═════════════ Tendencias 2026 ═════════════

# 11. Accesibilidad: enlace para saltar al contenido
rep('<body>', '<body><a class="sv-skip" href="#contenido">Saltar al contenido</a>')
rep('<main>', '<main id="contenido">')

# 12. Modo oscuro: tema según la preferencia del sistema, con selector en el encabezado
rep('<meta name="viewport"', '''<script>(function(){var t=null;try{t=localStorage.getItem('sv-theme')}catch(e){}
if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
document.documentElement.setAttribute('data-theme',t)})();</script>
<meta name="color-scheme" content="light dark">
<meta name="viewport"''')
TOGGLE = ('<div class="sv-hdr-right"><div class="sv-theme" id="sv-theme" role="radiogroup" aria-label="Tema de la página">'
          '<span class="sv-theme-thumb" aria-hidden="true"></span>'
          '<button type="button" role="radio" data-t="light" title="Tema claro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg><span>Claro</span></button>'
          '<button type="button" role="radio" data-t="dark" title="Tema oscuro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg><span>Oscuro</span></button>'
          '</div>')
rep('<a href="#contacto" class="hidden items-center gap-2 rounded-full bg-foreground', TOGGLE + '<a href="#contacto" class="hidden items-center gap-2 rounded-full bg-foreground')
rep('</svg></a><button class="rounded-full border border-border p-2 lg:hidden"', '</svg></a></div><button class="rounded-full border border-border p-2 lg:hidden"')

# 13. Formas orgánicas en el fondo del inicio
rep('<div class="grid-bg absolute inset-0 opacity-60"></div>',
    '<canvas class="sv-neural" data-neural aria-hidden="true"></canvas>')  # red neuronal propia (reemplaza cuadrícula y manchas)

# 14. Personalización: el inicio se adapta al tipo de organización del visitante
rep('<p class="reveal mt-6 max-w-xl', '<p id="sv-hero-copy" class="reveal mt-6 max-w-xl')
m = re.search(r'(<p id="sv-hero-copy".*?</p>)', s, re.S)
assert m
s = s.replace(m.group(1), m.group(1) + '''<div class="sv-persona reveal" style="transition-delay:200ms" role="group" aria-label="Adapta el contenido a tu organización">
<span class="sv-persona-k">Soy</span>
<button type="button" data-p="empresa" aria-pressed="false">Empresa</button>
<button type="button" data-p="educacion" aria-pressed="false">Colegio o universidad</button>
<button type="button" data-p="salud" aria-pressed="false">IPS o salud</button>
<button type="button" data-p="comercio" aria-pressed="false">Comercio o servicios</button>
</div>''', 1)
rep('<a href="#soluciones" class="bg-gradient-brand shadow-glow', '<a id="sv-hero-cta" href="#soluciones" class="bg-gradient-brand shadow-glow')

CSS2 = '''
<style>
/* ── Accesibilidad ── */
.sv-skip { position: fixed; left: 1rem; top: -4rem; z-index: 100; padding: .7rem 1.1rem; border-radius: .75rem; background: var(--primary);
  color: var(--primary-foreground); font-weight: 600; transition: top .2s; }
.sv-skip:focus { top: 1rem; }
.sv-skip:not(:focus) { opacity: 0; clip-path: inset(50%); pointer-events: none; }
:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }

/* ── Modo oscuro ── */
[data-theme="dark"] { color-scheme: dark;
  --background: oklch(0.17 0.035 255); --foreground: oklch(0.95 0.012 220);
  --card: oklch(0.215 0.04 255); --card-foreground: oklch(0.95 0.012 220);
  --popover: oklch(0.215 0.04 255); --popover-foreground: oklch(0.95 0.012 220);
  --primary: oklch(0.74 0.13 195); --primary-foreground: oklch(0.17 0.035 255);
  --secondary: oklch(0.205 0.04 252); --secondary-foreground: oklch(0.95 0.012 220);
  --muted: oklch(0.205 0.04 252); --muted-foreground: oklch(0.74 0.03 240);
  --accent: oklch(0.29 0.06 205); --accent-foreground: oklch(0.92 0.05 195);
  --border: oklch(0.33 0.04 250); --input: oklch(0.38 0.04 250); --ring: oklch(0.74 0.13 195);
  --gradient-brand: linear-gradient(120deg, oklch(0.76 0.13 195), oklch(0.68 0.15 235));
  --shadow-soft: 0 24px 60px -30px rgba(0,0,0,.75); }
/* Las secciones de contraste siguen oscuras (azul marino profundo) en modo oscuro */
[data-theme="dark"] .bg-foreground { --foreground: oklch(0.235 0.055 252); --background: oklch(0.95 0.012 220); }
[data-theme="dark"] #erp, [data-theme="dark"] footer { --foreground: oklch(0.135 0.03 255); }
/* Botones de acción con contraste en modo oscuro */
[data-theme="dark"] form button[type="submit"], [data-theme="dark"] header a.bg-foreground { background: var(--gradient-brand); color: var(--primary-foreground); }
/* Los logos de clientes conservan su fondo claro */
[data-theme="dark"] .module-card > div:first-child { background: oklch(0.97 0.005 220); }
html, body, main, section, header, .glass, .module-card, article { transition: background-color .45s ease, border-color .45s ease, color .3s ease; }

.sv-hdr-right { display: flex; align-items: center; gap: .75rem; }
@media (max-width: 1023px) { .sv-hdr-right { margin-left: auto; margin-right: .6rem; } }
.sv-theme { position: relative; display: inline-flex; padding: 3px; border-radius: 999px; border: 1px solid var(--border); background: var(--card); }
.sv-theme button { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: .4rem; padding: .42rem .8rem; border-radius: 999px;
  font-size: .78rem; font-weight: 500; color: var(--muted-foreground); cursor: pointer; transition: color .3s; }
.sv-theme button:hover { color: var(--foreground); }
.sv-theme button[aria-checked="true"] { color: var(--primary-foreground); }
.sv-theme button:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.sv-theme svg { width: 1rem; height: 1rem; }
.sv-theme-thumb { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc(50% - 3px); border-radius: 999px; background: var(--gradient-brand);
  box-shadow: 0 4px 14px -4px oklch(0.55 0.12 200 / .55); transition: transform .45s cubic-bezier(.2,.8,.2,1); }
[data-theme="dark"] .sv-theme-thumb { transform: translateX(100%); }
@media (max-width: 1023px) { .sv-theme button { padding: .45rem .55rem; } .sv-theme button span { display: none; } }

/* ── Formas orgánicas ── */
.sv-blob { position: absolute; pointer-events: none; filter: blur(2px); opacity: .5; background: var(--gradient-brand);
  animation: sv-morph 18s ease-in-out infinite; }
.sv-blob-a { width: 26rem; height: 26rem; right: -9rem; top: 8rem; opacity: .14; }
.sv-blob-b { width: 18rem; height: 18rem; left: -7rem; bottom: -5rem; opacity: .1; animation-duration: 22s; animation-direction: reverse; }
[data-theme="dark"] .sv-blob-a { opacity: .2; } [data-theme="dark"] .sv-blob-b { opacity: .14; }
@keyframes sv-morph {
  0%, 100% { border-radius: 42% 58% 63% 37% / 41% 44% 56% 59%; transform: rotate(0deg) translate(0, 0); }
  33% { border-radius: 63% 37% 41% 59% / 57% 61% 39% 43%; transform: rotate(40deg) translate(-12px, 18px); }
  66% { border-radius: 37% 63% 51% 49% / 34% 52% 48% 66%; transform: rotate(-25deg) translate(14px, -10px); }
}

/* ── Tipografía cinética del titular ── */
.sv-w { display: inline-block; opacity: 0; transform: translateY(.55em) rotate(2deg); filter: blur(8px);
  animation: sv-word .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i) * 85ms + 150ms); }
.sv-wg { opacity: 0; filter: blur(10px); animation: sv-wordg 1.1s ease forwards; animation-delay: calc(var(--i) * 85ms + 200ms); }
@keyframes sv-word { to { opacity: 1; transform: none; filter: none; } }
@keyframes sv-wordg { to { opacity: 1; filter: none; } }
h1 .sv-accent-hero.sv-wg { animation: sv-wordg 1.1s ease forwards, sv-shine 7s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * 85ms + 200ms), 0s; }

/* ── Personalización ── */
.sv-persona { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-top: 1.5rem; }
.sv-persona-k { font-size: .8rem; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--muted-foreground); margin-right: .25rem; }
.sv-persona button { padding: .5rem .95rem; border-radius: 999px; border: 1px solid var(--border); background: var(--card); color: var(--foreground);
  font: 500 .85rem/1 var(--font-sans); cursor: pointer; transition: border-color .25s, background .25s, color .25s, transform .25s; }
.sv-persona button:hover { border-color: var(--primary); transform: translateY(-1px); }
.sv-persona button[aria-pressed="true"] { background: var(--primary); border-color: var(--primary); color: var(--primary-foreground); }
#sv-hero-copy { transition: opacity .3s ease, transform .3s ease; }
#sv-hero-copy.sv-swap { opacity: 0 !important; transform: translateY(6px) !important; }

@media (prefers-reduced-motion: reduce) {
  .sv-blob { animation: none; }
  .sv-w, .sv-wg { animation: none; opacity: 1; transform: none; filter: none; }
}
</style>
</head>'''
rep('</head>', CSS2)

JS2 = '''<script>
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* Modo oscuro */
  var tg = document.getElementById('sv-theme');
  if (tg) {
    var tbs = tg.querySelectorAll('button');
    var syncTheme = function(){ var cur = root.getAttribute('data-theme');
      tbs.forEach(function(b){ var on = b.getAttribute('data-t') === cur; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); };
    var setTheme = function(t){ root.setAttribute('data-theme', t); try { localStorage.setItem('sv-theme', t); } catch(e){} syncTheme(); };
    tbs.forEach(function(b){ b.addEventListener('click', function(){ setTheme(b.getAttribute('data-t')); }); });
    tg.addEventListener('keydown', function(e){ if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key) < 0) return; e.preventDefault();
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; setTheme(t); tg.querySelector('[data-t="' + t + '"]').focus(); });
    syncTheme();
  }

  /* Tipografía cinética del titular */
  var h1 = document.querySelector('h1');
  if (h1 && !reduce) {
    var i = 0;
    [].slice.call(h1.childNodes).forEach(function(n){
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\\s+)/).forEach(function(w){
          if (!w) return;
          if (/^\\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var sp = document.createElement('span'); sp.className = 'sv-w'; sp.style.setProperty('--i', i++); sp.textContent = w; frag.appendChild(sp);
        });
        h1.replaceChild(frag, n);
      } else if (n.nodeType === 1) { n.classList.add('sv-wg'); n.style.setProperty('--i', i++); }
    });
  }

  /* Personalización según el tipo de organización */
  var copy = document.getElementById('sv-hero-copy'), cta = document.getElementById('sv-hero-cta');
  if (copy && cta) {
    var base = { t: copy.textContent, l: cta.firstChild.textContent, h: cta.getAttribute('href') };
    var P = {
      empresa:   { t: 'Ordenamos tu gestión con un ERP de once módulos, asesoría en SST, calidad e ISO, y automatizaciones a la medida de tus procesos.', l: 'Conocer el ERP ', h: '#erp' },
      educacion: { t: 'Cursos, calificaciones, matrícula y comunicación con acudientes en una sola plataforma educativa. También diseñamos la página web de tu institución.', l: 'Ver experiencias educativas ', h: '#clientes' },
      salud:     { t: 'Te preparamos para la habilitación en salud y el SG-SST, y automatizamos la entrega de resultados de exámenes ocupacionales.', l: 'Ver asesorías ', h: '#asesorias' },
      comercio:  { t: 'Un CRM pensado para tu sector —salones, spa, restaurantes o moda— con agenda, ventas y atención en un solo lugar, y LITA respondiendo las 24 horas.', l: 'Ver el CRM ', h: '#crm' }
    };
    var btns = [].slice.call(document.querySelectorAll('.sv-persona button'));
    function apply(key){
      var d = P[key] || base;
      btns.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-p') === key); });
      copy.classList.add('sv-swap');
      setTimeout(function(){ copy.textContent = d.t; cta.firstChild.textContent = d.l; cta.setAttribute('href', d.h); copy.classList.remove('sv-swap'); }, reduce ? 0 : 280);
      try { key ? localStorage.setItem('sv-persona', key) : localStorage.removeItem('sv-persona'); } catch(e){}
    }
    btns.forEach(function(b){ b.addEventListener('click', function(){ var k = b.getAttribute('data-p'); apply(b.getAttribute('aria-pressed') === 'true' ? null : k); }); });
    var saved = null; try { saved = localStorage.getItem('sv-persona'); } catch(e){}
    if (saved && P[saved]) apply(saved);
  }
})();
</script>
</body>'''
rep('</body>', JS2)

# ───────────── 15. Explorador interactivo de CRM y ERP + red neuronal de fondo ─────────────
import html as _html
def _clean(t):
    return re.sub(r'\s+', ' ', re.sub(r'<!-- -->', '', t)).strip()

def explorer(key, label, items, extra=None):
    """items: [(titulo, reto, respuesta)]. extra: (titulo_tab, html_panel) para la última pestaña."""
    total = len(items)
    tabs, panels = [], []
    for i, (t, r, a) in enumerate(items, 1):
        sel = 'true' if i == 1 else 'false'
        tabs.append(f'<button type="button" role="tab" id="{key}-t{i}" aria-controls="{key}-p{i}" aria-selected="{sel}" tabindex="{0 if i == 1 else -1}">'
                    f'<span class="sv-x-n">{i:02d}</span><span class="sv-x-tt">{t}</span><span class="sv-x-bar" aria-hidden="true"></span></button>')
        panels.append(f'<div role="tabpanel" id="{key}-p{i}" aria-labelledby="{key}-t{i}" class="sv-x-panel"{"" if i == 1 else " hidden"}>'
                      f'<span class="sv-x-big" aria-hidden="true">{i:02d}</span>'
                      f'<p class="sv-x-tag">{label} · {i:02d} / {total:02d}</p><h3 class="sv-x-h">{t}</h3>'
                      f'<div class="sv-x-flow"><div class="sv-x-now"><span class="sv-x-k">Hoy</span><p>{r}</p></div>'
                      f'<div class="sv-x-link" aria-hidden="true"><i></i></div>'
                      f'<div class="sv-x-then"><span class="sv-x-k">Con Sinaptia</span><p>{a}</p></div></div>'
                      f'<a href="#contacto" class="sv-x-cta">Quiero esto para mi organización <span aria-hidden="true">→</span></a></div>')
    if extra:
        i = total + 1
        tabs.append(f'<button type="button" role="tab" id="{key}-t{i}" aria-controls="{key}-p{i}" aria-selected="false" tabindex="-1" class="sv-x-more">'
                    f'<span class="sv-x-n">+</span><span class="sv-x-tt">{extra[0]}</span><span class="sv-x-bar" aria-hidden="true"></span></button>')
        panels.append(f'<div role="tabpanel" id="{key}-p{i}" aria-labelledby="{key}-t{i}" class="sv-x-panel sv-x-panel-more" hidden>'
                      f'<span class="sv-x-big" aria-hidden="true">+</span>{extra[1]}</div>')
    return (f'<div class="sv-x reveal mt-14" data-explorer><div class="sv-x-list" role="tablist" aria-label="{label}: elige un módulo" aria-orientation="vertical">'
            + ''.join(tabs) + '</div><div class="sv-x-stage">' + ''.join(panels) + '</div></div>')

# CRM
m = re.search(r'<div class="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">(.*?)</div><div class="reveal mt-10 flex', s, re.S)
assert m
crm = [(_clean(re.search(r'<h3[^>]*>(.*?)</h3>', a).group(1)),
        _clean(re.search(r'El reto</p><p[^>]*>(.*?)</p>', a).group(1)),
        _clean(re.search(r'La solución Sinaptia</p><p[^>]*>(.*?)</p>', a).group(1)))
       for a in re.findall(r'<article.*?</article>', m.group(1), re.S)]
assert len(crm) == 6, len(crm)
s = s[:m.start()] + explorer('crm', 'CRM', crm) + s[m.end() - len('<div class="reveal mt-10 flex'):]

# ERP
m = re.search(r'<div class="mt-14 grid gap-px overflow-hidden[^"]*">(.*?)</div><div class="reveal mt-10 text-center">', s, re.S)
assert m
arts = re.findall(r'<article.*?</article>', m.group(1), re.S)
erp = [(_clean(re.search(r'<h3[^>]*>(.*?)</h3>', a).group(1)),
        _clean(re.search(r'El reto:</strong>(.*?)</p>', a).group(1)),
        _clean(re.search(r'Nuestra respuesta:</strong>(.*?)</p>', a).group(1)))
       for a in arts if 'sv-erp-cta' not in a]
assert len(erp) == 11, len(erp)
more = ('<p class="sv-x-tag">¿Otro proceso?</p><h3 class="sv-x-h">Lo desarrollamos a tu medida</h3>'
        '<p class="sv-x-lead">Si tu operación necesita un módulo que no está en la lista, lo diseñamos e integramos con el resto del sistema: '
        'una sola base de datos, los mismos usuarios y los mismos reportes.</p>'
        '<a href="#contacto" class="sv-x-cta">Cuéntanos tu proceso <span aria-hidden="true">→</span></a>')
s = s[:m.start()] + explorer('erp', 'ERP', erp, ('¿Otro proceso?', more)) + s[m.end() - len('<div class="reveal mt-10 text-center">'):]

# Red neuronal también detrás del ERP
rep('<section id="erp" class="scroll-mt-24 bg-foreground py-24 text-background sm:py-28">',
    '<section id="erp" class="scroll-mt-24 bg-foreground py-24 text-background sm:py-28 sv-has-neural"><canvas class="sv-neural sv-neural-soft" data-neural aria-hidden="true"></canvas>')

X_CSS = '''<style>
/* ── Red neuronal de fondo ── */
.sv-neural { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; color: var(--primary);
  -webkit-mask-image: linear-gradient(100deg, transparent 30%, #000 68%); mask-image: linear-gradient(100deg, transparent 30%, #000 68%); opacity: .75; }
.sv-has-neural { position: relative; overflow: hidden; }
.sv-has-neural > .mx-auto { position: relative; z-index: 1; }
.sv-neural-soft { color: oklch(0.78 0.12 195); opacity: .45;
  -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 45%, transparent 35%, #000 85%); mask-image: radial-gradient(ellipse 75% 70% at 50% 45%, transparent 35%, #000 85%); }

/* ── Explorador CRM / ERP ── */
.sv-x { --x-line: color-mix(in oklch, currentColor 13%, transparent); --x-mute: color-mix(in oklch, currentColor 62%, transparent);
  --x-panel: var(--card); --x-hi: var(--primary); --x-hi-soft: color-mix(in oklch, var(--primary) 12%, transparent);
  display: grid; gap: 1.5rem; align-items: stretch; }
#erp .sv-x { --x-panel: color-mix(in oklch, currentColor 5%, transparent); --x-hi: oklch(0.78 0.12 195); --x-hi-soft: oklch(0.78 0.12 195 / .14); }
@media (min-width: 1024px) { .sv-x { grid-template-columns: minmax(16rem, 21rem) 1fr; gap: 2.5rem; } }
.sv-x-list { display: flex; flex-direction: column; border-top: 1px solid var(--x-line); }
.sv-x-list button { position: relative; display: grid; grid-template-columns: 2.4rem 1fr; align-items: center; gap: .5rem; text-align: left;
  padding: .95rem .25rem .95rem .9rem; border-bottom: 1px solid var(--x-line); color: var(--x-mute); font-weight: 500; font-size: 1.02rem;
  cursor: pointer; transition: color .25s, background-color .25s, padding .35s cubic-bezier(.2,.7,.2,1); }
.sv-x-list button:hover { color: inherit; background: var(--x-hi-soft); }
.sv-x-list button[aria-selected="true"] { color: inherit; font-weight: 600; padding-left: 1.35rem; background: var(--x-hi-soft); }
.sv-x-list button::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--x-hi); transform: scaleY(0); transition: transform .35s cubic-bezier(.2,.7,.2,1); }
.sv-x-list button[aria-selected="true"]::before { transform: scaleY(1); }
.sv-x-list button:focus-visible { outline: 2px solid var(--x-hi); outline-offset: -2px; }
.sv-x-n { font-size: .72rem; font-weight: 600; letter-spacing: .08em; color: var(--x-hi); }
.sv-x-bar { position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--x-hi); transform: scaleX(0); transform-origin: left; }
.sv-x[data-auto] .sv-x-list button[aria-selected="true"] .sv-x-bar { animation: sv-xbar var(--x-dur, 6s) linear forwards; }
@keyframes sv-xbar { to { transform: scaleX(1); } }
.sv-x-stage { position: relative; display: grid; align-self: start; }
@media (min-width: 1024px) { .sv-x-stage { position: sticky; top: 6.5rem; } }
.sv-x-panel { grid-area: 1 / 1; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: center;
  min-height: 26rem; padding: clamp(1.75rem, 4vw, 3.25rem); border-radius: 2rem; background: var(--x-panel); border: 1px solid var(--x-line);
  box-shadow: 0 30px 60px -40px oklch(0.25 0.06 250 / .45); animation: sv-xin .55s cubic-bezier(.2,.7,.2,1); }
@keyframes sv-xin { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.sv-x-big { position: absolute; right: .25em; top: -.12em; font-size: clamp(6rem, 11vw, 10rem); font-weight: 600; line-height: 1; letter-spacing: -.04em;
  color: transparent; -webkit-text-stroke: 1.5px color-mix(in oklch, var(--x-hi) 30%, transparent); pointer-events: none; user-select: none; }
.sv-x-flow, .sv-x-h, .sv-x-cta, .sv-x-lead { z-index: 1; }
.sv-x-tag { position: relative; font-size: .72rem; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--x-hi); }
.sv-x-h { position: relative; margin-top: .6rem; font-size: clamp(1.75rem, 3.2vw, 2.6rem); font-weight: 600; line-height: 1.1; letter-spacing: -.02em; }
.sv-x-flow { position: relative; margin-top: 2rem; display: grid; gap: 1rem; align-items: stretch; }
@media (min-width: 768px) { .sv-x-flow { grid-template-columns: 1fr 3.5rem 1fr; gap: 0; } }
.sv-x-now, .sv-x-then { padding: 1.25rem 1.35rem; border-radius: 1.25rem; }
.sv-x-now { border: 1px dashed var(--x-line); color: var(--x-mute); }
.sv-x-then { background: var(--x-hi-soft); border: 1px solid color-mix(in oklch, var(--x-hi) 45%, transparent); font-weight: 500; }
.sv-x-k { display: block; margin-bottom: .5rem; font-size: .7rem; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; }
.sv-x-then .sv-x-k { color: var(--x-hi); }
.sv-x-now p, .sv-x-then p { line-height: 1.6; }
.sv-x-link { position: relative; display: none; }
@media (min-width: 768px) { .sv-x-link { display: block; } }
.sv-x-link::before { content: ""; position: absolute; left: 10%; right: 10%; top: 50%; height: 1px; background: linear-gradient(90deg, var(--x-line), var(--x-hi)); }
.sv-x-link::after { content: ""; position: absolute; right: 10%; top: calc(50% - 4px); border: 4px solid transparent; border-left: 6px solid var(--x-hi); transform: translateX(5px); }
.sv-x-link i { position: absolute; top: calc(50% - 3px); left: 10%; width: 6px; height: 6px; border-radius: 50%; background: var(--x-hi);
  box-shadow: 0 0 10px 2px var(--x-hi); animation: sv-xpulse 1.8s cubic-bezier(.5,0,.3,1) infinite; }
@keyframes sv-xpulse { 0% { left: 10%; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { left: calc(90% - 6px); opacity: 0; } }
.sv-x-lead { position: relative; margin-top: 1.2rem; max-width: 36rem; line-height: 1.7; color: var(--x-mute); }
.sv-x-cta { position: relative; align-self: flex-start; margin-top: 1.8rem; display: inline-flex; gap: .5rem; font-weight: 600; font-size: .95rem; color: var(--x-hi); }
.sv-x-cta span { transition: transform .3s; } .sv-x-cta:hover span { transform: translateX(4px); }
.sv-x-more .sv-x-n { font-size: 1rem; }
@media (max-width: 1023px) {
  .sv-x-list { flex-direction: row; overflow-x: auto; scroll-snap-type: x mandatory; border-top: 0; gap: .5rem; padding-bottom: .4rem; scrollbar-width: none; }
  .sv-x-list::-webkit-scrollbar { display: none; }
  .sv-x-list button { flex: 0 0 auto; grid-template-columns: auto auto; scroll-snap-align: start; border: 1px solid var(--x-line); border-radius: 999px; padding: .55rem 1rem; font-size: .9rem; }
  .sv-x-list button[aria-selected="true"] { padding-left: 1rem; border-color: var(--x-hi); }
  .sv-x-list button::before, .sv-x-bar { display: none; }
  .sv-x-panel { min-height: 0; }
  .sv-x-big { font-size: 5rem; right: .2em; top: -.05em; opacity: .7; }
  .sv-x-h { max-width: 75%; }
}
@media (prefers-reduced-motion: reduce) { .sv-x-panel, .sv-x-link i { animation: none; } }
</style>
<script>
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Explorador CRM / ERP: pestañas accesibles + recorrido automático mientras está a la vista */
  document.querySelectorAll('[data-explorer]').forEach(function(x){
    var tabs = [].slice.call(x.querySelectorAll('[role="tab"]')), cur = 0, timer = null, stopped = reduce, visible = false, DUR = 6000;
    function show(i, focus){
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function(t, k){ var on = k === cur; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
      if (focus) tabs[cur].focus();
      var list = x.querySelector('.sv-x-list'); if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tabs[cur].offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      schedule();
    }
    function schedule(){ clearTimeout(timer); if (stopped || !visible) { x.removeAttribute('data-auto'); return; }
      x.removeAttribute('data-auto'); void x.offsetWidth; x.style.setProperty('--x-dur', DUR + 'ms'); x.setAttribute('data-auto', '');
      timer = setTimeout(function(){ show(cur + 1); }, DUR); }
    function stop(){ stopped = true; clearTimeout(timer); x.removeAttribute('data-auto'); }
    tabs.forEach(function(t, k){ t.addEventListener('click', function(){ stop(); show(k); }); });
    x.querySelector('[role="tablist"]').addEventListener('keydown', function(e){
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') { e.preventDefault(); stop(); show(0, true); } else if (e.key === 'End') { e.preventDefault(); stop(); show(tabs.length - 1, true); }
      else if (d) { e.preventDefault(); stop(); show(cur + d, true); } });
    x.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') { clearTimeout(timer); x.removeAttribute('data-auto'); } });
    x.addEventListener('pointerleave', function(e){ if (e.pointerType === 'mouse') schedule(); });
    x.addEventListener('focusin', stop);
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; schedule(); }, { threshold: .45 }).observe(x);
  });

  /* Red neuronal: nodos que flotan, conexiones y pulsos que viajan entre ellos */
  document.querySelectorAll('canvas[data-neural]').forEach(function(cv){
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var W, H, dpr, nodes = [], pulses = [], run = false, raf, color = '#0aa', frame = 0, LINK = 150, mx = -9999, my = -9999, MR = 190;
    var host = cv.parentElement;
    host.addEventListener('pointermove', function(e){ if (e.pointerType !== 'mouse') return; var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', function(){ mx = my = -9999; });
    function readColor(){ color = getComputedStyle(cv).color || color; }
    function size(){ var r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(90, Math.round(W * H / 15000))); nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: 1 + Math.random() * 1.8 });
      pulses = []; draw(); }
    function draw(){
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = .8;
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) { ctx.globalAlpha = (1 - d / LINK) * .32; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
      if (mx > -999) { ctx.lineWidth = 1; for (i = 0; i < nodes.length; i++) { var q = nodes[i], dm = Math.hypot(q.x - mx, q.y - my);
        if (dm < MR) { ctx.globalAlpha = (1 - dm / MR) * .6; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(mx, my); ctx.stroke(); } }
        ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(mx, my, 3, 0, 6.283); ctx.fill(); ctx.lineWidth = .8; }
      for (i = 0; i < nodes.length; i++) { ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, 6.283); ctx.fill(); }
      for (i = pulses.length - 1; i >= 0; i--) { var p = pulses[i]; p.t += .012;
        if (p.t >= 1) { pulses.splice(i, 1); continue; }
        var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.globalAlpha = Math.sin(p.t * Math.PI); ctx.shadowColor = color; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1; }
    function step(){
      frame++; if (frame % 90 === 0) readColor();
      nodes.forEach(function(n){ if (mx > -999) { var dx = mx - n.x, dy = my - n.y, d2 = dx * dx + dy * dy; if (d2 < MR * MR && d2 > 900) { n.x += dx * .004; n.y += dy * .004; } }
        n.x += n.vx; n.y += n.vy; if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20; if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20; });
      if (pulses.length < 6 && Math.random() < .05) { var a = nodes[Math.random() * nodes.length | 0], best = null, bd = LINK;
        nodes.forEach(function(b){ if (b === a) return; var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd && Math.random() < .5) { bd = d; best = b; } });
        if (best) pulses.push({ a: a, b: best, t: 0 }); }
      draw(); if (run) raf = requestAnimationFrame(step); }
    function setRun(on){ on = on && !reduce && !document.hidden; if (on === run) return; run = on; if (run) raf = requestAnimationFrame(step); else cancelAnimationFrame(raf); }
    readColor(); size();
    var vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; setRun(vis); }).observe(cv); else setRun(true);
    document.addEventListener('visibilitychange', function(){ setRun(vis); });
    var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(size, 200); });
    new MutationObserver(function(){ setTimeout(function(){ readColor(); draw(); }, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
</script>
</body>'''
rep('</body>', X_CSS)

# ───────────── 16. Paleta del logo: azul cobalto + cian eléctrico + acento mango ─────────────
# Logo: azul #003B6F, cian #5CE1E6, blanco. Se reemplaza el verde azulado genérico.
for _old, _new in [('oklch(0.78 0.12 195 / .14)', 'rgb(92 225 230 / .13)'), ('oklch(0.78 0.12 195)', '#5CE1E6'),
                   ('oklch(0.85 0.1 195)', '#8EEBEF'), ('oklch(0.76 0.13 195)', '#5CE1E6'), ('oklch(0.74 0.13 195)', '#5CE1E6'),
                   ('oklch(0.55 0.12 200 / .55)', 'rgb(11 99 206 / .4)')]:
    s = s.replace(_old, _new)
PALETA = '''<style>
/* ── Paleta: base neutra y cálida + azul del logo como color de marca + coral/mango como acento ──
   Azul logo #003B6F · cian logo #5CE1E6 · tinta #18212D · arena #FAF7F2 · coral #C8471F · mango #FFB547 */
:root, [data-theme="light"] {
  --sv-azul: #003B6F; --sv-azul-vivo: #0A55A3; --sv-cian: #5CE1E6; --sv-coral: #C8471F; --sv-mango: #FFB547; --sv-mango-hover: #FFC46B;
  --background: #FAF7F2; --foreground: #18212D; --card: #FFFFFF; --card-foreground: #18212D; --popover: #FFFFFF; --popover-foreground: #18212D;
  --primary: #0A55A3; --primary-foreground: #FFFFFF; --secondary: #F2EDE5; --secondary-foreground: #18212D;
  --muted: #F2EDE5; --muted-foreground: #5E6672; --accent: #FDEBDD; --accent-foreground: #18212D;
  --border: #E7E0D5; --input: #DAD2C5; --ring: #0A55A3; --navy: #003B6F;
  --gradient-brand: linear-gradient(120deg, #003B6F 0%, #0A6FC2 100%);
}
[data-theme="dark"] {
  --sv-coral: #FF8460;
  --background: #11161D; --foreground: #EEE9E2; --card: #19212B; --card-foreground: #EEE9E2; --popover: #19212B; --popover-foreground: #EEE9E2;
  --primary: #5CE1E6; --primary-foreground: #0B2340; --secondary: #19212B; --secondary-foreground: #EEE9E2;
  --muted: #19212B; --muted-foreground: #A7AFBA; --accent: #2A2420; --accent-foreground: #FFD9C7;
  --border: #2A333F; --input: #343E4B; --ring: #5CE1E6;
  --gradient-brand: linear-gradient(120deg, #4C9BF0 0%, #5CE1E6 100%);
}
/* Bloques oscuros en tinta; el azul del logo queda reservado para ERP y LITA */
.bg-foreground { --primary: #5CE1E6; --primary-foreground: #0B2340; --ring: #5CE1E6; }
[data-theme="dark"] .bg-foreground { --foreground: #1E2731; --background: #EEE9E2; }
[data-theme="dark"] footer { --foreground: #0B0F14; }
#erp, #lita > div.bg-foreground { --foreground: #003B6F; }
[data-theme="dark"] #erp, [data-theme="dark"] #lita > div.bg-foreground { --foreground: #002C54; }
/* Acentos editoriales en coral: etiquetas de sección, palabras en cursiva y numeración */
.sv-kicker, em.sv-accent, .sv-x-n, .sv-x-tag { color: var(--sv-coral) !important; }
.sv-kicker::before, .sv-kicker::after { background: var(--sv-coral) !important; }
.bg-foreground .sv-kicker, .bg-foreground em.sv-accent, .bg-foreground .sv-x-n, .bg-foreground .sv-x-tag, #erp .sv-kicker { color: var(--sv-mango) !important; }
.bg-foreground .sv-kicker::before, .bg-foreground .sv-kicker::after { background: var(--sv-mango) !important; }
.sv-neural { color: #0A55A3; } .sv-neural-soft { color: #5CE1E6; }
[data-theme="dark"] .sv-neural { color: #5CE1E6; }
/* Llamadas a la acción principales en mango */
header a[href="#contacto"].bg-foreground, form button[type="submit"], #erp a.bg-primary,
[data-theme="dark"] header a[href="#contacto"].bg-foreground, [data-theme="dark"] form button[type="submit"] {
  background: var(--sv-mango) !important; color: #18212D !important; box-shadow: 0 10px 28px -12px rgb(255 181 71 / .8); }
header a[href="#contacto"].bg-foreground:hover, form button[type="submit"]:hover, #erp a.bg-primary:hover { background: var(--sv-mango-hover) !important; }
.sv-band b { color: var(--sv-azul); } [data-theme="dark"] .sv-band b { color: var(--sv-cian); }
</style>
</head>'''
rep('</head>', PALETA)

# ───────────── 17. Diagnóstico interactivo · LITA conversando · lema del logo en el pie ─────────────
WA = '573108198920'

# 17a. Diagnóstico "¿Qué tan ordenada está tu operación?" (antes de Proceso)
DIAG_Q = [
    ('¿Dónde viven hoy tus clientes, citas o pedidos?', 'crm',
     [('En un sistema que todo el equipo usa', 0), ('Entre Excel, WhatsApp y correos', 2), ('En cuadernos o en la memoria de alguien', 3)]),
    ('¿Cómo controlas inventario, compras o nómina?', 'erp',
     [('Con un sistema integrado', 0), ('Con hojas de cálculo separadas', 2), ('A mano, cada quien a su manera', 3)]),
    ('Si mañana llega una auditoría (ISO, SST o habilitación), ¿encuentras las evidencias?', 'norma',
     [('Sí, en minutos', 0), ('Sí, pero nos toma días', 2), ('No sabría por dónde empezar', 3)]),
    ('¿Cuánto tiempo se va cada semana en tareas repetitivas: copiar datos, reportes, recordatorios?', 'auto',
     [('Menos de 2 horas', 0), ('Entre 2 y 10 horas', 2), ('Más de 10 horas', 3)]),
]
def _diag_steps():
    out = []
    for i, (q, area, opts) in enumerate(DIAG_Q, 1):
        btns = ''.join(f'<button type="button" class="sv-dg-opt" data-area="{area}" data-score="{sc}"><span class="sv-dg-dot" aria-hidden="true"></span>{t}</button>' for t, sc in opts)
        out.append(f'<fieldset class="sv-dg-step" data-step="{i}"{"" if i == 1 else " hidden"}><legend class="sv-dg-q">{q}</legend><div class="sv-dg-opts">{btns}</div></fieldset>')
    return ''.join(out)
DIAG = f'''<section id="diagnostico" class="scroll-mt-24 py-24 sm:py-28 sv-dg-sec"><div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
<div class="sv-dg-grid">
<div class="sv-dg-intro reveal-left"><p class="sv-kicker text-xs font-bold uppercase tracking-[0.25em] text-primary">Diagnóstico en 1 minuto</p>
<h2 class="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">¿Qué tan ordenada está tu operación?</h2>
<p class="mt-5 text-lg leading-8 text-muted-foreground">Responde cuatro preguntas y te decimos por dónde empezar. Sin registros ni formularios largos.</p>
<ul class="sv-dg-ul"><li>4 preguntas</li><li>Resultado inmediato</li><li>Lo recibes por WhatsApp si quieres</li></ul></div>
<div class="sv-dg-card reveal-right" data-diag aria-live="polite">
<div class="sv-dg-top"><span class="sv-dg-count">Pregunta <b data-n>1</b> de {len(DIAG_Q)}</span><button type="button" class="sv-dg-back" data-back hidden>← Atrás</button></div>
<div class="sv-dg-prog" aria-hidden="true"><i data-prog></i></div>
{_diag_steps()}
<div class="sv-dg-res" data-res hidden>
<p class="sv-dg-k">Tu resultado</p><h3 class="sv-dg-level" data-level></h3>
<div class="sv-dg-meter" aria-hidden="true"><i data-meter></i></div><p class="sv-dg-sum" data-sum></p>
<p class="sv-dg-k sv-dg-k2">Te recomendamos empezar por</p><ol class="sv-dg-recs" data-recs></ol>
<div class="sv-dg-actions"><a class="sv-dg-wa" data-wa href="https://wa.me/{WA}" target="_blank" rel="noopener">Recibir mi diagnóstico por WhatsApp <span aria-hidden="true">→</span></a><button type="button" class="sv-dg-again" data-again>Repetir</button></div>
</div></div></div></div></section>'''
rep('<section id="proceso"', DIAG + '<section id="proceso"')

# 17b. LITA conversando (demostración que se escribe sola)
lita_old = re.search(r'<div class="mt-8 max-w-lg rounded-2xl border border-background/15 bg-background/10 p-5 backdrop-blur-md"><p class="text-xs font-bold uppercase tracking-wider text-primary">LITA</p><p[^>]*>“Hola, soy LITA\..*?</p></div>', s)
assert lita_old
s = s.replace(lita_old.group(0), '''<div class="sv-chat" data-chat aria-label="Ejemplo de conversación con LITA">
<div class="sv-chat-head"><span class="sv-chat-av" aria-hidden="true">L</span><div><b>LITA</b><span class="sv-chat-on">en línea</span></div><span class="sv-chat-demo">Demostración</span></div>
<div class="sv-chat-body" data-chat-body><div class="sv-msg sv-msg-l">Hola, soy LITA. Cuéntame qué quieres ordenar en tu organización y encontremos juntos el mejor camino.</div></div>
</div>''', 1)

# 17c. Lema del logo, grande, al inicio del pie de página
rep('<footer class="bg-foreground pb-8 pt-16 text-background"><div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">',
    '<footer class="bg-foreground pb-8 pt-16 text-background"><div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">'
    '<div class="sv-motto" aria-label="Conectamos personas, datos y decisiones."><p class="sv-motto-k">Nuestra promesa</p>'
    '<p class="sv-motto-t" aria-hidden="true">Conectamos <span class="sv-node">personas</span><span class="sv-syn"></span><span class="sv-node">datos</span><span class="sv-syn"></span>y <span class="sv-node">decisiones</span>.</p></div>')

EXTRA = '''<style>
/* ── Diagnóstico ── */
.sv-dg-grid { display: grid; gap: 3rem; align-items: center; }
@media (min-width: 1024px) { .sv-dg-grid { grid-template-columns: .9fr 1.1fr; gap: 4.5rem; } }
.sv-dg-ul { margin-top: 1.8rem; display: flex; flex-wrap: wrap; gap: .6rem; }
.sv-dg-ul li { padding: .45rem .9rem; border-radius: 999px; border: 1px solid var(--border); font-size: .85rem; color: var(--muted-foreground); background: var(--card); }
.sv-dg-card { position: relative; padding: clamp(1.5rem, 3.5vw, 2.6rem); border-radius: 2rem; background: var(--card); border: 1px solid var(--border);
  box-shadow: 0 40px 80px -50px rgb(24 33 45 / .45); min-height: 26rem; }
.sv-dg-top { display: flex; justify-content: space-between; align-items: center; font-size: .8rem; color: var(--muted-foreground); }
.sv-dg-top b { color: var(--sv-coral); }
.sv-dg-back { font-size: .8rem; color: var(--primary); cursor: pointer; }
.sv-dg-prog { margin-top: .8rem; height: 4px; border-radius: 4px; background: var(--muted); overflow: hidden; }
.sv-dg-prog i { display: block; height: 100%; width: 25%; background: var(--gradient-brand); transition: width .5s cubic-bezier(.2,.7,.2,1); }
.sv-dg-step { margin-top: 1.8rem; border: 0; padding: 0; animation: sv-xin .45s cubic-bezier(.2,.7,.2,1); }
.sv-dg-q { font-size: clamp(1.3rem, 2.4vw, 1.75rem); font-weight: 600; line-height: 1.25; letter-spacing: -.01em; }
.sv-dg-opts { margin-top: 1.5rem; display: grid; gap: .7rem; }
.sv-dg-opt { display: flex; align-items: center; gap: .9rem; width: 100%; text-align: left; padding: 1rem 1.1rem; border-radius: 1rem;
  border: 1px solid var(--border); background: var(--background); font-weight: 500; cursor: pointer; transition: border-color .2s, background-color .2s, transform .2s; }
.sv-dg-opt:hover { border-color: var(--primary); transform: translateX(4px); }
.sv-dg-opt:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.sv-dg-opt[aria-pressed="true"] { border-color: var(--primary); background: color-mix(in oklch, var(--primary) 9%, var(--background)); }
.sv-dg-dot { flex: 0 0 auto; width: 1.1rem; height: 1.1rem; border-radius: 50%; border: 2px solid var(--input); transition: border .2s; }
.sv-dg-opt[aria-pressed="true"] .sv-dg-dot { border: 5px solid var(--primary); }
.sv-dg-res { margin-top: 1.6rem; animation: sv-xin .55s cubic-bezier(.2,.7,.2,1); }
.sv-dg-k { font-size: .72rem; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--sv-coral); }
.sv-dg-k2 { margin-top: 1.6rem; }
.sv-dg-level { margin-top: .4rem; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 600; letter-spacing: -.02em; }
.sv-dg-meter { margin-top: 1rem; height: 10px; border-radius: 10px; background: linear-gradient(90deg, #2BB673, var(--sv-mango) 50%, var(--sv-coral)); position: relative; }
.sv-dg-meter i { position: absolute; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: var(--card); border: 3px solid var(--foreground);
  left: 0; transition: left 1s cubic-bezier(.2,.7,.2,1); }
.sv-dg-sum { margin-top: 1rem; line-height: 1.65; color: var(--muted-foreground); }
.sv-dg-recs { margin-top: .8rem; display: grid; gap: .6rem; counter-reset: r; }
.sv-dg-recs li { counter-increment: r; }
.sv-dg-recs a { display: grid; grid-template-columns: 2rem 1fr auto; align-items: center; gap: .6rem; padding: .85rem 1rem; border-radius: 1rem; background: var(--muted); font-weight: 500; transition: transform .2s; }
.sv-dg-recs a:hover { transform: translateX(4px); }
.sv-dg-recs a::before { content: counter(r, decimal-leading-zero); font-size: .75rem; font-weight: 600; color: var(--sv-coral); }
.sv-dg-recs small { display: block; font-weight: 400; font-size: .82rem; color: var(--muted-foreground); }
.sv-dg-actions { margin-top: 1.6rem; display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
.sv-dg-wa { display: inline-flex; gap: .5rem; padding: .85rem 1.4rem; border-radius: 999px; background: var(--sv-mango); color: #18212D; font-weight: 600; font-size: .92rem;
  box-shadow: 0 10px 28px -12px rgb(255 181 71 / .8); transition: transform .2s; }
.sv-dg-wa:hover { transform: translateY(-2px); }
.sv-dg-again { font-size: .88rem; color: var(--muted-foreground); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }

/* ── LITA conversando ── */
.sv-chat { margin-top: 2rem; max-width: 30rem; border-radius: 1.5rem; border: 1px solid rgb(255 255 255 / .14); background: rgb(255 255 255 / .07);
  backdrop-filter: blur(10px); overflow: hidden; }
.sv-chat-head { display: flex; align-items: center; gap: .7rem; padding: .85rem 1.1rem; border-bottom: 1px solid rgb(255 255 255 / .1); }
.sv-chat-head b { display: block; font-size: .9rem; }
.sv-chat-av { display: grid; place-items: center; width: 2.1rem; height: 2.1rem; border-radius: 50%; background: linear-gradient(135deg, #5CE1E6, #0A55A3); color: #002A50; font-weight: 700; }
.sv-chat-on { font-size: .72rem; color: #8EEBEF; display: inline-flex; align-items: center; gap: .35rem; }
.sv-chat-on::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #2BD47D; box-shadow: 0 0 8px #2BD47D; }
.sv-chat-demo { margin-left: auto; font-size: .65rem; letter-spacing: .14em; text-transform: uppercase; color: rgb(255 255 255 / .5); }
.sv-chat-body { display: flex; flex-direction: column; gap: .55rem; padding: 1.1rem; height: 15.5rem; overflow: hidden; justify-content: flex-end;
  -webkit-mask-image: linear-gradient(transparent, #000 22%); mask-image: linear-gradient(transparent, #000 22%); }
.sv-msg { max-width: 85%; padding: .65rem .9rem; border-radius: 1.1rem; font-size: .9rem; line-height: 1.5; animation: sv-msg .35s cubic-bezier(.2,.7,.2,1); }
.sv-msg-l { align-self: flex-start; background: rgb(255 255 255 / .12); border-bottom-left-radius: .3rem; }
.sv-msg-u { align-self: flex-end; background: #5CE1E6; color: #002A50; border-bottom-right-radius: .3rem; font-weight: 500; }
.sv-typing { display: inline-flex; gap: 4px; padding: .8rem .95rem; }
.sv-typing i { width: 6px; height: 6px; border-radius: 50%; background: rgb(255 255 255 / .7); animation: sv-dots 1s infinite; }
.sv-typing i:nth-child(2) { animation-delay: .15s; } .sv-typing i:nth-child(3) { animation-delay: .3s; }
@keyframes sv-dots { 0%, 60%, 100% { opacity: .3; transform: none; } 30% { opacity: 1; transform: translateY(-3px); } }
@keyframes sv-msg { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } }

/* ── Lema del logo en el pie ── */
.sv-motto { padding-bottom: 3.5rem; margin-bottom: 3.5rem; border-bottom: 1px solid rgb(255 255 255 / .12); }
.sv-motto-k { font-size: .72rem; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--sv-mango); }
.sv-motto-t { margin-top: 1rem; font-size: clamp(2rem, 5.4vw, 4.6rem); font-weight: 600; line-height: 1.1; letter-spacing: -.025em; }
.sv-node { position: relative; color: #5CE1E6; }
.sv-node::after { content: ""; position: absolute; left: 50%; bottom: -.18em; width: .22em; height: .22em; margin-left: -.11em; border-radius: 50%; background: var(--sv-mango);
  box-shadow: 0 0 14px var(--sv-mango); animation: sv-node 3s ease-in-out infinite; }
.sv-node:nth-of-type(2)::after { animation-delay: 1s; } .sv-node:nth-of-type(3)::after { animation-delay: 2s; }
@keyframes sv-node { 0%, 100% { transform: scale(.6); opacity: .5; } 50% { transform: scale(1.2); opacity: 1; } }
.sv-syn { display: inline-block; width: .9em; height: 2px; margin: 0 .2em .28em; vertical-align: middle; background: linear-gradient(90deg, #5CE1E6, var(--sv-mango));
  background-size: 200% 100%; animation: sv-syn 2.4s linear infinite; }
@keyframes sv-syn { to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .sv-node::after, .sv-syn, .sv-msg, .sv-typing i, .sv-dg-step, .sv-dg-res { animation: none; } }
</style>
<script>
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Diagnóstico */
  var d = document.querySelector('[data-diag]');
  if (d) {
    var steps = [].slice.call(d.querySelectorAll('.sv-dg-step')), res = d.querySelector('[data-res]'), back = d.querySelector('[data-back]'),
        n = d.querySelector('[data-n]'), prog = d.querySelector('[data-prog]'), cur = 0, ans = [];
    var AREAS = {
      crm:   ['CRM Sinaptia', 'Clientes, citas y pedidos en un solo lugar, con recordatorios automáticos.', '#crm'],
      erp:   ['ERP Sinaptia', 'Inventario, compras y nómina conectados en una sola base de datos.', '#erp'],
      norma: ['Asesoría normativa', 'ISO, SST y habilitación con evidencias ordenadas y listas para auditoría.', '#asesorias'],
      auto:  ['Automatización con LITA', 'Reportes, recordatorios y tareas repetitivas que se hacen solas.', '#lita']
    };
    function go(i){ cur = i; steps.forEach(function(s, k){ s.hidden = k !== i; }); res.hidden = true; back.hidden = i === 0;
      n.textContent = i + 1; prog.style.width = ((i + 1) / steps.length * 100) + '%'; d.querySelector('.sv-dg-count').hidden = false;
      var sel = steps[i].querySelector('[aria-pressed="true"]') || steps[i].querySelector('.sv-dg-opt'); if (document.activeElement && d.contains(document.activeElement)) sel.focus(); }
    function result(){
      steps.forEach(function(s){ s.hidden = true; }); res.hidden = false; back.hidden = false; prog.style.width = '100%';
      d.querySelector('.sv-dg-count').hidden = true;
      var total = ans.reduce(function(a, x){ return a + x.score; }, 0), max = steps.length * 3, lvl, sum;
      if (total <= 3) { lvl = 'Operación bien encaminada'; sum = 'Tienes buenas bases. El siguiente paso es automatizar y medir mejor para crecer sin desorden.'; }
      else if (total <= 7) { lvl = 'Orden a medias'; sum = 'Parte de tu operación funciona, pero hay información dispersa que te cuesta tiempo y errores.'; }
      else { lvl = 'Caos operativo'; sum = 'Buena noticia: es justo donde más se nota el cambio. Ordenar lo esencial libera horas cada semana.'; }
      d.querySelector('[data-level]').textContent = lvl; d.querySelector('[data-sum]').textContent = sum;
      d.querySelector('[data-meter]').style.left = '0%'; requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.querySelector('[data-meter]').style.left = (total / max * 100) + '%'; }); });
      var recs = ans.filter(function(x){ return x.score > 0; }).sort(function(a, b){ return b.score - a.score; });
      if (!recs.length) recs = [{ area: 'auto' }];
      d.querySelector('[data-recs]').innerHTML = recs.slice(0, 3).map(function(x){ var a = AREAS[x.area];
        return '<li><a href="' + a[2] + '"><span>' + a[0] + '<small>' + a[1] + '</small></span><span aria-hidden="true">→</span></a></li>'; }).join('');
      var txt = 'Hola Sinaptia, hice el diagnóstico en su página.\\nResultado: ' + lvl + ' (' + total + '/' + max + ').\\n' +
        ans.map(function(x, k){ return (k + 1) + '. ' + x.q + ' → ' + x.t; }).join('\\n') + '\\nQuiero saber por dónde empezar.';
      d.querySelector('[data-wa]').href = 'https://wa.me/WA_NUM?text=' + encodeURIComponent(txt);
      d.querySelector('[data-level]').setAttribute('tabindex', '-1'); d.querySelector('[data-level]').focus({ preventScroll: true });
    }
    steps.forEach(function(s, i){ s.querySelectorAll('.sv-dg-opt').forEach(function(b){ b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function(){ s.querySelectorAll('.sv-dg-opt').forEach(function(o){ o.setAttribute('aria-pressed', o === b); });
        ans[i] = { area: b.dataset.area, score: +b.dataset.score, q: s.querySelector('legend').textContent, t: b.textContent };
        setTimeout(function(){ i < steps.length - 1 ? go(i + 1) : result(); }, reduce ? 0 : 280); }); }); });
    back.addEventListener('click', function(){ go(res.hidden ? Math.max(cur - 1, 0) : steps.length - 1); });
    d.querySelector('[data-again]').addEventListener('click', function(){ ans = []; d.querySelectorAll('.sv-dg-opt').forEach(function(o){ o.setAttribute('aria-pressed', 'false'); }); go(0); });
  }

  /* LITA conversando */
  var chat = document.querySelector('[data-chat]');
  if (chat) {
    var body = chat.querySelector('[data-chat-body]');
    var CONV = [
      [['u', '¿Cuántas citas tengo hoy?'], ['l', 'Tienes 12 citas. Dos clientas aún no confirman. ¿Les envío un recordatorio por WhatsApp?'], ['u', 'Sí, envíalo.'], ['l', 'Listo ✓ Recordatorios enviados. Te aviso cuando respondan.']],
      [['u', '¿Qué documentos de SST vencen este mes?'], ['l', 'Tres: la matriz de riesgos, el plan de emergencias y un certificado de trabajo en alturas.'], ['u', 'Avísale a los responsables.'], ['l', 'Hecho ✓ Les envié la tarea con fecha límite del viernes.']],
      [['u', '¿Cómo cerramos las ventas de la semana?'], ['l', 'Vendiste 18 % más que la semana pasada. La referencia que más rota es la camisa lino talla M.'], ['u', '¿Hay que reponer?'], ['l', 'Sí: quedan 4 unidades. Dejé lista la orden de compra para que la apruebes.']]
    ];
    function add(who, t){ var m = document.createElement('div'); m.className = 'sv-msg sv-msg-' + who; m.textContent = t; body.appendChild(m);
      while (body.children.length > 6) body.removeChild(body.firstChild); return m; }
    if (reduce) { CONV[0].forEach(function(m){ add(m[0], m[1]); }); }
    else {
      var ci = 0, mi = 0, started = false, visible = false, t;
      function next(){
        if (!visible) { t = setTimeout(next, 800); return; }
        var conv = CONV[ci];
        if (mi >= conv.length) { ci = (ci + 1) % CONV.length; mi = 0; t = setTimeout(function(){ body.innerHTML = ''; next(); }, 3200); return; }
        var m = conv[mi++];
        if (m[0] === 'l') { var ty = document.createElement('div'); ty.className = 'sv-msg sv-msg-l sv-typing'; ty.innerHTML = '<i></i><i></i><i></i>'; ty.setAttribute('aria-hidden', 'true'); body.appendChild(ty);
          t = setTimeout(function(){ ty.remove(); add('l', m[1]); t = setTimeout(next, 1700); }, 1100 + m[1].length * 12); }
        else { t = setTimeout(function(){ add('u', m[1]); t = setTimeout(next, 700); }, 600); }
      }
      new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible && !started) { started = true; t = setTimeout(next, 1200); } }, { threshold: .4 }).observe(chat);
    }
  }
})();
</script>
</body>'''.replace('WA_NUM', WA)
rep('</body>', EXTRA)
# El pie ya no repite el lema (ahora va grande arriba)
rep('Conectamos personas, datos y decisiones para convertir el caos operativo en control.</p>',
    'Tecnología, consultoría e inteligencia artificial hechas en Barranquilla para toda la Costa Caribe.</p>')
# ───────────── 18. NEO guía el Proceso · Antes/después deslizable · "Disponibles ahora" · franjas caribeñas ─────────────
import base64 as _b64, os as _os
_here = _os.path.dirname(_os.path.abspath(__file__))
NEO = 'data:image/webp;base64,' + _b64.b64encode(open(_os.path.join(_here, '..', 'media', 'neo.webp'), 'rb').read()).decode()

# 18a. Proceso: línea de avance ligada al scroll, NEO camina sobre ella y comenta cada paso
rep('<div class="relative mt-16 grid gap-6 md:grid-cols-5"><div class="absolute left-[10%] right-[10%] top-7 hidden h-px bg-border md:block"></div>',
    '<div class="relative mt-16 grid gap-6 md:grid-cols-5 sv-pr" data-pr><div class="sv-pr-track" aria-hidden="true"><i class="sv-pr-fill"></i>'
    f'<div class="sv-pr-neo"><span class="sv-pr-say" data-say>¡Empecemos escuchando!</span><img src="{NEO}" alt="" width="151" height="440"></div></div>')
for _k in range(1, 6):
    rep(f'border border-primary/30 bg-card font-display text-sm font-bold text-primary shadow-soft">0{_k}</div>',
        f'border border-primary/30 bg-card font-display text-sm font-bold text-primary shadow-soft sv-pr-dot">0{_k}</div>')

# 18b. Antes / después: "Así se ve hoy" vs "Así se ve con Sinaptia" (todo en HTML, sin imágenes)
def _chaos():
    rows = [('Cliente', 'Tel', 'Cita', 'Pagó?'), ('María P.', '300 45..', 'mar 3pm', 'SI'), ('maria perez', '3004561', 'MAR 3PM ??', ''),
            ('Carlos', '#¡REF!', 'jue', 'debe 50'), ('Ana (nueva)', '', 'vie 10', 'sí'), ('Pedido 233', 'ver whatsapp', '', '#N/D')]
    t = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return (f'<div class="sv-ba-chaos"><div class="sv-ba-xls"><div class="sv-ba-tab">clientes_FINAL_v3(2).xlsx</div><table>{t}</table></div>'
            '<div class="sv-ba-note n1">llamar a Carlos!!! (otra vez)</div><div class="sv-ba-note n2">¿quién tiene el inventario actualizado?</div>'
            '<div class="sv-ba-wa"><b>Grupo Ventas</b><span>¿Alguien anotó el pedido de ayer? 😩</span><span>Lo tengo en una foto…</span></div>'
            '<div class="sv-ba-err">⚠ 3 versiones del mismo archivo</div></div>')
def _control():
    bars = ''.join(f'<i style="height:{h}%"></i>' for h in (38, 52, 47, 63, 58, 74, 81))
    return ('<div class="sv-ba-ctrl"><div class="sv-ba-hd"><b>Panel de gestión</b><span>Hoy · actualizado al instante</span></div>'
            '<div class="sv-ba-kpis"><div><small>Citas hoy</small><b>12</b><em>2 por confirmar</em></div><div><small>Ventas semana</small><b>+18 %</b><em>vs. semana anterior</em></div>'
            '<div><small>Cartera al día</small><b>94 %</b><em>3 pagos pendientes</em></div></div>'
            f'<div class="sv-ba-row"><div class="sv-ba-chart"><small>Ventas por día</small><div class="sv-ba-bars">{bars}</div></div>'
            '<div class="sv-ba-lita"><span>LITA</span>Envié recordatorio a las 2 citas sin confirmar ✓</div></div></div>')
BA = ('<section class="py-20 sm:py-24 sv-ba-sec" aria-labelledby="sv-ba-h"><div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">'
      '<div class="mx-auto max-w-3xl text-center"><p class="reveal sv-kicker text-xs font-bold uppercase tracking-[0.25em] text-primary">Del caos al control</p>'
      '<h2 id="sv-ba-h" class="reveal mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Desliza y mira la diferencia</h2>'
      '<p class="reveal mt-5 text-lg leading-8 text-muted-foreground">La misma operación: hoy repartida entre archivos y chats; con Sinaptia, en un solo lugar.</p></div>'
      '<div class="sv-ba reveal-scale" data-ba style="--x:50%">'
      f'<div class="sv-ba-pane sv-ba-before">{_chaos()}<span class="sv-ba-lab">Hoy</span></div>'
      f'<div class="sv-ba-pane sv-ba-after">{_control()}<span class="sv-ba-lab sv-ba-lab-r">Con Sinaptia</span></div>'
      '<div class="sv-ba-handle" aria-hidden="true"><span>‹ ›</span></div>'
      '<input type="range" min="0" max="100" value="50" class="sv-ba-range" aria-label="Comparar: deslizar entre la operación de hoy y con Sinaptia"></div>'
      '</div></section>')
rep('<section id="nosotros"', '<!--sv-ba-->' + '<section id="nosotros"')
_i = s.find('</section>', s.find('<section id="nosotros"')) + len('</section>')
s = s[:_i] + BA + s[_i:]
s = s.replace('<!--sv-ba-->', '', 1)

# 18c. "Disponibles ahora" con la hora de Barranquilla (UTC−5)
rep('<p class="text-xs font-bold uppercase tracking-[0.25em] text-primary">Hablemos de tu reto</p>',
    '<p class="text-xs font-bold uppercase tracking-[0.25em] text-primary">Hablemos de tu reto</p>'
    '<p class="sv-open" data-open hidden><i aria-hidden="true"></i><span data-open-t></span></p>')

# 18d. Franjas con patrón caribeño (zigzag inspirado en el tejido del sombrero vueltiao)
GRECA = '<div class="sv-greca" aria-hidden="true"></div>'
rep('<section id="diagnostico"', GRECA + '<section id="diagnostico"')
rep('<footer class="bg-foreground pb-8 pt-16 text-background">', GRECA + '<footer class="bg-foreground pb-8 pt-16 text-background">')

EXTRA18 = '''<style>
/* ── Proceso con NEO ── */
@media (min-width: 768px) {
  .sv-pr { padding-top: 12.25rem; margin-top: 2.5rem !important; }
  .sv-pr-track { position: absolute; left: 10%; right: 10%; top: calc(12.25rem + 1.75rem); height: 2px; background: var(--border); }
  .sv-pr-fill { position: absolute; inset: 0; transform-origin: left; transform: scaleX(var(--p, 0)); background: linear-gradient(90deg, var(--sv-coral), var(--sv-mango)); }
  .sv-pr-neo { position: absolute; bottom: 1.9rem; left: calc(var(--p, 0) * 100%); transform: translateX(-50%); width: 4.3rem; transition: left .12s linear; }
  .sv-pr-neo img { width: 100%; height: auto; filter: drop-shadow(0 12px 14px rgb(24 33 45 / .25)); animation: sv-walk .9s ease-in-out infinite; animation-play-state: var(--walk, paused); }
  .sv-pr-say { position: absolute; bottom: calc(100% + .5rem); left: 50%; transform: translateX(-50%); white-space: nowrap; padding: .45rem .8rem; border-radius: .9rem;
    background: var(--card); border: 1px solid var(--border); font-size: .8rem; font-weight: 600; box-shadow: 0 10px 24px -14px rgb(24 33 45 / .5); }
  .sv-pr-say::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -6px; border: 6px solid transparent; border-top-color: var(--card); }
}
@media (max-width: 767px) { .sv-pr-track { display: none; } }
@keyframes sv-walk { 0%, 100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-3px) rotate(1deg); } }
.sv-pr-dot { transition: background-color .4s, color .4s, border-color .4s, transform .4s; }
.sv-pr article.on .sv-pr-dot { background: var(--sv-coral); color: #fff; border-color: var(--sv-coral); transform: scale(1.08); }

/* ── Antes / después ── */
.sv-ba { position: relative; margin-top: 3rem; height: clamp(24rem, 42vw, 31rem); border-radius: 2rem; overflow: hidden; border: 1px solid var(--border);
  box-shadow: 0 40px 80px -50px rgb(24 33 45 / .5); user-select: none; touch-action: pan-y; }
.sv-ba-pane { position: absolute; inset: 0; }
.sv-ba-after { clip-path: inset(0 0 0 var(--x)); }
.sv-ba-lab { position: absolute; top: 1rem; left: 1rem; padding: .35rem .8rem; border-radius: 999px; font-size: .75rem; font-weight: 600; letter-spacing: .12em; text-transform: uppercase;
  background: #18212D; color: #fff; }
.sv-ba-lab-r { left: auto; right: 1rem; background: var(--sv-mango); color: #18212D; }
.sv-ba-handle { position: absolute; top: 0; bottom: 0; left: var(--x); width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 0 1px rgb(24 33 45 / .15); pointer-events: none; }
.sv-ba-handle span { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 50%;
  background: #fff; color: #18212D; font-weight: 700; box-shadow: 0 8px 20px -6px rgb(24 33 45 / .5); }
.sv-ba-range { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; }
.sv-ba-range:focus-visible + * , .sv-ba:focus-within .sv-ba-handle span { outline: 3px solid var(--sv-mango); outline-offset: 2px; }
/* caos */
.sv-ba-chaos { position: absolute; inset: 0; background: #ECE7DE; color: #333; font-family: Arial, sans-serif; overflow: hidden; }
.sv-ba-xls { position: absolute; left: 5%; top: 14%; width: min(34rem, 80%); background: #fff; border: 1px solid #c9c9c9; transform: rotate(-1.5deg); box-shadow: 0 6px 16px rgb(0 0 0 / .12); }
.sv-ba-tab { background: #217346; color: #fff; font-size: .72rem; padding: .3rem .6rem; }
.sv-ba-xls table { width: 100%; border-collapse: collapse; font-size: .78rem; }
.sv-ba-xls td { border: 1px solid #d9d9d9; padding: .3rem .45rem; white-space: nowrap; }
.sv-ba-xls tr:first-child td { background: #f2f2f2; font-weight: 700; }
.sv-ba-xls tr:nth-child(3) td { background: #fff3b0; } .sv-ba-xls tr:nth-child(4) td:nth-child(2), .sv-ba-xls tr:nth-child(6) td:nth-child(4) { color: #c00; font-weight: 700; }
.sv-ba-note { position: absolute; padding: .8rem; width: 10.5rem; font-family: "Comic Sans MS", "Segoe Print", cursive; font-size: .82rem; line-height: 1.3; box-shadow: 0 6px 12px rgb(0 0 0 / .15); }
.sv-ba-note.n1 { background: #FFF07A; right: 30%; top: 8%; transform: rotate(5deg); }
.sv-ba-note.n2 { background: #FFB0C8; left: 8%; bottom: 8%; transform: rotate(-4deg); }
.sv-ba-wa { position: absolute; right: 5%; bottom: 10%; width: 14rem; padding: .7rem; border-radius: .8rem; background: #E7FFDB; font-size: .78rem; display: grid; gap: .35rem; box-shadow: 0 6px 14px rgb(0 0 0 / .14); transform: rotate(2deg); }
.sv-ba-wa span { background: #fff; padding: .35rem .5rem; border-radius: .5rem; }
.sv-ba-err { position: absolute; right: 6%; top: 40%; background: #fff; border-left: 4px solid #c00; padding: .5rem .7rem; font-size: .78rem; font-weight: 700; color: #c00; box-shadow: 0 6px 14px rgb(0 0 0 / .12); }
/* control */
.sv-ba-ctrl { position: absolute; inset: 0; padding: clamp(1.25rem, 3vw, 2.4rem); padding-top: 3.6rem; background: linear-gradient(160deg, #003B6F, #0A2747); color: #fff; display: flex; flex-direction: column; gap: 1rem; }
.sv-ba-hd { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: .5rem; }
.sv-ba-hd b { font-size: 1.3rem; } .sv-ba-hd span { font-size: .78rem; color: #8EEBEF; }
.sv-ba-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: .8rem; }
.sv-ba-kpis div { padding: .9rem 1rem; border-radius: 1rem; background: rgb(255 255 255 / .08); border: 1px solid rgb(255 255 255 / .12); }
.sv-ba-kpis small { display: block; font-size: .72rem; color: rgb(255 255 255 / .65); }
.sv-ba-kpis b { display: block; margin-top: .2rem; font-size: clamp(1.3rem, 2.6vw, 2rem); color: #5CE1E6; }
.sv-ba-kpis em { font-style: normal; font-size: .72rem; color: var(--sv-mango); }
.sv-ba-row { flex: 1; display: grid; grid-template-columns: 1.6fr 1fr; gap: .8rem; min-height: 0; }
.sv-ba-chart { padding: .9rem 1rem; border-radius: 1rem; background: rgb(255 255 255 / .06); display: flex; flex-direction: column; }
.sv-ba-chart small { font-size: .72rem; color: rgb(255 255 255 / .65); }
.sv-ba-bars { flex: 1; display: flex; align-items: flex-end; gap: 6%; padding-top: .6rem; }
.sv-ba-bars i { flex: 1; border-radius: .35rem .35rem 0 0; background: linear-gradient(#5CE1E6, #0A55A3); }
.sv-ba-lita { align-self: end; padding: .9rem 1rem; border-radius: 1rem; background: #5CE1E6; color: #002A50; font-size: .86rem; font-weight: 500; line-height: 1.45; }
.sv-ba-lita span { display: block; font-size: .68rem; font-weight: 700; letter-spacing: .16em; margin-bottom: .25rem; }
@media (max-width: 640px) {
  .sv-ba-kpis { grid-template-columns: 1fr 1fr; } .sv-ba-kpis div:nth-child(3) { display: none; }
  .sv-ba-row { grid-template-columns: 1fr; } .sv-ba-chart { display: none; }
  .sv-ba-wa, .sv-ba-err { display: none; } .sv-ba-note.n1 { right: 6%; top: auto; bottom: 30%; }
}

/* ── Disponibles ahora ── */
.sv-open { margin-top: .9rem; display: inline-flex; align-items: center; gap: .5rem; padding: .4rem .85rem; border-radius: 999px; background: var(--card); border: 1px solid var(--border);
  font-size: .82rem; font-weight: 500; }
.sv-open i { width: 8px; height: 8px; border-radius: 50%; background: #2BB673; box-shadow: 0 0 0 0 rgb(43 182 115 / .6); animation: sv-ping 2s infinite; }
.sv-open.off i { background: var(--sv-mango); animation: none; }
@keyframes sv-ping { 70% { box-shadow: 0 0 0 8px rgb(43 182 115 / 0); } 100% { box-shadow: 0 0 0 0 rgb(43 182 115 / 0); } }

/* ── Franja caribeña ── */
.sv-greca { height: 14px; background-repeat: repeat-x; background-size: 28px 14px; opacity: .9;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='14'%3E%3Cpath d='M0 14 7 0l7 14 7-14 7 14' fill='none' stroke='%23C8471F' stroke-width='2'/%3E%3Cpath d='M3.5 14 7 7l3.5 7M17.5 14 21 7l3.5 7' fill='%23FFB547'/%3E%3C/svg%3E"); }
[data-theme="dark"] .sv-greca { opacity: .7; }
@media (prefers-reduced-motion: reduce) { .sv-pr-neo img, .sv-open i { animation: none; } .sv-pr-neo { transition: none; } }
</style>
<script>
(function(){
  /* Proceso: avance ligado al scroll */
  var pr = document.querySelector('[data-pr]');
  if (pr) {
    var arts = [].slice.call(pr.querySelectorAll('article')), say = pr.querySelector('[data-say]'), last = -1, walkT;
    var LINES = ['¡Empecemos escuchando!', 'Ahora entendemos tu operación.', 'Te propongo el mejor camino.', '¡Manos a la obra!', 'Y me quedo contigo.'];
    function upd(){
      var r = pr.getBoundingClientRect(), vh = window.innerHeight;
      var t = r.top + (window.innerWidth >= 768 ? 196 : 0), p = Math.min(1, Math.max(0, (vh * .85 - t) / (vh * .55)));
      pr.style.setProperty('--p', p.toFixed(3));
      var idx = Math.min(arts.length - 1, Math.floor(p * arts.length * .999));
      arts.forEach(function(a, k){ a.classList.toggle('on', p > 0 && k <= idx); });
      if (idx !== last && say) { last = idx; say.textContent = LINES[idx]; }
      pr.style.setProperty('--walk', 'running'); clearTimeout(walkT); walkT = setTimeout(function(){ pr.style.setProperty('--walk', 'paused'); }, 220);
    }
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }

  /* Antes / después */
  document.querySelectorAll('[data-ba]').forEach(function(ba){
    var rg = ba.querySelector('input'); function set(v){ ba.style.setProperty('--x', v + '%'); }
    rg.addEventListener('input', function(){ set(rg.value); });
    var hinted = false, io = 'IntersectionObserver' in window && new IntersectionObserver(function(es){
      if (es[0].isIntersecting && !hinted && !matchMedia('(prefers-reduced-motion: reduce)').matches) { hinted = true; var t0 = performance.now();
        (function f(t){ var k = Math.min(1, (t - t0) / 1600), v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); set(v); rg.value = v; if (k < 1) requestAnimationFrame(f); })(t0); } }, { threshold: .5 });
    io && io.observe(ba);
  });

  /* Disponibles ahora (hora de Barranquilla, UTC−5) */
  var op = document.querySelector('[data-open]');
  if (op) {
    function tick(){
      var now = new Date(), co = new Date(now.getTime() + now.getTimezoneOffset() * 60000 - 5 * 3600000);
      var d = co.getDay(), h = co.getHours() + co.getMinutes() / 60, open = (d >= 1 && d <= 5 && h >= 8 && h < 18) || (d === 6 && h >= 8 && h < 12);
      var hora = co.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
      op.classList.toggle('off', !open);
      op.querySelector('[data-open-t]').textContent = open ? 'Disponibles ahora · Barranquilla, ' + hora : 'Fuera de horario (' + hora + ') · te respondemos a primera hora';
      op.hidden = false;
    }
    tick(); setInterval(tick, 30000);
  }
})();
</script>
</body>'''
rep('</body>', EXTRA18)

# Foto del equipo: profesionales costeños en Barranquilla (río Magdalena y puente Pumarejo al fondo)
import base64, os
_team = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'media', 'equipo-barranquilla.webp')
_b64 = base64.b64encode(open(_team, 'rb').read()).decode()
s, _n = re.subn(r'<img src="data:image/webp;base64,[^"]+" alt="Equipo de profesionales colaborando con herramientas digitales"',
                '<img src="data:image/webp;base64,' + _b64 + '" alt="Equipo de profesionales barranquilleros trabajando juntos frente a un computador, con el río Magdalena y el puente Pumarejo al fondo"', s)
assert _n == 1, _n

# Nube flotante sobre la foto del equipo: no repetir el titular "Nacimos en Barranquilla"
rep('<p class="text-xs text-muted-foreground">Nacimos en</p><p class="mt-1 font-display font-bold">Barranquilla, Colombia</p>',
    '<p class="text-xs text-muted-foreground">Tecnología hecha en</p><p class="mt-1 font-display font-bold">La Puerta de Oro de Colombia</p>')

open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(s))
