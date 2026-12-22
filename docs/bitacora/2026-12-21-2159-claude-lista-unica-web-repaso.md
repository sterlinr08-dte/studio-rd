# Repaso de la lista única antes de publicar (sigue a 2026-12-21-2155)

**Corregido**
- «Lista web» lee los montos como el resto del POS (`nxMoney`): «18.500» es 18,500. Antes podía guardarse 18.50 en el precio al por mayor.
- `tienda.html` pide la lista desde el primer momento, y la portada también respeta la lista guardada en el equipo (seguía en «En camino»).

**Comprobado (solo lectura):** un usuario no puede cambiar su propio rol en `profiles`, así que el candado de administrador/gerente es firme.

**Pruebas:** tienda a 390 y 1280 (igual a la publicada; misma página si la lista llega tarde o ya estaba guardada) y pantalla con administrador, gerente y vendedor, sin fallos.

**Sin verificar hasta publicar:** la conexión real entre la página y la base (la función todavía no existe en producción) y el iPhone.

**Al publicar:** 1) foto de `precio` y `disponible`; 2) migración 57; 3) revisar permisos de anónimo en las funciones, que `precio`/`disponible` no cambiaron y que hay 20 artículos con `disponible_web`; 4) pedir la lista real con los encabezados de la página; 5) `main`; 6) comprobar en studiord.net que la lista llega.

**Ojo:** los precios escritos en `tienda.html` son un respaldo que envejece cuando el dueño edite la lista: quien entra por primera vez puede verlos un instante.
