// QA de la lista única (21-dic-2026): tienda.html contra la versión publicada y la pantalla «Lista web» del POS.
// Base simulada: nunca toca la real. Los precios al por mayor de aquí son INVENTADOS (el repo es público).
// Uso: git show origin/main:tienda.html > tienda-antes.tmp.html; python3 -m http.server 8790 & ; node docs/qa-web/qa-lista-web.cjs [capturas] [tienda|admin|gerente|vendedor]
const { chromium, base, abrir, ok, fallos } = require('../qa-fin/qa.cjs');
const CAPS = process.argv[2] || null, SOLO = process.argv[3] || '', U = 'http://localhost:8790/';
const W = { 4: 29000, 5: 29000, 6: 29000, 7: 33000, 8: 23000, 9: 24000, 11: 240000, 12: 160000, 13: 14990, 14: 21990, 15: 25000, 16: 34000, 19: 40000, 21: 24000, 22: 5990, 23: 3900, 24: 3900, 25: 3900, 26: 8500, 27: 2800 };
const E = { 1: 'camino', 2: 'camino', 3: 'camino', 7: 'ultima', 11: 'unico', 12: 'unico' };
const N = ['LQ-N9', 'LQ-H8', 'LQ-ZS', 'LQ-M12 Rosa', 'LQ-M12 Blanco', 'LQ-M12 Gris', 'LQ-XGW', 'ILQ-HLD', 'LQ-PP', 'LQ-XBW', 'Motocarga hidráulico 350cc', 'Motocarga 350cc', 'CW Smart TV 43"', 'CW Smart TV 50"', 'CW Smart TV 55"', 'CW Smart TV 65"', 'Aire CW-STUDIO 12,000 BTU', 'Aire CW-STUDIO 18,000 BTU', 'Aire CW-STUDIO 24,000 BTU', 'Nevera CW 8 pies', 'Nevera CW 11 pies', 'Ventilador de techo Cristal 42"', 'Ventilador de techo Madera 42"', 'Ventilador de techo White/Black 42"', 'Ventilador de techo White 42"', 'Smart Lock facial', 'Smart Lock LK014', 'CW Smart TV 32"'];
const F = { 1: 'lq-n9', 2: 'lq-h8', 3: 'lq-zs', 4: 's700-rosa', 5: 's700-blanco', 6: 's700-gris', 7: 'lq-xgw', 8: 'ilq-hld', 9: 'lq-pp', 10: 'lq-xbw' };
const publico = () => N.map((_, i) => ({ id: i + 1, precio: W[i + 1] || null, disponible: !!W[i + 1], estado: E[i + 1] || null }));
const interna = () => N.map((n, i) => { const id = i + 1; return { id, nombre: n, grupo: id <= 10 ? 'Movilidad eléctrica' : id <= 12 ? 'Monta cargas' : id >= 26 && id < 28 ? 'Tecnología' : 'Hogar', detalle: '', foto: F[id] ? 'img/tienda/hd/' + F[id] + '.webp' : null, mayor: 1000 + id, web: W[id] || null, disp_mayor: id % 2 === 0, disp_web: !!W[id], estado: E[id] || null }; }).sort((a, b) => a.grupo < b.grupo ? -1 : a.grupo > b.grupo ? 1 : a.id - b.id);

