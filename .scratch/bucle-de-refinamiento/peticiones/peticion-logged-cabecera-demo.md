# `_template.logged.njk` también trae cabecera demo: avisar y documentar el override

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #67 mergeado en `00f19da` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-choose-page-template` avise de que `_template.logged.njk` también
trae una cabecera de demostración («Gestor de expedientes», «Ana Pérez») y
explique cómo overridear `headerBlock` con `componentHeader` + `caller`/offcanvas
cuando la cabecera real no es la demo.

## 2. Por qué (evidencia)

En `desy-html` 17.0.2,
`node_modules/desy-html/src/templates/pages/_template.logged.njk:14-110`
contiene un `headerBlock` con:

- `mobileTitle` y `subnav` «Gestor de expedientes» (líneas 22, 25 y 65);
- navegación Inicio / Expedientes / Bandejas (líneas 27-43);
- usuario «Ana Pérez» (líneas 45 y 89);
- `<nav>` móvil con menú de páginas y de usuario (líneas 55-107).

`desy-choose-page-template` solo señala `with-header-advanced` como plantilla
con cabecera de ejemplo y única excepción a «no overridear `headerBlock`»
(secciones «Errores típicos que evita», «Personalizar la cabecera de
`with-header-advanced`», «Bloques disponibles en las plantillas» y
«Anti-patrones»). Para la cabecera MiA (subnav MiA, Inicio/Notificaciones/
Trámites/Citas previas, desplegable «Más», «Hola, Tomás» y menú móvil con
submenú «Más:») la página tuvo que overridear `headerBlock` entero:
`src/tramite-detalle-redis-seguimiento.html:181-306`, 127 líneas, con el
`<nav>` móvil en las líneas 256-304. No hay parámetro de `componentHeader` que
cubra ese menú móvil; hace falta el bloque `caller`.

```
check:      plantillas con chrome demo que el skill debe avisar
evidencia:  _template.logged.njk:14-110 contiene «Gestor de expedientes» y «Ana Pérez»
            desy-choose-page-template solo menciona with-header-advanced
esperado:   avisar de logged y documentar el override con componentHeader + caller
```

## 3. La sección que lo causa

En `desy-choose-page-template` → «Errores típicos que evita»:

> - ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** … **Excepción:** plantillas de demostración como `with-header-advanced`, cuya cabecera no está parametrizada; ahí se personaliza overrideando `headerBlock` o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»).

En «Personalizar la cabecera de `with-header-advanced`»:

> `_template.with-header-advanced.njk` es a la vez plantilla de página y página de demostración del Portal de Salud. Su `headerBlock` contiene escrito a fuego: …

En «Bloques disponibles en las plantillas»:

> | `headerBlock` | Cabecera. Normalmente no se overridea si el componente ya recibe los datos por parámetro; en `with-header-advanced` la plantilla trae una cabecera de ejemplo y se personaliza overrideando este bloque o copiando la plantilla … |

### Texto propuesto

- En «Errores típicos que evita» y «Anti-patrones», ampliar la excepción a las
  plantillas base que traen chrome de ejemplo, mencionando expresamente
  `_template.logged.njk` (cabecera «Gestor de expedientes»/«Ana Pérez») además
  de `with-header-advanced`.
- En «Bloques disponibles en las plantillas», en la fila de `headerBlock`,
  añadir que `logged` también trae cabecera de ejemplo y que se personaliza
  overrideando el bloque o copiando la plantilla.
- Nueva subsección, por ejemplo «Personalizar la cabecera de `logged`»:

  > `_template.logged.njk` trae un `headerBlock` de demostración con «Gestor de
  > expedientes» y «Ana Pérez». Si tu webapp tiene otra cabecera, overridea
  > `headerBlock` en la página con `componentHeader` (parámetros `subnav`,
  > `navigation`, `customNavigationHtml`, `dropdown`, `offcanvas`…) y escribe el
  > `<nav>` móvil dentro del bloque `caller` de `componentHeader`. Conserva
  > `skipLink`, `offcanvas` y los `aria-labelledby`; no dejes textos ni ítems
  > de ejemplo.

- En «Cómo extender una plantilla», recordar que si el proyecto usa la ruta
  del starter stock, la página va en `src/` (ver Petición de ruta de páginas).

## 4. Restricciones

- No afirmar que `logged` tiene parámetros de página para la cabecera: se
  overridea el bloque con `componentHeader` + `caller`.
- No quitar el aviso de `with-header-advanced` ni su sección.
- No tocar `node_modules/desy-html` ni el starter.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-choose-page-template` menciona `_template.logged.njk` como plantilla con cabecera demo y describe el override de `headerBlock` con `componentHeader` + `caller`/offcanvas.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper la elección de plantilla.
- [ ] **Lo que este Caso no mide:** la cabecera demo de `logged`; no hay Caso nuevo aprobado para ello.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar la plantilla `_template.logged.njk` de `desy-html`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #67 (`00f19da`): `desy-choose-page-template` amplía la excepción a `logged`/`logged-selector*`, añade «Personalizar la cabecera de `logged`» con override de `headerBlock` vía `componentHeader` + `caller` y actualiza la matriz de bloques.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5) y `404-portal-publico` (2 y 3), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
