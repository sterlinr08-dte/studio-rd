// QA de la calculadora de cuotas (22-dic-2026): tienda.html y «Pedidos de la web» en Financiamiento. Base simulada, nunca la real.
// Uso: python3 -m http.server 8790 & ; node docs/qa-web/qa-cuotas.cjs [capturas] [tienda|pos]
const { chromium, base, abrir, ok, fallos } = require('../qa-fin/qa.cjs');
const CAPS = process.argv[2] || null, SOLO = process.argv[3] || '', U = 'http://localhost:8790/';
const PRECIO = { 8: 23000, 9: 24000, 11: 240000 };
const calc = (id, ini) => ({ precio: PRECIO[id] || 29000, inicial: ini, plazos: id === 11 ? [] : [3, 6, 12].map(n => ({ n, cuota: Math.ceil(((PRECIO[id] || 29000) - ini) * (1 / n + .07) - 1e-6) })) });
const chicos = (p, r) => p.evaluate(r => { const m = []; document.querySelectorAll(r + ' :is(button,a,input,select)').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && (b.height < 44 || b.width < 44)) m.push((e.id || e.className || e.textContent) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); });
  const fs = [...document.querySelectorAll(r + ' *')].filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map(e => e.textContent.trim().slice(0, 20)); return { m, fs, ov: document.documentElement.scrollWidth - innerWidth }; }, r);

