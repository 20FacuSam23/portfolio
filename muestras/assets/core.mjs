// Datos y operaciones de las muestras. Todo permanece en la pestaña.
export const products = [
  { id: 'tote', name: 'Bolso de todos los días', category: 'Accesorios', price: 8400, stock: 5, shape: 'bag', tone: 'peach' },
  { id: 'remera', name: 'Remera esencial', category: 'Indumentaria', price: 12000, stock: 4, shape: 'shirt', tone: 'mint', variants: ['S', 'M', 'L'] },
  { id: 'cuaderno', name: 'Cuaderno de ideas', category: 'Objetos', price: 6500, stock: 8, shape: 'book', tone: 'lilac' },
  { id: 'buzo', name: 'Buzo sin apuro', category: 'Indumentaria', price: 21000, stock: 3, shape: 'shirt', tone: 'blue', variants: ['S', 'M', 'L'] },
  { id: 'lampara', name: 'Luz de escritorio', category: 'Objetos', price: 18500, stock: 2, shape: 'lamp', tone: 'yellow' },
  { id: 'botella', name: 'Botella para llevar', category: 'Accesorios', price: 9900, stock: 6, shape: 'bottle', tone: 'rose' },
];

export function addToCart(cart, id, variant = '') {
  const product = products.find(item => item.id === id);
  if (!product) throw Error('El producto no existe.');
  if (product.variants && !product.variants.includes(variant)) throw Error('Elegí un talle disponible.');
  if (!product.variants && variant) throw Error('La variante no existe.');
  const count = cart.filter(line => line.id === id).reduce((sum, line) => sum + line.quantity, 0);
  if (count >= product.stock) throw Error('Alcanzaste el stock de ejemplo de este producto.');
  const next = cart.map(line => ({ ...line }));
  const line = next.find(item => item.id === id && item.variant === variant);
  if (line) line.quantity += 1;
  else next.push({ id, variant, quantity: 1 });
  return next;
}

export function cartTotal(cart) {
  return cart.reduce((sum, line) => {
    const item = products.find(product => product.id === line.id);
    return sum + (item ? item.price * line.quantity : 0);
  }, 0);
}

export const lessons = [
  { id: 'comenzar', title: 'Una idea, una interfaz', time: '4 min', tag: 'Introducción', text: 'Una interfaz organiza lo que una persona necesita ver y hacer. Antes de dibujar una pantalla, identificá su tarea principal y el contenido que necesita.', task: 'Encontrá en esta muestra el título, la navegación y la acción principal.' },
  { id: 'estructura', title: 'Darle estructura al contenido', time: '6 min', tag: 'HTML', text: 'Los títulos describen la jerarquía. La navegación reúne destinos. El contenido principal vive dentro de main. Un botón ejecuta una acción y un enlace lleva a otro lugar.', task: 'Recorré la página con la tecla Tab. Cada control debe poder identificarse.' },
  { id: 'diseno', title: 'Diseño que se adapta', time: '5 min', tag: 'CSS', text: 'Una grilla flexible, texto legible y espacios consistentes ayudan a usar una página en distintas pantallas. El contenido puede reorganizarse sin perder su orden de lectura.', task: 'Compará la página en una ventana ancha y en una angosta.' },
  { id: 'practica', title: 'Probá lo que aprendiste', time: '3 min', tag: 'Actividad', text: 'Una acción necesita un nombre claro y una respuesta visible. También debe funcionar con teclado y conservar el foco en un lugar predecible.', task: '¿Qué elemento usarías para marcar esta clase como completada?' },
];

export function lessonProgress(completed) {
  const valid = new Set(completed.filter(id => lessons.some(lesson => lesson.id === id)));
  return Math.round(valid.size / lessons.length * 100);
}

export const events = [
  { id: 'encuentro', title: 'Ideas al aire libre', category: 'Encuentro', day: 'Sábado', time: '10:00', capacity: 8, tone: 'mint', description: 'Un encuentro ficticio para compartir bocetos, conversar sobre diseño y probar una agenda de actividades.' },
  { id: 'foto', title: 'Mirar de otra manera', category: 'Taller', day: 'Domingo', time: '16:00', capacity: 6, tone: 'peach', description: 'Un taller ficticio de fotografía para explorar el detalle de una actividad y la selección de participantes.' },
  { id: 'laboratorio', title: 'Manos a las ideas', category: 'Taller', day: 'Miércoles', time: '18:00', capacity: 4, tone: 'lilac', description: 'Un laboratorio ficticio de creatividad. Esta inscripción se representa únicamente dentro de la muestra.' },
];

