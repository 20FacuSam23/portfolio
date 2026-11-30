import { products, addToCart, cartTotal, lessons, lessonProgress, events, initialReservations, reservationError, people, experiences, queries, queryResult, subjects, filterSubjects } from './core.mjs';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const money = value => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value);
function message(selector, text, error = false) {
  const target = $(selector);
  target.textContent = text;
  target.classList.toggle('error', error);
}
function activate(button, selector) {
  $$(selector).forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}
function renderTable(target, rows, caption) {
  const table = make('table');
  table.append(make('caption', '', caption));
  if (!rows.length) {
    const tbody = make('tbody'), tr = make('tr'), td = make('td', '', 'No hay resultados para esta búsqueda.');
    tr.append(td); tbody.append(tr); table.append(tbody);
  } else {
    const columns = Object.keys(rows[0]);
    const head = make('thead'), tr = make('tr');
    columns.forEach(key => { const th = make('th', '', key.replaceAll('_', ' ')); th.scope = 'col'; tr.append(th); });
    head.append(tr); table.append(head);
    const body = make('tbody');
    rows.forEach(row => { const line = make('tr'); columns.forEach(key => line.append(make('td', '', String(row[key] ?? '—')))); body.append(line); });
    table.append(body);
  }
  target.replaceChildren(table);
}

function gallery() {
  $$('[data-lab-filter]').forEach(button => button.addEventListener('click', () => {
    activate(button, '[data-lab-filter]');
    let count = 0;
    $$('.lab-card').forEach(card => {
      card.hidden = button.dataset.labFilter !== 'all' && card.dataset.category !== button.dataset.labFilter;
      if (!card.hidden) count++;
    });
    $('#gallery-count').textContent = `${count} ${count === 1 ? 'muestra disponible' : 'muestras disponibles'}`;
  }));
}

function productDrawing(shape) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 180');
  svg.setAttribute('aria-hidden', 'true');
  const shapes = {
    bag: ['M55 60h90l15 100H40z', 'M77 68V48a23 23 0 0146 0v20'],
    shirt: ['M65 30l35 13 35-13 39 35-25 29-18-15v80H69V79L51 94 26 65z'],
    book: ['M48 24h105v138H48z', 'M61 24v138', 'M82 63h51M82 78h51M82 93h35'],
    lamp: ['M100 30L45 95h110z', 'M100 94v58M65 157h70'],
    bottle: ['M83 25h34v22l14 17v95H69V64l14-17z', 'M81 25v-8h38v8'],
  };
  (shapes[shape] || shapes.bag).forEach((d, index) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d); path.setAttribute('fill', index === 0 ? '#665370' : 'none');
    path.setAttribute('stroke', index === 0 ? '#665370' : (shape === 'bag' ? '#665370' : '#cfbbd9'));
    path.setAttribute('stroke-width', '5'); path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('stroke-linecap', 'round');
    svg.append(path);
  });
  return svg;
}

