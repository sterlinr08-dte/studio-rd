# Repaso de la calculadora de cuotas antes de publicar

- El nombre que escribe el público se limpia en la base (sin `<`, `>`, comillas, números ni símbolos): después aparece en el CRM, en avisos y en la ficha del cliente.
- La prueba local usa ahora los disparadores reales del CRM (migración 33): el pedido se guarda y deja su historial. Sin fallos.
- Consulta de solo lectura: de 710 artículos activos, ninguno tiene precio a crédito. El precio de STUDIO no coincide con el de la web en varios (HLD, LQ-PP, XGW, M12, TV y ventiladores). Al pasar un pedido a solicitud, el artículo se toma del inventario, así que la cuota final puede diferir de la que vio el cliente; la nota de la solicitud conserva lo que vio. Se resuelve cuando InfoPlus sea la fuente.

**Sin publicar.** Al publicar: aplicar la 58; ver que solo el id 11 tenga `cuota_web = false`; permisos de anónimo; pedir la cuota con los encabezados de la página; probar un pedido como anónimo dentro de un bloque que se deshace; `main`; repaso en vivo.