async function tienda(b, vp, pag, lista, antes) {
  const c = await b.newContext({ viewport: vp, isMobile: vp.width < 500, hasTouch: vp.width < 500, reducedMotion: 'reduce' }), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (antes) await p.addInitScript(antes);
  await p.route(/supabase\.co|wa\.me/, r => /tienda_catalogo_publico/.test(r.request().url()) && lista ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(lista) }) : r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }) : r.abort());
  await p.goto(U + pag, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.pedidoTienda); await p.waitForTimeout(500);
  return { c, p, errs };
}
// Texto, estado y enlaces de cada tarjeta con cada variante elegida.
const foto = p => p.evaluate(() => { const o = [document.getElementById('hero-estado').innerText];
  document.querySelectorAll('.vt').forEach(s => { const bs = [...s.querySelectorAll('.variantes button')]; o.push(s.id + '|inicio|' + s.dataset.k);
    (bs.length ? bs : [null]).forEach(b => { if (b) b.click(); o.push([s.id, b && b.textContent, b && b.className, s.className.replace(/ ?(actual|vista|visible)/g, ''), s.querySelector('[data-badge]').textContent, s.querySelector('[data-precio]').textContent, s.querySelector('.quiero').hidden, s.querySelector('.quiero').href, s.querySelector('.financiar').hidden, !!s.querySelector('.pd-agregar')].join('|')); }); });
  return o; });

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  if (!SOLO || SOLO === 'tienda') for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 860 }]) {
    console.log('\n--- tienda ' + vp.width);
    const a = await tienda(b, vp, 'tienda-antes.tmp.html', null), fa = await foto(a.p);
    for (const [n, l] of [['con la lista', publico()], ['sin respuesta de la lista', null]]) {
      const x = await tienda(b, vp, 'tienda.html', l), fx = await foto(x.p), dif = fa.filter((z, i) => z !== fx[i]);
      ok(fa.length === fx.length && !dif.length, n + ': igual a la publicada (' + fa.length + ' estados)'); dif.slice(0, 4).forEach((z, i) => console.log('   antes', z, '\n   ahora', fx[fa.indexOf(z)]));
      ok(!x.errs.length, 'sin errores ' + x.errs.join()); await x.c.close();
    }
    await a.c.close();
    const cambiada = () => { const l = publico(); Object.assign(l[7], { disponible: false }); Object.assign(l[8], { precio: 25500 }); Object.assign(l[0], { disponible: true, precio: 50000, estado: null }); Object.assign(l[4], { disponible: false }); Object.assign(l[10], { disponible: false, estado: null }); return l; }, l = cambiada();
    // La misma lista llegando tarde o ya guardada tiene que dejar la página igual (el color elegido al abrir puede variar).
    const t1 = await tienda(b, vp, 'tienda.html', l), t2 = await tienda(b, vp, 'tienda.html', null, 'localStorage.setItem("studio_lista_web",' + JSON.stringify(JSON.stringify({ t: Date.now(), l })) + ')');
    const g1 = (await foto(t1.p)).filter(z => !/\|inicio\|/.test(z)), g2 = (await foto(t2.p)).filter(z => !/\|inicio\|/.test(z)); ok(g1.join() === g2.join(), 'llegando tarde o ya guardada: la página queda igual'); g1.forEach((z, i) => { if (z !== g2[i]) console.log('   tarde   ', z, '\n   guardada', g2[i]); }); await t1.c.close(); await t2.c.close();
    const x = await tienda(b, vp, 'tienda.html', l, () => { if (!localStorage.getItem('studio_tienda_pedido')) localStorage.setItem('studio_tienda_pedido', JSON.stringify([['p-lq-hld|-1', 2], ['p-lq-pp|-1', 1]])); });
    const v = await x.p.evaluate(() => ({ hld: document.querySelector('#p-lq-hld').innerText, pp: document.querySelector('#p-lq-pp [data-precio]').textContent, n9: document.querySelector('#p-lq-n9').innerText, hero: document.getElementById('hero-estado').innerText, blanco: document.querySelectorAll('#p-lq-m12 .variantes button')[1].className, mh: document.querySelector('#p-monta-carga-hidraulico-350cc').innerText, total: document.getElementById('pd-total').textContent, env: decodeURIComponent(document.getElementById('pd-enviar').href) }));
    ok(/agotado/i.test(v.hld) && !/23,000/.test(v.hld), 'HLD apagado en la lista: sale agotado y sin precio');
    ok(/25,500/.test(v.pp), 'cambia el precio del PP'); ok(/50,000/.test(v.n9) && !/en camino/i.test(v.n9) && !v.hero.trim(), 'N9 llegó: precio, y la portada ya no dice «En camino»');
    ok(/agot/.test(v.blanco), 'el color agotado se marca'); ok(/agotado/i.test(v.mh) && !/240,000/.test(v.mh), 'monta carga agotado sin precio');
    ok(/25,500/.test(v.total) && !/HLD/.test(v.env), 'el pedido guardado se corrige: ' + v.total);
    // Segunda visita sin conexión con la lista: abre con lo último guardado.
    await x.p.unroute(/supabase\.co|wa\.me/); await x.p.route(/supabase\.co|wa\.me/, r => r.abort()); await x.p.reload({ waitUntil: 'domcontentloaded' }); await x.p.waitForFunction(() => window.pedidoTienda);
    ok(/agotado/i.test(await x.p.innerText('#p-lq-hld')), 'la segunda visita abre con la última lista'); ok(!x.errs.length, 'sin errores'); await x.c.close();
  }
  for (const [w, h] of [[390, 844], [1280, 860]]) for (const rol of ['admin', 'gerente', 'vendedor'].filter(r => !SOLO || SOLO === r)) {
    console.log(`\n--- POS ${w} · ${rol}`);
    const { p, errs } = await abrir(b, w, h, base(rol)); p.setDefaultTimeout(5000); let lista = interna(), env = null, modo = 'ok', visto = 0;
    await p.route(/rpc\/tienda_lista_/, async r => { const g = /guardar/.test(r.request().url()); if (!g) { visto++; return modo === 'cae' ? r.fulfill({ status: 503, body: '{}' }) : r.fulfill({ contentType: 'application/json', body: JSON.stringify(lista) }); }
      if (modo === 'cae') return r.fulfill({ status: 503, body: '{}' }); env = r.request().postDataJSON().p_cambios; env.forEach(e => Object.assign(lista.find(x => x.id === e.id), e)); return r.fulfill({ contentType: 'application/json', body: String(env.length) }); });
    if (rol === 'vendedor') { await p.evaluate(() => window.nxPosTab('listaweb')); await p.waitForTimeout(400); ok(!visto && !(await p.$('.nxLw')) && !(await p.evaluate(() => /Lista web/.test(document.querySelector('.nxTSide').textContent))), 'el vendedor no la ve ni la abre'); await p.close(); continue; }
    modo = 'cae'; await p.evaluate(() => window.nxPosTab('listaweb')); await p.waitForTimeout(500);
    ok(/No se pudo cargar/.test(await p.innerText('.nxLw')), 'si no carga lo dice'); modo = 'ok'; await p.click('[data-lw-reintentar]'); await p.waitForSelector('.nxLwF');
    ok((await p.$$('.nxLwF')).length === 28, '28 artículos'); if (CAPS) await p.screenshot({ path: `${CAPS}/lista-${w}-${rol}.png` });
    const f = '.nxLwF[data-id="8"] '; await p.click(f + '.nxLwRes'); await p.fill(f + '[data-lw="web"]', '900'); ok(/más bajo/.test(await p.innerText(f)), 'avisa si el precio web queda bajo el de por mayor');
    await p.click('[data-lw-guardar]'); await p.waitForTimeout(200); ok(!env, 'no guarda con error');
    await p.fill(f + '[data-lw="mayor"]', '18.500'); await p.fill(f + '[data-lw="web"]', '23.500'); ok(await p.inputValue(f + '[data-lw="mayor"]') === '18,500', '«18.500» se lee como 18,500'); await p.click(f + '.nxLwCas:has([data-lw="disp_web"])'); ok(/Agotado/.test(await p.innerText(f + '[data-ve]')), 'dice cómo se verá en la web');
    const med = await p.evaluate(() => { const m = []; document.querySelectorAll('.nxLw button,.nxLw input:not([type=checkbox]),.nxLw select,.nxLw .nxLwCas').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) m.push(e.className + ' ' + r.width + 'x' + r.height); }); const fs = [...document.querySelectorAll('.nxLw *')].filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).length; return { m, fs, ov: document.documentElement.scrollWidth - innerWidth, inp: getComputedStyle(document.querySelector('.nxLwC input')).fontSize, hInp: document.querySelector('.nxLwF.abierta .nxLwC input').offsetHeight, g: document.querySelector('.nxLwGuardar').offsetHeight }; });
    ok(!med.m.length && !med.fs && med.ov <= 0 && med.inp === '16px' && med.hInp >= 48 && med.g >= 54, 'medidas ' + JSON.stringify(med));
    if (CAPS) await p.screenshot({ path: `${CAPS}/editar-${w}-${rol}.png` });
    modo = 'cae'; await p.click('[data-lw-guardar]'); await p.waitForTimeout(400); ok(/No se guardó/.test(await p.innerText('.nxLwBarra')) && !env && /23,500/.test(await p.inputValue(f + '[data-lw="web"]')), 'si falla la red lo dice en la barra y conserva el cambio'); if (CAPS) await p.screenshot({ path: `${CAPS}/falla-${w}-${rol}.png` });
    modo = 'ok'; await p.click('[data-lw-guardar]'); await p.waitForTimeout(500);
    ok(env && env.length === 1 && env[0].id === 8 && env[0].web === 23500 && env[0].disp_web === false && env[0].mayor === 18500, 'envía solo el cambiado ' + JSON.stringify(env)); ok(!(await p.isVisible('.nxLwBarra')), 'la barra se va');
    await p.fill('.nxLwBus', 'ventilador'); ok((await p.$$('.nxLwF')).length === 4, 'busca'); await p.fill('.nxLwBus', ''); await p.click('[data-lw-fil="no"]'); ok((await p.$$('.nxLwF')).length < 28, 'filtra');
    ok(!errs.length, 'sin errores ' + errs.join()); await p.close();
  }
  await b.close(); console.log('\nFallos: ' + fallos()); process.exit(fallos() ? 1 : 0);
})();