function store() {
  let cart = [];
  function drawCart() {
    const root = $('#cart'); root.replaceChildren();
    if (!cart.length) root.append(make('li', 'empty', 'Elegí algún producto para comenzar.'));
    cart.forEach((line, index) => {
      const product = products.find(item => item.id === line.id);
      const li = make('li', 'cart-line');
      li.append(make('strong', '', product.name + (line.variant ? ` · talle ${line.variant}` : '')));
      const bottom = make('div', 'line-bottom');
      bottom.append(make('span', 'small', `${line.quantity} × ${money(product.price)}`));
      const remove = make('button', 'remove', 'Quitar uno'); remove.type = 'button';
      remove.setAttribute('aria-label', `Quitar una unidad de ${product.name}${line.variant ? ` talle ${line.variant}` : ''}`);
      remove.addEventListener('click', () => {
        const item = cart[index];
        if (item.quantity > 1) cart = cart.map((row, position) => position === index ? { ...row, quantity: row.quantity - 1 } : row);
        else cart = cart.filter((_, position) => position !== index);
        drawCart(); message('#store-status', `${product.name}: selección actualizada.`);
        $('#order-demo').disabled = !cart.length;
        const next = $('#cart button') || $('#product-search'); next.focus();
      });
      bottom.append(remove); li.append(bottom); root.append(li);
    });
    $('#cart-total').textContent = money(cartTotal(cart));
    $('#order-demo').disabled = !cart.length;
  }
  function drawProducts() {
    const term = $('#product-search').value.trim().toLocaleLowerCase('es');
    const category = $('#product-category').value;
    const list = products.filter(item => item.name.toLocaleLowerCase('es').includes(term) && (category === 'Todas' || item.category === category));
    $('#products').replaceChildren();
    $('#product-count').textContent = `${list.length} ${list.length === 1 ? 'producto de ejemplo' : 'productos de ejemplo'}`;
    if (!list.length) $('#products').append(make('p', 'empty', 'No encontramos productos con ese nombre. Probá otra búsqueda.'));
    list.forEach(product => {
      const article = make('article', 'product-card'), art = make('div', `product-art ${product.tone}`);
      art.append(productDrawing(product.shape));
      const body = make('div', 'product-body'); body.append(make('h3', '', product.name), make('p', 'small muted', product.category));
      const row = make('div', 'product-line'); row.append(make('strong', '', money(product.price)));
      let variants;
      if (product.variants) {
        variants = make('select'); variants.setAttribute('aria-label', `Talle de ${product.name}`);
        product.variants.forEach(value => { const option = make('option', '', value); option.value = value; variants.append(option); });
        row.append(variants);
      } else row.append(make('span', 'small muted', `${product.stock} de muestra`));
      const add = make('button', 'action', 'Agregar'); add.type = 'button'; add.setAttribute('aria-label', `Agregar ${product.name}`);
      add.addEventListener('click', () => {
        try { cart = addToCart(cart, product.id, variants?.value || ''); drawCart(); message('#store-status', `${product.name} agregado a tu selección.`); }
        catch (error) { message('#store-status', error.message, true); }
      });
      body.append(row, add); article.append(art, body); $('#products').append(article);
    });
  }
  $('#product-search').addEventListener('input', drawProducts);
  $('#product-category').addEventListener('change', drawProducts);
  $('#order-demo').addEventListener('click', () => message('#store-status', `Pedido simulado: ${cart.reduce((sum, item) => sum + item.quantity, 0)} unidades por ${money(cartTotal(cart))}. La muestra no envía pedidos ni realiza cobros.`));
  drawProducts(); drawCart();
}

function classroom() {
  let current = 0;
  const completed = new Set();
  function render(moveFocus = false) {
    $('#lessons').replaceChildren();
    lessons.forEach((lesson, index) => {
      const li = make('li'), button = make('button', 'lesson-button', `${completed.has(lesson.id) ? '✓ ' : ''}${lesson.title}`);
      button.type = 'button'; button.dataset.lesson = lesson.id; button.setAttribute('aria-pressed', String(index === current));
      button.append(make('span', '', `${lesson.tag} · ${lesson.time}`));
      button.addEventListener('click', () => { current = index; render(true); }); li.append(button); $('#lessons').append(li);
    });
    const lesson = lessons[current], article = $('#lesson-content'); article.replaceChildren();
    article.append(make('p', 'small muted', `${lesson.tag} · clase ${current + 1} de ${lessons.length}`));
    const title = make('h2', 'focus-heading', lesson.title); title.id = 'lesson-title'; title.tabIndex = -1;
    article.append(title, make('p', 'lesson-copy', lesson.text), make('p', 'lesson-task', lesson.task));
    if (lesson.id === 'practica') {
      const fieldset = make('fieldset', 'quiz'); fieldset.append(make('legend', '', 'Elegí una respuesta'));
      ['Un enlace vacío', 'Un botón con una acción clara', 'Una imagen sin texto'].forEach((text, index) => {
        const label = make('label'), radio = make('input'); radio.type = 'radio'; radio.name = 'quiz'; radio.value = String(index);
        radio.addEventListener('change', () => message('#course-status', index === 1 ? 'Correcto: un botón expresa y ejecuta una acción.' : 'Probá de nuevo: pensá qué elemento ejecuta una acción.', index !== 1));
        label.append(radio, document.createTextNode(text)); fieldset.append(label);
      }); article.append(fieldset);
    }
    const actions = make('div', 'lesson-actions'), complete = make('button', 'action', completed.has(lesson.id) ? 'Marcar como pendiente' : 'Completar esta clase'); complete.type = 'button'; complete.id = 'complete-lesson';
    complete.addEventListener('click', () => {
      if (completed.has(lesson.id)) completed.delete(lesson.id); else completed.add(lesson.id);
      render(); $('#complete-lesson').focus();
      message('#course-status', completed.size === lessons.length ? 'Terminaste el recorrido de muestra. ¡Bien hecho!' : 'Avance actualizado en esta pestaña.');
    }); actions.append(complete);
    if (current < lessons.length - 1) {
      const next = make('button', 'action secondary', 'Siguiente clase'); next.type = 'button';
      next.addEventListener('click', () => { current++; render(true); }); actions.append(next);
    }
    article.append(actions);
    const progress = lessonProgress([...completed]); $('#course-fill').style.width = `${progress}%`;
    $('#course-progress').setAttribute('aria-valuenow', String(progress));
    $('#course-progress-label').textContent = `${completed.size} de ${lessons.length} clases completadas · ${progress}%`;
    if (moveFocus) title.focus();
  }
  render();
}

