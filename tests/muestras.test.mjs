import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { products, addToCart, cartTotal, reservationError, initialReservations, lessonProgress, queryResult, filterSubjects } from '../muestras/assets/core.mjs';
test('Carrito: agrupa variantes, calcula totales y respeta el stock',()=>{
  let cart=addToCart([],'remera','S'); cart=addToCart(cart,'remera','S'); cart=addToCart(cart,'remera','M');
  assert.equal(cart.length,2); assert.equal(cart[0].quantity,2); assert.equal(cartTotal(cart),36000);
  const before=JSON.stringify(cart), full=addToCart(cart,'remera','L'); assert.equal(JSON.stringify(cart),before);
  assert.throws(()=>addToCart(full,'remera','L'),/stock/); assert.throws(()=>addToCart([],'remera','XL'),/talle/);
  assert.throws(()=>addToCart([],'no-existe'),/no existe/); assert.equal(cartTotal([]),0);
});
test('Reservas: fechas reales, horarios válidos e intervalos contiguos',()=>{
  const item={space:'Sala Norte',date:'2026-12-05',start:'11:00',end:'12:00',name:'Ejemplo'};
  assert.equal(reservationError(item,initialReservations),'');
  assert.match(reservationError({...item,start:'10:30'},initialReservations),/superpone/);
  assert.equal(reservationError({...item,space:'Estudio Sur',start:'10:30'},initialReservations),'');
  assert.match(reservationError({...item,date:'2026-02-30'},[]),/fecha/);
  assert.match(reservationError({...item,start:'24:00',end:'25:00'},[]),/horarios/);
  assert.match(reservationError({...item,start:'07:00'},[]),/08:00/);
  assert.match(reservationError({...item,start:'12:00',end:'11:00'},[]),/posterior/);
  assert.match(reservationError({...item,name:' '},[]),/nombre/);
  assert.match(reservationError({...item,space:'No existe'},[]),/espacio/);
});
test('Avance y filtros académicos distinguen los estados y evitan duplicados',()=>{
  assert.equal(lessonProgress(['comenzar','comenzar','no-existe']),25);
  assert.equal(lessonProgress(['comenzar','estructura','diseno','practica']),100);
  assert.equal(filterSubjects('','Aprobada').length,2); assert.equal(filterSubjects('PROGRAMACIÓN').length,1); assert.equal(filterSubjects('no existe').length,0);
});
test('Consultas: conserva uniones, agrupaciones y valores agregados',()=>{
  assert.equal(queryResult('personas').length,4);
  assert.deepEqual(queryResult('diseno').map(row=>row.nombre),['Ana','Clara']);
  assert.equal(queryResult('unir')[1].proyecto,'Agenda de espacios');
  assert.deepEqual(queryResult('agrupar'),[{area:'Desarrollo',cantidad:2},{area:'Diseño',cantidad:2}]);
  assert.equal(queryResult('promedio')[0].promedio_meses,7.5); assert.throws(()=>queryResult('DROP TABLE'),/Elegí/);
});
async function app(slug){
  const file=slug==='gallery'?'muestras/index.html':`muestras/${slug}/index.html`;
  const {document,window}=parseHTML(readFileSync(file,'utf8')); window.HTMLElement.prototype.focus=function(){};
  for(const option of document.querySelectorAll('option')) if(!option.hasAttribute('value')) option.setAttribute('value',option.textContent);
  for(const select of document.querySelectorAll('select')) if(!select.querySelector('option[selected]')) select.querySelector('option')?.setAttribute('selected','');
  const dialog=document.querySelector('dialog');
  if(dialog){dialog.showModal=function(){this.open=true;this.setAttribute('open','');};dialog.close=function(){this.open=false;this.removeAttribute('open');this.dispatchEvent(new window.Event('close'));};}
  globalThis.document=document;
  await import(`../muestras/assets/app.mjs?test=${slug}-${Date.now()}-${Math.random()}`);
  const click=selector=>{const element=document.querySelector(selector);assert(element,selector);element.dispatchEvent(new window.Event('click',{bubbles:true}));return element;};
  const input=(selector,value,event='input')=>{const element=document.querySelector(selector);if(element.tagName==='SELECT'){for(const option of element.querySelectorAll('option')){if(option.value===value)option.setAttribute('selected','');else option.removeAttribute('selected');}}else element.value=value;element.dispatchEvent(new window.Event(event,{bubbles:true}));};
  return {document,window,click,input};
}
test('La galería filtra las muestras y anuncia los resultados',async()=>{
  const a=await app('gallery');a.click('[data-lab-filter="educacion"]');assert.equal([...a.document.querySelectorAll('.lab-card')].filter(card=>!card.hidden).length,2);
  assert.match(a.document.getElementById('gallery-count').textContent,/2 muestras/);a.click('[data-lab-filter="all"]');assert.equal([...a.document.querySelectorAll('.lab-card')].filter(card=>!card.hidden).length,7);
});
test('La tienda permite buscar, agregar, quitar y simular un pedido',async()=>{
  const a=await app('tienda');assert.equal(a.document.querySelectorAll('.product-card').length,products.length);
  a.click('[aria-label="Agregar Cuaderno de ideas"]');assert.match(a.document.getElementById('cart-total').textContent,/6[.]500/);
  a.click('#order-demo');assert.match(a.document.getElementById('store-status').textContent,/Pedido simulado/);
  a.input('#product-search','no existe');assert.equal(a.document.querySelectorAll('.product-card').length,0);
  a.click('#cart button');assert.equal(a.document.getElementById('order-demo').disabled,true);
});
test('El aula permite completar, retomar y responder una actividad',async()=>{
  const a=await app('aula');a.click('#complete-lesson');assert.equal(a.document.getElementById('course-progress').getAttribute('aria-valuenow'),'25');
  a.click('#complete-lesson');assert.equal(a.document.getElementById('course-progress').getAttribute('aria-valuenow'),'0');
  a.click('[data-lesson="practica"]');assert.match(a.document.getElementById('lesson-title').textContent,/Probá/);assert.equal(a.document.querySelectorAll('input[type="radio"]').length,3);
});
test('El club rechaza exceder cupos y permite cerrar el detalle',async()=>{
  const a=await app('club');a.click('[aria-label="Explorar Ideas al aire libre"]');assert.equal(a.document.getElementById('event-dialog').open,true);
  a.input('#event-places','9');a.click('#event-join');assert.match(a.document.getElementById('event-dialog-status').textContent,/Elegí/);
  a.input('#event-places','8');a.click('#event-join');assert.match(a.document.getElementById('event-dialog-status').textContent,/Inscripción simulada/);assert.equal(a.document.getElementById('event-join').disabled,true);
  a.click('#close-event');assert.equal(a.document.getElementById('event-dialog').open,false);
});
test('La agenda rechaza superposiciones y acepta una reserva contigua',async()=>{
  const a=await app('reservas');a.input('#reservation-start','10:30');a.document.getElementById('reservation-form').dispatchEvent(new a.window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(a.document.getElementById('reservation-status').textContent,/superpone/);
  a.input('#reservation-start','11:00');a.document.getElementById('reservation-form').dispatchEvent(new a.window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(a.document.getElementById('reservation-status').textContent,/agregada/);assert.equal(a.document.querySelectorAll('.schedule-item').length,2);
});
test('El componente cambia de tema y trata los títulos editados como texto',async()=>{
  const a=await app('interfaces');a.click('[data-theme-option="oscuro"]');assert.equal(a.document.getElementById('component-preview').dataset.theme,'oscuro');
  a.input('#preview-title','<img src=x onerror=alert(1)>');assert.equal(a.document.querySelectorAll('#component-title img').length,0);assert.match(a.document.getElementById('component-title').textContent,/<img/);
  a.click('#component-action');assert.match(a.document.getElementById('component-status').textContent,/respondió/);
});
test('SQL y el panel académico muestran resultados y estados vacíos accesibles',async()=>{
  const a=await app('datos');a.input('#query-select','promedio','change');a.click('#run-query');assert.match(a.document.getElementById('query-result').textContent,/7.5/);
  const b=await app('facultad');b.input('#subject-search','no existe');assert.match(b.document.getElementById('subjects-table').textContent,/No hay resultados/);assert.equal(b.document.querySelectorAll('.subject-card').length,0);
});
