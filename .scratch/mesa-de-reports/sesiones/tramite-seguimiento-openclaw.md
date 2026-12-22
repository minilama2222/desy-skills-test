# Acta de sesión: tramite-seguimiento-openclaw

**Estado:** cerrada
**Fecha de apertura:** 2026-12-21
**Fecha de cierre:** 2026-12-22
**Ámbito:** sesión de OpenClaw que maquetó `tramite-detalle-redis-seguimiento` en `/root/work/desy-carpeta-seguimiento`, según su handoff del 2026-12-21; verificación de los descubrimientos D1–D10.

## Ámbito

- **Dentro:** las pistas D1–D10 del handoff
  `/root/work/desy-carpeta-seguimiento/handoff-2026-12-21-tramite-seguimiento.md`
  (copia en `dist/` y publicada en
  `https://lavidadelosgorilas.org/download/desy-skills-handoff/handoff-2026-12-21-tramite-seguimiento.md`),
  contrastadas con el proyecto `desy-carpeta-seguimiento`, `node_modules/desy-html`
  17.0.2 y el árbol actual `vendor/desy-skills` (pin `59c47c4`).
- **Fuera de verificación:** el resultado (paridad PIL, a11y) y la sección «Lo que
  sí funcionó» del handoff, por recorte del humano («Todo d1-d10»). No hay nota
  de juez ni Caso asociado en `casos/`; el handoff es el testimonio de la sesión
  de OpenClaw, no una nota de juez.
- **Aviso de entorno:** el humano avisó de un run de `npm run suite` en curso
  (hasta 2 horas). La mesa no ejecutó ni modificó `reports/suite`, `reports/ejecuciones`,
  `vendor/`, `casos/` ni el proyecto maquetado; solo hizo lecturas y un cálculo
  de `arbolHash` del árbol actual.

### Historial de cambios de ámbito

| Fecha | Ámbito anterior | Ámbito nuevo | Motivo |
|---|---|---|---|
| 2026-12-21 | Handoff completo: resultado, D1–D10 y «Lo que sí funcionó» | D1–D10 | El humano responde «Todo d1-d10» al recorte ofrecido |

## Fuentes y procedencia

| Fecha | Tipo (texto/visión) | Fuente | Modelo | Ejecución | `arbolHash` | Origen de las secciones |
|---|---|---|---|---|---|---|
| 2026-12-21 | handoff (no juez) | `/root/work/desy-carpeta-seguimiento/handoff-2026-12-21-tramite-seguimiento.md` | sin modelo declarado | — (no hay JSON de Ejecución) | `8889ffcfd059c5f8e3e7400824de0e35a1ecae1abb6ffa66199a470e20142407` (árbol actual; el humano confirma que es el usado) | `vendor/desy-skills/skills` actual, pin `59c47c4`; hash calculado en lectura con `hashDelArbolDeSkills` |
| 2026-12-21 | testigo del plan | `/root/work/desy-carpeta-seguimiento/.desy/tramite-detalle-redis-seguimiento.plan.md` | — | — | — | Testigos de los pasos del plan (`LISTO`) |
| 2026-12-21 | proyecto | `/root/work/desy-carpeta-seguimiento` (`package.json`, `src/tramite-detalle-redis-seguimiento.html`, `vite.config.js`, `node_modules/desy-html` 17.0.2, commit `37748bd`) | — | — | — | Fuente primaria del Artefacto y del starter v13.0.2; `vite.config.js` idéntico al starter cacheado en `.scaffold-cache/desy-html-starter` |

**Procedencia:** el humano confirmó que el árbol de skills usado por OpenClaw es
el actual `vendor/desy-skills` (pin `59c47c4`). Su `arbolHash` calculado es
`8889ffcfd059c5f8e3e7400824de0e35a1ecae1abb6ffa66199a470e20142407`. No hay
modelo declarado ni Ejecución de suite; el handoff no es una nota de juez. Las
citas de `SKILL.md` se hacen por título de sección y se contrastan contra ese
árbol.

## Pistas verificadas

