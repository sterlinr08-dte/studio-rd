# Decisión del dueño: InfoPlus alimentará los artículos de la web y del catálogo

**Dueño (21-dic-2026):** «Eso es temporal proq los artículos se van alimentando de infoplus tanto al por mayor como clientes finales».

**Qué significa**
- La fuente de precios y existencia, al por mayor y al detalle, será InfoPlus. La edición a mano de «Lista web» es un puente hasta esa conexión.
- `tienda.html` y `mayoristas.html` siguen leyendo `tienda_mayoristas_items`; InfoPlus llenará esa misma tabla. No crear otra lista.
- No invertir más en la edición a mano. Fotos, textos, colores y etiquetas siguen siendo de STUDIO.
- Hará falta enlazar cada artículo con su código de InfoPlus.
- Ya no hace falta que el dueño defina los precios «Mayorista» ni los de las monta cargas para esta lista: saldrán de InfoPlus.

**Estado:** la rama `claude/lista-unica-web` (60.03) sigue sin publicar y la migración 57 sin aplicar. El dueño no ha autorizado publicarla.

**Falta:** acceso de STUDIO a InfoPlus (su propia base y clave; la clave la escribe el dueño).
