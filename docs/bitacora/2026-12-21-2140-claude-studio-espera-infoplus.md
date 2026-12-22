# STUDIO espera la conexión con InfoPlus Web (21-dic-2026)

**Pregunta del dueño:** «Que más le hace falta a studio». Se le mostró que no hay ventas desde el 18-sep-2026.
**Respuesta del dueño:** «Todavía porque vamos a conectar con Infoplus web y estando eso es así las API».
Se entiende así: STUDIO no se usa para vender hasta que esté la conexión con InfoPlus Web por su API.

**Estado verificado (solo lectura, base `edbknlkjnlfmkkiizdbe`)**
- Última venta 18-sep-2026; 237 a 467 ventas al mes entre junio y agosto. Una caja abierta desde el 23-sep.
- 710 productos activos: 26 sin precio, 32 sin costo, ninguno con foto.
- Compras, suplidores, metas, financiamientos, nóminas y reacondicionados: 0 registros.
- `pos_config`: RNC, dirección, teléfono y datos legales vacíos.
- WhatsApp sin eventos desde el 07-oct; Instagram activo; 240 chats sin responder (3 de los últimos 7 días).
- Factura electrónica: solo existe el plan (`docs/ECF-MSELLER.md`). No hay función ni columnas.
- No hay ninguna función de InfoPlus en STUDIO. El 26-sep ya constaba que el dueño no tenía acceso.

**Lo que se puede aprovechar de `bayolcell-taller`**
- Mapa de la API (bitácora 2026-11-30-1640 de ese repo): unas 55 rutas GET en `apicliente.infoplusplatinum.com/api/<ruta>`, con `basedatos` y `clave` propios de cada empresa.
- Funciones ya probadas para Bayol Cell: ventas, artículos, seriales, prefactura y kardex.
- `inventarioactual` tardó 117 s allá: hay que copiar los datos cada cierto tiempo, no consultarlos en cada pantalla.

**Antes de construir**
1. `basedatos` y clave de STUDIO (los da InfoPlus). La clave la escribe el dueño como secreto de Supabase; nunca en el chat ni en el repo. No usar la de Bayol Cell.
2. Decidir quién manda en ventas e inventario. Propuesta: InfoPlus factura y STUDIO lee, sin doble contabilidad.
3. Si InfoPlus factura, aclarar si también emite la e-CF. **No verificado.** De ser así, el plan con MSeller no haría falta.

No se cambió código ni datos.
