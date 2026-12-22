# Descubrir cualquier componente: procedimiento, regla de nombres y lista corta de componentes con trampa

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #68 mergeado en `b58b627` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-implement-component` refuerce el procedimiento para encontrar
cualquier componente (`ls` de la carpeta + leer `params.<X>.yaml` y
`_examples.<X>.njk`), añada la regla para deducir el nombre del macro y una
lista corta de «componentes con trampa»; sin añadir fichas por componente, un
índice de 57 filas ni assets nuevos.

## 2. Por qué (evidencia)

La página maquetada importa 12 macros de componente
(`src/tramite-detalle-redis-seguimiento.html:5-16`: `accordion-history`,
`breadcrumbs`, `button`, `character-count`, `description-list`, `details`,
`dropdown`, `footer`, `header`, `menu-horizontal`, `nav` y `pill`) y además
maqueta el modal a mano en `modalBlock` (líneas 500-…): 13 si se cuenta el
modal. `desy-implement-component` tiene 0 menciones de `accordion-history`,
`breadcrumbs`, `character-count`, `description-list`, `menu-horizontal`,
`componentFooter`, `componentHeader` y `componentNav`; el agente tuvo que hacer
~10 lecturas de yaml/ejemplos antes de escribir.

```
check:      cobertura de componentes en desy-implement-component
evidencia:  12 macros importados en la página; 0 menciones de 8 de ellos en el SKILL.md
            cada componente de node_modules/desy-html/src/templates/components/ tiene params.<X>.yaml y _examples.<X>.njk
esperado:   procedimiento de descubrimiento explícito + regla de nombres + lista corta de trampas
```

El skill ya tiene el Paso 1 («Encuentra el macro y su carpeta»), el Paso 2
(«Lee el yaml y los ejemplos») y «Cómo elegir el componente y la variante», pero
no da un comando concreto de listado, no explica cómo se deriva el nombre del
macro y no señala qué componentes tienen trampas. `desy-implement-component`
está en 455 líneas / 27 KB tras la poda (objetivo ~300–392 líneas y «no mover
la referencia a un `references/` nuevo»); añadir 57 fichas o un índice completo
lo haría crecer en contra de esa decisión.

## 3. La sección que lo causa

En `desy-implement-component` → «Workflow», «Paso 1: Encuentra el macro y su
carpeta» y «Cómo elegir el componente y la variante»:

> La fuente es `node_modules/desy-html/src/templates/components/<X>/` (o el equivalente de la librería). …
> El nombre del macro y su carpeta están en `node_modules/desy-html/src/templates/components/`; la lista completa de parámetros, en `params.<X>.yaml`; las variantes documentadas, en `_examples.<X>.njk`.

No hay comando de listado ni regla de nombres ni lista de componentes con
trampa.

### Texto propuesto

En «Paso 1: Encuentra el macro y su carpeta», añadir:

```bash
ls node_modules/desy-html/src/templates/components/
ls node_modules/desy-html/src/templates/components/<X>/
```

> El nombre del macro se deriva de la carpeta en kebab-case a PascalCase con
> prefijo `component`: `menu-horizontal` → `componentMenuHorizontal`,
> `accordion-history` → `componentAccordionHistory`, `description-list` →
> `componentDescriptionList`. Si la carpeta existe, el macro existe: lee su
> `params.<X>.yaml` y su `_examples.<X>.njk` antes de escribir.

En «Cómo elegir el componente y la variante» (o una sección breve
`### Componentes con trampa (no los improvises)`), añadir una lista de una
línea por componente, con puntero a su yaml/ejemplos:

- `accordion-history` — timeline de fases; `status` (`past`/`current`/`pending`/`muted`/`currentmuted`), `allowMultiple`, `open`; tiene bugs documentados y geometría propia (la ficha detallada va en la Petición de `accordion-history`).
- `breadcrumbs` — `items[{text, href}]`; el último elemento no lleva `href`.
- `character-count` — `name`, `id`, `maxlength`, `label`, `rows`.
- `description-list` — `items[{term, definition}]`.
- `menu-horizontal` — `items[{text|html, href, active}]`; `c-menu-horizontal--tabs-mobile` para pestañas con iconos en móvil.
- `footer` (`componentFooter`) — `meta`, `description`, `logo`, `navigation`, `classes`; `meta.html` y la `description` por defecto se suman (ver Petición de footer).
- `header` (`componentHeader`) — `homepageUrl`, `mobileTitle`, `subnav`, `navigation`, `customNavigationHtml`, `dropdown`, `offcanvas`; los logos salen de `branding` si existe.
- `nav` (`componentNav`) — `idPrefix`, `items`, `isMenu`, `hasNav`, `attributes`.

Para el resto de componentes: `ls` + leer su yaml y sus ejemplos; no hace falta
una ficha en el skill.

## 4. Restricciones

- **No añadir fichas por componente** en esta Petición; la ficha detallada de
  `accordion-history` es la Petición
  [`peticion-accordion-history-ficha-y-geometria.md`](peticion-accordion-history-ficha-y-geometria.md).
- No crear un `references/` ni un asset de índice de 57 componentes; la fuente
  es `node_modules/desy-html/src/templates/components/` y su `ls`.
- No copiar yaml ni ejemplos enteros en el skill.
- No tocar `assets/catalog.json` ni `desy-component-recognizer`.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-implement-component` tiene el comando de listado, la regla kebab-case → `component<PascalCase>`, y la lista corta de componentes con trampa con punteros a yaml/ejemplos; no hay fichas nuevas ni índice de 57 ni assets nuevos.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper el flujo de componentes.
- [ ] **Lo que este Caso no mide:** el descubrimiento de los 8 componentes; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-component-recognizer`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No regenerar ni tocar el catálogo de `desy-component-recognizer`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #68 (`b58b627`): `desy-implement-component` añade el `ls` de descubrimiento, la regla kebab-case → `component<PascalCase>` y la lista corta de 8 componentes con trampa, sin fichas por componente ni assets nuevos.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `implement-component/boton-primario` (ejecuciones 24 y 25), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
