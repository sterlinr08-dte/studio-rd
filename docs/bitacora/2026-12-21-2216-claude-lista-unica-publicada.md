# Publicada la lista única (v60.03)

**Dueño:** «Publícalo» (como puente hasta que InfoPlus alimente los artículos).

- PR #51, commit `3efd505` en `main`. Migración 57 aplicada en producción en dos partes (`57a_…columnas`, `57b_…funciones`).
- Base: precio y disponibilidad al por mayor idénticos a antes (misma huella en 28 artículos), 20 disponibles en la web. Anónimo solo puede usar `tienda_catalogo_publico`, que no trae el precio al por mayor.
- En vivo: studiord.net sirve la 60.03; la tienda recibe la lista real (28 artículos), sin errores ni desborde a 390 y 1280.
- **No verificado:** guardar desde «Lista web» con un usuario real, y el iPhone.

**Pendiente del dueño:** disponibilidad de HLD, M12 y XGW (la web los vende, el catálogo los da por agotados).
**Siguiente:** calculadora de cuotas en la web que mande la solicitud a Financiamiento.