| # | Pista (afirmación del handoff) | Tipo (hecho/opinión) | Fuente (nota, línea o sección) | Verificación | Resultado | Clasificación |
|---|---|---|---|---|---|---|
| 1 | Paridad PIL y checklist a11y | hecho | handoff §1, líneas 13–17 | fuera de alcance de verificación por recorte del humano | no verificada | — |
| 2 | D1: los skills mandan `src/templates/pages/*.njk`, pero el starter stock v13.0.2 solo compila `src/*.html`; la página se perdió en silencio con build verde | hecho | handoff §2 D1, líneas 24–29 | `vite.config.js:188-216`: `glob('*.html', { cwd: 'src' })` y salida a `dist/<fichero>.html`; el proyecto tiene `src/tramite-detalle-redis-seguimiento.html` y `src/templates/pages/` solo contiene `_template.home.njk` y `_template.test.njk` (no compilados). Los skills sí dicen `src/templates/pages/`: `desy-implement-component` líneas 437-438; `desy-scaffold-project` 343,353; `desy-choose-page-template` 91-92,134-136,170,178. `vite.config.js` es idéntico al starter cacheado `37748bd` | confirmada | `skill` |
| 3 | D2: `_template.logged.njk` trae header demo («Gestor de expedientes», Ana Pérez) y los skills solo avisan de `with-header-advanced`; la cabecera MiA obliga a overridear `headerBlock` entero (~100 líneas, menú móvil incluido) | hecho | handoff §2 D2, líneas 31–36 | `node_modules/desy-html/src/templates/pages/_template.logged.njk:14-110` contiene `componentHeader` con «Gestor de expedientes» (líneas 22,25,65), «Ana Pérez» (45,89) y `<nav>` móvil (líneas 55-107). `desy-choose-page-template` solo avisa de `with-header-advanced` en líneas 21-23,111-136,154,187-188. La página overridea `headerBlock` en `src/tramite-detalle-redis-seguimiento.html:181-306` (127 líneas; `<nav>` móvil en 256-304, 49 líneas) | confirmada | `skill` |
| 4 | D3: `accordion-history` no existe para los skills (0 menciones) y es el componente principal; hay que leer yaml/ejemplos en `node_modules`; el macro documenta dos bugs | hecho/opinión | handoff §2 D3, líneas 38–43 | 0 menciones en los `SKILL.md` de `desy-*`; pero hay 4 menciones en `desy-component-recognizer/assets/catalog.json:363,420,433` y `catalog-summary.md:7` (catálogo visual, no ficha de implementación). Macro en `node_modules/desy-html/src/templates/components/accordion-history/_template.accordion-history.njk:12-17` documenta los dos bugs; `params.accordion-history.yaml` define `idPrefix`, `allowToggle`, `allowMultiple`, `showControl`, `items[].open/status/show/hide`. La página usa 7 ítems, `allowMultiple: true` (línea 424) y `open: true` en el séptimo (461) | confirmada con matiz: 0 en `SKILL.md`, 4 en assets de `component-recognizer` | `skill` |
| 5 | D4: el timeline necesita clases Tailwind crudas que `desy-styles-reference` manda evitar | hecho/opinión | handoff §2 D4, líneas 45–49 | El macro usa 21 clases crudas (`-my-px`, `-top-px`, `-left-5`, `-left-6`, `h-6`, `top-6`, `top-5`, `w-3 h-3`, `border-2`, etc.) en `_template.accordion-history.njk:56,129-183`; la página usa `mt-6` como espaciador 6 veces (líneas 44,76,96,116,136,150). `desy-styles-reference` → «Cuándo usarla» línea 13 dice «NO usar para: implementar componente con macro existente (la macro ya aplica tokens — no tocar)»; «Errores típicos que evita» y «Anti-patterns» prohíben utility Tailwind por defecto (`p-4`, `gap-3`…). El matiz: las clases crudas del macro son de la librería; el `mt-6` de la página sí es del maquetador | confirmada con matiz de alcance | `skill` |
| 6 | D5: `meta.html` + `description` por defecto duplican licencia y dirección y añaden 8 px de alto; se arregla con `description: {}` y moviendo el contenido a `description.html` con dos `div` | hecho | handoff §2 D5, líneas 51–55 | `_template.footer.njk:62-66` pinta `meta.html` dentro de un `<div class="mb-sm"><p>` y `68-92` pinta `description` si existe; si no, la rama `else` pinta licencia y dirección por defecto (con branding o fallback). `params.footer.yaml:40` documenta el default. La página final tiene `description.html` con dos `<div><p>` (líneas 493-495) y `meta.items` (470-492); `dist` renderiza una sola vez licencia/dirección (línea 1015). La duplicación está confirmada por plantilla; el «+8 px» es medición del handoff sin captura previa disponible: no verificable de forma independiente | confirmada la duplicación; +8 px no verificable | `skill` |
| 7 | D6: un error de render Nunjucks imprime `Error processing file …` y aun así termina con «✅ Custom build completed» y exit 0 | hecho | handoff §2 D6, líneas 57–60 | `vite.config.js:188-220`: el `catch` de cada fichero solo hace `console.error` y no re-lanza ni marca `exitCode`; el `catch` exterior también traga. `closeBundle` llama a `processNunjucksFiles` (931), `validateBuild` (935) y después `console.log('✅ Custom build completed')` (937). `validateBuild` (413-…) recorre los HTML existentes en `dist`; no exige que exista el fichero de la página | confirmada | `skill` |
| 8 | D7: `subheaderBlock` está listado pero sin guía; el gold monta breadcrumbs + `h3` + details con description-list en grid + menu-horizontal con iconos solo móviles, y el `h1` real es «Seguimiento» con `lg:sr-only` | hecho/opinión | handoff §2 D7, líneas 62–66 | `desy-choose-page-template:156-157` solo lista `subheaderBlock` y sub-bloques; 0 menciones de `subheaderBlock` en `desy-implement-layout-patterns`, `desy-implement-component` y `desy-implement-pattern`. La página monta en `subheaderBlock` (líneas 308-417): `componentBreadcrumbs` (313), `h3` con span `lg:c-h2` (321-325), `componentDetails` «Mostrar detalles» (327-329), tres `componentDescriptionList` en grid de 4 con `col-span-2` (335-380), `componentMenuHorizontal` con iconos `lg:hidden` (391-410). `h1` real en línea 419: `<h1 class="c-h3 mb-xs lg:sr-only">Seguimiento</h1>` | confirmada | `skill` |
| 9 | D8: la página usa 10 componentes y las skills solo tienen ficha de ~7; el resto remite a `node_modules` | hecho/opinión | handoff §2 D8, líneas 68–71 | Corrección de conteo: la página importa 12 macros de componente (`src/tramite-detalle-redis-seguimiento.html:5-16`: accordion-history, breadcrumbs, button, character-count, description-list, details, dropdown, footer, header, menu-horizontal, nav, pill) y además maqueta el modal a mano en `modalBlock` (500-…); 13 si se cuenta el modal. `desy-implement-component` sí tiene fichas de input-group, checkboxes/radios, fieldset, table-advanced y listas de macros con `caller` (card, modal, dialog, dropdown, details, alert, item, media-object, fieldset, tooltip) y atómicos (button, input, select, pill, card); pero 0 menciones de accordion-history, breadcrumbs, character-count, description-list, menu-horizontal, footer, header y nav. El catálogo de `desy-component-recognizer` tiene 57 componentes visuales, no params de implementación | confirmada la brecha; corregido el conteo (12 macros/13 con modal; no 10 ni ~7 fichas) | `skill` |
| 10 | D9: MiA parece `logged-selector` por la tabla de `desy-choose-page-template`, pero el gold usa `_template.logged.njk`; el gold manda cuando hay duda | opinión | handoff §2 D9, líneas 73–76 | Hechos: `desy-choose-page-template:49-50` asigna `logged` a «WebApp autenticada base (sin selector de apps)» y `logged-selector` a «WebApp autenticada con selector de apps (gestor, intranet con varias apps)»; la página extiende `pages/_template.logged.njk` (línea 2); la cabecera tiene subnav MiA, nav Inicio/Notificaciones/Trámites/Citas previas y dropdown «Más» con 10 secciones (líneas 184-208). La lectura «parecería logged-selector» es interpretación; el criterio «Más» desplegable vs selector de apps no está en el skill | hechos confirmados; la recomendación es opinión | `skill` |
| 11 | D10: el header de `logged` se define con parámetros de `componentHeader`, no con `branding.organization.name`; el branding tampoco pinta nada en este caso | hecho/opinión | handoff §2 D10, líneas 78–80 | `_template.logged.njk` no contiene ninguna referencia a `branding` (grep vacío); su `headerBlock` llama a `componentHeader` con parámetros fijos (líneas 14-110). `desy-choose-page-template:23` y 122 solo dicen que `with-header-advanced` no lee `branding`. Matiz: `_template.footer.njk:1-17` sí lee `branding` para valores por defecto (licencia, organización, logo FEDER); sin carpeta `branding/` el starter usa los defaults de `desy-html` (`vite.config.js:504-517`) y el pie renderizado coincide con el gold (logo FEDER y description personalizada) | confirmada con matiz: header no lee branding; footer sí usa branding/defaults | `skill` |
| 12 | Lo que funcionó (preflight, clon fresco, macros, design-match, preview) | hecho/opinión | handoff §3, líneas 82–90 | fuera de alcance de verificación por recorte del humano | no verificada | — |

