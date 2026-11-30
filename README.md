# Laboratorio web · muestras técnicas

Catálogo de maquetas técnicas, publicado en [GitHub Pages](https://20facusam23.github.io/portfolio/).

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
node scripts/check-muestras.mjs
python3 scripts/check_muestras_sql.py
node --test tests/muestras.test.mjs
```

El sitio es estático y GitHub Pages sirve la raíz; no necesita dependencias en producción. La fuente Space Grotesk se conserva en `assets/fonts/` con su licencia SIL Open Font License.

Las comprobaciones cubren referencias locales, HTML, CSS, ARIA, navegación, filtros, carrito, avances, reservas y consultas. Los resultados SQL se contrastan con SQLite. Las pruebas de DOM se complementan con revisión en navegador.
