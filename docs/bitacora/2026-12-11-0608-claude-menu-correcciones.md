# Correcciones del menú de dos niveles (59.99, sin publicar) (Claude)

## Origen
Revisión en vivo de studiord.net/app (cuenta Dueño / Administrador, 1440 px y 500 px) hecha en otra sesión de Claude y enviada
por el dueño. Refiere a PR #42 (59.98).

## Hallazgos y qué se hizo
1. **Salen 5 secciones, no 6 (falta IA):** correcto. El módulo «IA NEXUS» se retiró por decisión del dueño el 23-sep-2026
   (`puedeVerBase('ia')` devuelve falso); una sección sin módulos visibles no se dibuja. Sin cambio.
2. **Filas de 44 px en PC (no 54):** `studio-pulido.css` deja el menú de PC compacto (42 px + borde). Cumple el mínimo de 44 px;
   la bitácora del 59.98 decía 54 porque la prueba no cargaba esa hoja. Sin cambio.
3. **Reportes: subelementos de 32 px y «Recursos Humanos» cortado:** dentro de la columna derecha ahora miden 44 px, letra 13 px,
   y los nombres largos pasan a dos renglones sin cortarse.
4. **Barrita de desplazamiento suelta en el celular:** se ocultan las barras de las dos columnas (se sigue pudiendo desplazar).
5. **Pestaña «Iniciar sesión · Studio» después de entrar:** el título ahora es «<pantalla> · Studio» (en Inicio, el nombre del negocio).
6. **No se veía la versión:** abajo del menú, debajo de «Cerrar sesión», dice «Versión 59.99».

## Pruebas
Página de prueba con el HTML real del menú y el CSS real (shell, reportes, `studio-sidebar-dock.css`, `studio-brand-theme.css`):
1440 y 500 px, Resumen general / Recursos Humanos / reporte largo / Bancos = 44 px sin cortes; barra de desplazamiento 0 px.
Falta verlo dentro del sistema con sesión.

## Estado
Rama `claude/menu-correcciones`, `APP_VERSION` y `version.json` 59.99. Sin publicar.
