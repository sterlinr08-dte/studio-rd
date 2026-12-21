# Arreglo: «Algo salió mal · actual is not defined» (21-dic-2026)

**Reporte del dueño** (copiado de la tarjeta de error, versión 60.01, pantalla `/`):
`Uncaught ReferenceError: actual is not defined at revisar (studio-vidrio.js?v=60.01:278:5)`.

**Causa**
- En el PR #46 (dc231d5, 11-dic) se agregó en `revisar()` una línea que apaga la luz cuando el elemento iluminado ya no existe.
- Se puso en el bloque del **brillo fijo** (segunda función), pero `actual`, `prev` y `apagar` viven en el bloque del **reflector** (primera función).
- Lanzaba el error en cada revisión (cada 2 s y en cada cambio de pantalla), mostraba la tarjeta «Algo salió mal» y dejaba sin brillo fijo los botones elegidos.

**Arreglo** (`studio-vidrio.js`)
- Se quitó la línea de `revisar()`.
- La misma comprobación va ahora dentro del bloque del reflector, con un `setInterval` de 1 s, solo con la pestaña visible.
- `APP_VERSION` y `version.json` pasan a **60.02**, así los teléfonos cargan el archivo nuevo.

**Prueba (Playwright, el archivo ejecutado de verdad)**

| Archivo | Errores en 5 s | Brillo fijo en el botón elegido |
|---|---|---|
| Versión vieja | 4 («actual is not defined») | No aparece |
| Versión nueva | 0 | Funciona |

`node --check` correcto.

**Rama:** `claude/vidrio-error-actual`, sin publicar.
