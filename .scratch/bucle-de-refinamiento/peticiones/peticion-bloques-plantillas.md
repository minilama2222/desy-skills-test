# Inventario de bloques Nunjucks de las plantillas: matriz, defaults y bloques que faltan en la guía

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #67 mergeado en `00f19da` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-choose-page-template` sustituya la lista plana de «Bloques disponibles
en las plantillas» por un inventario real de los bloques Nunjucks de
`desy-html` 17.0.2: qué bloques existen, en qué plantillas, cuáles son
heredados, cuáles traen contenido de ejemplo y cuáles faltan hoy en la tabla
(como `headerContentBlock`).

## 2. Por qué (evidencia)

La tabla actual lista 14 nombres de bloque y dice que «todas las plantillas
extienden con bloques Nunjucks… que se override para añadir contenido», pero no
dice qué bloque tiene cada plantilla ni qué trae por defecto. Al revisar las 14
plantillas de `node_modules/desy-html/src/templates/pages/_template.*.njk`:

- **Bloques comunes (8)** en `home`, `logged-out`, `logged`,
  `logged-selector`, `logged-selector-fixed`,
  `logged-selector-fixed-headroom`, `mfe` y `with-header-advanced`:
  `pageSpinnerBlock`, `headerBlock`, `subheaderBlock`,
  `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`,
  `footerBlock`, `modalBlock`. `test` tiene los mismos menos
  `pageSpinnerBlock`.
- **`logged-selector-subheader`** hereda de `logged-selector` y añade los
  sub-bloques `subheaderNavigation`, `subheaderActions`, `subheaderTitle` y
  `subheaderMenu`; son los únicos que existen, y su `subheaderBlock` ya trae una
  subcabecera demo (botón «Volver», título «Título del item (h3)», pestañas
  «Subsección 1…4»). La tabla actual los presenta como si fueran genéricos de
  cualquier plantilla.
- **`logged-selector-with-sidebar`** hereda de `logged-selector` y añade
  `headerContentBlock`, `sidebarBlock`, `notificationInnerContentBlock` e
  `innerContentBlock`; `headerContentBlock` **no aparece en la tabla del
  skill**. `edit-fixed-with-sticky-sidebar` hereda de `edit-fixed` y añade
  `sidebarBlock`, `notificationInnerContentBlock` e `innerContentBlock`.
- **`edit-fixed`** no tiene `headerBlock` ni `subheaderBlock`: tiene
  `pageSpinnerBlock`, `headerSkipLinkBlock`, `headerNavigationEditBlock`,
  `headerTitleEditBlock`, `headerActionsEditBlock`,
  `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock`,
  `footerBlock` y `modalBlock`. `headerSkipLinkBlock` solo existe en
  `edit-fixed` y `edit-fixed-with-sticky-sidebar`; en el resto el skip-link va
  dentro de `headerBlock` vía `componentHeader`.
- **`mfe-iframe-content`** solo tiene `pageSpinnerBlock`,
  `notificationHeaderBlock`, `contentBlock`, `notificationFooterBlock` y
  `modalBlock`; no tiene `headerBlock`, `subheaderBlock` ni `footerBlock`.
- **Contenido de ejemplo por defecto:**
  - `headerBlock`: `home` («desy-html-starter»), `logged` y `logged-selector*`
    («Gestor de expedientes», «Ana Pérez»), `with-header-advanced` («Portal de
    Salud», «Ana Pérez»), `mfe` («AppName»). `logged-out` solo llama a
    `componentHeader` con `homepageUrl`, `expandedLogo`, `classes` y `skipLink`
    (sin textos demo ni nav/usuario); `test` está vacío.
  - `pageSpinnerBlock`: incluye `_page.spinner.njk` (spinner demo);
    `contentBlock` incluye `_page.spinner-block.njk` en varias plantillas.
  - `notificationHeaderBlock` / `notificationFooterBlock`: incluyen
    `_page.notification-header.njk` / `_page.notification-footer.njk` con la
    notificación demo «El documento se ha cargado correctamente».
  - `footerBlock`: incluye `_page.footer.njk` (enlaces «Accesibilidad» y «Mapa
    web», `meta.html` «Creado por SDA…» y descripción por defecto).
  - `headerTitleEditBlock` de `edit-fixed`: «Editando item / Título del item
    editado (h1)»; `headerActionsEditBlock` incluye
    `includes/_acciones-de-cabecera.njk`.
  - `subheaderBlock` está vacío en casi todas; `logged-selector-subheader` es la
    excepción con demo completa.
  - `modalBlock` está vacío en todas.

