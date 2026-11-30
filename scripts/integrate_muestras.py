"""Integra las muestras estáticas en las vistas públicas del portfolio."""
from pathlib import Path
import json
import re
from build_muestras import build, DEMOS

ROOT = Path(__file__).resolve().parents[1]
build()

cards = []
for slug, title, caption in [('club','Club y actividades','Agenda, tarjetas y detalle de una actividad.'),('tienda','Tienda de muestra','Filtros, variantes y carrito con datos ficticios.'),('aula','Aula de muestra','Navegación de clases y avance de aprendizaje.'),('reservas','Reservas de muestra','Espacios, horarios y validaciones de disponibilidad.'),('interfaces','Interfaces de muestra','Temas, acentos y componentes con un perfil ficticio.'),('datos','Datos y SQL','Consultas y relaciones sobre un conjunto de datos inventado.'),('facultad','Panel académico de muestra','Materias, horarios y resultados de ejemplo.')]:
    cards.append(f'''<article class="showcase-card reveal"><div class="showcase-browser"><div class="showcase-browser-bar" aria-hidden="true"><span class="showcase-dots"><i></i><i></i><i></i></span><span>laboratorio / {slug}</span></div><div class="showcase-viewport"><img src="muestras/assets/{slug}.svg" width="800" height="500" alt="Composición gráfica de la muestra {title}" loading="lazy" decoding="async"><a href="muestras/{slug}/" aria-label="Explorar {title}"><span>EXPLORAR MUESTRA</span></a></div></div><div class="showcase-card-meta"><div><p>MAQUETA TÉCNICA INTERACTIVA</p><h3>{title}</h3></div><span>Datos de ejemplo</span></div><p class="showcase-summary">{caption}</p></article>''')
showcase = '''<section class="showcase section-shell section-spacing" id="muestras" aria-labelledby="showcase-title"><div class="showcase-heading reveal"><p class="eyebrow">LABORATORIO WEB · MUESTRAS INTERACTIVAS</p><div class="showcase-intro"><h2 id="showcase-title">Del código<br><em>a la experiencia.</em></h2><p>Interfaces recuperadas y preparadas para explorar. Entrá, probá sus controles y recorré cada detalle con datos de ejemplo.</p></div></div><div class="showcase-grid">''' + ''.join(cards) + '''</div><p class="showcase-footnote">Demostraciones con datos ficticios. Las acciones se representan en la pestaña y vuelven al estado inicial al recargar.</p><a class="button button-primary" href="muestras/">Explorar las siete muestras</a></section>'''
for filename in ['index.html','reel-preview.html']:
    path = ROOT / filename
    text = path.read_text()
    text, count = re.subn(r'<section\s+class="showcase\b[\s\S]*?</section>', showcase, text, count=1)
    if count != 1:
        raise RuntimeError(f'No se encontró la sección de muestras en {filename}')
    text = re.sub(r'<script\b[^>]*src="assets/portal-privacy-consent\.js"[^>]*></script>\s*', '', text)
    text = text.replace('https://20facusam23.github.io/portfolio/datalisting-grid/grid.js?v=20261031-2', 'datalisting-grid/grid.js?v=20261130-laboratorio')
    text = text.replace('js/portfolio.js?v=20261105-no-code1', 'js/portfolio.js?v=20261130-muestras')
    text = text.replace('css/estilos.css?v=20261105-textos2', 'css/estilos.css?v=20261130-muestras')
    if 'href="muestras/">Laboratorio' not in text:
        text = text.replace('<a href="#enfoque">Enfoque<span>02</span></a', '<a href="muestras/">Laboratorio</a><a href="#enfoque">Enfoque<span>02</span></a', 1)
    path.write_text(text)

