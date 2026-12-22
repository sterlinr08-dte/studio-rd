# Lista única para la página web y el catálogo al por mayor (paso 1)

**Pedido del dueño:** «Mientras tanto vamos a con el sistema de financiamiento y con la página web y catálogo al por mayor» → «1» (se tomó como el paso 1: una sola lista).

**Diagnóstico:** los precios y estados de la tienda estaban escritos en `tienda.html`; los del catálogo, en `tienda_mayoristas_items`. Se contradicen en tres modelos: LQ-M12, HLD y LQ-XGW salen a la venta en la web y agotados en el catálogo.

**Qué se hizo**
- Migración `supabase/studio/57_lista_unica_web.sql` (solo agrega): precio web, disponible en la web, etiqueta y quién lo cambió. `tienda_catalogo_publico()` nunca devuelve el precio al por mayor. `tienda_lista_ver/guardar` exigen administrador o gerente de STUDIO.
- Cada página lleva su propia casilla de disponible, porque un modelo puede venderse al detalle y no al por mayor. Así, publicar esto **no cambia nada de lo que se ve hoy**.
- `tienda.html`: abre igual de rápido y se corrige sola al llegar la lista (tarjetas, colores, portada y pedido guardado). Si no responde, queda lo escrito en el archivo.
- `parches-pos-lista-web.js`: pantalla «Lista web» en Inventario. `mayoristas.html` no cambió.

**Pruebas**
- Postgres local: 19 comprobaciones (`supabase/studio/pruebas/57_prueba_lista_web.sql`), incluidos anónimo, vendedor, gerente inactivo y administrador de otra organización.
- `docs/qa-web/qa-lista-web.cjs` a 390 y 1280: la tienda queda igual a la publicada en 45 estados, y la pantalla funciona con administrador y gerente; el vendedor no la ve. Botones ≥44 px, campos 48 px/16 px, Guardar 54 px, sin desborde.
- La prueba encontró que el aviso de error tapaba «Guardar» en el teléfono; ahora el error sale en la barra.
- No se probó en un iPhone real.

**Estado:** rama `claude/lista-unica-web`, versión 60.03. **Sin publicar y migración 57 sin aplicar en producción.** Orden al publicar: primero la migración, después `main`.

**Pendiente del dueño:** si HLD, M12 y XGW están disponibles hoy; si el catálogo usa los precios «Mayorista» del POS; precio al por mayor de las monta cargas.

**Siguiente:** calculadora de cuotas en la web que mande la solicitud a Financiamiento.