function club() {
  let selected;
  let returnFocus;
  const registrations = new Map(), dialog = $('#event-dialog');
  function openEvent(event, trigger) {
    selected = event; returnFocus = trigger;
    $('#event-dialog-title').textContent = event.title;
    $('#event-dialog-copy').textContent = event.description;
    const available = event.capacity - (registrations.get(event.id) || 0);
    $('#event-dialog-when').textContent = `${event.day} · ${event.time} · ${available} lugares de ejemplo disponibles`;
    $('#event-places').value = '1'; $('#event-places').max = String(Math.max(1, available));
    $('#event-join').disabled = available === 0;
    $('#event-dialog-status').textContent = available === 0 ? 'Los lugares de esta actividad ya están completos en la muestra.' : '';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }
  function render(filter = 'Todas') {
    $('#events').replaceChildren();
    events.filter(event => filter === 'Todas' || event.category === filter).forEach(event => {
      const article = make('article', 'event-card'), art = make('div', `event-art ${event.tone}`); art.setAttribute('aria-hidden', 'true');
      const body = make('div', 'event-body'); body.append(make('p', 'small muted', event.category), make('h3', '', event.title), make('p', '', `${event.day} · ${event.time}`), make('p', 'muted', `${event.capacity} lugares de ejemplo`));
      const button = make('button', 'action', 'Explorar actividad'); button.type = 'button'; button.setAttribute('aria-label', `Explorar ${event.title}`);
      button.addEventListener('click', () => openEvent(event, button)); body.append(button); article.append(art, body); $('#events').append(article);
    });
  }
  $$('[data-event-filter]').forEach(button => button.addEventListener('click', () => { activate(button, '[data-event-filter]'); render(button.dataset.eventFilter); message('#event-status', `${$('#events').children.length} actividades en esta selección.`); }));
  $('#close-event').addEventListener('click', () => { if (typeof dialog.close === 'function') dialog.close(); else { dialog.removeAttribute('open'); returnFocus?.focus(); } });
  dialog.addEventListener('close', () => returnFocus?.focus());
  $('#event-join').addEventListener('click', () => {
    const count = Number($('#event-places').value), used = registrations.get(selected.id) || 0;
    if (!Number.isInteger(count) || count < 1 || used + count > selected.capacity) { $('#event-dialog-status').textContent = `Elegí entre 1 y ${selected.capacity - used} lugares disponibles de ejemplo.`; return; }
    registrations.set(selected.id, used + count);
    $('#event-dialog-status').textContent = `Inscripción simulada para ${count} ${count === 1 ? 'participante' : 'participantes'}. Se conserva en esta pestaña y no se envía al club.`;
    $('#event-dialog-when').textContent = `${selected.day} · ${selected.time} · quedan ${selected.capacity - used - count} lugares de ejemplo`;
    $('#event-join').disabled = selected.capacity - used - count === 0;
  });
  render();
}

