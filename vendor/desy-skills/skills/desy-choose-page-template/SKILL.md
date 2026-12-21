---
name: desy-choose-page-template
description: "Pick the right DESY page template (portal, logged, logged-selector, logged-out, edit-fixed, etc.) by page type. Library-agnostic. Use before scaffolding."
---

# desy-choose-page-template

Ayuda a decidir qué plantilla de página DESY usar para una página nueva o una migración, según el tipo de página. La decisión es **independiente de la librería**: las mismas plantillas existen en `desy-html` (como `_template.X.njk`) y en `desy-angular` (como `X-layout`).

## Cuándo usarla
- **Triggers:** *"¿qué plantilla uso?"*, *"¿qué layout le pongo?"*, *"¿qué `_template.X.njk`?"*, *"¿qué `X-layout`?"*, *"estoy maquetando un portal / webapp / login / wizard / 404"*, *"es página pública o autenticada"*, *"¿con header-advanced o header normal?"*.
- **Cargar:** tras `desy-choose-library`, antes de `desy-scaffold-project` + `desy-implement-*`.
- **NO usar para:** librería sin decidir (→ `desy-choose-library`), implementar contenido dentro de plantilla (→ `desy-implement-layout-patterns` + `desy-implement-pattern` + `desy-implement-component`), afinar visualmente (→ `desy-design-match`), reconocer desde imagen (→ `desy-component-recognizer`).

## Posición en el workflow DESY
Paso **2** de la secuencia de `desy-preflight-check` — antes de implementar. Si hay imagen de referencia, `desy-component-recognizer` (paso 1) va ANTES.

## Errores típicos que evita
- ❌ **`_template.home.njk` para páginas que no son la home del starter**: solo aplica a la home de `desy-html-starter`. Si la usas para un 404 o portal, sale con header local del starter en lugar del institucional. Patrón detectado en validación del 404 del Portal de Salud (2026-07-04).
- ❌ **Asumir que la cabecera visible define la plantilla**: la cabecera puede tunearse en cualquier plantilla; el factor decisivo es la **familia** (portal, sin sesión, webapp, edición), no la cabecera concreta.
- ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** Si el componente del chrome ya recibe el dato por parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro. **Excepción:** plantillas de demostración como `with-header-advanced`, cuya cabecera no está parametrizada; ahí se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»).
- ❌ **Extender `with-header-advanced` sin personalizar la cabecera** si el portal no es el Portal de Salud: saldrá con «Portal de Salud» y el menú de ejemplo.
- ❌ **Esperar que `branding` cambie la cabecera de `with-header-advanced`**: esa plantilla no lee `branding`; `branding.organization.name` es el nombre de la organización, no el título del portal.
- ❌ **Inventar nueva plantilla**: las 10 de la tabla oficial cubren el 95% de páginas institucionales.
- ❌ **Confundir plantillas con patrones atómicos**: las plantillas son el chrome completo; los patrones atómicos son secciones dentro de `contentBlock`.
- ❌ **Elegir plantilla por la cabecera que se ve en una imagen** sin verificar la familia.
- ❌ **Saltar este paso e ir directo a `desy-implement-pattern`**: sin plantilla, no sabes dónde montar el patrón.

## Siguiente skill típica
→ **`desy-scaffold-project`** si preflight = NO_EXISTE. → Paso 3: si la página pide un patrón de negocio, **`desy-implement-pattern`** primero; después **`desy-implement-layout-patterns`** para estructurar `contentBlock` y **`desy-implement-component`** para componentes sueltos. Si hay imagen y aún no se cargó `desy-component-recognizer`: hacerlo retroactivo. Si página es solo chrome sin `contentBlock` personalizado: `desy-design-match` (paso 4) directo.

## Related

DESY define **4 familias de plantillas** + plantillas especiales. La distinción principal es **portal público vs webapp** (con o sin auth):

- **Portal o sitio web informativo** (público, navegación institucional, sin login): cabecera `header-advanced` de 3 bandas. Solo este tipo usa `with-header-advanced`.
- **WebApps** (públicas sin loguear, o autenticadas tras loguear): cabecera `header` normal de 1 banda. El resto de plantillas pertenecen a esta categoría.
- **Edición de contenido** (formularios de edición con cabecera de edición): variante de webapp.
- *Especiales*: `home` (solo para la home del starter, **NO usar en producción**), `mfe*` (iframes MFE), `test` (solo para tests).

**Regla clave**: solo `with-header-advanced` tiene 3 bandas. El resto tiene header normal (1 banda). Si la página es de un portal informativo público, header-advanced. Si es una webapp (login, gestor, app autenticada), header normal.