projects = {
    'datalisting': dict(eyebrow='PROYECTO PROPIO / INTERFAZ', title='Datalisting', description='Una exploración de interfaz de comercio con catálogo, búsqueda, variantes y selección de productos. La muestra permite recorrer la experiencia de compra con datos ficticios y observar cómo responde cada control.', stack=['HTML','CSS','JavaScript','Diseño de interfaces'], note='La maqueta es independiente. El pedido se simula en la pestaña y no realiza cobros ni se envía a un sistema real.', links=[dict(label='Probar tienda de muestra',href='muestras/tienda/')]),
    'nuts': dict(eyebrow='COMERCIO / DISEÑO', title='Nuts', description='Un trabajo de identidad e interfaz de catálogo dentro del recorrido de desarrollo de tiendas. La portada conserva una composición visual de ese proyecto; el enlace abre una muestra genérica para explorar filtros y carrito.', stack=['Diseño web','JavaScript','Catálogo','Carrito'], note='La imagen pertenece a una exploración anterior del diseño. La muestra genérica usa productos y precios ficticios.', links=[dict(label='Explorar catálogo de muestra',href='muestras/tienda/')]),
    'attache': dict(eyebrow='DESARROLLO FULL STACK / INTERFACES', title='Attache', description='Un proyecto de portfolio con interfaz Angular y backend Spring Boot. De sus exploraciones de presentación se recupera el trabajo por secciones, la jerarquía del perfil y la composición de componentes para esta muestra técnica.', stack=['Angular','Spring Boot','Java','Interfaces'], note='La muestra de componentes es estática e interactiva en el navegador. No se conecta al backend del proyecto original.', links=[dict(label='Probar componentes',href='muestras/interfaces/'),dict(label='Ver frontend Angular',href='https://github.com/20FacuSam23/Portfolio-FrontEnd-Angular')]),
    'reservas': dict(eyebrow='APLICACIÓN / VALIDACIONES', title='Sistema de reservas', description='Una aplicación full stack para consultar espacios y crear reservas. La muestra recupera sus reglas de horarios y agrega una agenda de ejemplo, validación de fechas y control de superposiciones para recorrer el comportamiento sin usar datos reales.', stack=['React','TypeScript','Node.js','Express','PostgreSQL'], note='La demostración se ejecuta en la pestaña con datos ficticios. El código del proyecto original conserva su implementación de frontend y API.', links=[dict(label='Probar reservas de muestra',href='muestras/reservas/'),dict(label='Ver código del proyecto',href='https://github.com/20FacuSam23/reservas-fullstack')]),
}
path = ROOT / 'js/portfolio.js'
text = path.read_text()
start, end = text.index('  const projects = {'), text.index('  const dialog =')
text = text[:start] + '  const projects = ' + json.dumps(projects, ensure_ascii=False, indent=2) + ';\n' + text[end:]
text = text.replace('const target = document.querySelector(link.getAttribute("href"));', 'const href = link.getAttribute("href");\n      const target = href?.startsWith("#") ? document.querySelector(href) : null;')
path.write_text(text)

css_path = ROOT / 'css/estilos.css'
css = css_path.read_text()
marker = '/* Muestras técnicas locales */'
if marker not in css:
    css += '\n' + marker + '\n.showcase-viewport > img{display:block;width:100%;height:100%;object-fit:cover}\n.showcase-footnote + .button{margin-top:20px}\n'
css_path.write_text(css)

path = ROOT / 'laboratorio-2026/index.html'
text = path.read_text()
for old, new in {
    'https://datalisting.info/':'../muestras/tienda/',
    'https://20facusam23.github.io/datalisting-aula/a-remarla/':'../muestras/club/',
    'https://20facusam23.github.io/datalisting-tienda/punto-moda/':'../muestras/tienda/',
    'https://20facusam23.github.io/datalisting-tienda/nuts/':'../muestras/tienda/',
    'https://20facusam23.github.io/datalisting-aula/':'../muestras/aula/',
}.items():
    text = text.replace(old, new)
text = text.replace('Versión pública en GitHub Pages; su integración definitiva con Datalisting continúa en desarrollo.', 'El enlace abre una maqueta de actividades con identidad y datos ficticios.')
text = text.replace('La disponibilidad y la gestión de pedidos dependen del sistema asociado.', 'El enlace permite explorar una maqueta genérica de catálogo y carrito.')
text = text.replace('La integración y las pruebas de gestión están en desarrollo; la demostración pública no implica transacciones reales.', 'El enlace abre una maqueta técnica con productos ficticios y acciones simuladas.')
text = text.replace('Conocer la plataforma ↗', 'Probar la muestra').replace('Visitar A Remarla ↗','Probar actividades').replace('Visitar la vidriera ↗','Probar la tienda').replace('Explorar Nuts ↗','Probar catálogo')
path.write_text(text)

(ROOT / 'assets/portal-privacy-consent.js').write_text('''/* Compatibilidad con las vistas anteriores del portfolio.
   Las muestras públicas son locales y esta ruta no carga telemetría externa. */
(() => { 'use strict'; })();
''')
(ROOT / 'sysacad/index.html').write_text('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Panel académico de muestra · FacuDev</title><meta name="description" content="Exploración de una interfaz académica con materias, horarios y resultados ficticios."><meta http-equiv="refresh" content="0; url=../muestras/facultad/"><link rel="canonical" href="https://20facusam23.github.io/portfolio/muestras/facultad/"></head><body><main><h1>Panel académico de muestra</h1><p>Esta exploración usa únicamente datos ficticios.</p><p><a href="../muestras/facultad/">Abrir la muestra de organización académica</a></p></main></body></html>''')
(ROOT / 'sysacad/retirar-hostinger.php').write_text('''<?php
// Ruta histórica conservada por compatibilidad. No ejecuta operaciones.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
fwrite(STDOUT, "Esta muestra técnica no incluye herramientas de modificación de servidores.\\n");
''')

