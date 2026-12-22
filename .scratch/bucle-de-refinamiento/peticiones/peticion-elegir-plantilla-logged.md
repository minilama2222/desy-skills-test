# Elegir `logged`, `logged-selector` y `logged-out`: criterios que la tabla no da

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #67 mergeado en `00f19da` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que la tabla de selección de `desy-choose-page-template` aclare que un
desplegable «Más» con secciones dentro de una webapp autenticada es `logged`
con `customNavigationHtml`, no `logged-selector`; que `logged-out` es la
plantilla de páginas públicas sin auth (cabecera mínima sin nav ni usuario);
y que cuando la tabla y el gold no encajen del todo, manda el gold.

## 2. Por qué (evidencia)

La tabla de selección de `desy-choose-page-template` dice:

- `logged-out` → «WebApp sin loguear (mapa web, accesibilidad, landing, login)» — «Páginas públicas de una webapp, antes de autenticarse».
- `logged` → «WebApp autenticada base (sin selector de apps)» — «Webapp autenticada simple».
- `logged-selector` → «WebApp autenticada con selector de apps (gestor, intranet con varias apps)» — «Permite cambiar entre apps desde la cabecera».

La página maquetada extiende `pages/_template.logged.njk`
(`src/tramite-detalle-redis-seguimiento.html:2`), tiene subnav «MiA»,
navegación Inicio / Notificaciones / Trámites / Citas previas y un desplegable
«Más» con 10 secciones (líneas 184-208), no un selector de apps. Leído solo con
la tabla, «varias apps» podría llevar a `logged-selector`; el gold usa `logged`.

Y `logged-out` no es `logged` sin sesión: su `headerBlock`
(`_template.logged-out.njk:15-24`) solo llama a `componentHeader` con
`homepageUrl`, `expandedLogo`, `classes` y `skipLink`; no pasa `mobileTitle`,
`subnav`, `navigation`, `dropdown` ni `offcanvas`, y **no trae textos demo**
(ni «Gestor de expedientes» ni «Ana Pérez»). Su `subheaderBlock` está vacío
(líneas 27-28) y su `footerBlock` incluye `_page.footer.njk` (líneas 48-50).

```
check:      qué plantilla usar con un desplegable «Más» de secciones
evidencia:  desy-choose-page-template:49-50: logged-selector = «selector de apps»
            la página extiende _template.logged.njk y usa customNavigationHtml con «Más»
            _template.logged-out.njk:15-24: componentHeader mínimo sin nav/usuario ni demo
esperado:   criterio explícito para logged/logged-selector, nota de logged-out y regla «manda el gold»
```

## 3. La sección que lo causa

En `desy-choose-page-template` → «Tabla de selección»:

> | **WebApp sin loguear** (mapa web, accesibilidad, landing, login) | `_template.logged-out.njk` | `logged-out-layout` | `header` normal (1 banda) | Páginas públicas de una webapp, antes de autenticarse. |
> | **WebApp autenticada base** (sin selector de apps) | `_template.logged.njk` | `logged-layout` | `header` normal (1 banda) | Webapp autenticada simple. |
> | **WebApp autenticada con selector de apps** (gestor, intranet con varias apps) | `_template.logged-selector.njk` | `logged-selector-layout` | `header` normal (1 banda) | Permite cambiar entre apps desde la cabecera. |

### Texto propuesto

Añadir una nota bajo la tabla o en las filas de `logged-out`, `logged` y
`logged-selector`:

> El desplegable «Más» con secciones de una webapp autenticada (por ejemplo
> MiA) **no** es un selector de apps: la página va con `_template.logged.njk` y
> la cabecera se monta con `componentHeader` + `customNavigationHtml`. Usa
> `logged-selector` cuando el cambio entre apps sea un selector de apps
> propiamente dicho. `logged-out` es solo para páginas públicas sin auth: su
> cabecera es la de `componentHeader` mínimo (logo/skip-link, sin nav ni
> usuario ni textos demo) y su `subheaderBlock` viene vacío. Si el gold y la
> tabla no encajan del todo, **manda el gold**: elige la plantilla que
> reproduce el gold y anota la diferencia.

## 4. Restricciones

- No cambiar las filas existentes de la tabla ni la asignación de
  `with-header-advanced`.
- No afirmar que `logged-selector` no sirva para gestores con apps reales.
- No afirmar que `logged-out` tenga cabecera demo o usuario: no los tiene.
- No presentar la interpretación del handoff como hecho: el criterio es una
  regla de decisión propuesta.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-choose-page-template` incluye el criterio «Más» desplegable → `logged` con `customNavigationHtml`, la nota de `logged-out` sin nav/usuario y la regla «el gold manda en duda».
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper la elección de plantilla.
- [ ] **Lo que este Caso no mide:** la elección `logged`/`logged-selector` con «Más» ni `logged-out`; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html` ni las plantillas.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #67 (`00f19da`): `desy-choose-page-template` añade las notas de selección para `logged` (desplegable «Más» con `customNavigationHtml`), `logged-selector` y `logged-out`, con la regla «manda el gold».

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5) y `404-portal-publico` (2 y 3), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
