# Laboratorio técnico de muestras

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
