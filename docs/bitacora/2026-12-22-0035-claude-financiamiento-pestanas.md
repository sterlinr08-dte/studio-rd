# Financiamiento en cuatro pestañas (entrega 2 de la reorganización, muestra)

**Dueño:** eligió la opción C el 24-nov-2026 («organizarlo mejor»); hoy preguntó por la pestaña 4 y dijo «Si» a ver la muestra.

**Qué cambia (solo navegación, `parches-pos.js`; sin base de datos, sin cálculos)**
- Pestañas arriba: Solicitudes · Por aprobar · Cobrar · Reportes. El cajero y el vendedor ven Solicitudes y Cobrar.
- Solicitudes: nueva, cotizar, pedidos de la web y la lista (administrador y gerente todas; empleado las suyas). Las ya decididas pasaron aquí.
- Por aprobar: solo las pendientes. Cobrar: igual que antes, con el número de los que pagan hoy.
- Reportes: «Cartera» (la que estaba en el inicio) y «Resultados» (los reportes de antes).
- Planes y datos legales: botón de ajustes arriba a la derecha.
- La flecha vuelve a la pestaña de donde se salió. Un empleado ya no llega a la lista de Por aprobar al volver de su solicitud.

**Pruebas:** `docs/qa-fin/qa-pestanas.cjs` (72 comprobaciones, 390 y 1280, tres roles), más `qa-cobrar` y `qa-cuotas`, sin fallos. Navegar no escribe nada en la base. No probado en iPhone.

**Estado:** rama `claude/fin-pestanas`, versión 60.05, sin publicar.
**Siguiente:** paso de entrega (falta que el dueño diga quién entrega) y retirar el código viejo.
