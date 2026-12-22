# Patrón «subcabecera de detalle»: composición de `subheaderBlock` y `h1` sr-only

**Fichero destino:** `skills/desy-implement-layout-patterns/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #70 mergeado en `5c72f3d` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

**Relacionada con:** [`peticion-bloques-plantillas.md`](peticion-bloques-plantillas.md) (inventario de bloques por plantilla; esta Petición es el ejemplo de composición sobre `subheaderBlock`, no la guía general de bloques).

---

## 1. El cambio, en una frase

Que `desy-implement-layout-patterns` tenga un patrón «subcabecera de detalle»
con la composición que usa el gold en `subheaderBlock` (breadcrumbs + `h3` de
título + `componentDetails` con description-list en grid + `componentMenuHorizontal`
con iconos solo móviles) y la regla del `h1` real `lg:sr-only`.

## 2. Por qué (evidencia)

El bloque `subheaderBlock` existe en las plantillas de `desy-html` y
`logged-selector-subheader` ya trae una subcabecera demo con los sub-bloques
`subheaderNavigation`, `subheaderActions`, `subheaderTitle` y `subheaderMenu`.
Lo que no existe es un patrón de **composición de detalle** como el del gold:
`desy-implement-layout-patterns` no menciona `subheaderBlock` en ninguna
sección.

La página maquetada monta en `subheaderBlock`
(`src/tramite-detalle-redis-seguimiento.html:308-417`):

- `componentBreadcrumbs` con Inicio / Trámites / título (línea 313);
- un `<h3>` con span «Trámite» y span del título con `lg:c-h2` (321-325);
- `componentDetails` con summary «Mostrar detalles» (327-329);
- dentro, un grid de 4 columnas con tres `componentDescriptionList` y la
  columna central `col-span-2` (335-380);
- `componentMenuHorizontal` con `c-menu-horizontal--tabs-mobile`, iconos SVG
  solo en móvil (`lg:hidden`) y etiquetas en `lg:block` (391-410).

El `h1` real de la página es «Seguimiento» y está oculto en escritorio:
`<h1 class="c-h3 mb-xs lg:sr-only">Seguimiento</h1>`
(`src/tramite-detalle-redis-seguimiento.html:419`). Un agente que siga solo el
checklist de a11y («un solo `h1`») sin esta regla pondría el título del trámite
como `h1` visible y rompería la paridad visual.

```
check:      patrón de composición de subcabecera de detalle
evidencia:  desy-implement-layout-patterns: 0 menciones de subheaderBlock
            el gold usa breadcrumbs + h3 + details/description-list + menu-horizontal
esperado:   patrón de composición con la regla del h1 sr-only
```

## 3. La sección que lo causa

En `desy-implement-layout-patterns` → «Otros patrones estructurales (no son
forms)» hay cabecera con skip-link, cards grid, error message, notification y
FAQs, pero no subcabecera de detalle. La existencia de bloques y sub-bloques se
documenta en [`peticion-bloques-plantillas.md`](peticion-bloques-plantillas.md).

### Texto propuesto

Añadir en `desy-implement-layout-patterns` → «Otros patrones estructurales (no
son forms)» una sección `### Subcabecera de detalle (subheaderBlock)` con:

- **Cuándo usarlo:** páginas de detalle de un trámite, expediente o ficha con
  migas, título, metadatos desplegables y pestañas de navegación.
- **Composición:** `componentBreadcrumbs` + `h3` con etiqueta pequeña
  («Trámite») y título (`span` con `lg:c-h2`) + `componentDetails`
  («Mostrar detalles») con grid `lg:grid-cols-4 lg:gap-lg` y
  `componentDescriptionList` (columna central `col-span-2`) +
  `componentMenuHorizontal` con `c-menu-horizontal--tabs-mobile` e iconos
  `lg:hidden`.
- **Regla de jerarquía:** el título visible del trámite va en `h3` dentro de la
  subcabecera; el `h1` único de la página es el título de sección
  («Seguimiento» u otro) con `lg:sr-only` si el gold no lo muestra en
  escritorio. No convertir el título del trámite en `h1` visible para «cumplir
  a11y»: se rompe la paridad.
- **Puntero:** `desy-choose-page-template` → inventario de bloques
  (`subheaderBlock` y sub-bloques) puede enlazar a este patrón.

## 4. Restricciones

- No presentar `subheaderBlock` como un bloque ausente ni olvidar que
  `logged-selector-subheader` ya trae una subcabecera demo con sub-bloques: este
  patrón es una composición concreta que se sobrescribe (override).
- No cambiar la regla de un solo `h1` de `desy-validate-accessibility`: el `h1`
  sigue existiendo; solo cambia su visibilidad con `lg:sr-only` cuando el gold
  lo pide.
- No afirmar que `subheaderBlock` siempre lleva `componentDetails`: es una
  composición observada en el gold.
- No tocar `desy-html` ni las plantillas.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-implement-layout-patterns` contiene el patrón «Subcabecera de detalle» con composición y regla del `h1` `lg:sr-only`.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill implement-layout-patterns --case fieldset-grid-acciones --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper el flujo de layout.
- [ ] **Lo que este Caso no mide:** `subheaderBlock`; si se quiere cobertura, se propone un Caso nuevo aparte.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-layout-patterns`
- `desy-choose-page-template`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html` ni `desy-validate-accessibility`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #70 (`5c72f3d`): `desy-implement-layout-patterns` incluye «Subcabecera de detalle (`subheaderBlock`)» con la composición, la regla del `h1` `lg:sr-only` y el aviso de que `logged-selector-subheader` ya trae subcabecera demo.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `implement-layout-patterns/fieldset-grid-acciones` (ejecuciones 18 y 19), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
