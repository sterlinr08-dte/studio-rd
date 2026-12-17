# Claude · Financiamiento: decisiones del recargo y versión 60.01 del contrato (en publicación)

Sigue a `2026-12-11-1736-claude-fin-contrato-tasas.md`.

## Decisiones del dueño (17-dic-2026)
- **Recargo por atraso:** «manual» = lo pone él mismo en Financiamiento → Planes (se le preguntó entre tres sentidos). Los días de gracia se quedan en 3. **No se cambió el plan**: sigue `fija 2 3` hasta que él lo edite. Se le indicó la ruta: Planes → Editar «Plazo fijo» → «Recargo por atraso» = «% de la cuota» → «Valor del recargo».
- **Contrato:** «Publícalo» (botón) al arreglo de la frase de las tasas.
- La cláusula CUARTO y el botón «Saldar anticipado» siguen esperando a su abogado.

## Antes de publicar (base en vivo, solo lectura)
Sin cambios desde el 11-dic: 0 financiamientos y 0 solicitudes; la plantilla conserva la frase vieja; `pos_fin_render_plantilla` es una sola función y aún no conoce `tasas`; `main` no se movió.

## Qué se publica
- `APP_VERSION` y `version.json` a **60.01**.
- `parches-pos.js`: `tasas` en «Palabras que se llenan solas».
- Migración `56_fin_contrato_tasas.sql`, a aplicar al unir el PR. El resultado se anota en la entrada siguiente.
