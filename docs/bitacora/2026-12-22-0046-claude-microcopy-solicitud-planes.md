# Textos cortos en la solicitud, los planes y el detalle (sigue a 60.06)

Segunda parte del reglamento de microcopy en Financiamiento. Rama `claude/fin-microcopy-2`, versión 60.07, **sin publicar**. Unos 150 textos; ningún cálculo ni validación cambió.

| Antes | Después |
|---|---|
| Buscar por nombre, cédula o teléfono | Buscar |
| Seleccione un cliente o registre uno nuevo. | Falta el cliente |
| Indique el pago inicial. El mínimo es RD$ X. | Falta el inicial. Mínimo RD$ X |
| Información laboral y financiera | Trabajo e ingresos |
| Enviar a aprobación | Enviar |
| Después de enviar, remita al cliente el enlace de documentos. No entregue el artículo hasta que… | No entregue el artículo sin aprobación y firma. |
| Le falta por pagar (sin interés) | Capital por cobrar |
| Trazabilidad | Movimientos |
| Número de pagos | Cuotas |
| Cambiar el recargo por atraso… (hasta aplicar la migración 35…) | El recargo nuevo también afecta 1 financiamiento |

Se mantuvo siempre la advertencia de no entregar sin aprobación y firma. El contrato, los recibos y los mensajes de WhatsApp no se tocaron.

**Pruebas:** `qa`, `qa-pestanas`, `qa-cobrar` y `qa-cuotas` sin fallos; recorrido de los 5 pasos, detalle y planes a 390 y 1280, sin errores ni desborde.
**Pendiente:** el dueño decide quién entrega el artículo (A gerente, B también cajero, C cualquiera).