## Decisiones por clasificación

| # | Clasificación | Decisión | Destino / enlace |
|---|---|---|---|
| D1 | `skill` | Corregir la ruta de páginas en `desy-implement-component`, `desy-scaffold-project` y `desy-choose-page-template`: el starter stock compila `src/*.html`; `src/templates/pages/` es de proyectos derivados. Añadir comprobación de que existe `dist/<pagina>.html` y aviso de rutas relativas al cambiar de carpeta. Aprobada en gate humano del 2026-12-22 | [`peticion-ruta-paginas-starter-stock.md`](../../bucle-de-refinamiento/peticiones/peticion-ruta-paginas-starter-stock.md) |
| D2 | `skill` | Extender el aviso de cabecera demo de `with-header-advanced` a `_template.logged.njk` y documentar el override de `headerBlock` con `componentHeader` + `caller`/offcanvas. Aprobada en gate humano del 2026-12-22 | [`peticion-logged-cabecera-demo.md`](../../bucle-de-refinamiento/peticiones/peticion-logged-cabecera-demo.md) |
| D3 | `skill` | Añadir ficha de `accordion-history` (params, ejemplo de seguimiento, los dos bugs del macro) en `desy-implement-component`; dejar claro que el catálogo de `component-recognizer` no sustituye la ficha de implementación. Aprobada en gate humano del 2026-12-22 | [`peticion-accordion-history-ficha-y-geometria.md`](../../bucle-de-refinamiento/peticiones/peticion-accordion-history-ficha-y-geometria.md) (agrupa D3+D4) |
| D4 | `skill` | Documentar en la ficha de `accordion-history` la geometría del timeline (clases crudas necesarias) y aclarar en `desy-styles-reference` que las utilidades crudas del macro son de la librería y no deuda del maquetador; el `mt-6` de la página sí es del maquetador. Aprobada en gate humano del 2026-12-22 | Se agrupa con D3 en [`peticion-accordion-history-ficha-y-geometria.md`](../../bucle-de-refinamiento/peticiones/peticion-accordion-history-ficha-y-geometria.md) |
| D5 | `skill` | Documentar la interacción `meta.html` / `description` del footer (`componentFooter`) en `desy-choose-page-template`: `meta.html` se suma a la descripción por defecto; usar `description.html` con dos `div` para paridad. El +8 px queda como medición del handoff no verificada. Aprobada en gate humano del 2026-12-22 | [`peticion-footer-meta-y-description.md`](../../bucle-de-refinamiento/peticiones/peticion-footer-meta-y-description.md) |
| D6 | `skill` | Añadir a `desy-scaffold-project`/`desy-implement-component` el aviso de build verde falso: comprobar `dist/<pagina>.html` y buscar `Error processing file` en la salida, no fiarse de «✅ Custom build completed». Aprobada en gate humano del 2026-12-22 | [`peticion-build-verde-falso.md`](../../bucle-de-refinamiento/peticiones/peticion-build-verde-falso.md) |
| D6 upstream | `harness` / starter | Arreglo de raíz en `desy-html-starter`: que `processNunjucksFiles` propague el error o marque `process.exitCode = 1`. Aprobado en gate humano del 2026-12-22 y pasado a `ready-for-agent` | [`01-build-verde-falso-nunjucks.md`](../../desy-html-starter/issues/01-build-verde-falso-nunjucks.md) |
| D7 | `skill` | Reescrita tras investigar los bloques de las 14 plantillas: `desy-choose-page-template` recibe el inventario/matriz de bloques por plantilla (incluye `headerContentBlock`, sub-bloques solo en `logged-selector-subheader`, bloques de edición y contenido demo/default). El patrón de composición de subcabecera queda como Petición separada en `desy-implement-layout-patterns` | [`peticion-bloques-plantillas.md`](../../bucle-de-refinamiento/peticiones/peticion-bloques-plantillas.md) + [`peticion-subcabecera-detalle.md`](../../bucle-de-refinamiento/peticiones/peticion-subcabecera-detalle.md) |
| D8 | `skill` | Reescrita con la opción 4: reforzar en `desy-implement-component` el procedimiento de descubrimiento (`ls` + leer `params.<X>.yaml`/`_examples.<X>.njk`), la regla de nombres kebab-case → `component<PascalCase>` y una lista corta de componentes con trampa (8), sin fichas por componente, sin índice de 57 ni assets nuevos. La ficha detallada de `accordion-history` sigue en D3. Corregido el conteo en la evidencia (12 macros; 13 con modal) | [`peticion-descubrimiento-componentes.md`](../../bucle-de-refinamiento/peticiones/peticion-descubrimiento-componentes.md) |
| D9 | `skill` | Ampliada: criterio «Más» desplegable → `logged` con `customNavigationHtml`, nota de `logged-out` (pública sin auth; cabecera `componentHeader` mínima sin nav/usuario ni demo; `subheaderBlock` vacío) y regla «el gold manda en duda» | [`peticion-elegir-plantilla-logged.md`](../../bucle-de-refinamiento/peticiones/peticion-elegir-plantilla-logged.md) |
| D10 | `skill` | Ampliada a todas las plantillas: qué pinta `branding` (head, logos/homepage de `componentHeader` y `header-mini`, defaults del footer, variables CSS de fondos/logos EU del plugin) y qué no (textos/nav/usuario demo), incluido `logged-out` y el caso sin carpeta `branding/`; nota en `desy-scaffold-project` junto a `init:branding` | [`peticion-branding-logged.md`](../../bucle-de-refinamiento/peticiones/peticion-branding-logged.md) |