## Tabla de selección

| Tipo de página / caso | Plantilla desy-html | Layout desy-angular | Cabecera | Notas |
|---|---|---|---|---|
| **Portal o sitio web informativo** (home de portal, secciones, **404**) | `_template.with-header-advanced.njk` | `advanced-header-layout` | `header-advanced` (3 bandas) | Único caso con header-advanced. Para portales institucionales como Portal de Salud, Vivienda, etc. |
| **WebApp sin loguear** (mapa web, accesibilidad, landing, login) | `_template.logged-out.njk` | `logged-out-layout` | `header` normal (1 banda) | Páginas públicas de una webapp, antes de autenticarse. |
| **WebApp autenticada base** (sin selector de apps) | `_template.logged.njk` | `logged-layout` | `header` normal (1 banda) | Webapp autenticada simple. |
| **WebApp autenticada con selector de apps** (gestor, intranet con varias apps) | `_template.logged-selector.njk` | `logged-selector-layout` | `header` normal (1 banda) | Permite cambiar entre apps desde la cabecera. |
| **WebApp cabecera fija** (sticky al scroll) | `_template.logged-selector-fixed.njk` | `logged-selector-fixed-layout` | `header` normal (1 banda) | Cabecera visible al hacer scroll. |
| **WebApp cabecera fija + headroom.js** | `_template.logged-selector-fixed-headroom.njk` | `logged-selector-fixed-headroom-layout` | `header` normal (1 banda) | Cabecera se oculta al bajar, aparece al subir. |
| **WebApp con subcabecera** | `_template.logged-selector-subheader.njk` | `logged-selector-subheader-layout` | `header` normal (1 banda) | Subcabecera bajo el header para navegación de contenidos relacionados. |
| **WebApp con menú lateral** (sidebar) | `_template.logged-selector-with-sidebar.njk` | `logged-selector-sidebar-layout` | `header` normal (1 banda) | Sidebar 25% + sección interior 75%. |
| **Edición cabecera fija** | `_template.edit-fixed.njk` | `edit-selector-fixed-layout` | `header` edición (1 banda) | Formulario de edición con cabecera de edición fija. |
| **Edición con sidebar sticky** | `_template.edit-fixed-with-sticky-sidebar.njk` | (componer con `logged-selector-sidebar-layout` + bloques edit) | `header` edición (1 banda) | Edición con menú lateral sticky. |

**Caso real validado (Portal de Salud, 2026-07-04)**: dentro del mismo dominio `salud.aragon.es` coexisten 2 apps distintas con plantillas distintas:

- **Portal Salud** (público) → `_template.with-header-advanced.njk` (header-advanced tuneado con "Portal de Salud" + nav institucional). Ej: página 404.
- **Gestor de expedientes** (webapp autenticada) → `_template.logged-selector.njk` (header normal con dropdown "Gestor de expedientes" + nav Inicio/Expedientes/Bandejas + user). Ej: inicio con cards, manual de ayuda con FAQs, wizard paso 1-3.

Lección: dentro de un mismo portal institucional pueden convivir múltiples webapps. La elección de plantilla NO se decide por "el sitio en general" sino por **la página concreta** y su contexto de acceso (público vs autenticado vs edición).

### Spinners

Las **6 plantillas `spinner-*`** son variantes de carga de las base. Se usan
cuando la página carga datos asíncronos; el spinner va en `pageSpinnerBlock`:

| Plantilla | Variante de |
|---|---|
| `spinner-plantilla-sin-loguear.html` | `plantilla-sin-loguear` |
| `spinner-plantilla-con-header-advanced.html` | `plantilla-con-header-advanced` |
| `spinner-plantilla-logueado-con-titulo-de-app.html` | `plantilla-logueado-con-titulo-de-app` |
| `spinner-plantilla-logueado-con-cabecera-fija.html` | `plantilla-logueado-con-cabecera-fija` |
| `spinner-plantilla-logueado-con-selector-de-app-y-subheader.html` | `plantilla-logueado-con-selector-de-app-y-subheader` |
| `spinner-plantilla-editar-con-cabecera-fija.html` | `plantilla-editar-con-cabecera-fija` |

### Cómo extender una plantilla

Las plantillas de página de `desy-html` **no son componentes completamente
parametrizados**: son puntos de partida de maquetación y, en muchos casos,
páginas de demostración. Algunos bloques traen contenido de ejemplo que no debe
quedarse en producción (por ejemplo, `headerBlock` en `with-header-advanced`,
las notificaciones de `notificationHeaderBlock` / `notificationFooterBlock`, o
los spinners de `pageSpinnerBlock` / `contentBlock`).

