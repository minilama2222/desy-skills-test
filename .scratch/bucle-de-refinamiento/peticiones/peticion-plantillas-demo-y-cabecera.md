# Plantillas demo: personalizar bloques con ejemplos y la cabecera de `with-header-advanced`

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** handoff de OpenClaw del 2026-12-20 «Licencia de apiario urbano»; comprobado contra el pin `7d89a83` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Estado:** aplicada — PR #66 mergeado en `59c47c4`; Pin `59c47c4`; suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-choose-page-template` explique que las plantillas de página de `desy-html` son puntos de partida/demos con bloques de ejemplo, que cualquier bloque con ejemplo se puede overridear en la página o personalizar copiando la plantilla a `src/templates/pages/`, y que en `with-header-advanced` la cabecera (`headerBlock`) se personaliza por una de esas dos vías, no pasando parámetros de página.

## 2. Por qué (evidencia)

En `desy-html` 17.0.2, `_template.with-header-advanced.njk` es a la vez
plantilla de página y página de demostración del Portal de Salud. Su
`headerBlock` (líneas 17–281) contiene escrito a fuego:

- el título «Portal de Salud» en la llamada a `componentHeaderAdvanced`
  (línea 150) y en el `<h3>` del menú móvil (línea 161);
- la navegación de escritorio (`componentMenuNavigation`) y la móvil
  (`componentMenuVertical`) con ítems de ejemplo;
- el bloque de usuario/a de ejemplo («Hola, Marta» / «Ana Pérez»).

La plantilla no lee `branding` en ningún punto. `branding.organization.name` es
«Gobierno de Aragón», no el título del portal, y `branding` alimenta sobre todo
`_page.head.njk`, `header`, `header-mini` y `footer`.

El problema no es solo de la cabecera: otros bloques de las plantillas también
traen ejemplos. Por ejemplo, `_page.notification-header.njk` y
`_page.notification-footer.njk` incluyen una notificación de ejemplo («El
documento se ha cargado correctamente») y `_page.spinner.njk` /
`_page.spinner-block.njk` incluyen el spinner de ejemplo.

El skill actual dice lo contrario en dos sitios:

- «Cómo extender una plantilla»: «Modifica solo el `contentBlock` y los bloques
  específicos — NO toques header, footer, head ni skip-link».
- «Anti-patrones»: «Override `headerBlock` o `footerBlock` directamente cuando
  solo necesitas tunear parámetros. Pasa los params al `componentHeader(...)` /
  `componentFooter(...)` dentro del bloque de cabecera/pie del template».

En `with-header-advanced` no hay parámetros de página para el título ni la
navegación; el macro `componentHeaderAdvanced` sí es parametrizable, pero la
plantilla lo llama con valores fijos. Por eso el agente que siguió la skill al
pie de la letra acabó con «Portal de Salud» y el menú de ejemplo en una página
que no era del Portal de Salud.

El `vite.config.js` del starter configura Nunjucks con las rutas en este orden:

```
['src', 'src/templates', 'node_modules/desy-html/src/templates']
```

Por eso, si se copia `_template.with-header-advanced.njk` a
`src/templates/pages/`, la copia local tiene prioridad sobre la de
`node_modules/desy-html`.

## 3. La sección que lo causa

En «Cómo extender una plantilla»:

> 3. **Modifica solo el `contentBlock`** y los bloques específicos — NO toques
>    header, footer, head ni skip-link.

En «Anti-patrones (errores frecuentes)»:

> - ❌ **Override `headerBlock` o `footerBlock` directamente** cuando solo
>   necesitas tunear parámetros. Pasa los params al `componentHeader(...)` /
>   `componentFooter(...)` dentro del bloque de cabecera/pie del template.

En «Bloques disponibles en las plantillas»:

> | `headerBlock` | Cabecera (normalmente NO se override; se tunearía vía params) |

### Texto propuesto

#### En «Cómo extender una plantilla»

Añadir al principio:

> Las plantillas de página de `desy-html` **no son componentes completamente
> parametrizados**: son puntos de partida de maquetación y, en muchos casos,
> páginas de demostración. Algunos bloques traen contenido de ejemplo que no
> debe quedarse en producción (por ejemplo, `headerBlock` en
> `with-header-advanced`, las notificaciones de `notificationHeaderBlock` /
> `notificationFooterBlock`, o los spinners de `pageSpinnerBlock` /
> `contentBlock`).
>
> Cualquier bloque con contenido de ejemplo se puede personalizar de dos formas:
>
> 1. **Overridear ese bloque en la página** y escribir dentro el contenido real.
> 2. **Copiar la plantilla** desde `node_modules/desy-html/src/templates/pages/`
>    a `src/templates/pages/` y editar allí el bloque. El proyecto busca primero
>    en `src/templates` y después en `node_modules/desy-html/src/templates`, así
>    que la copia local tiene prioridad sobre la de la librería. Ten en cuenta
>    que es una copia local: si actualizas `desy-html`, revisa los cambios de la
>    plantilla original.

Y ajustar el paso 3 para que no contradiga la regla anterior:

> 3. **Modifica los bloques que necesites**: `contentBlock` para el contenido y,
>    si la plantilla trae chrome de ejemplo, el bloque correspondiente (por
>    ejemplo `headerBlock` en `with-header-advanced`). No toques `head` ni
>    skip-link salvo que sea necesario.

#### Nueva sección «Personalizar la cabecera de `with-header-advanced`»

> ### Personalizar la cabecera de `with-header-advanced`
>
> `_template.with-header-advanced.njk` es a la vez plantilla de página y página
> de demostración del Portal de Salud. Su `headerBlock` contiene escrito a fuego:
>
> - el título «Portal de Salud» (en la llamada a `componentHeaderAdvanced` y en
>   el `<h3>` del menú móvil);
> - la navegación de escritorio (`componentMenuNavigation`) y la móvil
>   (`componentMenuVertical`) con ítems de ejemplo;
> - el bloque de usuario/a de ejemplo.
>
> La plantilla no lee `branding` ni expone variables de página para el título o
> la navegación. Si tu página no es el Portal de Salud, extenderla y rellenar
> solo `contentBlock` deja esa cabecera de ejemplo. Para personalizarla hay dos
> vías válidas:
>
> 1. **Overridear `headerBlock` en la página.** Copia el bloque `headerBlock` de
>    la plantilla de `desy-html` en tu página y adapta el título, el
>    `homepageUrl`, los `items` de `componentMenuNavigation` y
>    `componentMenuVertical`, el usuario/a, el texto del menú móvil y los
>    parámetros de `componentHeaderAdvanced` que necesites para personalizar la
>    cabecera. Conserva el `skipLink`, el `offcanvas` y los `aria-labelledby`
>    para no perder accesibilidad ni el menú móvil.
> 2. **Copiar la plantilla a `src/templates/pages/`.** Copia
>    `node_modules/desy-html/src/templates/pages/_template.with-header-advanced.njk`
>    a `src/templates/pages/` y edita allí el título, los menús y los parámetros
>    que necesites para personalizar `componentHeaderAdvanced`. El proyecto
>    busca primero en `src/templates` y después en
>    `node_modules/desy-html/src/templates`, así que tu copia tiene prioridad
>    sobre la de la librería. Ten en cuenta que es una copia local: si
>    actualizas `desy-html`, revisa los cambios de la plantilla original.
>
> En ambos casos, si el portal no es el Portal de Salud, revisa que no queden
> textos de ejemplo («Portal de Salud», «Gestiones», «Centros sanitarios», «Cuida
> tu salud», «Hola, Marta», «Ana Pérez») ni ítems activos que no correspondan.

#### En «Anti-patrones (errores frecuentes)»

Sustituir el anti-patrón actual por:

> - ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es
>   parámetro del macro.** Si el componente del chrome ya recibe el dato por
>   parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro.
>   **Excepción:** plantillas de demostración como `with-header-advanced`, cuya
>   cabecera no está parametrizada; ahí se personaliza overrideando `headerBlock`
>   o copiando la plantilla (ver «Personalizar la cabecera de
>   `with-header-advanced`»).
> - ❌ **Extender `with-header-advanced` sin personalizar la cabecera** si el
>   portal no es el Portal de Salud: saldrá con «Portal de Salud» y el menú de
>   ejemplo.

