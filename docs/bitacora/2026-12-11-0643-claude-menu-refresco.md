# Menú: no se cierra ni vuelve a «Principal» con el refresco de Inicio (60.00, sin publicar) (Claude)

## Origen
Prueba de la 59.99 en studiord.net/app (11-dic, otra sesión de Claude, mandada por el dueño). Pide corregir en rama/PR, sin publicar.

## Diagnóstico
Inicio se vuelve a dibujar entero cada pocos segundos (`cargarDashKPI().then(renderPOS)` y el refresco de 30 s). `renderPOS`
reemplaza toda la barra lateral:
- el cajón del celular se dibujaba cerrado, pero `body.nxTDrawer` seguía puesto → velo oscuro encima y nada respondía;
- la sección elegida volvía a la del módulo activo («Principal»);
- la luz de `studio-vidrio.js` quedaba sobre un botón que ya no existía (recuadro «fantasma»).
El problema del cajón también existía con el menú viejo; el de dos niveles lo hizo visible.

## Cambios
- `parches-pos.js`: la barra se dibuja con `open` si el cajón estaba abierto (`cajonAbierto()`); la sección que tocó el usuario
  se conserva mientras siga en el mismo módulo (`window.__nxT2Elegida`); se conserva el desplazamiento de la columna derecha;
  barras de desplazamiento del menú ocultas con más prioridad (`!important`).
- `studio-vidrio.js`: si el elemento iluminado ya no está en la página, se apaga la luz.
- `nxPosTab` ya quitaba `nxTDrawer` al elegir un módulo: el cajón se sigue cerrando al elegir.
- Versión 60.00 (`APP_VERSION` y `version.json`).

## Pruebas
Revisión de la lógica con el código real de `menuDosNiveles`: sin elegir → sección del módulo; elegida Finanzas y se repinta Inicio
→ sigue Finanzas; al cambiar de módulo → sección del módulo nuevo; cajón abierto/cerrado se lee de `body.nxTDrawer`.
**Falta** la prueba en vivo de 20 s con el cajón abierto en Inicio (la hará la otra sesión cuando se publique).