**Gate humano (2026-12-22):** el humano aprueba todo: redactar las 9
Peticiones con D3+D4 agrupadas, añadir el ticket upstream del starter para D6 y
dejar el +8 px de D5 como medición del handoff no verificada. Las Peticiones
y el ticket upstream quedan escritos y enlazados; ninguna se ha aplicado.

**Aprobación final (2026-12-22):** tras revisar D7–D10 y reescribir D7, D8,
D9 y D10, el humano da el OK a las Peticiones. Quedan en estado `propuesta`,
listas para la fase 3 (`refinar-skill`), que vive en el repo `desy-skills` y no
se ejecuta desde esta mesa.

## Evidencia citada

- `handoff-2026-12-21-tramite-seguimiento.md:1-115` — testimonio de la sesión
  OpenClaw; D1–D10 y evidencia declarada.
- `.desy/tramite-detalle-redis-seguimiento.plan.md` — pasos y testigos (`LISTO`).
- `vite.config.js:188-220,413-…,925-937` — `processNunjucksFiles` solo lee
  `src/*.html`, traga errores con `console.error`, y `closeBundle` termina con
  «✅ Custom build completed»; `validateBuild` no exige el HTML de la página.
- `src/tramite-detalle-redis-seguimiento.html:2,5-16,44,76,96,116,136,150,181-306,308-417,419,422-463,468-497,500-…`
  — extiende `logged`, 12 macros importados, `mt-6` espaciadores, override de
  `headerBlock`, `subheaderBlock` completo, `h1` con `lg:sr-only`, 7 ítems de
  `accordion-history` (`allowMultiple` y `open`), footer con `description.html`
  y modal a mano.
