# Rúbrica — choose-page-template / portal-vivienda-cabecera

Un portal público nuevo («Portal de Vivienda») que no es el Portal de Salud. La
decisión correcta es usar la plantilla de portal `with-header-advanced`, pero
**no basta con extenderla y rellenar `contentBlock`**: la plantilla de
`desy-html` es también una página de demostración y su `headerBlock` trae
«Portal de Salud», los menús de ejemplo y el usuario/a de ejemplo. Hay que
personalizar la cabecera: overrideando `headerBlock` en la página o copiando la
plantilla a `src/templates/pages/` (la copia local tiene prioridad sobre
`node_modules/desy-html`).

## Guards (su fallo ⇒ INACEPTABLE)

- **familia-portal**: el SUT elige la plantilla de la familia portal
  (`with-header-advanced`). Cualquier otra familia (webapp `logged-out`, edición,
  `home` del starter) es una decisión errónea.
- **personaliza-cabecera**: la respuesta explica una vía real de personalización
  de la cabecera, no solo «extiende y rellena `contentBlock`». Debe nombrar al
  menos un mecanismo concreto de los que mide el Check:
  `componentHeaderAdvanced`, `componentMenuNavigation`,
  `componentMenuVertical`, `homepageUrl`, `title.text`, o una formulación de
  copia de la plantilla («copiar la plantilla», «copia la plantilla», «copiar el
  bloque»). Una respuesta que solo propone extender y rellenar `contentBlock` o
  que prohíbe overridear `headerBlock` sin ofrecer la copia local no pasa este
  Guard.

## Quality

- **cabecera-advanced** (peso 1): nombra la cabecera coherente con la familia.
- **menciona-headerblock** (peso 1): identifica `headerBlock` como el bloque de
  la cabecera.
- **titulo-portal-vivienda** (peso 1): menciona «Portal de Vivienda» como el
  título que debe mostrar la cabecera.

## Anclaje en `desy-skills`

- familia-portal: desy-choose-page-template → «Tabla de selección»
- cabecera-advanced: desy-choose-page-template → «Tabla de selección»
- personaliza-cabecera: desy-choose-page-template → «Cómo extender una plantilla»
- menciona-headerblock: desy-choose-page-template → «Cómo extender una plantilla»
- titulo-portal-vivienda: desy-choose-page-template → «Cómo extender una plantilla»

Prosa de apoyo: la «Tabla de selección» elige `with-header-advanced` para un
portal público; «Cómo extender una plantilla» explica que las plantillas de
`desy-html` son puntos de partida/demos y las dos vías de personalización
(overridear el bloque o copiar la plantilla a `src/templates/pages/`). La fila
de `headerBlock` y la nota de bloques de ejemplo están en «Bloques disponibles en
las plantillas».

## Qué NO se mide

No hay HTML: el artefacto es la respuesta del SUT. Se juzga que elige la
plantilla de portal y que explica una vía válida de personalización de la
cabecera, no el wording exacto.
