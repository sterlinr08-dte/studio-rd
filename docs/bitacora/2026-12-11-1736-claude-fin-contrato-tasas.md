# Claude · Financiamiento: frase de las tasas del contrato y recargo por atraso (sin publicar)

## Pedido del dueño (desde otro chat, 11-dic-2026)
Arreglos según la auditoría del día: (1) recargo por atraso, confirmar antes de fijarlo; (2) el contrato dice «0 cuota(s) al 7 %» cuando el plan no tiene segunda tasa; (3) no tocar la cláusula CUARTO hasta hablar con su abogado. Los datos legales los llena él.

## Verificado en la base `edbknlkjnlfmkkiizdbe` (solo lectura)
- Plan único «Plazo fijo»: `tasa1 = 7`, `tasa2 = 0`, `cuotas_fase1 = 0`, 12 cuotas mensuales, método plano; `mora_tipo = 'fija'`, `mora_valor = 2`, `mora_dias_gracia = 3`. El recargo se cobra una vez por cuota (`pos_fin_mora_calculada`).
- La plantilla (`pos_config.fin_contrato_plantilla`) produce «interés plano: 0 cuota(s) al 7 % y el resto al 0 %». **Contradice el cobro**: `pos_fin_amortizacion` aplica la tasa 1 a todas las cuotas cuando `cuotas_fase1 = 0`.
- 0 financiamientos, 0 solicitudes, 0 cuotas, 0 pagos. Datos legales vacíos.

## Decisiones del dueño
- Contrato: opción **A, frase automática** (entre A, B solo texto y C limpieza posterior).
- Recargo: «Otro porcentaje». **Falta que diga cuál.** No se cambió.

## Cambio preparado (no aplicado)
- `supabase/studio/56_fin_contrato_tasas.sql`:
  - `pos_fin_render_plantilla` agrega la palabra `{{tasas}}` con la misma regla que la amortización: dos tasas solo si `0 < cuotas_fase1 < cuotas`; si no, una sola. No se tocó `pos_fin_crear_financiamiento_v2` ni ningún cálculo (se le dijo al dueño que se tocaría esa función; al final bastó la de armar el texto, que es de menor riesgo).
  - La plantilla guardada cambia solo el fragmento de las tasas por `{{tasas}}`. La cláusula CUARTO queda igual.
- `parches-pos.js`: `tasas` en la lista «Palabras que se llenan solas» de Ajustes, para que no la marque como desconocida.

## Pruebas
Función copiada como temporal (`pg_temp`, no cambia producción) con la plantilla real:
- plan actual → «(12 cuotas mensuales, interés plano: 7 % en cada cuota)»;
- 3 de 12 al 7 % y resto al 5 % → «7 % en las primeras 3 cuotas y 5 % en las demás»;
- fase de 1 cuota → «10 % en la primera cuota y 4 % en las demás»;
- fase igual al total → «7 % en cada cuota»;
- cláusula CUARTO intacta; la plantilla vieja sigue rindiendo igual (compatibilidad).
`node --check parches-pos.js` correcto.

## No verificado
Un financiamiento completo de punta a punta con el contrato nuevo (requiere venta, caja y sesión de usuario). Los contratos ya congelados no cambian (no hay ninguno).

## Estado
Rama `claude/fin-contrato-tasas`. Falta el «Publícalo» (aplicar la migración 56 y subir versión) y el porcentaje del recargo.