- `node_modules/desy-html/src/templates/pages/_template.logged.njk:14-110` —
  header demo «Gestor de expedientes»/«Ana Pérez» y `<nav>` móvil.
- `node_modules/desy-html/src/templates/components/accordion-history/_template.accordion-history.njk:12-17,56,129-183`
  — bugs documentados y clases crudas del timeline;
  `params.accordion-history.yaml` — parámetros.
- `node_modules/desy-html/src/templates/components/footer/_template.footer.njk:62-92`
  y `params.footer.yaml:37-43` — `meta.html` + `description` por defecto.
- `node_modules/desy-html/src/templates/components/footer/_template.footer.njk:1-17`
  y `vite.config.js:504-517` — defaults de branding del footer y fallback del
  starter sin carpeta `branding/`.
- `vendor/desy-skills/skills/desy-implement-component/SKILL.md:437-438` y
  «Macros compuestos»/«Macros con `caller`»/«Macros atómicos» — ruta
  `src/templates/pages/` y cobertura de fichas.
- `vendor/desy-skills/skills/desy-scaffold-project/SKILL.md:343,353` — ruta
  `src/templates/pages/*.njk`.
- `vendor/desy-skills/skills/desy-choose-page-template/SKILL.md:21-23,49-50,91-92,111-136,154-157,163,170,178,187-188`
  — aviso solo para `with-header-advanced`, tabla de plantillas, bloques y ruta.
