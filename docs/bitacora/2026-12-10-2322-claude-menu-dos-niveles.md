# Menú de dos niveles en STUDIO (Claude)

## Pedido del dueño
Pendiente 5 (estilo de menú del reel «8 maneras de abrir el menú»). Probó los 8 estilos en una maqueta con el menú real de
STUDIO y eligió **«Dos niveles»** (el mismo que eligió para NEXUS PRO).

## Qué cambió (59.98, sin publicar)
- `parches-pos.js` → `shellTienda`: el menú del POS se arma en dos columnas **en el mismo pintado** (sin capa tardía, sin FOUC):
  izquierda las 6 secciones (Principal, Inventario, Personas, Finanzas, IA, Sistema) con el icono activo en un círculo dorado;
  derecha los módulos de la sección. Se abre en la sección del módulo activo; tocar otra sección solo cambia la columna derecha
  (`window.nxT2Sec`, sin repintar la pantalla). Los permisos no cambian: cada módulo sigue pasando por `puedeVer`; una sección
  sin módulos visibles no aparece.
- CSS en el mismo bloque del shell: barra de 304 px en PC; cajón de `min(320px, 100vw − 20px)` en el celular; secciones de
  76 × 74 px con letra de 13 px; módulos de 54 px de alto.
- La columna derecha conserva la clase `nxTScroll`, así Reportes (`parches-pos-reportes.js`) sigue guardando el desplazamiento.
- Apagar en un equipo: `localStorage.studio_menu_2n_off = '1'` (vuelve la lista de siempre).
- `APP_VERSION` y `version.json` → 59.98.

## Pruebas
- No se pudo abrir el sistema completo sin iniciar sesión. Se probó con una página de prueba que usa el HTML exacto de
  `menuDosNiveles`, el CSS real del shell (`parches-pos.js`) y `studio-sidebar-dock.css` / `studio-brand-theme.css`.
- 1280 px y 390 px: secciones 76 × 74, módulos 54 px de alto, sin textos cortados, sin errores de JavaScript; cambiar a
  Finanzas muestra sus 8 módulos.
- **Falta:** verlo dentro del sistema real con una sesión (lo hace el dueño en la versión de prueba o después de publicar).

## Siguiente paso
Que el dueño vea las capturas y diga «Publícalo».
