# Calculadora de cuotas en la página web (paso 2)

**Dueño:** «Sigue con la calculadora de cuotas». Escogió: «1- b · 2- si · 3- manual · 4- el interés por recarga es elección».

**Cómo se interpretó**
- B: la web enseña solo «Desde RD$ X al mes», sin total. 7 % por cuota: sí (sale del plan activo, no está escrito en la página).
- «Manual» y «es elección»: coincide con su decisión del 29-sep-2026, inicial e interés se eligen por caso. En la web el inicial se escribe a mano, sin mínimo, y la cuota es un estimado; lo definitivo lo pone el equipo en la solicitud. **Falta que el dueño lo confirme.**
- La monta carga hidráulica (id 11) tiene un precio financiado aparte: sale «Cuota por consultar» para no cobrar el recargo dos veces.
- Plazos 3, 6 y 12: propuestos por Claude, sin objeción. Se limitan al máximo del plan.

**Qué se hizo** (rama `claude/calculadora-cuotas`, versión 60.04)
- Migración `58_cuotas_web.sql`: `tienda_cuotas` y `tienda_pedir_cuotas` para el público; `cuota_web` en la lista única; `web` en `pos_crm`. El precio y la cuota los pone la base; lo que mande el navegador no cuenta. Topes: 5 pedidos por teléfono o equipo y 150 en total cada 24 horas; el pedido repetido no se duplica.
- El pedido entra a **Prospectos** del CRM (fuente «Web»), no a una tabla nueva. No crea clientes ni solicitudes ni envía mensajes.
- `tienda.html`: ventana «Calcula tu cuota» desde «Financiarlo» y «Calcular mi cuota». Si algo falla, queda WhatsApp.
- `parches-pos.js`: «Pedidos de la web» en Financiamiento, con pasar a solicitud, WhatsApp (solo abre el chat) y descartar. Lo ve quien tenga permiso de CRM.

**Pruebas:** `58_prueba_cuotas_web.sql` en Postgres local y `docs/qa-web/qa-cuotas.cjs` a 390 y 1280, sin fallos. La tienda con la ventana cerrada sigue igual a la publicada. Corregido en el camino: la confirmación se veía debajo del formulario y una línea pisaba el texto.

**A saber:** cualquiera puede deducir el 7 % a partir de la cuota, aunque no se escriba.

**Estado:** sin publicar; migración 58 sin aplicar en producción. No probado en iPhone. Al publicar: primero la migración, comprobar permisos y la cuota real, después `main`.
