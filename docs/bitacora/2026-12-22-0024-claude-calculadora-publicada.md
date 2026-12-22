# Publicada la calculadora de cuotas (v60.04)

**Dueño:** «Publícalo».

- PR #52, commit `c7a840b` en `main`. Migración 58 aplicada en producción (`58a_…columnas`, `58b_…funciones`).
- Base: la cuota real coincide (HLD con 4,600 de inicial: 7,422 / 4,355 / 2,822). Un pedido como anónimo guardó el prospecto y su historial; se hizo en un bloque deshecho y no quedó nada (457 prospectos antes y después). Solo el id 11 sale sin cuota. Precios y disponibilidad sin cambios.
- En vivo: la ventana calcula contra la base real a 390 y 1280, sin errores. No se envió ningún pedido desde la página publicada.
- **No verificado:** iPhone con teclado, y el recorrido de «Pedidos de la web» con un usuario real.

**Pendiente del dueño:** probar un pedido desde su iPhone; confirmar la lectura de sus respuestas 3 y 4; diferencias de precio entre STUDIO y la web (hasta InfoPlus); disponibilidad de HLD, M12 y XGW.
**Siguiente:** las 4 pestañas de Financiamiento (Solicitudes, Por aprobar, Cobrar, Reportes) y después la entrega.
