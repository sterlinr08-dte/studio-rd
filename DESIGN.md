# Design System: STUDIO RD

## 1. Visual Theme & Atmosphere
STUDIO RD is a professional operations platform with **Daily App Balanced** density (6/10), controlled asymmetry (6/10) and calm, physical motion (6/10). It should feel precise, dependable and quietly premium: black structural navigation, a warm-white operational surface and measured gold accents. Motion supports orientation and feedback; it must never delay a task.

## 2. Color Palette & Roles
- **Studio Black** (#0A0A0A) — navigation, login and premium structural surfaces.
- **Studio Charcoal** (#171717) — secondary dark surfaces and depth.
- **Warm Canvas** (#F7F5EF) — page background.
- **Pure Surface** (#FFFEFA / #FFFFFF) — topbar, modal and primary card fill.
- **Charcoal Ink** (#111111) — primary text and headings.
- **Muted Graphite** (#686862) — secondary labels, metadata and helper text.
- **Studio Gold** (#C9A227) — the single brand accent for primary actions, selected states and focus.
- **Light Gold** (#E3C45C) and **Dark Gold** (#806515) — hover/highlight and accessible text on light surfaces.
- Success, warning and error retain their semantic green, amber and red. Gold never replaces status meaning.

## 3. Typography Rules (owner decision 2026-09-22: Apple's San Francisco)
- **The product uses Apple's system font, San Francisco (SF Pro).** Font stack for all text:
  `-apple-system, "SF Pro Text", "SF Pro Display", system-ui, Inter, "Helvetica Neue", sans-serif`.
  On iPhone, iPad and Mac this renders the real SF Pro with optical sizing, tracking tables and Dynamic Type; on
  Windows and Android the closest open match, **Inter**, is loaded from Google Fonts (`display=optional`).
- **SF Pro is never self-hosted or embedded**: Apple's license limits it to Apple platforms. Never ship `.woff`
  files of SF Pro in this repo.
- **Mono:** `ui-monospace, "SF Mono", Menlo, "JetBrains Mono", monospace` with tabular numerals for amounts, dates,
  invoice numbers and serials.
- Weights 700/600 for display and headings, 400/500 for body; operational body copy is 14px minimum where space
  permits (13px in dense tables). Tracking and leading are size-specific (see §10).
- Geist is retired for STUDIO. Never introduce Roboto, Arial or serif fonts.

## 4. Component Stylings
- **Sidebar Rail:** fixed black structural layer with a restrained gold contour. Icons stay centered in the rail.
- **Sidebar White Panel:** separate elevated white surface, soft border and rounded lower termination. When an accordion is open, its vertical edge extends so no new option is visually cut by the curve.
- **Navigation Labels:** remain legible inside the navigation surface and never overlap the icon rail.
- **Active Navigation State:** a compact translucent-gold treatment anchored to the label zone, with a slim gold edge.
- **Buttons:** compact, tactile, no neon glow. Hover lifts by 1px only on pointer devices; active state presses down by 1px.
- **Cards:** elevation only where it communicates hierarchy. Use slate-tinted shadows; status and amount cards enter in a short cascade instead of all appearing at once.
- **Modals:** surface fades in while its content rises 8px. Dismissal is quicker than entry.
- **Loaders:** skeletal shimmer matching actual layout dimensions. Never use generic circular spinners for page loading.

## 5. Layout Principles
- Mobile-first below 768px, with no horizontal scrolling.
- Mobile black rail is 76px; expanded navigation surface is 228px. Labels start at least 20px inside the label zone after the rail boundary.
- Touch targets are at least 44px.
- Use explicit grids and zones instead of fragile positional spacing.
- The sidebar may overlay content when expanded, but its physical layers must not overlap semantically.
- Content changes may scroll inside the navigation zone; the dashboard itself must not jump when an accordion opens.

## 6. Motion & Interaction
- **Timing:** 160ms for tactile feedback, 220ms for local surface changes, 320–420ms for drawers and accordions.
- **Easing:** default is a controlled spring curve: `cubic-bezier(.22,1,.36,1)`. Do not use linear movement.
- **Drawer:** the navigation panel emerges from beneath the fixed black rail. Labels follow after 85–115ms in a short cascade.
- **Views:** the first 8–12 visible operational surfaces enter with 22ms stagger: opacity from 0 to 1 and translateY from 8px to 0. Re-enter only on a real navigation change.
- **Accordions:** options reveal downward with real measured height; the rail’s lower contour continues vertically while open. The navigation zone may auto-scroll just enough to reveal the first new option.
- **Buttons and cards:** pointer hover uses translateY(-1px); active press uses translateY(1px). Never use scale for primary taps on iOS.
- **Active navigation glyph:** use an extremely subtle opacity breath (2.8–3.2s) to confirm the current module; no glow, bounce or color flashing.
- **Performance:** animate only `transform` and `opacity`. Do not animate `top`, `left`, `width` or `height`; accordion height is a controlled exception required to reveal its content.
- **Accessibility:** `prefers-reduced-motion: reduce` removes nonessential animation and smooth scrolling while preserving visibility and state changes.

## 7. Anti-Patterns (Banned)
- No low-contrast text over the black rail.
- No active pill behind icons.
- No neon outer glows, oversaturated accent surfaces or purple/blue neon treatments.
- No pure black.
- No oversized floating cards without a hierarchy purpose.
- No duplicated actions or decorative filler copy.
- No generic three-column equal-card layouts for new areas.
- No horizontal overflow on mobile.
- No absolute-positioned text layers that can collide with navigation.
- No decorative gradients on large text.
- No emoji in the operational UI.
- No mount animations that repeatedly replay during routine data updates.


## 7b. Single Graphic Line — implementation contract (POS, 2026-09-22)
The owner decided that this file is the **only** graphic line of the product. It is materialized in code as
CSS custom properties injected by `parches-pos-stitch-visual.js` (layer `#nxLineaUnicaCSS`), scoped to
`#v-pos`, `#v-multiempresa`, POS modals (`.modal.nxPrForm`, `.nxPf`) and `body.org-tienda`. Seguros views are
outside that scope on purpose (FOUC rollback history on iPhone).

| Token | Value | Role |
|---|---|---|
| `--nx-bg` | #F8FAFC | page canvas |
| `--nx-surface` | #FFFFFF | cards, modals, top bar |
| `--nx-ink` / `--nx-steel` / `--nx-mute` | #0F172A / #64748B / #94A3B8 | text hierarchy |
| `--nx-line` / `--nx-line-2` | rgba(148,163,184,.12 / .18) | separators / card borders |
| `--studio-gold` / `--studio-gold-dark` / `--studio-gold-soft` | #C9A227 / #806515 / rgba(201,162,39,.13) | the single brand accent |
| `--nx-r` / `--nx-r-md` / `--nx-r-sm` | 16px / 12px / 10px | surfaces / bars / buttons & inputs |
| `--nx-font` | -apple-system, SF Pro Text/Display, system-ui, Inter | all text (SF Pro on Apple; Inter from Google Fonts elsewhere) |
| `--nx-mono` (also `--mono`) | ui-monospace, SF Mono, Menlo, JetBrains Mono | amounts, dates, references, serials |

Rules the layers enforce: the base Stitch layer defines geometry, density and motion; `studio-brand-theme.css`
loads last and remaps legacy purple/indigo/blue brand treatments to STUDIO black, white and gold. `.bc1`, `.bxl`,
quick-sale actions and focus rings use gold with black text; white cards keep 16px radius; buttons lift 1px on
pointer hover and press 1px. New STUDIO code must use the brand tokens instead of new blue or purple literals.

## 8. Multiempresa POS Profile
- **Atmosphere:** an operational workspace for daily sales: balanced density (6/10), structured asymmetry (5/10), and restrained motion (5/10). The Multiempresa hub is the administrative launcher; the POS shell is the focused work area.
- **POS canvas:** Warm Canvas (#F7F5EF) behind Pure Surface (#FFFEFA / #FFFFFF). **Studio Gold** (#C9A227) is the only brand accent for quick-sale actions, focus states and selection.
- **Navigation:** the POS side rail is a calm black structural plane. Its active item uses a translucent gold inset and slim gold edge, never a neon glow or oversized pill.
- **Dashboard:** operational KPIs use tabular numbers and compact 16px-radius surfaces. App shortcuts form an adaptive grid, not a fixed three-column feature row.
- **Multiempresa cards:** each business/module card is a 112px minimum touch surface with icon, title, role-specific description and directional affordance. On mobile it becomes a single column.
- **Motion:** cards and KPIs enter at 24ms intervals; hover lifts 1–2px only on pointer devices. Buttons press down 1px on activation. All movement uses transform and opacity, and respects reduced-motion settings.
- **Never:** blend business identity colors into large backgrounds, duplicate navigation actions, animate sales amounts continuously, or use cosmetic motion that delays a sale, payment or inventory action.

## 9. Iconography (added 2026-09-22, Stitch design system v2)
- Outline icons on a 24px grid, 1.75px stroke, rounded caps and joins (the app ships Tabler Icons: always the outline set, never `ti-*-filled` mixed with outline).
- Sizes: 16px inline, 18px navigation, 20px buttons, 24px app tiles. Monochrome: ink on light, ivory on black; gold only on the active navigation item.
- App tiles: icon inside a 36–40px rounded square filled with Warm Canvas on light or 8% white on black.
- Never emoji, never multicolor illustrations in the operational UI.

## 10. Fluid interaction (Apple design principles, added 2026-09-22)
Source: WWDC *Designing Fluid Interfaces* and *Principles of Great Design*, translated to CSS/Pointer Events.
- **Response:** feedback on pointer-down (`:active` → `scale(.97)` in 100ms), never only on release. Audit every debounce and artificial delay on the input path.
- **Direct manipulation:** drawers, sheets and swipeable rows track the finger 1:1 (Pointer Events + `setPointerCapture`), respecting the grab offset.
- **Interruptible motion:** any transition can be grabbed and reversed mid-flight; animate from the current on-screen value, never from the target; keep velocity through re-targets. Never lock input during a transition.
- **Springs over durations** for anything the user can touch: critically damped by default (damping 1.0, response 0.3–0.4s); slight bounce (damping 0.8) only after a flick or drag release. Drawer/sheet: damping 0.8, response 0.3.
- **Momentum:** on release, project the resting point (`(v/1000)·d/(1−d)`, d ≈ 0.998) and snap to the nearest target from there; hand the release velocity to the spring.
- **Rubber-band** at boundaries instead of hard stops.
- **Spatial consistency:** enter and exit along the same path; popovers/menus originate from their trigger (`transform-origin`); mirrored easing on reversible transitions.
- **Materials:** translucent top bars and sticky action bars (`rgba(255,254,250,.72)` + `backdrop-filter: blur(20px) saturate(180%)`), content scrolls underneath, scroll-edge fade instead of a 1px divider; never stack two light translucent surfaces. Modal tasks dim with a scrim; parallel panels do not.
- **Typography:** tracking is size-specific (28–32px −0.022em, 20–24px −0.015em, body −0.005em, 11px uppercase +0.06em); leading 1.1 display / 1.2 headings / 1.5 body; layout spacing in rem/em so larger user text never breaks it.
- **Feedback kinds:** status, completion, warning, error. Inline validation, never only on submit. Confirmation dialogs only for destructive, irreversible actions.
- **Accessibility:** `prefers-reduced-motion` → cross-fades, no springs; `prefers-reduced-transparency` → solid bars without blur; `prefers-contrast: more` → solid backgrounds with defined borders.
- Non-gesture transitions keep §6 timings (160/220/320–420ms, `cubic-bezier(.22,1,.36,1)`); animate only `transform` and `opacity`.

## 11. Stitch (source of visual truth for new screens)
- Stitch project **STUDIO RD · POS (negro, blanco y oro)**: `projects/3084779069905725803`.
- Design system asset `assets/11862383679991154944` (v2) generated from this file: Material-style color roles (primary #755B00 on light surfaces, primary-container #C9A227, surface #FBF9F3, outline #7F7663), Geist typography scale, spacing scale. New screens are generated with this asset; approved screens are translated to `studio-brand-theme.css`, never copied as generated HTML.
- The previous NEXUS PRO project *POS Dominicana* (`projects/1133794898386011572`) is not used for STUDIO.

## 12. Reference screens (spec for implementation, 2026-09-22) — read this before touching the POS UI
Mockup: Claude artifact "STUDIO Línea gráfica" (6 boards). The text below is the source of truth for anyone who
cannot open it. Every screen uses §2 colors, §3 SF Pro, §9 outline icons and §10 fluid motion.

### 12.1 Shell (desktop 1440)
- Sidebar 240px, Studio Black `#0A0A0A`, right edge 1px `rgba(201,162,39,.22)`. Top: STUDIO wordmark (ivory
  `logo-studio.png`) + "PUNTO DE VENTA" 10.5px, tracking .14em, 50% ivory. Then "Buscar todo · Ctrl K" button
  (rgba white .05 fill, .10 border, 9px radius). Sections labelled 10px uppercase at 38% ivory: Principal
  (Inicio, Avisos, Vender, Factura, Prefactura, Reparaciones), Inventario (Inventario, Kardex, Compras,
  Cotizaciones), Personas y CRM (Entidades, CRM, Clientes), Finanzas (Caja, Cuotas, Apartados, Historial),
  Sistema (Ajustes). Items 13px, 7px 10px padding, 8px radius, 66% ivory; active item: `rgba(201,162,39,.16)`
  fill, `inset 2px 0 0 #C9A227`, text Light Gold `#E3C45C`, weight 600. Footer: gold avatar circle (initial in
  black), name + role, "Cerrar sesión" outlined button.
- Workspace: Warm Canvas `#F7F5EF`, padding 26px 28px. Page header: greeting 28px/700/-.022em + 13px graphite
  sub-line; right side: secondary white button "Abrir caja" + primary gold button "Vender".
- Cards: white, 12px radius, 1px `rgba(128,101,21,.14)`, shadow `0 1px 2px rgba(10,10,10,.04)`.

### 12.2 Inicio
- 8 KPI cards in 4 columns: 16px icon + 12px graphite label, value 24px mono 600, 12px sub-line (green ▲ for
  positive trend, amber for "Revisar productos"). Ventas de hoy, Caja, Utilidad, Equipos pendientes, Garantías,
  Inventario crítico, Compras pendientes, Clientes esperando.
- Below, grid 1.35fr / 1fr: "Ventas de hoy" table (Factura mono · Cliente · Artículo · Pago chip · Total mono
  right; header 11px uppercase; rows 13px; "Fiado" chip amber, other payments neutral `#F0EDE4`) and "Accesos
  rápidos" (10 white tiles in 5 columns: 36px Warm-Canvas square with 18px outline icon + 13px label).

### 12.3 Vender
- Grid: fluid left column + 380px cart. Left: white card with "No. factura" (read-only mono input on Warm Canvas)
  and "Cliente" (40px selector button with chevron); 44px search field (gold border + 3px gold ring when focused,
  "/" shortcut chip); category chips as pills (selected = black fill, ivory text; never gold); product grid 4
  columns (72px Warm-Canvas image area with box icon, name 13px 600, price mono 14px, stock 11px graphite, low
  stock amber 600).
- Cart: title + "N artículos"; lines with name, "ITBIS incluido", −/+ 26px stepper, mono total; footer on Warm
  Canvas: Subtotal, ITBIS 18%, Total 24px mono; 48px gold "Cobrar RD$ …" full width; two white buttons
  "Prefactura" / "Cotizar".

### 12.4 Factura — LIST MODE (owner request)
Replace the document-shaped invoice with a dense list. Same actions and the same functions as today
(`nxFacAdd`, `nxFacPrecio`, `nxFacQtyStep`, `nxFacDesc`, `nxFacDescTipo`, `nxPosDel`, `nxFacFacturar`,
`nxPrefGuardar`, `nxFacCancelar`, `nxCotGuardarDesdeCart`, `facBarraSync`); zero new business logic.
- Header strip (one white card, one row): "Factura" 15px/700 + company line 11.5px (STUDIO · RNC); "Nº" with the
  history lupa button + read-only mono number; "Comprobante" selector (NCF type); "Fecha" date input; "Almacén"
  selector; "Cliente" selector filling the rest (name · cédula · status such as "Cliente frecuente · sin deuda").
  All controls 36px, 9px radius.
- One 44px search/scan field: lupa, placeholder "Buscar artículo por nombre, código o serial, o escanéalo…",
  scanner hint, "F2" chip.
- Items list (white card): header row 10.5px uppercase graphite on `#F0EDE4`; columns
  `34px | 1fr | 104px | 112px | 100px | 110px | 32px` = # (mono, muted) · Descripción (13.5px 600 + chips: code
  neutral, IMEI `n/n` gold-soft, "Garantía 12 meses" green) · Precio (34px editable mono input, right aligned) ·
  Cant. (28px −/+ buttons + 36px mono input) · Desc. (58px input + "%"/"RD$" toggle) · Importe (mono 600, right)
  · quitar (28px outlined "−" button). Rows 9px 12px padding, 1px `rgba(128,101,21,.09)` dividers. Footer line:
  "4 artículos · 6 unidades" + "F2 Buscar · F10 Limpiar".
- Bottom grid 1fr / 340px: left card "Otras acciones" (Guardar cotización, Prefacturas, Historial, Limpiar
  carrito as 34px outlined buttons; "Agregar nota o condiciones" ghost button); right card totals: Subtotal,
  Descuento (red, negative), ITBIS (18 %), Total 26px mono with top rule; then 44px row `44px | 1fr` = print icon
  button + gold "Cobrar"; "Cancelar factura" ghost below.
- Sticky action bar (existing `.nxFacBar`, restyled): translucent `rgba(255,254,250,.72)` +
  `backdrop-filter: blur(20px) saturate(180%)`, top hairline gold .12; [×] cancel, [save] draft, "Total RD$ …"
  20px mono, gold "Cobrar RD$ …" (min 200px). Same buttons and functions as `facBarraSync()`.
- Mobile: the same list stacks (each row becomes two lines: name+chips / price·qty·amount), header strip wraps to
  two rows, sticky bar stays.

### 12.5 Inicio móvil (390)
- Top bar `rgba(10,10,10,.92)` + blur 20px, safe-area padding, bottom hairline gold .22: 38px translucent
  buttons (menu, search, alerts with gold dot) and the wordmark. No bottom tab bar.
- Greeting 22px/700/-.015em + 12.5px sub-line; 48px gold "Vender" full width; 4 KPI cards in 2 columns (value
  20px mono); 8 access tiles in 4 columns (38px Warm-Canvas square + 11.5px label); "Ventas de hoy" card with
  "Ver todas" link and 3 rows (client / item / mono amount).

### 12.6 Menú móvil (drawer)
- 300px black panel from the left, gold edge, close button top-right, sections as in 12.1 (14px items), user
  footer; visible grab handle on its right edge. Page behind: dimmed `rgba(10,10,10,.42)` and scaled to .96.
- Behaviour (§10): opens/closes 1:1 with the finger (Pointer Events, grab offset), spring on release (damping
  .8, response .3) with velocity handoff and momentum projection, rubber-band past the edge, interruptible
  mid-flight, `prefers-reduced-motion` → cross-fade.

### 12.7 Tokens board (for the CSS layer)
- Palette roles as §2; chips selected = black; focus ring = gold; state badges green/amber/red light fills;
  buttons flat (no gradients), `:active` scale(.97) 100ms, pointer hover -1px; cards 12px; motion values as §10.

### 12.8 Implementation plan (next delivery, branch, unpublished)
1. `studio-brand-theme.css`: remove gold gradients (flat `#C9A227` + black text), reduce `!important`, apply §3
   font stack, chips black, focus ring, translucent bars, `prefers-reduced-motion/transparency/contrast`.
2. Icons: every `ti-*` in POS markup in outline; app tiles per 12.2; never `-filled`.
3. New `parches-pos-motion.js` (presentational only): pointer-down feedback, 22ms stagger on real tab changes,
   draggable mobile drawer with spring + velocity, no animation replay on data refresh.
4. Factura list mode per 12.4 inside `renderFactura`/`pintarFactura` markup and CSS, keeping every function.
5. QA in Chromium 390/1280 and on the owner's iPhone; bitácora; no publish without "publícalo".

## 13. Sidebar Dock — approved implementation (2026-09-22)

The owner requested a substantially different sidebar and explicitly authorized publication. This section is an additive
refinement of §12.1 and §12.6; color, typography, icon and motion rules from §2, §3, §9 and §10 remain unchanged.

- **Desktop:** the black navigation surface becomes a floating 240px dock inset 12px from the viewport, with a 24px
  contour and a restrained 1px gold spine. It collapses to a 76px icon dock using the existing toggle.
- **Items:** 40px outline-icon tiles, 50px minimum rows and 15px corners. The active row uses a translucent gold fill,
  a 2px inset gold edge and a flat gold icon tile with a black glyph. No gold gradients.
- **Brand and profile:** 46px flat-gold brand tile at the top; user profile remains in a dark translucent surface at the
  bottom. Labels disappear only in desktop compact mode.
- **Mobile:** the same navigation becomes a floating drawer up to 300px wide, with 10px viewport breathing room,
  24px corners, dimmed/blurred backdrop and the existing open/close logic.
- **POS:** the internal POS sidebar follows the same geometry and state treatment.
- **Implementation:** `studio-sidebar-dock.css`, loaded after `studio-brand-theme.css`; presentation only, scoped to
  `html.nx-studio`, no new business logic, no new priority overrides and reduced-motion/transparency supported.


## 14. Relief pass — owner decision 2026-09-22 («que no quede plano o no se vea»)

After seeing 58.88 the owner asked for the UI not to look flat and for elements to be clearly visible. This section
supersedes the "flat, no gradients" wording of §12.7, §12.8 and §13. Palette (§2), typography (§3), icons (§9) and
motion (§10) do not change; only depth and contrast do.

- **Surfaces:** white with a 1px top highlight and a two-layer shadow (`--shadow-sm`: 1px contact + 8px/20px ambient
  at 14%); hover lifts to `--shadow-md`. Canvas darkened one step to `#F3F0E8` so white cards read as cards.
- **Icon tiles** (app launcher, product rows, KPI/label icons, nav): visible tile with a warm `#FBF9F3→#EBE7DA`
  gradient, 1px `rgba(10,10,10,.10)` border and inner highlight. App tiles turn gold on hover.
- **Gold:** soft vertical gradient `#DCB63E → #C9A227 → #B8921F`, top highlight, gold ambient shadow; hover brighter,
  `:active` darker with an inset shadow. Still one accent; still black text.
- **KPI cards:** 2px gold hairline fading to the right at the top edge.
- **Controls:** inputs/selects with a 1px inset shadow; composite search pills carry the inset on the pill, the inner
  field stays transparent. Chips white with a short shadow; selected chip black with a soft drop shadow.
- **Sidebar dock:** vertical `#1D1D1D → #0A0A0A` gradient, inner top/left highlight, deeper outer shadow; icon tiles
  and active row with gold gradient tile and gold glow.
- **Mute/steel text** darkened (`#85817A`, `#5B5951`) and hairlines raised to 16–18% so secondary content is legible.
- `prefers-contrast: more` keeps graphite borders; `prefers-reduced-transparency` removes the mobile header shadow.


## 15. Premium toast notifications — owner reference (2026-09-22)

The owner supplied a screen recording and requested replicating the **Premium** notification behavior. This is a
behavioral reference, not copied third-party code. The global `toast(type,title,message)` contract remains unchanged
so every existing module receives the upgrade automatically.

- **Placement:** bottom-right on desktop; full safe mobile width with 10px margins. Maximum four visible notices.
- **Structure:** semantic icon tile, short title, optional message, close control and a 3px lifetime indicator.
- **Types:** success green, information blue, warning amber and error coral/red. These colors communicate status only;
  they do not replace STUDIO gold as the brand accent.
- **Motion:** enter from the right with a controlled spring, exit along the same path, animate only transform and opacity.
  Hover/focus pauses dismissal. `prefers-reduced-motion` uses a short cross-fade.
- **Material:** high-opacity white surface, light state tint, restrained blur and two-layer shadow. Text stays high contrast.
  `prefers-reduced-transparency` gets an opaque white surface.
- **Accessibility and safety:** status/error live regions, 28px close control with an accessible name, escaped title/message
  content, explicit dismissal, automatic dismissal after 4.5 seconds and no interaction blocking.

## 16. Approved gold login — 2026-09-23

The owner selected the original gold mobile reference, rejected the alternate editorial layout and white color test,
and explicitly requested implementation and publication. This replaces the 58.96 presentation layer only.

- Single centered column with the original STUDIO logo, black background, restrained orbital gold halo,
  “Bienvenido”, “Inicia sesión en Studio”, two inputs and the gold action.
- Preserve the approved softly shaded gold button (owner-selected reference, consistent with §14).
- Staggered entry, slow orbital light, button sheen, arrow feedback, press response and touch ripple.
- Loading and success come from the existing authentication path; never simulate success in production.
- Mobile safe areas, scroll on short displays, 16px input text and 44px touch targets.
- Honor reduced motion and pause decorative effects when the login or document is hidden.
- Existing priority declarations are revised in place; no additional priority overrides are introduced.

- Follow-up owner request: emphasize the logo. Center it at 290px (maximum 94% of the form), retaining the original mark and soft halo.


## Tienda pública — refinamiento 2026-09-23

Entrada breve de portada con opacidad y desplazamiento; nombres de destacados siempre visibles. Plataformas con trazos discretos y composición móvil centrada. El movimiento continuo de productos solo se ejecuta cerca de la pantalla; las entradas se realizan una vez. Armado de hasta 20 fragmentos en escritorio y 15 en móvil, con versión estática para memoria limitada y movimiento reducido. Conserva la paleta y tipografía aprobadas.


## Cabecera pública — 2026-09-24

Por solicitud del dueño se retira el botón de WhatsApp de la cabecera y los enlaces al sistema interno de la tienda pública (cabecera y pie). El personal usa directamente `/app`. Esta decisión reduce exposición visual y no sustituye autenticación ni autorización.


## Acceso discreto del personal — 2026-09-24

Aclaración del dueño: debe poder entrar desde la propia web en cualquier dispositivo. Se añade al pie un icono outline de usuario con etiqueta «Personal», gris y sin tratamiento de botón principal. Área táctil mínima de 44 px y nombre accesible. Enlaza a `/app`. Sustituye la decisión anterior de retirar todos los enlaces internos; la cabecera continúa sin ese acceso.


## Portada de tres modelos — 2026-09-24

Dirección aprobada a partir de dos videos de referencia: producto grande, cambio coordinado de foto/nombre/especificaciones e iluminación neutra dentro del negro y oro. Selector manual de LQ-N9, LQ-H8 y LQ-HLD, flechas, teclado y gesto horizontal. Sin avance automático. En móvil: título, producto y controles, después datos y acción; escritorio en dos columnas. CTA al WhatsApp del modelo seleccionado. Usa fotografías existentes y datos del catálogo; no simula vistas traseras de un objeto 3D. Movimiento reducido cancela también transiciones en curso. Se conserva el acceso Personal en el pie.


## Referencias de efectos del dueño — 2026-10-11

El dueño mandó estas bibliotecas «para tomarlas como referencia para cuando queramos algo»: cuando pida un efecto o una animación, se mira aquí primero.
- **The Kitchen**: https://www.dqnamo.com/kitchen. Piezas que parecen objetos reales: impresora de recibos, «mantén presionado para confirmar», boleto perforado, botón que cambia, firma que se dibuja sola…
- **Originkit**: https://www.originkit.dev. ~590 efectos animados: fondos, textos, cursores, 3D.
- **GetLayers AI**: https://www.getlayers.ai. Instrucciones listas para que la IA haga páginas web de cine (plantillas, escenas 3D, fondos). Muchas son de pago: solo con el OK del dueño.
- **Stage**: https://getstage.co. Es un método: antes de programar una pantalla nueva grande, investigar la competencia, definir la estrategia, juntar referencias y dibujar el recorrido de las pantallas, y mostrar una maqueta. Es de pago y no hace falta: se hace con nuestras skills.
- **Raylight**: https://www.raylight.app. Videos de presentación hechos con capturas (cámara 3D, transiciones). Es referencia de estilo para videos de la tienda; se hacen sin pagar con HyperFrames o Remotion. La cuenta y los planes, solo con el OK del dueño.

Se rehacen en nuestro código con la línea gráfica de STUDIO (negro y oro, SF Pro, §10 movimiento): no se pega su código sin revisar la licencia, ni se conectan cuentas o MCP sin el OK del dueño. Los efectos pesados van solo en la tienda pública o el login, no en el POS. Lista completa e ideas por pantalla: `docs/REFERENCIAS-DISENO.md` (el mismo archivo en los 3 proyectos).


## Tablero de ventas — 2026-10-16

El dueño mandó la imagen de un tablero de ventas oscuro («mira ese Dashboard para mi sistema») y aprobó la maqueta con datos
reales («Excelente, aplícalo»). En el sistema se traduce a la línea STUDIO de siempre, igual que Inicio y Reportes.
- **Color:** lienzo cálido, tarjetas blancas y el oro como único acento. El tema Premium no lo oscurece: en STUDIO el POS no cambia de fondo, y una isla oscura chocaría.
- **Cabecera:** título 28 px/700/−.022em y una línea con el rango y el período con que se compara. Un control segmentado con pastilla que se desliza: Hoy, 7 días, Este mes, Mes anterior, Este año y Fechas. Al lado, «Metas» (solo el administrador) y «Actualizar».
- **Indicadores:** 4 tarjetas con montos en mono tabular, hilo dorado arriba y variación en verde o rojo semántico: Ventas, Meta, Ticket promedio y Facturas.
- **Gráficas:**
  - Barras oro. Las que quedan bajo la meta se ven en arena, y la meta va como línea discontinua.
  - La gráfica es por hora en «Hoy», por día hasta 62 días y por mes en rangos largos.
  - Formas de pago en dona, con la familia oro/grafito.
- **Equipo y productos:** rejillas de hasta 10 y 5 filas.
- **Movimiento (§10):**
  - La pastilla se mueve en 340 ms con la curva `(.22,1,.36,1)`.
  - Al cambiar de rango, los números corren 520 ms desde el valor que se ve en pantalla; se pueden interrumpir.
  - Las barras crecen una vez por cambio de rango.
  - El detalle de una barra sale al tocarla (pointer-down) o al pasar el ratón.
  - Con reducir movimiento no hay animación.
- **Teléfono:**
  - El período va en su propia fila, con desplazamiento horizontal interno.
  - Ventas y Meta ocupan todo el ancho; Ticket y Facturas van en dos columnas.
  - Las metas se escriben en campos a lo ancho. Sin desborde horizontal.
- **Sin `h1/h2/table`:** el tema Premium heredado los pinta con `!important`. Se usan bloques con `role="heading"` y `role="table"`, y no se agregaron `!important` nuevos.

## Espaciado de formularios (dueño, 29-oct-2026) — igual en los 3 proyectos
Viene del reel «Stop guessing your UI form spacing» (`DfFFnkBOllG`). El dueño pidió volverlo regla.
Idea: **lo que va junto queda pegado; lo que es de otro grupo se separa más.** No se adivinan espacios.

| Entre… | Espacio |
|---|---|
| Título de la ventana o tarjeta y su texto de ayuda | 8 px |
| Nombre del campo (etiqueta) y la cajita | 8 px |
| La cajita y su texto de ayuda o error debajo | 4 px |
| Un campo y el siguiente | 20 px |
| Un grupo y otro (encabezado → campos → botón principal → otras opciones) | 24 px |
| Botones o filas de una misma lista (por ejemplo «Continuar con…») | 8 px |
| Borde de la tarjeta a su contenido, en la PC | 48 px arriba y abajo · 40 px a los lados |
| Borde de la tarjeta a su contenido, en el celular (390 px) | 24 px arriba y abajo · 16 px a los lados |

- Se suma a las otras medidas: campos de 48 px de alto con letra de 16 px, botón principal de 54 px y todo lo que se toca de 44 px o más.
- Los formularios nuevos nacen así. Los que ya existen se corrigen cuando se tocan, sin rediseños masivos (regla anti-FOUC).
- Al entregar, se miden los espacios con Playwright a 390 y 1280 px y se anotan en la bitácora.

## Regla del dueño: todo «smart» (30-oct-2026)
> «Recuerda siempre poner todo smart.»

Toda pantalla, ventana o función nueva, y toda la que se toque, se entrega **smart**. El dueño lo definió así:
1. **Que piense por el usuario.** Valores ya puestos, autocompletar, formatos que se arman solos (cédula, teléfono, dinero), avisos antes de que algo falle y lo más usado a un toque.
2. **Que se vea elegante y moderno.** Acabado fino: vidrio, la regla de espaciado, movimientos suaves; nada que se vea viejo ni amontonado.
3. **Que funcione igual de bien en iPhone y en PC.** Diseñado primero para el celular, sin nada cortado ni que se salga, y aprovechando el ancho de la PC.

Antes de entregar, revisar los 3 puntos y anotarlo en la bitácora. Si algo no puede ser smart, decirlo y por qué.

## Reglamento de microcopy (dueño, 30-oct-2026) — igual en los 3 proyectos
> «Simplificar… no ser tan descriptivo, pero que tenga su contexto. Vamos a usar ese reglamento para todo microcopy.»

**Microcopy** = todo texto corto de la pantalla: botones, avisos (toasts), etiquetas, títulos de ventanas, chips, estados vacíos, confirmaciones y mensajes de error. Vale para pantallas nuevas y para las que se toquen.

1. **Lo mínimo que se entienda solo:** verbo + qué + dato clave. «+ Delivery RD$ 50», «Cobrar RD$ 1,500», «Ya tiene delivery».
2. **Un botón antes que una pregunta.** Nada de «¿Desea…? Sí / No» si un solo botón hace lo mismo. La confirmación se deja solo para lo que no se deshace (borrar, vaciar, anular).
3. **Sin frases de ayuda debajo de los controles.** La explicación va detrás de la ⓘ.
4. **Avisos de 2 a 5 palabras** con el dato que importa: «Guardado», «Sin stock en Santiago», «Falta el IMEI». Errores: qué pasó y qué hacer, en una línea («Sin internet. Intente de nuevo.»).
5. **Etiquetas de 1 o 2 palabras:** «Cliente», «Precio», «Almacén»; sin dos puntos ni paréntesis.
6. **Sin relleno ni repetición:** nada de «por favor», «exitosamente», «usted puede…», «haga clic aquí»; no repetir en el texto lo que ya dice el título o el ícono.
7. **Mismo nombre para lo mismo** en todo el sistema (Prefactura, Delivery, Servicio, Custodia…).
8. **Formal y en usted,** en minúscula normal (sin MAYÚSCULAS), RD$ con 2 decimales.
9. **Contexto sin palabras de más:** el dato o el ícono dan el contexto (precio en el botón, nombre del nivel debajo, ícono de camioncito), no una frase.

Al entregar una pantalla se muestra al dueño la tabla **antes → después** de los textos que cambiaron.

## Reglamento smart en cada pedido (dueño, 31-oct-2026) — igual en los 3 proyectos
> «Un reglamento: siempre que pida algo, hazlo siempre con acción smart.»

Todo pedido, por pequeño que sea, se entrega **con acciones smart sin que el dueño tenga que pedirlas** (amplía la regla «todo smart» del 30-oct). Al construir, revisar esta lista y aplicar lo que encaje:
1. **Lee el contexto:** usa lo que ya se sabe (tipo de cliente, almacén, lo que hay en la lista, lo escrito) para poner valores, precios y colores solos.
2. **Muestra el estado:** el botón o la fila dice qué va a pasar o qué ya pasó (precio que pondrá, «✓ Agregado», color por nivel, «Sin stock»).
3. **Sugiere el siguiente paso:** marca lo que probablemente falta (punto naranja, botón destacado), sin preguntas «¿Desea…?».
4. **Un toque hace y deshace:** el mismo control pone y quita; nada se duplica por doble toque.
5. **Evita el error antes de que ocurra:** apaga lo que no se puede (sin stock, sin permiso) y avisa corto por qué.
6. **Lleva el cursor a donde sigue:** al agregar algo que necesita un dato (monto, IMEI), el cursor queda ahí.
7. **Respeta permisos y dinero:** lo smart nunca salta un candado de precio, permiso o inventario; lo que toca dinero se queda explícito.

**Al entregar:** el informe al dueño lleva una tabla corta **«Qué hace solo»** con cada acción smart, y la bitácora la repite.

## Cinco directrices visuales (dueño, 31-dic-2026: «guarda en la memoria esas directrices») — igual en los 3 proyectos

Valen para pantallas nuevas y las que se rediseñen. No son permiso para rehacer pantallas que ya funcionan.

1. **Espacios en múltiplos de 8** (8, 16, 24). El 4 solo dentro de un control.
2. **Esquinas que encajan:** radio de adentro = radio de afuera menos el espacio entre los dos (20 con 8 de espacio → 12).
3. **Una sola familia de íconos** (Tabler de línea), mismo grosor y sin emojis.
4. **Un solo protagonista por pantalla.** Un número importante sale grande una sola vez; en Factura, el total de la barra de cobrar.
5. **Un solo color de acento, para la acción principal;** lo demás, neutro. Verde, ámbar y rojo solo para estados.

**Excepción aprobada:** en «Buscar artículo» del taller el color dice el nivel de precio (naranja final, azul por mayor, amarillo extremo),
solo en el «+» pequeño y en la tarjeta del detalle. El precio va como texto.
