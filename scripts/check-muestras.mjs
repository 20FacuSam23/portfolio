import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { parse, walk } from 'css-tree';
const root = process.cwd();
const pages = ['muestras/index.html', ...readdirSync('muestras', { withFileTypes: true }).filter(entry => entry.isDirectory() && entry.name !== 'assets').map(entry => `muestras/${entry.name}/index.html`)];
const titles = new Set(); let references = 0;
function checkDemoPrivacy(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) { checkDemoPrivacy(filename); continue; }
    if (!/\.(html|mjs|js|json|sql|svg)$/.test(entry.name)) continue;
    const source = readFileSync(filename, 'utf8');
    assert(!/samela/i.test(source), `${filename}: identidad personal en una muestra`);
    assert(!/(?:mailto:|tel:|wa\.me\/|api\.whatsapp\.com|instagram\.com|linkedin\.com)/i.test(source), `${filename}: contacto operativo en una muestra`);
    for (const email of source.matchAll(/[\w.+-]+@([\w.-]+\.[a-z]{2,})/gi)) {
      assert(/^(?:example\.(?:com|net|org)|[\w.-]+\.(?:invalid|test))$/i.test(email[1]), `${filename}: el correo debe ser de ejemplo`);
    }
  }
}
checkDemoPrivacy('muestras');
function localReference(base, reference) {
  if (/^(https?:|mailto:|data:|tel:)/.test(reference)) return;
  const clean = reference.split(/[?#]/)[0]; if (!clean) return;
  assert(existsSync(path.resolve(base,decodeURIComponent(clean))), `Referencia inexistente: ${reference} desde ${base}`); references++;
}
for (const file of pages) {
  const source = readFileSync(file,'utf8'), { document } = parseHTML(source), base = path.dirname(path.join(root,file));
  assert.equal(document.documentElement.lang,'es');
  assert.equal(document.querySelectorAll('main').length,1,`${file}: un contenido principal`);
  assert.equal(document.querySelectorAll('h1').length,1,`${file}: un h1`);
  assert(!titles.has(document.title),`${file}: título duplicado`); titles.add(document.title);
  const policy = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;
  assert(policy?.includes("connect-src 'none'") && policy.includes("form-action 'none'"),`${file}: acciones locales`);
  assert(!/<iframe|type=["']password|https:\/\/datalisting\.info/i.test(source),`${file}: sin accesos reales`);
  const ids=[...document.querySelectorAll('[id]')].map(element=>element.id);
  assert.equal(ids.length,new Set(ids).size,`${file}: IDs únicos`);
  for (const element of document.querySelectorAll('[aria-labelledby],[aria-controls]')) for (const attr of ['aria-labelledby','aria-controls']) for (const id of (element.getAttribute(attr)||'').split(/\s+/).filter(Boolean)) assert(document.getElementById(id),`${file}: referencia ARIA ${id}`);
  for (const element of document.querySelectorAll('a[href]')) {
    const href=element.getAttribute('href'); assert(href.trim() && href!=='#');
    if (href.startsWith('#')) assert(document.getElementById(href.slice(1)),`${file}: ancla ${href}`); else localReference(base,href);
  }
  for (const element of document.querySelectorAll('[src],link[rel="stylesheet"],link[rel="icon"]')) localReference(base,element.getAttribute('src')||element.getAttribute('href'));
  for (const image of document.querySelectorAll('img')) assert(image.hasAttribute('alt')&&image.hasAttribute('width')&&image.hasAttribute('height'));
  for (const input of document.querySelectorAll('input,select')) assert(input.getAttribute('aria-label')||(input.id&&document.querySelector(`label[for="${input.id}"]`)),`${file}: control sin etiqueta`);
  for (const button of document.querySelectorAll('button')) assert(button.textContent.trim()||button.getAttribute('aria-label'));
}
const ast=parse(readFileSync('muestras/assets/lab.css','utf8'),{onParseError(error){throw error;}});
walk(ast,node=>{if(node.type==='Url')localReference(path.join(root,'muestras/assets'),node.value);});
for (const file of ['muestras/assets/app.mjs','muestras/assets/core.mjs']) assert(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|document\.cookie/.test(readFileSync(file,'utf8')),`${file}: sin conexiones ni sesiones`);
for (const file of ['index.html','reel-preview.html']) {
  const source=readFileSync(file,'utf8'); assert(!source.includes('datalisting-aula/')&&!source.includes('datalisting-tienda/'),`${file}: enlaces retirados`); assert(!source.includes('portal-privacy-consent.js'),`${file}: sin telemetría`);
}
console.log(`${pages.length} páginas del laboratorio, CSP, etiquetas y ${references} referencias comprobadas.`);
