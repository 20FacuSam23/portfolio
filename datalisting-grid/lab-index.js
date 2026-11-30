/* Índice de las maquetas técnicas públicas. */
(() => {
  'use strict';
  if (window.__facuLabNavigationLoaded) return;
  window.__facuLabNavigationLoaded = true;
  if (!['20facusam23.github.io','localhost','127.0.0.1'].includes(location.hostname)) return;
  const base = 'https://20facusam23.github.io/portfolio/';
  const demos = [['tienda','Tienda'],['aula','Aula'],['club','Club'],['reservas','Reservas'],['interfaces','Interfaces'],['datos','Datos y SQL'],['facultad','Panel académico']];
  function node(tag, text) { const element = document.createElement(tag); if (text) element.textContent = text; return element; }
  function render() {
    if (document.getElementById('datalisting-grid') || location.pathname.includes('/muestras/')) return;
    const root = node('section'); root.id = 'datalisting-grid'; root.setAttribute('aria-label', 'Explorar muestras técnicas');
    const style = node('style');
    style.textContent = '#datalisting-grid{padding:32px 24px;background:#17151e;color:#f3edf9;font:16px/1.6 system-ui,sans-serif;border-top:1px solid #514459}#datalisting-grid .lab-index{max-width:1180px;margin:auto}#datalisting-grid h2{font-size:24px;margin:0 0 8px;line-height:1.25}#datalisting-grid p{color:#c5bbd1;margin:0 0 20px}#datalisting-grid nav{display:flex;gap:10px;flex-wrap:wrap}#datalisting-grid a{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid #766383;border-radius:30px;color:#f3edf9;text-decoration:none;font-size:14px}#datalisting-grid a:hover{background:#30243d}#datalisting-grid a:focus-visible{outline:3px solid #d7bfff;outline-offset:4px}#datalisting-grid .lab-all{background:#dbc5f3;color:#291d35;border-color:#dbc5f3}';
    document.head.append(style);
    const inner = node('div'); inner.className = 'lab-index';
    inner.append(node('h2','FacuDev · Laboratorio web'),node('p','Maquetas interactivas para explorar con datos de ejemplo.'));
    const nav = node('nav'); nav.setAttribute('aria-label','Muestras del laboratorio');
    for (const [slug,name] of demos) { const link = node('a',name); link.href = `${base}muestras/${slug}/`; nav.append(link); }
    const all = node('a','Ver todo el laboratorio'); all.href = `${base}muestras/`; all.className = 'lab-all'; nav.append(all);
    inner.append(nav); root.append(inner);
    const footer = [...document.querySelectorAll('footer')].at(-1);
    if (footer) footer.before(root); else document.body.append(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',render,{once:true}); else render();
})();