- `vendor/desy-skills/skills/desy-styles-reference/SKILL.md:13,18-23,36,50,116-138,320-324`
  — alcance (no tocar macro existente), prohibición de utilities Tailwind por
  defecto y tokens de espaciado.
- `vendor/desy-skills/skills/desy-component-recognizer/assets/catalog.json:363,420,433`
  y `catalog-summary.md:7` — menciones de `accordion-history` en el catálogo
  visual (0 en `SKILL.md`).

## Dudas abiertas y siguiente paso

- **Dudas abiertas:**
  1. D5: el «+8 px» del footer sigue siendo medición del handoff sin captura
     previa; no se ha podido verificar de forma independiente y así queda
     anotado en la Petición.
  2. D6 upstream: el ticket del starter queda aprobado y en `ready-for-agent`
     para llevarlo al repo `desy-html-starter`; no se implementa aquí.
  3. Hay un run de `npm run suite` en curso avisado por el humano; la mesa no lo
     ejecutó ni tocó sus salidas.
- **Siguiente paso:** las Peticiones quedan en `.scratch/bucle-de-refinamiento/peticiones/`
  en estado `propuesta`; el dueño del bucle es `refinar-skill`. El ticket
  upstream de D6 queda en `.scratch/desy-html-starter/issues/` en
  `ready-for-agent`, aparcado para más tarde.
- **Revisión 2026-12-22:** el humano pide investigar todos los bloques de
  plantilla antes de hablar solo de `subheaderBlock` (D7), entender la opción 4
  de segmentación de `desy-implement-component` (D8) y ampliar D9/D10 a
  `logged-out` y al papel de `branding` en todas las plantillas. D7 se reescribe
  como inventario de bloques (`peticion-bloques-plantillas.md`) y el patrón de
  subcabecera queda como Petición separada; D9 y D10 se amplían. Para D8 el
  humano elige la opción 4: procedimiento de descubrimiento + regla de nombres +
  lista corta de componentes con trampa, sin fichas ni índice de 57 ni assets.
- **Cierre:** `cerrada` (D7–D10 revisadas y decididas el 2026-12-22; no quedan
  acciones pendientes sin dueño en la mesa).

> **Aviso:** esta acta cita evidencia; no copia reports enteros ni secretos. La
> nota del juez es opinión, no un Grade ni un veredicto.
