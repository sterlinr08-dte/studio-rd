/* STUDIO · Lista web (21-dic-2026)
 * Pedido del dueño: «vamos con la página web y catálogo al por mayor» → una sola lista de artículos para las dos páginas.
 * Aquí se cambia el precio y la disponibilidad de cada artículo; tienda.html y mayoristas.html leen lo mismo
 * (tienda_mayoristas_items, migración 57). No toca Inventario, ventas ni existencias del POS.
 * Solo administrador y gerente: trae los precios al por mayor. El servidor lo vuelve a comprobar.
 */
(function () {
  'use strict';
  if (window.nxListaWeb) return;
  function api() { try { return (typeof API !== 'undefined') ? API : window.API; } catch (e) { return window.API; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function toast(t, m, s) { try { window.toast && window.toast(t, m, s); } catch (e) {} }
  const num = v => v == null || v === '' ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  // Mismo lector de montos de todo el POS: «18.500» y «18,500» son dieciocho mil quinientos.
  const leer = t => /\d/.test(t) ? window.nxMoney.parse(t) : null;
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ERR = { SOLO_ADMIN_GERENTE: 'Solo el administrador o el gerente pueden cambiar la lista', PRECIO_MAYOR_INVALIDO: 'Falta un precio al por mayor', PRECIO_WEB_INVALIDO: 'Hay un precio web que no es válido', WEB_MENOR_QUE_MAYOR: 'Un precio web quedó más bajo que el precio al por mayor', ARTICULO_NO_EXISTE: 'Un artículo ya no está en la lista. Vuelve a cargarla.' };
  const FILTROS = [['todos', 'Todos'], ['web', 'En la web'], ['mayor', 'Al por mayor'], ['no', 'No disponibles']];
  const ETIQ = [['', 'Sin etiqueta'], ['camino', 'En camino'], ['ultima', 'Última unidad'], ['unico', 'Único en el país']];
  const CAMPOS = ['web', 'mayor', 'disp_web', 'disp_mayor', 'estado'];

  let L = null, estado = 'cargando', guardando = false, falla = '', filtro = 'todos', busca = '';
  const cambios = new Map(), abiertos = new Set();   // id → copia editada
  const orig = id => L.find(x => x.id === id);
  const val = x => cambios.get(x.id) || x;

  // Lo que se verá en la página web, con las mismas reglas de tienda.html.
  function seVe(x) {
    if (x.disp_web) return x.web ? 'RD$ ' + num(x.web) + (x.estado === 'ultima' ? ' · Última unidad' : x.estado === 'unico' ? ' · Único en el país' : '') : 'Disponible, sin precio';
    return x.estado === 'camino' ? 'En camino' : 'Agotado';
  }
  // Pone cada error en su artículo para no perder lo demás.
  function error(x) {
    if (!x.mayor) return 'Escribe el precio al por mayor';
    if (x.web != null && x.web <= 0) return 'El precio web debe ser mayor que cero';
    if (x.web != null && x.web < x.mayor) return 'El precio web es más bajo que el precio al por mayor';
    return '';
  }
  function visibles() {
    const q = norm(busca);
    return L.filter(o => { const x = val(o); return (!q || norm(x.nombre + ' ' + (x.detalle || '')).includes(q)) && (filtro === 'todos' || (filtro === 'web' && x.disp_web) || (filtro === 'mayor' && x.disp_mayor) || (filtro === 'no' && !x.disp_web && !x.disp_mayor)); });
  }
  const casilla = (x, k, t) => '<label class="nxLwCas"><input type="checkbox" data-lw="' + k + '"' + (x[k] ? ' checked' : '') + '><span class="nxLwSw" aria-hidden="true"></span>' + t + '</label>';
  function fila(o) {
    const x = val(o), e = cambios.has(o.id) ? error(x) : '', id = 'nxLw' + o.id;
    return '<div class="nxLwF' + (abiertos.has(o.id) ? ' abierta' : '') + (cambios.has(o.id) ? ' cambiada' : '') + '" data-id="' + o.id + '">'
      + '<button type="button" class="nxLwRes" aria-expanded="' + abiertos.has(o.id) + '" aria-controls="' + id + '"><span class="nxLwFoto">' + (x.foto ? '<img src="' + esc(x.foto) + '" alt="" loading="lazy">' : '') + '</span>'
      + '<span class="nxLwNom"><b>' + esc(x.nombre) + '</b><small data-ve>' + esc('Web: ' + seVe(x)) + '</small></span><i class="ti ti-chevron-down" aria-hidden="true"></i></button>'
      + '<div class="nxLwEd" id="' + id + '">'
      + '<label class="nxLwC">Precio web<input type="text" inputmode="decimal" autocomplete="off" data-nx-money="entero" data-lw="web" value="' + num(x.web) + '" placeholder="Sin precio"></label>'
      + '<label class="nxLwC">Precio al por mayor<input type="text" inputmode="decimal" autocomplete="off" data-nx-money="entero" data-lw="mayor" value="' + num(x.mayor) + '"></label>'
      + '<label class="nxLwC">Etiqueta<select data-lw="estado">' + ETIQ.map(z => '<option value="' + z[0] + '"' + ((x.estado || '') === z[0] ? ' selected' : '') + '>' + z[1] + '</option>').join('') + '</select></label>'
      + '<div class="nxLwCs">' + casilla(x, 'disp_web', 'Disponible en la web') + casilla(x, 'disp_mayor', 'Disponible al por mayor') + '</div>'
      + '<p class="nxLwErr" role="alert">' + esc(e) + '</p></div></div>';
  }
  function listaHTML() {
    const v = visibles(); if (!v.length) return '<p class="nxLwNada">Ningún artículo con ese filtro.</p>';
    let g = null; return v.map(o => (o.grupo !== g ? '<div class="nxLwG" role="heading" aria-level="2">' + esc(g = o.grupo) + '</div>' : '') + fila(o)).join('');
  }
  function barraHTML() {
    const n = cambios.size;
    // El error va en la barra: el aviso flotante tapaba «Guardar» en el teléfono.
    return '<span role="status">' + (falla ? esc(falla) : n + (n === 1 ? ' artículo cambiado' : ' artículos cambiados')) + '</span><button type="button" class="nxLwDes" data-lw-des' + (guardando ? ' disabled' : '') + '>Descartar</button>'
      + '<button type="button" class="nxLwGuardar" data-lw-guardar' + (guardando ? ' disabled' : '') + '>' + (guardando ? 'Guardando…' : 'Guardar') + '</button>';
  }
  function cuerpo() {
    if (estado === 'cargando') return '<p class="nxLwNada">Cargando la lista…</p>';
    if (estado === 'error') return '<p class="nxLwNada">No se pudo cargar la lista. <button type="button" class="nxLwDes" data-lw-reintentar>Reintentar</button></p>';
    return '<div class="nxLwTop"><input type="search" class="nxLwBus" placeholder="Buscar artículo" aria-label="Buscar artículo" value="' + esc(busca) + '">'
      + '<div class="nxLwFil" role="group" aria-label="Filtrar">' + FILTROS.map(f => '<button type="button" data-lw-fil="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + '</button>').join('') + '</div></div>'
      + '<div class="nxLwLista">' + listaHTML() + '</div><div class="nxLwBarra"' + (cambios.size ? '' : ' hidden') + '>' + barraHTML() + '</div>';
  }
  function render() {
    css();
    return '<div class="nxLw"><p class="nxLwSub">Lo que guardes aquí sale en la <a href="tienda.html" target="_blank" rel="noopener">página web</a> y en el catálogo al por mayor.</p><div class="nxLwBody">' + cuerpo() + '</div></div>';
  }
  const caja = () => document.querySelector('#v-pos .nxLw');
  function pintar() { const c = caja(); if (c) c.querySelector('.nxLwBody').innerHTML = cuerpo(); }
  function pintarLista() { const c = caja(), l = c && c.querySelector('.nxLwLista'); if (l) l.innerHTML = listaHTML(); }
  function pintarBarra() { const c = caja(), b = c && c.querySelector('.nxLwBarra'); if (b) { b.hidden = !cambios.size; b.innerHTML = barraHTML(); } }

  async function cargar() {
    if (guardando) return;
    if (!L) { estado = 'cargando'; pintar(); }
    try { const r = await api().post('rpc/tienda_lista_ver', {}); if (!Array.isArray(r)) throw new Error('sin lista'); L = r; estado = 'lista'; for (const id of [...cambios.keys()]) if (!orig(id)) cambios.delete(id); }
    catch (e) { if (L) { toast('err', 'No se pudo actualizar la lista'); return; } estado = 'error'; }
    pintar();
  }
  function editar(id, k, v) {
    const o = orig(id), x = Object.assign({}, val(o)); x[k] = v;
    CAMPOS.every(c => (x[c] == null ? '' : x[c]) === (o[c] == null ? '' : o[c])) ? cambios.delete(id) : cambios.set(id, x);
    const f = caja().querySelector('.nxLwF[data-id="' + id + '"]');
    f.classList.toggle('cambiada', cambios.has(id)); f.querySelector('[data-ve]').textContent = 'Web: ' + seVe(x); f.querySelector('.nxLwErr').textContent = error(x);
    falla = ''; pintarBarra();
  }
  async function guardar() {
    if (guardando || !cambios.size) return;
    const malo = [...cambios.values()].find(error);
    if (malo) { filtro = 'todos'; busca = ''; abiertos.add(malo.id); falla = 'Corrige ' + malo.nombre; pintar(); const f = caja().querySelector('.nxLwF[data-id="' + malo.id + '"]'); f.scrollIntoView({ block: 'center' }); return; }
    const envio = [...cambios.values()].map(x => ({ id: x.id, mayor: x.mayor, web: x.web, disp_mayor: x.disp_mayor, disp_web: x.disp_web, estado: x.estado || null }));
    const c = caja(); guardando = true; falla = ''; pintarBarra(); if (c) c.querySelector('.nxLwLista').inert = true;
    try {
      const n = await api().post('rpc/tienda_lista_guardar', { p_cambios: envio });
      if (Number(n) !== envio.length) throw new Error('respuesta inesperada');
      cambios.clear(); abiertos.clear(); guardando = false;
      toast('ok', 'Lista guardada', n === 1 ? '1 artículo actualizado' : n + ' artículos actualizados');
      try { window.logAudit && window.logAudit('LISTA_WEB', n + ' artículo(s): ' + envio.map(e => orig(e.id).nombre).join(', ').slice(0, 300), 'POS'); } catch (e) {}
      await cargar();
    } catch (e) { const m = String((e && e.message) || e), k = Object.keys(ERR).find(z => m.includes(z)); falla = 'No se guardó. ' + (k ? ERR[k] : 'Revisa la conexión.'); }
    guardando = false; pintarBarra(); const d = caja(); if (d && d.querySelector('.nxLwLista')) d.querySelector('.nxLwLista').inert = false;
  }
  const idDe = el => Number(el.closest('.nxLwF').dataset.id);
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('.nxLw')) return;
    const r = e.target.closest('.nxLwRes'), f = e.target.closest('[data-lw-fil]');
    if (r) { const id = idDe(r), a = !abiertos.has(id); a ? abiertos.add(id) : abiertos.delete(id); r.setAttribute('aria-expanded', String(a)); r.closest('.nxLwF').classList.toggle('abierta', a); }
    else if (f) { filtro = f.dataset.lwFil; f.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === f))); pintarLista(); }
    else if (e.target.closest('[data-lw-guardar]')) guardar();
    else if (e.target.closest('[data-lw-des]')) { cambios.clear(); falla = ''; pintar(); }
    else if (e.target.closest('[data-lw-reintentar]')) cargar();
  });
  document.addEventListener('input', e => {
    const t = e.target; if (!t.closest || !t.closest('.nxLw')) return;
    if (t.classList.contains('nxLwBus')) { busca = t.value; pintarLista(); return; }
    const k = t.dataset.lw; if (k === 'web' || k === 'mayor') editar(idDe(t), k, leer(t.value));
  });
  document.addEventListener('change', e => {
    const t = e.target, k = t.dataset && t.dataset.lw; if (!k || !t.closest('.nxLw')) return;
    if (t.type === 'checkbox') editar(idDe(t), k, t.checked); else if (k === 'estado') editar(idDe(t), k, t.value || null); else t.value = num(leer(t.value));
  });
  addEventListener('beforeunload', e => { if (cambios.size) e.preventDefault(); });

  function css() {
    if (document.getElementById('nxLwCSS')) return;
    const st = document.createElement('style'); st.id = 'nxLwCSS'; const P = 'html.nx-studio #v-pos .nxLw ';
    st.textContent = `
.nxLw{--l:var(--studio-line,rgba(90,72,20,.18));--t:var(--studio-ink,#111);--s:var(--studio-steel,#5b5951);--o:var(--studio-gold-dark,#806515);color:var(--t);padding-bottom:110px;min-width:0}
.nxLwSub{margin:0 0 14px;font-size:14px;color:var(--s)}.nxLwSub a{color:var(--o);text-decoration:underline;text-underline-offset:3px;padding:12px 0}
.nxLwTop{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px}
${P}.nxLwBus{flex:1 1 260px;height:48px;font-size:16px;padding:0 14px;border:1px solid var(--l);border-radius:12px;background:#fff;color:var(--t);min-width:0}
.nxLwFil{display:flex;gap:6px;flex-wrap:wrap}
${P}.nxLwFil button{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--l);background:#fff;color:var(--s);font-size:14px;font-weight:500;cursor:pointer}
${P}.nxLwFil button[aria-pressed="true"]{background:#111;border-color:#111;color:#fff}
.nxLwG{font-size:15px;font-weight:600;margin:20px 2px 8px}
.nxLwF{background:#fff;border:1px solid var(--l);border-radius:14px;margin-bottom:8px;min-width:0}
.nxLwF.cambiada{border-color:var(--studio-gold,#c9a227)}
${P}.nxLwRes{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 12px;border:0;background:none;text-align:left;color:var(--t);cursor:pointer;border-radius:14px}
.nxLwFoto{flex:none;width:48px;height:48px;border-radius:10px;background:#f3f1ea;display:grid;place-items:center;overflow:hidden}.nxLwFoto img{max-width:100%;max-height:100%;object-fit:contain}
.nxLwNom{flex:1;min-width:0}.nxLwNom b{display:block;font-size:15px;font-weight:600;line-height:1.3}.nxLwNom small{display:block;font-size:13px;color:var(--s);margin-top:2px;font-variant-numeric:tabular-nums}
.nxLwRes i{font-size:20px;color:var(--s);transition:transform .2s ease}.nxLwF.abierta .nxLwRes i{transform:rotate(180deg)}
.nxLwEd{display:none;grid-template-columns:1fr 1fr;gap:12px;padding:4px 12px 14px;align-items:end}.nxLwF.abierta .nxLwEd{display:grid}
.nxLwC{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:500;color:var(--s);min-width:0}.nxLwC:nth-of-type(3){grid-column:1/-1}
${P}.nxLwC input,${P}.nxLwC select{width:100%;height:48px;font-size:16px;padding:0 12px;border:1px solid var(--l);border-radius:10px;background:#fff;color:var(--t);font-variant-numeric:tabular-nums;min-width:0;margin:0}
.nxLwCs{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:0 22px}
.nxLwCas{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-size:14px;color:var(--t);cursor:pointer;position:relative;margin:0}
.nxLw .nxLwCas input{position:absolute;opacity:0;width:44px;height:44px;margin:0}
.nxLwSw{flex:none;width:44px;height:26px;border-radius:99px;background:#cfcabd;position:relative;transition:background .2s ease}.nxLwSw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s ease}
.nxLwCas input:checked+.nxLwSw{background:#15803d}.nxLwCas input:checked+.nxLwSw:after{transform:translateX(18px)}
.nxLwErr{grid-column:1/-1;margin:0;font-size:13px;color:#b91c1c}.nxLwErr:empty{display:none}
.nxLwBarra{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;background:#111;color:#fff;border-radius:16px;box-shadow:0 12px 30px -10px rgba(0,0,0,.5);font-size:14px}
.nxLwBarra[hidden]{display:none}.nxLwBarra span{flex:1;min-width:0;line-height:1.25}
${P}.nxLwDes{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--l);background:none;color:inherit;font-size:14px;font-weight:500;cursor:pointer}${P}.nxLwBarra .nxLwDes{border-color:transparent;color:#fff}
${P}.nxLwGuardar{min-height:54px;padding:0 22px;border:0;border-radius:12px;background:var(--studio-gold,#c9a227);color:#111;font-size:16px;font-weight:600;cursor:pointer}
${P}button:disabled{opacity:.6;cursor:default}
.nxLw :is(button,input,select,a):focus-visible,.nxLwCas input:focus-visible+.nxLwSw{outline:2px solid var(--studio-gold,#c9a227);outline-offset:2px}
.nxLwNada{padding:28px 0;font-size:15px;color:var(--s)}
@media(min-width:1100px){.nxLwBarra{left:auto;right:28px;min-width:440px}}
@media(prefers-reduced-motion:reduce){.nxLwRes i,.nxLwSw,.nxLwSw:after{transition:none}}
`;
    document.head.appendChild(st);
  }
  window.nxListaWeb = { render: render, entrar: cargar };
  try { if (document.querySelector('#v-pos .nxLwEspera')) { window.nxPosCtx.renderPOS(); cargar(); } } catch (e) {}
})();
