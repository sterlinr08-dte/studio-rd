// QA de la entrega del artículo (22-dic-2026, migración 59). Base simulada, nunca la real.
// Uso: python3 -m http.server 8790 & ; node docs/qa-fin/qa-entrega.cjs [capturas]
const { chromium, base, abrir, ok, enDias, fallos } = require('./qa.cjs');
const CAPS = process.argv[2] || null;
function datos(rol) {
  const db = base(rol), f0 = db.pos_financiamientos[0];
  const fin = (id, nom, extra) => Object.assign({}, f0, { id, codigo: 'FIN-' + id, venta_id: 'v-' + id, cliente_nombre: nom, solicitud_id: 's' + id, firma_cliente: 'data:image/png;base64,iVBORw0KGgo=', entregado_en: null, entregado_por: null, entregado_por_nombre: null, refinanciado_desde_id: null }, extra);
  db.pos_financiamientos = [fin('a', 'ANA RUIZ'), fin('b', 'LUIS PEÑA', { firma_cliente: null }), fin('c', 'ROSA DIAZ', { entregado_en: '2026-12-22T01:30:00Z', entregado_por_nombre: 'MARIA' }), fin('d', 'JOSE GIL', { estado: 'cancelado' }), fin('e', 'REFI', { refinanciado_desde_id: 'x' })];
  db.pos_fin_solicitudes = [{ id: 'sa', codigo: 'SOL-1', cliente_id: 'cli1', cliente_nombre: 'ANA RUIZ', items: [{ nombre: 'iPhone 13', precio: 12000, cantidad: 1, serial: '356789012345678' }], precio_total: 12000, inicial: 0, plan_id: 'pl1', primera_fecha: enDias(30), estado: 'aprobada', financiamiento_id: 'a', creado_por_nombre: 'OTRO', created_at: new Date().toISOString() }];
  return db;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  await Promise.all([[390, 844], [1280, 860]].flatMap(([w, h]) => ['admin', 'cajero', 'vendedor', 'vieja'].map(async rol => {
    const T = m => `${w} ${rol}: ` + m, db = datos(rol === 'vieja' ? 'admin' : rol); if (rol === 'vieja') db.pos_financiamientos.forEach(f => { delete f.entregado_en; });
    const { p, errs } = await abrir(b, w, h, db); p.setDefaultTimeout(6000); const env = []; let modo = 'cae';
    await p.route(/rpc\/pos_fin_entregar/, r => { env.push(r.request().postDataJSON()); return modo === 'cae' ? r.fulfill({ status: 503, body: '{"message":"timeout"}' }) : modo === 'firma' ? r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"FIN_ENTREGA_SIN_FIRMA"}' }) : r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, repetida: modo === 'rep', entregado_en: '2026-12-22T15:05:00Z', entregado_por_nombre: 'MARIA CAJERA' }) }); });
    await p.evaluate(() => window.nxPosTab('cuotas')); await p.waitForTimeout(800); const t = () => p.innerText('.nxF2');
    if (rol === 'vendedor' || rol === 'vieja') { ok(!/Por entregar/.test(await t()), T(rol === 'vieja' ? 'sin la migración no aparece nada' : 'el vendedor no entrega')); if (rol === 'vieja') { await p.evaluate(() => window.nxFinV2Go('detalle', 'a')); await p.waitForTimeout(250); ok(!/Entrega/.test(await t()), T('ni en el detalle')); } ok(!errs.length, T('sin errores ' + errs.join())); await p.close(); return; }
    if (CAPS) await p.screenshot({ path: `${CAPS}/ent-0-${w}-${rol}.png` });
    ok(await p.$eval('.ffBig:has-text("Por entregar") .bdg', x => x.textContent.trim()) === '2', T('hay 2 por entregar')); await p.click('.ffBig:has-text("Por entregar")'); await p.waitForTimeout(250);
    let x = await t(); ok(/ANA RUIZ/.test(x) && /356789012345678/.test(x) && /LUIS PEÑA/.test(x) && /Falta la firma/.test(x) && !/ROSA|JOSE|REFI/.test(x), T('lista con IMEI; entregados, cancelados y refinanciados fuera')); ok(!/interés|%/i.test(x), T('no enseña el interés'));
    const med = await p.evaluate(() => ({ m: [...document.querySelectorAll('.nxF2 button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); }).length, ov: document.documentElement.scrollWidth - innerWidth })); ok(!med.m && med.ov <= 0, T('medidas ' + JSON.stringify(med)));
    if (CAPS) await p.screenshot({ path: `${CAPS}/ent-1-${w}-${rol}.png` });
    const tocar = async () => { await p.click('.ffCob:has-text("ANA RUIZ") .nxF2Btn.p'); await p.waitForTimeout(250); }, si = async () => { await p.evaluate(() => [...document.querySelectorAll('#nxFinDlg button')].find(z => z.textContent.trim() === 'Entregar').click()); await p.waitForTimeout(350); };
    await tocar(); ok(/ANA RUIZ/.test(await p.innerText('#nxFinDlg')) && /356789012345678/.test(await p.innerText('#nxFinDlg')), T('confirma cliente e IMEI')); if (CAPS) await p.screenshot({ path: `${CAPS}/ent-2-${w}-${rol}.png` });
    await p.evaluate(() => [...document.querySelectorAll('#nxFinDlg button')].find(z => z.textContent.trim() === 'Volver').click()); await p.waitForTimeout(250); ok(!env.length, T('volver no entrega'));
    await tocar(); await si(); ok(env.length === 1 && /ANA RUIZ/.test(await t()), T('sin conexión no lo marca')); modo = 'firma'; await tocar(); await si(); ok(/ANA RUIZ/.test(await t()), T('si el servidor dice que falta la firma, sigue por entregar'));
    modo = 'ok'; await tocar(); await si(); ok(env.length === 3 && env[2].p_financiamiento_id === 'a' && !/ANA RUIZ/.test(await t()), T('entregado sale de la lista'));
    if (rol === 'admin') { await p.evaluate(() => window.nxFinV2Go('detalle', 'a')); await p.waitForTimeout(250); x = await t(); ok(/Entregado/.test(x) && /MARIA CAJERA/.test(x) && /11:05/.test(x), T('el detalle dice quién y a qué hora de RD')); if (CAPS) await p.locator('.nxF2Card:has-text("Entregado")').first().screenshot({ path: `${CAPS}/ent-3-${w}.png` }); }
    ok(!errs.length, T('sin errores ' + errs.join())); await p.close();
  })));
  await b.close(); console.log('\nFallos: ' + fallos()); process.exit(fallos() ? 1 : 0);
})();