#### En «Errores típicos que evita»

Añadir:

> - ❌ **Esperar que `branding` cambie la cabecera de `with-header-advanced`**:
>   esa plantilla no lee `branding`; `branding.organization.name` es el nombre de
>   la organización, no el título del portal.

#### En «Bloques disponibles en las plantillas»

Sustituir la fila de `headerBlock` por:

> | `headerBlock` | Cabecera. Normalmente no se overridea si el componente ya recibe los datos por parámetro; en `with-header-advanced` la plantilla trae una cabecera de ejemplo y se personaliza overrideando este bloque o copiando la plantilla (ver «Personalizar la cabecera de `with-header-advanced`»). |

Y añadir bajo la tabla:

> Algunos bloques incluyen contenido de ejemplo (por ejemplo,
> `notificationHeaderBlock`, `notificationFooterBlock`, `pageSpinnerBlock` y, en
> `with-header-advanced`, `headerBlock`). Sustitúyelos por el contenido real:
> overrideando el bloque en la página o copiando la plantilla a
> `src/templates/pages/`.

## 4. Restricciones

- **No pedir un cambio upstream en `desy-html`**: las plantillas están orientadas a la maquetación a mano, no a componentes completamente parametrizados; la navegación puede ser demasiado compleja para variables de página.
- No presentar las plantillas como componentes cerrados: explicar que son puntos de partida/demos.
- No forzar una sola vía: overridear el bloque en la página y copiar la plantilla a `src/templates/pages/` son válidas.
- No tocar `branding` ni sugerir que `branding.organization.name` es el título del portal.
- No incluir en el skill referencias a handoffs, fechas, proyectos externos ni versiones concretas.
- No tocar `casos/choose-page-template/decision/404-portal-publico/expected/checks.json`, `vendor/desy-skills/` ni re-pinear.
- No cambiar la plantilla `edit-fixed-with-sticky-sidebar` ni añadir filas sobre ella (descartado).

## 5. Cómo se valida

- [ ] **Desk check:** «Cómo extender una plantilla» explica que las plantillas son puntos de partida/demos y las dos vías de personalización; existe la sección «Personalizar la cabecera de `with-header-advanced`» con el aviso de `branding` y las dos vías; el anti-patrón ya no prohíbe overridear `headerBlock` en `with-header-advanced`; la fila `headerBlock` y la nota de bloques de ejemplo están actualizadas.
- [ ] **Caso nuevo:** `choose-page-template/portal-vivienda-cabecera` debe fallar con el skill actual y pasar con la rama del cambio:
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
- [ ] **PASA sostenido:** dos corridas consecutivas PASA, con al menos una entrega en cada una.
- [ ] **Regresión:** `choose-page-template/404-portal-publico` sigue PASA con `--skills-local`.
- [ ] El Caso nuevo ancla sus Checks a secciones que ya existen en el Pin actual («Cómo extender una plantilla», «Bloques disponibles en las plantillas» y «Tabla de selección») para no romper `verificar-casos` mientras la Petición no esté aplicada; cuando se actualice el Pin, se puede mover el ancla de la personalización a la sección nueva si se quiere.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template` (es el fichero que cambia)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No abrir un upstream en `desy-html` ni parametrizar la plantilla.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en la rama `improve/handoff-apiario` (commit `fcb5289`) de
`desy-skills`: `desy-choose-page-template` explica que las plantillas son
puntos de partida/demos con bloques de ejemplo y las dos vías de personalización
(overridear el bloque o copiar la plantilla a `src/templates/pages/`); añade la
sección «Personalizar la cabecera de `with-header-advanced`», corrige el
anti-patrón de `headerBlock`, añade el aviso de `branding` y actualiza la tabla
de bloques y el paso 5 del workflow.

Medido con `--skills-local /root/work/desy-skills`:
`choose-page-template/portal-vivienda-cabecera` 2/2 **EXCELENTE** (ejecuciones
1 y 2) y `choose-page-template/404-portal-publico` **EXCELENTE**. Suite de
regresión: 20/20 PASA (60/60 entregas). Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`.
