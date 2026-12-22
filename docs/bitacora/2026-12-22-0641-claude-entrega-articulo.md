# Textos publicados (60.07) y paso de entrega (60.08, sin publicar)

**Dueño:** «1-b · 2-si»: entregan administrador, gerente y cajero; y se publican los textos.

- **Publicado:** 60.07, PR #55, commit `b8366d1`; studiord.net sirve el mismo archivo que `main`.
- **Rama `claude/fin-entrega` (60.08), sin publicar; migración 59 sin aplicar.**

**Hallazgo:** `pos_fin_aprobar_solicitud` ya exige los documentos y la firma digital, factura y descuenta inventario e IMEI. La entrega solo deja constancia: no toca dinero, caja ni existencias.

**Qué se hizo**
- `59_fin_entrega.sql`: tres columnas en `pos_financiamientos` y `pos_fin_entregar`. El nombre y la hora los pone el servidor; la primera entrega vale; no se entrega sin firma, cancelado, refinanciado o con factura anulada. El candado de la tabla sigue rechazando cambios directos.
- `parches-pos.js`: «Por entregar» en Solicitudes (no enseña el interés), confirmación con cliente e IMEI, y tarjeta «Entrega» en el detalle.
- No hay deshacer en esta versión.

**Qué hace solo**
| Acción | Qué hace |
|---|---|
| Botón «Por entregar» | Aparece solo cuando hay algo, con el número |
| Sin firma | El botón sale apagado: «Falta la firma» |
| Al entregar | Guarda quién y cuándo, y lo saca de la lista |
| Doble toque o dos personas | Vale la primera entrega |

**Pruebas:** `59_prueba_entrega.sql` (13, con el candado real de la migración 38) y `qa-entrega.cjs` (52, a 390 y 1280, cuatro casos), más `qa`, `qa-cobrar`, `qa-pestanas` y `qa-cuotas`, sin fallos. No probado en iPhone.

**Al publicar:** aplicar la 59; comprobar permisos de anónimo y una llamada en un bloque deshecho; `main`; repaso en vivo.