async function tienda(b, w, h) {
  console.log('\n--- tienda ' + w);
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: 'reduce', deviceScaleFactor: 2 }); p.setDefaultTimeout(5000);
  const errs = [], env = []; let cae = false; p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co|wa\.me/, async r => { const q = r.request(), u = q.url(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H }); if (cae || !/tienda_(cuotas|pedir)/.test(u)) return r.abort();
    const d = q.postDataJSON(); if (/pedir/.test(u)) { env.push(d); return r.fulfill({ headers: H, contentType: 'application/json', body: 'true' }); }
    return r.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify(calc(d.p_item, d.p_inicial)) }); });
  await p.goto(U + 'tienda.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.pedidoTienda);
  const abre = id => p.evaluate(id => document.querySelector(id + ' .financiar').click(), id), res = () => p.innerText('#cu-res');
  ok(!(await p.isVisible('#cu')), 'cerrada no se ve');
  await abre('#p-lq-hld'); await p.waitForFunction(() => /al mes/.test(document.getElementById('cu-res').innerText));
  ok(await p.inputValue('#cu-art') === '8' && /Desde\s+RD\$ 3,527 al mes/.test(await res()), 'Financiarlo abre con el HLD: ' + (await res()).split('\n').slice(0, 2).join(' '));
  await p.fill('#cu-ini', '4600'); await p.waitForFunction(() => /2,822/.test(document.getElementById('cu-res').innerText)); ok(await p.inputValue('#cu-ini') === '4,600', 'inicial a mano: 4,600 → RD$ 2,822 en 12');
  await p.click('#cu-plazos [data-n="6"]'); ok(/4,355/.test(await res()), '6 cuotas: RD$ 4,355');
  ok(!/%|38,|30,|33,|26,/.test(await res()), 'no enseña el interés ni el total');
  const m = await chicos(p, '#cu'); ok(!m.m.length && !m.fs.length && m.ov <= 0, 'medidas ' + JSON.stringify(m)); if (CAPS) await p.screenshot({ path: `${CAPS}/cuota-${w}.png` });
  await p.fill('#cu-ini', '23000'); await p.waitForTimeout(400); ok(/menor que el precio/.test(await res()), 'avisa si el inicial llega al precio'); await p.fill('#cu-ini', '4600'); await p.waitForTimeout(450);
  await p.click('#cu-env'); ok(/nombre/.test(await p.innerText('#cu-err')), 'pide el nombre'); await p.fill('#cu-nom', 'Ana Ruiz'); await p.fill('#cu-tel', '555'); await p.click('#cu-env'); ok(/10 dígitos/.test(await p.innerText('#cu-err')) && !env.length, 'pide el teléfono completo');
  await p.fill('#cu-tel', '1 (809) 555-1234'); cae = true; await p.click('#cu-env'); await p.waitForTimeout(200); ok(/WhatsApp/.test(await p.innerText('#cu-err')) && await p.isEnabled('#cu-env'), 'si falla ofrece WhatsApp y deja reintentar');
  cae = false; await p.evaluate(() => { document.getElementById('cu-env').click(); document.getElementById('cu-env').click(); }); await p.waitForSelector('#cu-ok:not([hidden])');
  ok(env.length === 1 && env[0].p_item === 8 && env[0].p_inicial === 4600 && env[0].p_cuotas === 6 && env[0].p_telefono === '8095551234', 'doble toque: un solo pedido ' + JSON.stringify(env)); if (CAPS) await p.screenshot({ path: `${CAPS}/lista-ok-${w}.png` });
  ok(!(await p.isVisible('#cu-form')), 'solo se ve la confirmación'); await p.click('#cu-ok [data-cu-cerrar]'); ok(!(await p.isVisible('#cu')) && !(await p.evaluate(() => document.documentElement.classList.contains('cu-abierta'))), 'cierra y devuelve el movimiento');
  await p.evaluate(() => document.querySelector('[data-cuota]').click()); await p.waitForTimeout(150); const ops = await p.$$eval('#cu-art option', o => o.map(x => x.textContent)); ok(ops.length === 20 && !ops.some(x => /N9|32"|XBW/.test(x)), '«Calcular mi cuota» lista solo lo que está a la venta (' + ops.length + ')');
  await p.selectOption('#cu-art', '11'); await p.waitForTimeout(150); ok(/por consultar/.test(await res()) && !/RD\$/.test(await res()), 'monta carga hidráulica: por consultar'); await p.keyboard.press('Escape'); ok(!(await p.isVisible('#cu')), 'Escape cierra');
  cae = true; await abre('#p-lq-pp'); await p.waitForFunction(() => !/Calculando/.test(document.getElementById('cu-res').innerText)); ok(/No pudimos calcular/.test(await res()), 'sin conexión lo dice'); ok(!errs.length, 'sin errores ' + errs.join()); await p.close();
}
async function pos(b, w, h, rol) {
  console.log(`\n--- POS ${w} · ${rol}`);
  const db = base(rol), mk = (id, nombre, telefono, web) => ({ id, nombre, telefono, etapa: 'nuevo', created_at: new Date().toISOString(), web });
  db.pos_crm = [mk('w1', '<img src=x onerror=window.xss=1>', '8095557777', { articulo_id: 8, articulo: 'ILQ-HLD', precio: 23000, inicial: 4600, cuotas: 6, cuota: 4355 }), mk('w2', 'JUAN DE LA WEB', '8095550000', { articulo_id: 11, articulo: 'Motocarga hidráulico 350cc', precio: 240000, inicial: 0, cuotas: 12, cuota: null })];
  const { p, errs, llamadas } = await abrir(b, w, h, db); p.setDefaultTimeout(5000);
  await p.evaluate(() => window.nxPosTab('cuotas')); await p.waitForTimeout(700);
  if (rol === 'cajero') { ok(!/Pedidos de la web/.test(await p.innerText('.nxF2')) && !llamadas.some(x => x[1] === 'pos_crm' && /web/.test(x[2])), 'sin permiso de CRM no se ve'); await p.close(); return; }
  await p.click('.ffBig:has-text("Pedidos de la web")'); await p.waitForTimeout(200); const t = await p.innerText('.nxF2');
  ok(/onerror/.test(t) && !(await p.evaluate(() => window.xss)), 'lo que escribe el público sale como texto'); ok(/4,355/.test(t) && /por consultar/.test(t), 'dice lo que vio el cliente');
  const m = await chicos(p, '.nxF2'); ok(!m.m.filter(x => !/nxF2Back/.test(x)).length && m.ov <= 0, 'medidas ' + JSON.stringify(m)); if (CAPS) { await p.evaluate(() => { document.querySelector('.ffCob b').textContent = 'ANA RUIZ'; }); await p.screenshot({ path: `${CAPS}/web-${w}-${rol}.png` }); }
  await p.evaluate(() => window.nxFinWebSolicitud('w1')); await p.waitForTimeout(300);
  ok(await p.inputValue('#ffNTel') === '8095557777' && /onerror/.test(await p.inputValue('#ffNNom')), 'cliente nuevo ya escrito');
  await p.evaluate(() => { window.nxFinV2Go('web'); window.nxFinWebSolicitud('w2'); }); await p.waitForTimeout(300); ok(/JUAN PRUEBA/.test(await p.innerText('.nxF2')), 'si el teléfono ya es de un cliente, usa ese');
  // Recorrido completo: solicitud enviada → el prospecto queda atendido y sale de la lista. (Monto a mano: la base simulada no trae inventario.)
  if (rol === 'admin') {
    const sig = async () => { await p.evaluate(() => window.nxFinWizSig()); await p.waitForTimeout(350); };
    await sig(); await p.evaluate(() => window.nxFinWizManual(true)); await p.waitForTimeout(150); await p.fill('#ffMConcepto', 'Motocarga'); await p.fill('#ffMMonto', '270000'); await sig(); await sig();
    await p.evaluate(() => { const i = document.getElementById('pfIng'), l = document.getElementById('pfLug') || document.getElementById('pfTrab'); if (l) l.value = 'Colmado'; const t = document.getElementById('pfTipo'); if (t && t.tagName === 'SELECT') t.selectedIndex = 1; i.value = '60000'; }); await sig();
    let so = null; await p.route(/rest\/v1\/pos_fin_solicitudes/, r => { if (r.request().method() !== 'POST') return r.fallback(); so = [0, 0, 0, r.request().postDataJSON()]; return r.fulfill({ contentType: 'application/json', body: JSON.stringify([{ ...so[3], id: 'sol-9', codigo: 'SOL-9' }]) }); });
    const antes = llamadas.length; await p.evaluate(() => window.nxFinSolEnviar()); await p.waitForTimeout(700); const n = llamadas.slice(antes), cr = n.find(x => x[0] === 'PATCH' && x[1] === 'pos_crm');
    ok(so && /Pedido de la web: Motocarga/.test(so[3].notas) && so[3].num_cuotas === 12 && so[3].tasa === undefined, 'la solicitud sale con lo que pidió y el interés de la tienda'); ok(cr && /w2/.test(cr[2]) && cr[3].etapa === 'cotizado' && cr[3].web.solicitud === 'sol-9' && cr[3].web.precio === 240000 && cr[3].cliente_id === 'cli1', 'el prospecto queda atendido y enlazado a la solicitud');
    if (!so) console.log('   ', await p.innerText('#ffWizErr').catch(() => ''), (await p.innerText('.nxF2')).slice(0, 200));
    await p.evaluate(() => { window.nxPosTab('cuotas'); }); await p.waitForTimeout(500);
  }
  await p.evaluate(() => { window.nxFinV2Go('web'); window.nxFinWebDescartar('w2'); }); await p.waitForTimeout(300); await p.evaluate(() => [...document.querySelectorAll('#nxFinDlg button')].find(x => /descartar/i.test(x.textContent)).click()); await p.waitForTimeout(300);
  ok(llamadas.some(x => x[0] === 'PATCH' && x[1] === 'pos_crm' && /w2/.test(x[2]) && x[3].etapa === 'perdido') && !/JUAN DE LA WEB/.test(await p.innerText('.nxF2')), 'descartar lo quita y queda en Prospectos'); ok(!errs.length, 'sin errores ' + errs.join()); await p.close();
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[390, 844], [1280, 860]]) { if (SOLO !== 'pos') await tienda(b, w, h); if (SOLO !== 'tienda') for (const r of ['admin', 'vendedor', 'cajero']) await pos(b, w, h, r); }
  await b.close(); console.log('\nFallos: ' + fallos()); process.exit(fallos() ? 1 : 0);
})();
