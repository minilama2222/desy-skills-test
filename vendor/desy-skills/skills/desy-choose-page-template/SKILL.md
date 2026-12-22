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
- ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** Si el componente del chrome ya recibe el dato por parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro. **Excepción:** plantillas de demostración como `with-header-advanced` (cabecera no parametrizada) y `logged` / `logged-selector*` (cabecera demo con «Gestor de expedientes» y «Ana Pérez»); ahí se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`» y «Personalizar la cabecera de `logged`»).
- ❌ **Extender `with-header-advanced` sin personalizar la cabecera** si el portal no es el Portal de Salud: saldrá con «Portal de Salud» y el menú de ejemplo.
- ❌ **Extender `_template.logged.njk` sin personalizar la cabecera** si tu webapp no es «Gestor de expedientes»: saldrá con «Ana Pérez» y la navegación de ejemplo. Overridea `headerBlock` con `componentHeader` + `caller` (ver «Personalizar la cabecera de `logged`»).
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

**Notas de selección:** el desplegable «Más» con secciones de una webapp
autenticada **no** es un selector de apps: la página va con
`_template.logged.njk` y la cabecera se monta con `componentHeader` +
`customNavigationHtml`. Usa `logged-selector` cuando el cambio entre apps sea un
selector de apps propiamente dicho. `logged-out` es solo para páginas públicas
sin auth: su cabecera es la de `componentHeader` mínimo (logo/skip-link, sin nav
ni usuario ni textos demo) y su `subheaderBlock` viene vacío. Si el gold y la
tabla no encajan del todo, **manda el gold**: elige la plantilla que reproduce
el gold y anota la diferencia.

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

**Ruta de páginas:** en el **starter stock** (`desy-html-starter`) las páginas
Nunjucks que compila el build viven en `src/<pagina>.html`; el
`processNunjucksFiles` de su `vite.config.js` hace
`glob('*.html', { cwd: 'src' })` y escribe en `dist/<pagina>.html`. La ruta
`src/templates/pages/*.njk` es la de proyectos derivados que personalizan su
`vite.config.js`; no es la del starter oficial. Si el proyecto no es el starter
stock, comprueba su `vite.config.js` antes de elegir la ruta.

Las plantillas de página de `desy-html` **no son componentes completamente
parametrizados**: son puntos de partida de maquetación y, en muchos casos,
páginas de demostración. Algunos bloques traen contenido de ejemplo que no debe
quedarse en producción (por ejemplo, `headerBlock` en `with-header-advanced`,
`logged` y `logged-selector*`, las notificaciones de `notificationHeaderBlock`
/ `notificationFooterBlock`, o los spinners de `pageSpinnerBlock` /
`contentBlock`).

Cualquier bloque con contenido de ejemplo se puede personalizar de dos formas:

1. **Overridear ese bloque en la página** y escribir dentro el contenido real.
2. **Copiar la plantilla** desde `node_modules/desy-html/src/templates/pages/`
   a la carpeta de plantillas locales del proyecto (en el starter stock,
   `src/templates/pages/`) y editar allí el bloque. El proyecto busca primero
   en `src/templates` y después en `node_modules/desy-html/src/templates`, así
   que la copia local tiene prioridad sobre la de la librería. La página que
   extiende esa plantilla sigue yendo en la ruta que compile el build (en el
   starter stock, `src/<pagina>.html`). Ten en cuenta que es una copia local:
   si actualizas `desy-html`, revisa los cambios de la plantilla original.

Pasos para extenderla:

1. **Lee la plantilla base** (`src/plantilla-X.html` o `_template.X.njk`) para
   entender sus bloques, `extends` e `includes`.
2. **Crea tu página** en la ruta que compile el proyecto: `src/<mi-pagina>.html`
   en el starter stock; `src/templates/pages/` solo en proyectos derivados que
   lo compilen. No edites el fichero de ejemplo.
3. **Modifica los bloques que necesites**: `contentBlock` para el contenido y,
   si la plantilla trae chrome de ejemplo, el bloque correspondiente (por
   ejemplo `headerBlock` en `with-header-advanced` o `logged`). No toques `head`
   ni skip-link salvo que sea necesario.
4. **Si necesitas una variante con carga**, parte del spinner correspondiente.
5. **Compila con `npm run build`**, comprueba que existe `dist/<pagina>.html`
   (`test -f dist/<pagina>.html`) y verifica el output en `dist/`. Si una página
   cambia de `dist/templates/pages/` a `dist/`, reescribe las rutas relativas:
   `../../images/` → `images/` y `../../files/` → `files/`.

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
2. **Copiar la plantilla a la carpeta de plantillas locales** (en el starter
   stock, `src/templates/pages/`). Copia
   `node_modules/desy-html/src/templates/pages/_template.with-header-advanced.njk`
   a esa carpeta y edita allí el título, los menús y los parámetros
   que necesites para personalizar `componentHeaderAdvanced`. El proyecto
   busca primero en `src/templates` y después en
   `node_modules/desy-html/src/templates`, así que tu copia tiene prioridad
   sobre la de la librería. Ten en cuenta que es una copia local: si
   actualizas `desy-html`, revisa los cambios de la plantilla original.

En ambos casos, si el portal no es el Portal de Salud, revisa que no queden
textos de ejemplo («Portal de Salud», «Gestiones», «Centros sanitarios», «Cuida
tu salud», «Hola, Marta», «Ana Pérez») ni ítems activos que no correspondan.

### Personalizar la cabecera de `logged`

`_template.logged.njk` trae un `headerBlock` de demostración con «Gestor de
expedientes» y «Ana Pérez» (y lo mismo las variantes `logged-selector*`). Si tu
webapp tiene otra cabecera, overridea `headerBlock` en la página con
`componentHeader` (parámetros `subnav`, `navigation`, `customNavigationHtml`,
`dropdown`, `offcanvas`…) y escribe el `<nav>` móvil dentro del bloque `caller`
de `componentHeader` (`{% call componentHeader({...}) %}…{% endcall %}`).
Conserva `skipLink`, `offcanvas` y los `aria-labelledby`; no dejes textos ni
ítems de ejemplo.

## Bloques disponibles en las plantillas

Las plantillas extienden con bloques Nunjucks (o slots Angular) que se
overridean para añadir contenido. No todas tienen los mismos bloques: esta es
la matriz de las 14 plantillas `_template.*.njk` de `desy-html`.

### Matriz de bloques por familia

| Plantilla / familia | Bloques que define o sobrescribe | Notas |
|---|---|---|
| **Base (8):** `home`, `logged-out`, `logged`, `logged-selector`, `logged-selector-fixed`, `logged-selector-fixed-headroom`, `mfe`, `with-header-advanced` | `pageSpinnerBlock`, `headerBlock`, `subheaderBlock`, `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`, `footerBlock`, `modalBlock` | Mismos 8 bloques; cambia el contenido por defecto y el chrome de cada plantilla. |
| `test` | `headerBlock`, `subheaderBlock`, `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`, `footerBlock`, `modalBlock` | Sin `pageSpinnerBlock`; header mínimo sin textos demo y notificaciones/contenido vacíos. |
| `mfe-iframe-content` | `pageSpinnerBlock`, `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`, `modalBlock` | Sin `headerBlock`, `subheaderBlock` ni `footerBlock`. |
| `edit-fixed` | `pageSpinnerBlock`, `headerSkipLinkBlock`, `headerNavigationEditBlock`, `headerTitleEditBlock`, `headerActionsEditBlock`, `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`, `footerBlock`, `modalBlock` | Sin `headerBlock` ni `subheaderBlock`: el chrome de edición va en los bloques `header*EditBlock`. |
| `edit-fixed-with-sticky-sidebar` | Hereda de `edit-fixed`; sobrescribe `headerSkipLinkBlock` y `contentBlock`; añade `sidebarBlock`, `notificationInnerContentBlock` e `innerContentBlock` | Sin `headerBlock` ni `subheaderBlock`. |
| `logged-selector-subheader` | Hereda de `logged-selector`; sobrescribe `subheaderBlock`; añade `subheaderNavigation`, `subheaderActions`, `subheaderTitle` y `subheaderMenu` | Los cuatro sub-bloques de subcabecera solo existen aquí. |
| `logged-selector-with-sidebar` | Hereda de `logged-selector`; sobrescribe `contentBlock`; añade `headerContentBlock`, `sidebarBlock`, `notificationInnerContentBlock` e `innerContentBlock` | `headerContentBlock` solo existe aquí. |

Notas de herencia: `edit-fixed-with-sticky-sidebar` extiende `edit-fixed`;
`logged-selector-subheader` y `logged-selector-with-sidebar` extienden
`logged-selector`. El skip-link va dentro de `headerBlock` vía
`componentHeader` en las plantillas que no tienen `headerSkipLinkBlock`;
`headerSkipLinkBlock` solo existe en las dos plantillas de edición.

### Contenido por defecto / demo

| Bloque | Dónde existe | Contenido por defecto / demo |
|---|---|---|
| `pageSpinnerBlock` | Base (8), `edit-fixed*`, `mfe-iframe-content` | Incluye `_page.spinner.njk` (spinner demo). |
| `headerBlock` | Base (8), `test` | `home`: «desy-html-starter»; `logged` y `logged-selector*`: «Gestor de expedientes»/«Ana Pérez»; `with-header-advanced`: «Portal de Salud»/«Ana Pérez»; `mfe`: «AppName»; `logged-out`: `componentHeader` mínimo con `homepageUrl`, `expandedLogo`, `classes` y `skipLink` (sin textos demo ni nav/usuario); `test`: mínimo sin textos demo. En edición no existe: se usan `header*EditBlock`. |
| `headerSkipLinkBlock` | `edit-fixed`, `edit-fixed-with-sticky-sidebar` | Skip-link; en el resto va dentro de `headerBlock` vía `componentHeader`. |
| `subheaderBlock` | Base (8), `test`, `logged-selector-subheader` | Vacío en casi todas; `logged-selector-subheader` trae subcabecera demo (botón «Volver», título «Título del item (h3)», pestañas «Subsección 1…4»). |
| `subheaderNavigation` / `subheaderActions` / `subheaderTitle` / `subheaderMenu` | Solo `logged-selector-subheader` | Demo: volver, acciones de cabecera, título/subtítulo y `componentMenuHorizontal` con «Subsección 1…4». |
| `notificationHeaderBlock` / `notificationFooterBlock` | Base (8), `test`, `edit-fixed*`, `mfe-iframe-content` | Base (8) y `mfe-iframe-content`: `_page.notification-header.njk` / `_page.notification-footer.njk` con la notificación demo «El documento se ha cargado correctamente»; `logged-selector-fixed*`: `_page.notification-header-fixed.njk`; `edit-fixed*`: `_page.notification-edit.njk` / `_page.notification-footer.njk`; `test`: vacíos. |
| `notificationInnerContentBlock` | `logged-selector-with-sidebar`, `edit-fixed-with-sticky-sidebar` | Incluye `_page.notification-edit-inner-content.njk`. |
| `contentBlock` | Base (8), `test`, `edit-fixed*`, `mfe-iframe-content` | En la mayoría incluye `_page.spinner-block.njk`; `mfe-iframe-content` y `test` lo tienen vacío; las plantillas con sidebar lo sobrescriben con un grid y los sub-bloques. |
| `headerContentBlock` | Solo `logged-selector-with-sidebar` | Vacío; va dentro de `contentBlock` antes del grid. |
| `sidebarBlock` / `innerContentBlock` | `logged-selector-with-sidebar`, `edit-fixed-with-sticky-sidebar` | Vacíos. |
| `headerNavigationEditBlock` | `edit-fixed*` | Vacío. |
| `headerTitleEditBlock` | `edit-fixed*` | Demo «Editando item / Título del item editado (h1)». |
| `headerActionsEditBlock` | `edit-fixed*` | Incluye `includes/_acciones-de-cabecera.njk`. |
| `footerBlock` | Base (8), `test`, `edit-fixed*` | Incluye `_page.footer.njk` (enlaces «Accesibilidad» y «Mapa web», `meta.html` «Creado por SDA…» y descripción por defecto). |
| `modalBlock` | Base (8), `test`, `edit-fixed*`, `mfe-iframe-content` | Vacío en todas. |

Algunos bloques incluyen contenido de ejemplo (por ejemplo,
`notificationHeaderBlock`, `notificationFooterBlock`, `pageSpinnerBlock`; y
`headerBlock` en `with-header-advanced`, `logged` y `logged-selector*`).
Sustitúyelos por el contenido real: overrideando el bloque en la página o
copiando la plantilla a la carpeta de plantillas locales (en el starter stock,
`src/templates/pages/`). El patrón de composición de subcabecera de detalle
está en `desy-implement-layout-patterns` → «Subcabecera de detalle
(`subheaderBlock`)».

### Personalizar el footer de `componentFooter`

`componentFooter` pinta `meta.html` dentro de un `<p>` de la sección meta y,
además, si no se pasa `description`, pinta la licencia y la dirección por
defecto (de `branding` o de los valores de `desy-html`). Si pones la licencia o
la dirección en `meta.html`, se duplican. Para reproducir un pie con la
estructura del gold, pasa `description.html` con los dos bloques
`<div><p>…</p></div>` (licencia y dirección/organización) y deja `meta.items`
para los enlaces de navegación; no uses `meta.html` para la licencia o la
dirección.

## Qué pinta `branding` en las plantillas

**Branding sí pinta:**

- el favicon y la tipografía de `_page.head.njk` (`branding.favicon` y
  `branding.typography.fontUrl`; sin branding cae al favicon de
  `aplicaciones.aragon.es` y a Google Fonts Open Sans);
- los logos (`expanded`/`compact`/`alt`) y el `homepageUrl` por defecto de
  `componentHeader`, y el logo/alt/homepage de `header-mini` (los parámetros de
  la llamada mandan);
- la licencia, organización/contacto y logo FEDER por defecto de
  `componentFooter`;
- las variables CSS de fondos de `header-advanced` y logos EU que inyecta el
  plugin de branding (`--background-image-general`,
  `--background-image-general-lg`, `--logo-eu`, `--logo-feder`, `--logo-fse`,
  `--logo-feader`, `--logo-plurifondo`), además de la tipografía y la copia de
  favicons a `dist/images/`.

**Branding no pinta:** los textos de título, navegación, menús y usuario de las
plantillas demo (`logged` y `logged-selector*` traen «Gestor de
expedientes»/«Ana Pérez»; `with-header-advanced`, «Portal de Salud»; `home`,
«desy-html-starter»; `mfe`, «AppName»). Eso sale de los parámetros de la
plantilla: para cambiarlo, overridea el bloque o copia la plantilla. En
`with-header-advanced` la plantilla no lee `branding`; el plugin solo puede
afectar variables CSS de fondos/logos EU si hay config.

**`logged-out`:** su cabecera es `componentHeader` mínimo (logo/skip-link, sin
nav ni usuario ni textos demo); el logo sí viene de `branding` o del fallback.
Su `subheaderBlock` está vacío y su footer es el de `_page.footer.njk`.

**Sin carpeta `branding/`:** no hay config de branding cargada
(`loadBrandingConfig` devuelve `null`); el header usa su SVG inline de
fallback, el footer sus valores por defecto y se copian los assets de
`node_modules/desy-html/branding`. `npm run init:branding` copia
`branding.config.js` y los assets al proyecto para personalizarlos.

## Workflow de selección

1. **Identifica el tipo de página** según la tabla.
2. **Decide librería** si aún no está decidida: `desy-choose-library`.
3. **Elige el template/layout** de la tabla.
4. **Extiende o usa como contenedor**:
   - `desy-html`: `{% extends "templates/pages/_template.X.njk" %}` (ruta relativa desde `src/`) o `node_modules/desy-html/src/templates/pages/_template.X.njk`. La página va en la ruta que compile el build: en el starter stock, `src/<pagina>.html`; `src/templates/pages/*.njk` es de proyectos derivados que lo compilan en su `vite.config.js`.
   - `desy-angular`: el layout correspondiente en `src/app/feature-modules/page-templates/layouts/X-layout/`, configurado como contenedor de la página (router-outlet + imports del layout module).
5. **Override solo los bloques que necesites**. Si el componente del chrome ya recibe los datos por parámetro (`componentHeader(...)` / `componentFooter(...)`), pásalos por parámetro; en plantillas de demostración como `with-header-advanced` o `logged`/`logged-selector*` la cabecera se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`» y «Personalizar la cabecera de `logged`»).
6. **Valida** con `desy-design-match` que el rendering coincide con el gold de referencia. Tras `npm run build`, comprueba `test -f dist/<pagina>.html`.

## Anti-patrones (errores frecuentes)

- ❌ **Usar `_template.home.njk` para páginas que no son la home del starter**. Solo aplica a la home de `desy-html-starter`. Si la usas para un 404 o un portal, sale con header local del starter (`Inicio/Plantillas/Spinners/Páginas`) en lugar del header institucional correcto.
- ❌ **Asumir que la cabecera visible define la plantilla**. La cabecera puede tunearse en cualquier plantilla; el factor decisivo es la **familia** (portal, sin sesión, webapp, edición), no la cabecera concreta.
- ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** Si el componente del chrome ya recibe el dato por parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro. **Excepción:** plantillas de demostración como `with-header-advanced` (cabecera no parametrizada) y `logged` / `logged-selector*` (cabecera demo con «Gestor de expedientes» y «Ana Pérez»); ahí se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`» y «Personalizar la cabecera de `logged`»).
- ❌ **Extender `with-header-advanced` sin personalizar la cabecera** si el portal no es el Portal de Salud: saldrá con «Portal de Salud» y el menú de ejemplo.
- ❌ **Extender `_template.logged.njk` sin personalizar la cabecera** si tu webapp no es «Gestor de expedientes»: saldrá con «Ana Pérez» y la navegación de ejemplo. Overridea `headerBlock` con `componentHeader` + `caller` (ver «Personalizar la cabecera de `logged`»).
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