// QA de las cuatro pestañas de Financiamiento (22-dic-2026). Base simulada, nunca la real.
// Uso: python3 -m http.server 8790 & ; node docs/qa-fin/qa-pestanas.cjs [capturas] [ancho]
const { chromium, base, abrir, ok, enDias, fallos } = require('./qa.cjs');
const CAPS = process.argv[2] || null, SOLO = Number(process.argv[3]) || 0;
function datos(rol) {
  const db = base(rol), yo = rol === 'admin' ? 'ESTERLIN' : 'MARIA CAJERA';
  const so = (n, nom, estado, quien) => ({ id: 's' + n, codigo: 'SOL-000' + n, cliente_id: 'cli1', cliente_nombre: nom, items: [{ nombre: 'LQ-HLD', precio: 23000, cantidad: 1 }], precio_total: 23000, inicial: 4600, inicial_metodo: 'efectivo', plan_id: 'pl1', primera_fecha: enDias(30), estado, frecuencia: 'mensual', num_cuotas: 6, creado_por_nombre: quien, created_at: new Date().toISOString(), exp_estado: 'sin_enviar' });
  db.pos_fin_solicitudes = [so(1, 'ANA RUIZ', 'pendiente', yo), so(2, 'LUIS PEÑA', 'pendiente', 'OTRO'), so(3, 'ROSA DIAZ', 'aprobada', yo), so(4, 'JOSE GIL', 'rechazada', 'OTRO')];
  db.pos_crm = [{ id: 'w1', nombre: 'CARLA WEB', telefono: '8095557777', etapa: 'nuevo', created_at: new Date().toISOString(), web: { articulo: 'ILQ-HLD', precio: 23000, inicial: 0, cuotas: 12, cuota: 3527 } }];
  return db;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  await Promise.all([[390, 844], [1280, 860]].filter(x => !SOLO || x[0] === SOLO).flatMap(([w, h]) => ['admin', 'cajero', 'vendedor'].map(async rol => {
    const T = m => `${w} ${rol}: ` + m, { p, errs, llamadas } = await abrir(b, w, h, datos(rol)); p.setDefaultTimeout(6000);
    const txt = () => p.innerText('.nxF2'), pest = () => p.$$eval('.ffPest button', x => x.map(y => y.textContent.trim() + (y.getAttribute('aria-current') ? '*' : '')).join(' | ')), ir = n => p.evaluate(n => [...document.querySelectorAll('.ffPest button')].find(x => x.textContent.includes(n)).click(), n).then(() => p.waitForTimeout(250));
    const volver = async () => { await p.click('.nxF2Head .nxF2Back[aria-label="Volver"]'); await p.waitForTimeout(200); };
    const cap = n => CAPS && rol !== 'vendedor' ? p.screenshot({ path: `${CAPS}/pest-${n}-${w}-${rol}.png` }) : null;
    const medir = async n => { const m = await p.evaluate(() => { const m = []; document.querySelectorAll('.ffPest button,.ffBig,.nxF2Head button,.nxF2 .nxF2Chip.ffCobChip').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) m.push((e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 20) + ' ' + r.width + 'x' + r.height); }); const cor = [...document.querySelectorAll('.ffPest span')].filter(e => e.scrollWidth > e.clientWidth + 1 || parseFloat(getComputedStyle(e).fontSize) < 13).length; return { m, cor, ov: document.documentElement.scrollWidth - innerWidth }; }); ok(!m.m.length && !m.cor && m.ov <= 0, T('medidas ' + n + ' ' + JSON.stringify(m))); };
    await p.evaluate(() => window.nxPosTab('cuotas')); await p.waitForTimeout(800);
    let t = await txt();
    if (rol === 'admin') {
      ok(await pest() === 'Solicitudes* | Por aprobar2 | Cobrar | Reportes', T(await pest())); ok(/ANA/.test(t) && /LUIS/.test(t) && /ROSA/.test(t) && /JOSE/.test(t) && /Pedidos de la web/.test(t), T('Solicitudes: todas y los pedidos de la web')); await medir('solicitudes'); await cap('1-solicitudes');
      await p.evaluate(() => window.nxFinV2Go('aprobacion', 's3')); await p.waitForTimeout(200); await volver(); ok(/^Solicitudes\*/.test(await pest()), T('de una solicitud vuelve a Solicitudes'));
      await ir('Por aprobar'); t = await txt(); ok(/ANA/.test(t) && /LUIS/.test(t) && !/ROSA|JOSE/.test(t), T('Por aprobar: solo las pendientes')); await cap('2-aprobar'); await p.evaluate(() => window.nxFinV2Go('aprobacion', 's1')); await p.waitForTimeout(200); ok(/Aprobar/.test(await txt()), T('abre para decidir')); await volver(); ok(/Por aprobar2\*/.test(await pest()), T('y vuelve a Por aprobar'));
      await ir('Cobrar'); ok(/Cobrar\d*\*/.test(await pest()) && await p.isVisible('#ffCobQ'), T('Cobrar')); await medir('cobrar'); await cap('3-cobrar');
      await ir('Reportes'); t = await txt(); ok(/Por cobrar/i.test(t) && await p.isVisible('#finV2Lista'), T('Reportes: cartera')); await medir('reportes'); await cap('4-reportes'); await p.evaluate(() => window.nxFinV2Go('detalle', 'fin1')); await p.waitForTimeout(250); await volver(); ok(/Reportes\*/.test(await pest()), T('de un financiamiento vuelve a Reportes'));
      await p.click('.nxF2Chip:has-text("Resultados")'); await p.waitForTimeout(250); ok(/Capital colocado/i.test(await txt()), T('Reportes: resultados')); await p.click('[aria-label="Planes e interés"]'); await p.waitForTimeout(250); ok(/Plazo fijo/.test(await txt()), T('Planes sigue a la mano')); await volver();
    } else {
      ok(await pest() === 'Solicitudes* | Cobrar', T(await pest())); ok(/ANA/.test(t) && !/LUIS|JOSE/.test(t), T('solo ve las suyas')); ok(/Pedidos de la web/.test(t) === (rol === 'vendedor'), T('pedidos de la web según permiso de CRM')); await medir('solicitudes'); await cap('1-solicitudes');
      await p.evaluate(() => window.nxFinV2Go('aprobacion', 's1')); await p.waitForTimeout(200); await volver(); ok(/^Solicitudes\*/.test(await pest()), T('vuelve a Solicitudes'));
      for (const v of ['aprobacion', 'reportes', 'planes']) { await p.evaluate(v => window.nxFinV2Go(v), v); await p.waitForTimeout(150); ok(await pest() === 'Solicitudes* | Cobrar', T('no entra a ' + v)); }
    }
    const may = await p.evaluate(() => [...document.querySelectorAll('.ffPest *,.nxF2Badge,.ffSec,.nxF2Lbl,.ffBig *,.ffTit')].filter(e => e.offsetParent && (getComputedStyle(e).textTransform === 'uppercase' || /^[A-ZÁÉÍÓÚÑ ]{5,}$/.test(e.textContent.trim()))).map(e => e.textContent.trim())); ok(!may.length, T('sin MAYÚSCULAS ' + may.join())); ok(!errs.length, T('sin errores ' + errs.join())); ok(!llamadas.some(x => /POST|PATCH|DELETE/.test(x[0]) && /pos_fin|pos_crm/.test(x[1])), T('navegar no escribe nada')); await p.close();
  })));
  await b.close(); console.log('\nFallos: ' + fallos()); process.exit(fallos() ? 1 : 0);
})();