export const initialReservations = [
  { id: 1, space: 'Sala Norte', date: '2026-12-05', start: '10:00', end: '11:00', name: 'Equipo de ejemplo' },
  { id: 2, space: 'Estudio Sur', date: '2026-12-05', start: '15:00', end: '16:30', name: 'Visita de ejemplo' },
];
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function minutes(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return NaN;
  const [hour, minute] = value.split(':').map(Number);
  return hour < 24 && minute < 60 ? hour * 60 + minute : NaN;
}
export function reservationError(item, reservations) {
  if (!['Sala Norte', 'Estudio Sur', 'Mesa compartida'].includes(item.space)) return 'Elegí un espacio de la muestra.';
  if (!validDate(item.date)) return 'Elegí una fecha válida.';
  const start = minutes(item.start), end = minutes(item.end);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'Completá ambos horarios.';
  if (start >= end) return 'El horario de finalización debe ser posterior al inicio.';
  if (start < 480 || end > 1320) return 'Los horarios de la muestra van de 08:00 a 22:00.';
  if (!item.name?.trim()) return 'Escribí un nombre de ejemplo.';
  if (reservations.some(other => other.space === item.space && other.date === item.date && start < minutes(other.end) && end > minutes(other.start))) return 'Ese horario se superpone con otra reserva. Probá otro intervalo.';
  return '';
}

export const people = [
  { id: 1, nombre: 'Ana', area: 'Diseño' },
  { id: 2, nombre: 'Bruno', area: 'Desarrollo' },
  { id: 3, nombre: 'Clara', area: 'Diseño' },
  { id: 4, nombre: 'Diego', area: 'Desarrollo' },
];
export const experiences = [
  { persona_id: 1, proyecto: 'Biblioteca visual', meses: 6 },
  { persona_id: 2, proyecto: 'Agenda de espacios', meses: 12 },
  { persona_id: 3, proyecto: 'Taller de tipografía', meses: 9 },
  { persona_id: 4, proyecto: 'Catálogo de ejemplo', meses: 3 },
];
export const queries = {
  personas: { label: 'Todas las personas', sql: 'SELECT id, nombre, area FROM personas ORDER BY id;' },
  diseno: { label: 'Filtrar por área', sql: "SELECT nombre, area FROM personas WHERE area = 'Diseño' ORDER BY nombre;" },
  unir: { label: 'Unir personas y experiencias', sql: 'SELECT p.nombre, e.proyecto, e.meses\nFROM personas AS p\nINNER JOIN experiencias AS e ON p.id = e.persona_id\nORDER BY p.nombre;' },
  agrupar: { label: 'Agrupar por área', sql: 'SELECT area, COUNT(*) AS cantidad\nFROM personas GROUP BY area ORDER BY area;' },
  promedio: { label: 'Calcular un promedio', sql: 'SELECT AVG(meses) AS promedio_meses FROM experiencias;' },
};
export function queryResult(id) {
  if (id === 'personas') return people.map(person => ({ ...person }));
  if (id === 'diseno') return people.filter(person => person.area === 'Diseño').map(({ nombre, area }) => ({ nombre, area }));
  if (id === 'unir') return people.flatMap(person => experiences.filter(item => item.persona_id === person.id).map(item => ({ nombre: person.nombre, proyecto: item.proyecto, meses: item.meses })));
  if (id === 'agrupar') return ['Desarrollo', 'Diseño'].map(area => ({ area, cantidad: people.filter(person => person.area === area).length }));
  if (id === 'promedio') return [{ promedio_meses: experiences.reduce((sum, item) => sum + item.meses, 0) / experiences.length }];
  throw Error('Elegí una consulta de la muestra.');
}

export const subjects = [
  { nombre: 'Programación', dia: 'Lunes', horario: '18:00–20:00', estado: 'En curso', nota: null, avance: 75 },
  { nombre: 'Bases de datos', dia: 'Miércoles', horario: '18:00–20:00', estado: 'En curso', nota: null, avance: 50 },
  { nombre: 'Diseño de interfaces', dia: 'Viernes', horario: '17:00–19:00', estado: 'Aprobada', nota: 9, avance: 100 },
  { nombre: 'Inglés técnico', dia: 'Martes', horario: '16:00–18:00', estado: 'Aprobada', nota: 8, avance: 100 },
];
export function filterSubjects(term = '', state = 'Todas') {
  return subjects.filter(item => item.nombre.toLocaleLowerCase('es').includes(term.toLocaleLowerCase('es')) && (state === 'Todas' || item.estado === state));
}