function reservations() {
  let reservations = initialReservations.map(item => ({ ...item }));
  function renderSchedule() {
    const date = $('#reservation-date').value, space = $('#reservation-space').value;
    $('#schedule-date').textContent = `${space} · ${date ? date.split('-').reverse().join('/') : 'Elegí una fecha'}`;
    const list = reservations.filter(item => item.date === date && item.space === space).sort((a, b) => a.start.localeCompare(b.start));
    $('#schedule').replaceChildren();
    if (!list.length) $('#schedule').append(make('li', 'empty', 'No hay reservas de ejemplo para este espacio y fecha.'));
    list.forEach(item => {
      const li = make('li', 'schedule-item'); li.append(make('strong', '', `${item.start} a ${item.end}`), make('p', '', item.name)); $('#schedule').append(li);
    });
  }
  $('#reservation-date').addEventListener('change', renderSchedule); $('#reservation-space').addEventListener('change', renderSchedule);
  $('#reservation-form').addEventListener('submit', event => {
    event.preventDefault();
    const item = { space: $('#reservation-space').value, date: $('#reservation-date').value, start: $('#reservation-start').value, end: $('#reservation-end').value, name: $('#reservation-name').value.trim() };
    const error = reservationError(item, reservations);
    if (error) { message('#reservation-status', error, true); return; }
    const added = { id: reservations.length + 1, ...item }; reservations = [...reservations, added]; renderSchedule();
    $('#reservation-result').textContent = JSON.stringify({ ...added, simulated: true }, null, 2);
    message('#reservation-status', 'Reserva simulada agregada. Podés verla en la agenda de esta pestaña.');
  });
  renderSchedule();
}

function interfaces() {
  const state = { theme: 'claro', accent: '#3e2f6f', layout: 'amplio' }; let clicks = 0;
  function render() {
    $('#component-preview').dataset.theme = state.theme;
    $('#component-preview').dataset.layout = state.layout;
    $('#component-preview').style.setProperty('--preview-accent', state.accent);
    $('#component-title').textContent = $('#preview-title').value.trim() || 'Un título para explorar.';
    $('#component-config').textContent = JSON.stringify({ ...state, title: $('#component-title').textContent }, null, 2);
  }
  $$('[data-theme-option]').forEach(button => button.addEventListener('click', () => { state.theme = button.dataset.themeOption; activate(button, '[data-theme-option]'); render(); }));
  $$('[data-accent]').forEach(button => button.addEventListener('click', () => { state.accent = button.dataset.accent; activate(button, '[data-accent]'); render(); }));
  $('#preview-title').addEventListener('input', render);
  $('#preview-density').addEventListener('change', () => { state.layout = $('#preview-density').value; render(); });
  $('#component-action').addEventListener('click', () => { clicks++; message('#component-status', `Interacción de ejemplo ${clicks}: el componente respondió.`); });
  render();
}

function data() {
  function run() {
    const id = $('#query-select').value, rows = queryResult(id);
    $('#query-code').textContent = queries[id].sql;
    renderTable($('#query-result'), rows, 'Resultado de la consulta');
    message('#query-status', `${rows.length} ${rows.length === 1 ? 'fila en el resultado' : 'filas en el resultado'}. Datos ficticios.`);
  }
  $('#run-query').addEventListener('click', run);
  $('#query-select').addEventListener('change', () => { $('#query-code').textContent = queries[$('#query-select').value].sql; });
  renderTable($('#people-table'), people, 'personas'); renderTable($('#experience-table'), experiences, 'experiencias'); run();
}

function academic() {
  function render() {
    const rows = filterSubjects($('#subject-search').value.trim(), $('#subject-state').value);
    renderTable($('#subjects-table'), rows.map(item => ({ materia: item.nombre, día: item.dia, horario: item.horario, estado: item.estado, nota: item.nota ?? 'En curso' })), 'Cursada ficticia · materias y horarios');
    $('#subject-cards').replaceChildren();
    rows.forEach(item => {
      const card = make('article', 'subject-card'); card.append(make('h3', '', item.nombre), make('p', '', `${item.dia} · ${item.horario}`), make('p', '', `${item.estado} · avance de ejemplo ${item.avance}%`));
      const track = make('div', 'progress-track'), fill = make('div', 'progress-fill'); fill.style.width = `${item.avance}%`; track.setAttribute('aria-hidden', 'true'); track.append(fill); card.append(track); $('#subject-cards').append(card);
    });
    message('#subject-status', `${rows.length} ${rows.length === 1 ? 'materia encontrada' : 'materias encontradas'} en los datos de ejemplo.`);
  }
  $('#subject-search').addEventListener('input', render); $('#subject-state').addEventListener('change', render); render();
}

const mounts = { gallery, tienda: store, aula: classroom, club, reservas: reservations, interfaces, datos: data, facultad: academic };
mounts[document.body.dataset.demo]?.();
$$('[data-js]').forEach(element => { element.hidden = false; });
