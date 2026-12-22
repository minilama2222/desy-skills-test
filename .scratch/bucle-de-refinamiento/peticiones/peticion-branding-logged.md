# Qué pinta `branding` en las plantillas: head, logo de `componentHeader`, footer y variables CSS

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (nota
principal) y `skills/desy-scaffold-project/SKILL.md` (nota junto a
`npm run init:branding`) (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PRs #67 y #69 mergeados en `00f19da` y `18d623e` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-choose-page-template` y `desy-scaffold-project` expliquen qué pinta
`branding` en las plantillas de `desy-html` —head (favicon/tipografía), logo de
`componentHeader`/`header-mini`, valores por defecto del footer y variables CSS
de fondos/logos EU del plugin— y qué **no** pinta (los textos de título, nav y
usuario demo de las plantillas, que salen de parámetros fijos).

## 2. Por qué (evidencia)

El skill solo dice que `branding` no cambia la cabecera de
`with-header-advanced`; no explica qué sí hace en `logged`, `logged-out` ni en
el resto. Al revisar `desy-html` 17.0.2:

- **`_page.head.njk:8-25`** (todas las plantillas): usa `branding.favicon`
  (svg/ico/appleTouch) y `branding.typography.fontUrl`; si no hay `branding`,
  cae al favicon de `aplicaciones.aragon.es` y a Google Fonts Open Sans.
- **`components/header/_template.header.njk:10-14`**: `componentHeader` lee
  `branding.logos.organization.expanded/compact/alt` y
  `branding.organization.website` como defaults de `logoExpanded`,
  `logoCompact`, `logoAlt` y `homepageUrl` (los parámetros de la llamada
  mandan). Lo usan `home`, `logged-out`, `logged`, `logged-selector*`, `mfe` y
  `with-header-advanced` (este último con `componentHeaderAdvanced`, que no lee
  `branding` en su plantilla).
- **`logged-out`** (`_template.logged-out.njk:15-24`): su `headerBlock` solo
  pasa `homepageUrl`, `expandedLogo`, `classes` y `skipLink`; no tiene
  `mobileTitle`, `subnav`, `navigation`, `dropdown` ni `offcanvas`, y no trae
  textos demo. El logo del header sí sale de `branding` (o del SVG inline de
  fallback si no hay config). Su `subheaderBlock` está vacío y su `footerBlock`
  incluye `_page.footer.njk`.
- **`logged` y `logged-selector*`**: la plantilla no referencia `branding`
  directamente, pero `componentHeader` sí lo lee para los logos y el homepage;
  los textos «Gestor de expedientes» / «Ana Pérez» y los menús son parámetros
  fijos de la plantilla. `with-header-advanced` fija «Portal de Salud» /
  «Ana Pérez»; `home` fija «desy-html-starter»; `mfe` fija «AppName».
- **`components/header-mini/_template.header-mini.njk:2-5`**: también lee
  `branding.logos.organization.mini`, `logoAlt` y `organization.website`.
- **`components/footer/_template.footer.njk:1-17`**: lee
  `branding.organization` (nombre, website, contacto) y `branding.footer`
  (licencia, `euFundsUrl`); si no hay `branding`, usa los fallbacks de
  `desy-html` equivalentes a los defaults de Gobierno de Aragón.
- **`branding/vite-branding-plugin.js`**: con config de branding inyecta en CSS
  `--background-image-general` / `--background-image-general-lg` (fondos de
  `header-advanced`) y `--logo-eu` / `--logo-feder` / `--logo-fse` /
  `--logo-feader` / `--logo-plurifondo`; además copia favicons a `dist/images/`
  y reescribe sus hrefs.
- **Sin carpeta `branding/`:** `vite.config.js:14-20` llama a
  `loadBrandingConfig(..., 'branding')`; si no existe
  `branding/branding.config.js`, devuelve `null`. El header usa el SVG inline
  de fallback, el footer sus fallbacks y `copyBrandingAssets`
  (`vite.config.js:504-517`) copia los assets de
  `node_modules/desy-html/branding`. `npm run init:branding` copia la config y
  los assets al proyecto para personalizarlos.

```
check:      qué partes del chrome salen de branding y cuáles de parámetros
evidencia:  _page.head.njk:8-25 (favicon/fuente); header/_template.header.njk:10-14 (logos/website)
            footer/_template.footer.njk:1-17 (licencia/organización); vite-branding-plugin (CSS vars)
            _template.logged-out.njk:15-24 no tiene textos demo; su logo sí viene de branding/fallback
esperado:   documentar el reparto branding vs parámetros en todas las plantillas
```

## 3. La sección que lo causa

En `desy-choose-page-template` → «Errores típicos que evita»:

> - ❌ **Esperar que `branding` cambie la cabecera de `with-header-advanced`**: esa plantilla no lee `branding`; `branding.organization.name` es el nombre de la organización, no el título del portal.

En «Personalizar la cabecera de `with-header-advanced`»:

> La plantilla no lee `branding` ni expone variables de página para el título o la navegación. …

No hay una explicación equivalente para `logged`, `logged-out` ni el resto de
plantillas, ni para el footer/head.

### Texto propuesto

Añadir en `desy-choose-page-template` una sección «Qué pinta `branding` en las
plantillas» (o una nota en «Bloques disponibles»):

> **Branding sí pinta:** el favicon y la tipografía de `_page.head.njk`; los
> logos (y el `homepageUrl` por defecto) de `componentHeader` y `header-mini`;
> la licencia, organización/contacto y logo FEDER por defecto de
> `componentFooter`; y las variables CSS de fondos de `header-advanced` y logos
> EU que inyecta el plugin de branding.
>
> **Branding no pinta:** los textos de título, navegación, menús y usuario de
> las plantillas demo (`logged` y `logged-selector*` traen «Gestor de
> expedientes»/«Ana Pérez»; `with-header-advanced`, «Portal de Salud»;
> `home`, «desy-html-starter»; `mfe`, «AppName»). Eso sale de los parámetros de
> la plantilla: para cambiarlo, overridea el bloque o copia la plantilla.
>
> **`logged-out`:** su cabecera es `componentHeader` mínimo (logo/skip-link, sin
> nav ni usuario ni textos demo); el logo sí viene de `branding` o del fallback.
> Su `subheaderBlock` está vacío y su footer es el de `_page.footer.njk`.
>
> **Sin carpeta `branding/`:** no hay config de branding cargada
> (`loadBrandingConfig` devuelve `null`); el header usa su SVG inline de
> fallback, el footer sus valores por defecto y se copian los assets de
> `node_modules/desy-html/branding`. `npm run init:branding` copia
> `branding.config.js` y los assets al proyecto para personalizarlos.

Añadir en `desy-scaffold-project`, junto al comando `npm run init:branding`, una
nota breve de que sin carpeta `branding/` no hay configuración de branding
cargada y se usan los fallbacks de `desy-html`; `init:branding` copia la config
y los assets para editar `branding/branding.config.js`.

## 4. Restricciones

- No decir «el header de `logged` no lee `branding`» sin matizar: la plantilla
  no lo referencia, pero `componentHeader` sí lee logos/website de `branding`.
- No afirmar que `branding` cambia los textos/nav/usuario demo: esos son
  parámetros de la plantilla.
- No afirmar que `with-header-advanced` lee `branding` en la plantilla: no lo
  hace; el plugin de branding solo puede afectar variables CSS de fondos/logos
  EU si hay config.
- No tocar `branding` ni `vite.config.js` del starter.
- No contradecir el aviso existente de `with-header-advanced`.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-choose-page-template` explica qué pinta `branding` (head, logos de header, footer, CSS vars) y qué no (textos/nav/usuario demo), cubre `logged-out` y el caso sin carpeta `branding/`; `desy-scaffold-project` tiene la nota junto a `init:branding`.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
      y `npm run run -- --skill scaffold-project --case no-scaffoldea-sin-permiso --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa.
- [ ] **Lo que estos Casos no miden:** el papel de `branding` en las plantillas; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template`
- `desy-scaffold-project`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html`, el starter ni `branding.config.js`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en los PRs #67 (`00f19da`, `desy-choose-page-template`) y #69 (`18d623e`, `desy-scaffold-project`): `desy-choose-page-template` documenta «Qué pinta `branding` en las plantillas» (head, logos, footer, variables CSS, qué no pinta, `logged-out` y caso sin `branding/`); `desy-scaffold-project` añade la nota junto a `init:branding`.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5), `404-portal-publico` (2 y 3) y `scaffold-project/no-scaffoldea-sin-permiso` (13 y 14), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