Cualquier bloque con contenido de ejemplo se puede personalizar de dos formas:

1. **Overridear ese bloque en la página** y escribir dentro el contenido real.
2. **Copiar la plantilla** desde `node_modules/desy-html/src/templates/pages/`
   a `src/templates/pages/` y editar allí el bloque. El proyecto busca primero
   en `src/templates` y después en `node_modules/desy-html/src/templates`, así
   que la copia local tiene prioridad sobre la de la librería. Ten en cuenta
   que es una copia local: si actualizas `desy-html`, revisa los cambios de la
   plantilla original.

Pasos para extenderla:

1. **Lee la plantilla base** (`src/plantilla-X.html` o `_template.X.njk`) para
   entender sus bloques, `extends` e `includes`.
2. **Cópiala** a un fichero propio (`src/<mi-pagina>.html`); no edites el de
   ejemplo.
3. **Modifica los bloques que necesites**: `contentBlock` para el contenido y,
   si la plantilla trae chrome de ejemplo, el bloque correspondiente (por
   ejemplo `headerBlock` en `with-header-advanced`). No toques `head` ni
   skip-link salvo que sea necesario.
4. **Si necesitas una variante con carga**, parte del spinner correspondiente.
5. **Compila con `npm run build`** y verifica el output en `dist/`.

### Personalizar la cabecera de `with-header-advanced`

`_template.with-header-advanced.njk` es a la vez plantilla de página y página
de demostración del Portal de Salud. Su `headerBlock` contiene escrito a fuego:

- el título «Portal de Salud» (en la llamada a `componentHeaderAdvanced` y en
  el `<h3>` del menú móvil);
- la navegación de escritorio (`componentMenuNavigation`) y la móvil
  (`componentMenuVertical`) con ítems de ejemplo;
- el bloque de usuario/a de ejemplo.

La plantilla no lee `branding` ni expone variables de página para el título o
la navegación. Si tu página no es el Portal de Salud, extenderla y rellenar solo
`contentBlock` deja esa cabecera de ejemplo. Para personalizarla hay dos vías
válidas:

1. **Overridear `headerBlock` en la página.** Copia el bloque `headerBlock` de
   la plantilla de `desy-html` en tu página y adapta el título, el
   `homepageUrl`, los `items` de `componentMenuNavigation` y
   `componentMenuVertical`, el usuario/a, el texto del menú móvil y los
   parámetros de `componentHeaderAdvanced` que necesites para personalizar la
   cabecera. Conserva el `skipLink`, el `offcanvas` y los `aria-labelledby`
   para no perder accesibilidad ni el menú móvil.
2. **Copiar la plantilla a `src/templates/pages/`.** Copia
   `node_modules/desy-html/src/templates/pages/_template.with-header-advanced.njk`
   a `src/templates/pages/` y edita allí el título, los menús y los parámetros
   que necesites para personalizar `componentHeaderAdvanced`. El proyecto
   busca primero en `src/templates` y después en
   `node_modules/desy-html/src/templates`, así que tu copia tiene prioridad
   sobre la de la librería. Ten en cuenta que es una copia local: si
   actualizas `desy-html`, revisa los cambios de la plantilla original.

En ambos casos, si el portal no es el Portal de Salud, revisa que no queden
textos de ejemplo («Portal de Salud», «Gestiones», «Centros sanitarios», «Cuida
tu salud», «Hola, Marta», «Ana Pérez») ni ítems activos que no correspondan.

## Bloques disponibles en las plantillas

Todas las plantillas extienden con bloques Nunjucks (o slots Angular) que se override para añadir contenido:

| Bloque | Descripción |
|---|---|
| `pageSpinnerBlock` | Spinner oculto detrás del contenido |
| `headerBlock` | Cabecera. Normalmente no se overridea si el componente ya recibe los datos por parámetro; en `with-header-advanced` la plantilla trae una cabecera de ejemplo y se personaliza overrideando este bloque o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»). |
| `headerSkipLinkBlock` | Skip-link para accesibilidad |
| `subheaderBlock` | Subcabecera opcional |
| `subheaderNavigation` / `subheaderActions` / `subheaderTitle` / `subheaderMenu` | Sub-bloques de subcabecera |
| `headerNavigationEditBlock` / `headerTitleEditBlock` / `headerActionsEditBlock` | Solo en edición |
| `notificationHeaderBlock` / `notificationInnerContentBlock` / `notificationFooterBlock` | Notificaciones contextuales |
| `contentBlock` | **El principal**: aquí va el contenido de la página |
| `innerContentBlock` | Contenido dentro de sección interior (con sidebar) |
| `sidebarBlock` | Menú lateral (25% del ancho) |
| `footerBlock` | Pie (normalmente NO se override) |
| `modalBlock` | Zona de modales |