readme = '''# Facundo · portfolio y laboratorio de interfaces

Portfolio de desarrollo web y diseño, publicado en [GitHub Pages](https://20facusam23.github.io/portfolio/).

## Muestras interactivas

El [laboratorio](https://20facusam23.github.io/portfolio/muestras/) reúne siete maquetas técnicas con datos ficticios e interacciones en la pestaña.

| Muestra | Qué permite explorar |
| --- | --- |
| [Tienda](https://20facusam23.github.io/portfolio/muestras/tienda/) | Búsqueda, categorías, talles, stock de ejemplo y carrito. |
| [Aula](https://20facusam23.github.io/portfolio/muestras/aula/) | Clases, actividad y avance de aprendizaje. |
| [Club](https://20facusam23.github.io/portfolio/muestras/club/) | Actividades, filtros, detalle e inscripción simulada. |
| [Reservas](https://20facusam23.github.io/portfolio/muestras/reservas/) | Agenda, validación de fechas, horarios y superposiciones. |
| [Interfaces](https://20facusam23.github.io/portfolio/muestras/interfaces/) | Componentes, temas, acentos y distribución. |
| [Datos y SQL](https://20facusam23.github.io/portfolio/muestras/datos/) | Consultas predefinidas y modelo SQL de práctica descargable. |
| [Panel académico](https://20facusam23.github.io/portfolio/muestras/facultad/) | Materias, estados, horarios y resultados ficticios. |

Las maquetas no utilizan cuentas reales ni solicitan credenciales. Sus acciones no realizan cobros, envían pedidos, registran inscripciones reales ni consultan datos académicos. Las páginas del laboratorio bloquean conexiones externas mediante su política de contenido.

## Material reutilizado

Se recuperaron patrones de los portfolios estático, React y Angular, reglas del proyecto de reservas, consultas de las prácticas SQL y exploraciones de catálogo, educación y actividades. Las nuevas maquetas adaptan esos ejercicios a un recorrido público independiente. El [detalle técnico](muestras/README.md) identifica qué se reutiliza y qué se preparó para esta versión.

La presentación vertical permanece en `presentacion.html`. El laboratorio visual anterior sigue en `laboratorio-2026/`. Las portadas del laboratorio son composiciones vectoriales de interfaces, no capturas de aplicaciones en producción.

## Desarrollo y comprobaciones

Con Node.js 22 o posterior y Python 3:

```sh
npm ci --ignore-scripts
python3 scripts/build_muestras.py
npm run check
npm test
```

El sitio es estático y GitHub Pages sirve la raíz; no necesita dependencias en producción. La fuente Space Grotesk se conserva en `assets/fonts/` con su licencia SIL Open Font License.

Las comprobaciones cubren referencias locales, HTML, CSS, ARIA, navegación, filtros, carrito, avances, reservas y consultas. Los resultados SQL se contrastan con SQLite. Las pruebas de DOM se complementan con revisión en navegador.
'''
(ROOT / 'README.md').write_text(readme)
(ROOT / 'muestras/README.md').write_text('''# Laboratorio técnico de muestras

Siete demos estáticas con datos ficticios y estado en memoria. El estado se reinicia al recargar.

| Muestra | Material recuperado | Adaptación visible |
| --- | --- | --- |
| Tienda | Patrones de catálogo, variantes y presentación en celulares. | Catálogo ficticio, controles de stock y carrito calculado. |
| Aula | Organización de clases y recorridos de muestra. | Curso ficticio, actividad y porcentaje de avance. |
| Club | Tarjetas de campañas y detalle de actividades. | Agenda ficticia y formulario simulado sin datos personales. |
| Reservas | Validaciones de horario del repositorio `reservas-fullstack`. | Agenda local, fechas válidas y rechazo de superposiciones. |
| Interfaces | Secciones de portfolios estático, Angular y React. | Componente nuevo con temas, acentos y densidad. |
| Datos | SELECT, JOIN, ORDER BY y agregaciones de `Portfolio-sql-practicas`. | Dataset ficticio, resultados predefinidos y SQL verificable. |
| Facultad | Exploración de jerarquía y apariencia académica. | Vista nueva de materias y horarios ficticios. |

La maqueta de componentes no ejecuta Angular o React; esos repositorios conservan sus implementaciones originales. El ejemplo de Reservas no sustituye la API. La vista SQL presenta consultas predefinidas; el archivo `datos/modelo.sql` permite ejecutarlas en SQLite.

El generador `scripts/build_muestras.py` produce páginas multipágina y portadas SVG. `assets/core.mjs` contiene las operaciones de los ejemplos; `assets/app.mjs`, la interacción de cada pantalla. No hay acceso a servicios ni sesiones reales, almacenamiento persistente, analítica o credenciales. La política de contenido de las páginas incluye `connect-src 'none'` y `form-action 'none'`.
''')
