# Pestañas publicadas (60.05) y textos según el reglamento de microcopy (60.06)

**Dueño:** «Si» a publicar las pestañas; mientras se publicaban: «Recuerda la MICROCOPY».

- **Publicado:** PR #53, commit `524f2e1`, studiord.net sirve la 60.05.
- **Sin publicar:** rama `claude/fin-microcopy`, 60.06. Solo textos y tamaño de etiquetas; ningún cálculo.

| Antes | Después |
|---|---|
| PENDIENTE, APROBADA, ATRASADA 3 DÍAS, PAGA HOY, SIN FIRMA | Pendiente, Aprobada, Atrasado 3 días, Paga hoy, Sin firma |
| SIN ENVIAR / POR REVISAR | Faltan documentos / Documentos por revisar |
| Consultar / Cotizar | Cotizar |
| Todas las solicitudes | Todas · 4 |
| Cédula, teléfono o nombre del cliente | Cliente |
| La caja está cerrada. Para cobrar en efectivo hay que abrir tu caja primero… | Caja cerrada. Solo transferencia o tarjeta. |
| Todos están al día. No hay cuotas que cobrar hoy. | Nadie paga hoy |
| Por cobrar (sin interés) | Capital por cobrar |
| 6 pagos mensuales (filas) | 6 cuotas mensuales |
| Precio al por mayor / Disponible en la web (Lista web) | Precio mayorista / En la web |
| ¿Cuánto das de inicial? (RD$) (página) | Inicial RD$ |
| Es un estimado con el interés incluido. La cuota y el total definitivos… | Estimado con interés. El total se confirma antes de firmar. |

Se quitaron los subtítulos de las pestañas y la frase de ayuda de Cobrar. Los recibos y contratos impresos no se tocaron. La página pública sigue en «tú», como el resto de esa página.

**Pruebas:** las siete tandas de Financiamiento, Lista web y cuotas, sin fallos; `qa-pestanas` ahora comprueba que no haya mayúsculas.
**Pendiente:** revisar con la misma regla los demás pasos de Financiamiento (asistente, planes, detalle).