Algunos bloques incluyen contenido de ejemplo (por ejemplo,
`notificationHeaderBlock`, `notificationFooterBlock`, `pageSpinnerBlock` y, en
`with-header-advanced`, `headerBlock`). Sustitúyelos por el contenido real:
overrideando el bloque en la página o copiando la plantilla a
`src/templates/pages/`.

## Workflow de selección

1. **Identifica el tipo de página** según la tabla.
2. **Decide librería** si aún no está decidida: `desy-choose-library`.
3. **Elige el template/layout** de la tabla.
4. **Extiende o usa como contenedor**:
   - `desy-html`: `{% extends "templates/pages/_template.X.njk" %}` (ruta relativa desde `src/`) o `node_modules/desy-html/src/templates/pages/_template.X.njk`.
   - `desy-angular`: el layout correspondiente en `src/app/feature-modules/page-templates/layouts/X-layout/`, configurado como contenedor de la página (router-outlet + imports del layout module).
5. **Override solo los bloques que necesites**. Si el componente del chrome ya recibe los datos por parámetro (`componentHeader(...)` / `componentFooter(...)`), pásalos por parámetro; en plantillas de demostración como `with-header-advanced` la cabecera se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»).
6. **Valida** con `desy-design-match` que el rendering coincide con el gold de referencia.

## Anti-patrones (errores frecuentes)

- ❌ **Usar `_template.home.njk` para páginas que no son la home del starter**. Solo aplica a la home de `desy-html-starter`. Si la usas para un 404 o un portal, sale con header local del starter (`Inicio/Plantillas/Spinners/Páginas`) en lugar del header institucional correcto.
- ❌ **Asumir que la cabecera visible define la plantilla**. La cabecera puede tunearse en cualquier plantilla; el factor decisivo es la **familia** (portal, sin sesión, webapp, edición), no la cabecera concreta.
- ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** Si el componente del chrome ya recibe el dato por parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro. **Excepción:** plantillas de demostración como `with-header-advanced`, cuya cabecera no está parametrizada; ahí se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»).
- ❌ **Extender `with-header-advanced` sin personalizar la cabecera** si el portal no es el Portal de Salud: saldrá con «Portal de Salud» y el menú de ejemplo.
- ❌ **Inventar una nueva plantilla** en lugar de elegir una existente. Las 10 de la tabla cubren los casos del 95% de páginas institucionales.
- ❌ **Confundir plantillas con patrones atómicos**. Las plantillas (`logged-layout`, etc.) son el chrome completo de la página. Los patrones atómicos (`_pattern.X.njk`, como FAQs, cards, errores) son secciones dentro de `contentBlock`. Se complementan, no se sustituyen.

## Relación con otros skills

- **Previo**: `desy-choose-library` (decide librería: desy-html / desy-angular / desy-ionic).
- **Siguiente**:
  - `desy-scaffold-project` (crea el proyecto a partir del starter).
  - `desy-implement-layout-patterns` (estructura del contenido dentro de `contentBlock`).
  - `desy-implement-pattern` (patrones atómicos como FAQs, cards, errores dentro de `contentBlock`).
  - `desy-implement-component` (componentes sueltos: botón, input, card).
- **Validación**:
  - `desy-design-match` (compara contra gold de referencia).
  - `desy-validate-accessibility` (verifica WCAG 2.2 AA).
- **Traducción**:
  - `desy-angular-translator` (si la implementación es en desy-angular).

## Origen de la información

- Documentación oficial: <https://desy.aragon.es/plantillas.html.md>
- Plantillas individuales: <https://desy.aragon.es/plantillas-{familia}.html.md>
- Repos fuente:
  - `bitbucket.org/sdaragon/desy-html/src/master/src/templates/pages/_template.*.njk`
  - `bitbucket.org/sdaragon/desy-angular/src/master/src/app/feature-modules/page-templates/layouts/`
- Hallazgo 2026-07-04: gap detectado al replicar un 404 del Portal de Salud con el flujo correcto Vite + Nunjucks + macros de desy-html. Inicialmente usé `_template.home.njk` (incorrecto para portales institucionales); el bug visual resultante fue corregido usando `_template.with-header-advanced.njk` tuneado.