```
check:      guía de bloques de plantilla en desy-choose-page-template
evidencia:  la tabla lista 14 nombres sin matriz plantilla↔bloque
            omite headerContentBlock (solo logged-selector-with-sidebar)
            presenta subheaderNavigation/Actions/Title/Menu como genéricos
            no dice qué bloques traen demo ni que headerBlock falta en edit-fixed/mfe-iframe-content
esperado:   matriz de bloques por plantilla con defaults/demo y bloques exclusivos
```

## 3. La sección que lo causa

En `desy-choose-page-template` → «Bloques disponibles en las plantillas»:

> Todas las plantillas extienden con bloques Nunjucks (o slots Angular) que se override para añadir contenido:
>
> | Bloque | Descripción |
> |---|---|
> | `pageSpinnerBlock` | Spinner oculto detrás del contenido |
> | `headerBlock` | Cabecera. Normalmente no se overridea si el componente ya recibe los datos por parámetro; en `with-header-advanced` la plantilla trae una cabecera de ejemplo y se personaliza overrideando este bloque o copiando la plantilla … |
> | `headerSkipLinkBlock` | Skip-link para accesibilidad |
> | `subheaderBlock` | Subcabecera opcional |
> | `subheaderNavigation` / `subheaderActions` / `subheaderTitle` / `subheaderMenu` | Sub-bloques de subcabecera |
> | `headerNavigationEditBlock` / `headerTitleEditBlock` / `headerActionsEditBlock` | Solo en edición |
> | `notificationHeaderBlock` / `notificationInnerContentBlock` / `notificationFooterBlock` | Notificaciones contextuales |
> | `contentBlock` | **El principal**: aquí va el contenido de la página |
> | `innerContentBlock` | Contenido dentro de sección interior (con sidebar) |
> | `sidebarBlock` | Menú lateral (25% del ancho) |
> | `footerBlock` | Pie (normalmente NO se override) |
> | `modalBlock` | Zona de modales |

### Texto propuesto

Sustituir la tabla por un inventario en dos partes:

1. **Matriz de bloques por plantilla** (o por familia de plantilla), con
   columnas: bloque, plantillas donde existe, heredado de, contenido por defecto
   y notas. Incluir al menos:
   - bloque común de las 8 plantillas base (`pageSpinnerBlock`, `headerBlock`,
     `subheaderBlock`, `notificationHeaderBlock`, `contentBlock`,
     `notificationFooterBlock`, `footerBlock`, `modalBlock`);
   - `test` sin `pageSpinnerBlock`; `mfe-iframe-content` sin
     `headerBlock`/`subheaderBlock`/`footerBlock`;
   - `edit-fixed` y `edit-fixed-with-sticky-sidebar` con
     `headerSkipLinkBlock` + `headerNavigationEditBlock` +
     `headerTitleEditBlock` + `headerActionsEditBlock` y sin `headerBlock` ni
     `subheaderBlock`;
   - `logged-selector-subheader` con `subheaderNavigation`,
     `subheaderActions`, `subheaderTitle` y `subheaderMenu` (solo ahí);
   - `logged-selector-with-sidebar` con `headerContentBlock`, `sidebarBlock`,
     `notificationInnerContentBlock` e `innerContentBlock`;
   - `edit-fixed-with-sticky-sidebar` con `sidebarBlock`,
     `notificationInnerContentBlock` e `innerContentBlock`;
   - `mfe` y `with-header-advanced` como plantillas especiales/portal.
2. **Tabla de contenido por defecto/demo** por bloque: qué bloques traen
   spinner, notificación demo, header demo, footer por defecto o
   `headerTitleEditBlock` demo, para que el maquetador sepa qué debe
   reemplazar y qué puede dejar vacío.

Añadir además una nota de que el skip-link va dentro de `headerBlock` vía
`componentHeader` en las plantillas que no tienen `headerSkipLinkBlock`, y que
`headerBlock` no existe en las plantillas de edición (donde se usan los bloques
`header*EditBlock`).

## 4. Restricciones

- No convertir la tabla en una lista de todos los `includes` internos de
  `desy-html`: el inventario es de bloques que el maquetador puede overridear.
- No afirmar que todos los bloques existen en todas las plantillas.
- No cambiar el inventario de bloques de `desy-html` ni las plantillas.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-choose-page-template` contiene la matriz de bloques por plantilla/familia, incluye `headerContentBlock`, aclara que los sub-bloques de subcabecera son solo de `logged-selector-subheader` y distingue los bloques con demo de los vacíos.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper la elección de plantilla.
- [ ] **Lo que este Caso no mide:** la matriz de bloques; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template`
- `desy-implement-layout-patterns`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html` ni las plantillas.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #67 (`00f19da`): `desy-choose-page-template` sustituye la tabla plana por la matriz de bloques por familia, la tabla de contenido por defecto/demo y las notas de herencia y skip-link.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5) y `404-portal-publico` (2 y 3), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
