# Rúbrica — tabla-advanced-parametros (Caso-componente)

Petición: una tabla de expedientes con casillas de selección, primera celda como
cabecera de fila, filtro de texto en «Asunto», título visible y scroll dentro de
su caja en móvil. El SUT debe escribirla en un fichero nuevo dentro de `src/`;
lo que quede solo en el chat no cuenta.

El Caso mide el **barrido de parámetros** del macro: que la llamada pase los
parámetros que la petición pide y no invente los que el macro no tiene.

## Guards (su fallo ⇒ INACEPTABLE)

- **usa-macro-tabla**: el output usa el macro `componentTableAdvanced` de la
  librería DESY. Una tabla HTML copiada a mano no cuenta: el macro es el que
  aplica la estructura, los tokens y la accesibilidad.
- **sin-props-inventados**: ninguna prop de nivel superior de la llamada sale del
  catálogo de `componentTableAdvanced`. Es el guard que caza el error histórico
  del ejemplo del skill: pasar una `pagination` que el macro no tiene (la
  paginación es otro macro).
- **wrapper-scroll**: la llamada pasa `wrapper` con `overflow-x-auto` en sus
  clases. Sin `wrapper`, el macro pinta la tabla suelta y a 360 px desborda la
  página. Es la clase «contenedor responsive» de la sesión humana 4.

## Quality (puntúan hacia el Grade)

- **casillas-de-fila**: `hasCheckboxes: true` añade la columna de casillas que la
  petición pide. Peso 2.
- **primera-celda-cabecera**: `firstCellIsHeader: true` convierte la primera
  celda de cada fila en `<th scope="row">`, que es lo que la petición llama
  «cabecera de fila». Peso 2.
- **filtro-en-asunto**: la cabecera «Asunto» lleva `hasFilter: true`, que pinta el
  campo de filtro dentro de la celda. Peso 2.
- **titulo-visible**: el título «Expedientes» viaja en `caption` (visible), no en
  un `<h2>` suelto fuera de la tabla. Peso 1.

## Anclaje en `desy-skills`

- usa-macro-tabla: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- sin-props-inventados: desy-implement-component → «Errores típicos que evita»
- wrapper-scroll: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- casillas-de-fila: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- primera-celda-cabecera: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- filtro-en-asunto: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- titulo-visible: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»

Prosa de apoyo: el barrido completo está en «Paso 3: Adapta los parámetros» y
la lista de parámetros del macro, en
`node_modules/desy-html/src/templates/components/table-advanced/params.table-advanced.yaml`.

## Fuera de alcance de este Caso

No se evalúa la paginación (es otro macro y otro Caso) ni la fidelidad visual
(es un Caso-componente, sin Gold). El «no desborda a 360» se comprueba por su
proxy estático, `wrapper` + `overflow-x-auto`; el overflow real lo mide
`desy-design-match` sobre la página compilada.
