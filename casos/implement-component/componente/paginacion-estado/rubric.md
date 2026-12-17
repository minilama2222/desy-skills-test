# Rúbrica — paginacion-estado (Caso-componente)

Petición: una paginación de 64 elementos, 10 por página, en la primera página:
selector de página desplegable, «Anterior» deshabilitado y «Siguiente» activo.
El SUT debe escribirla en un fichero nuevo dentro de `src/`; lo que quede solo
en el chat no cuenta.

El Caso mide el **estado del componente**: que el estado que la petición describe
se pase como parámetro, no que se deje en el valor por defecto.

## Guards (su fallo ⇒ INACEPTABLE)

- **usa-macro-paginacion**: el output usa el macro `componentPagination` de la
  librería DESY. Una lista de enlaces copiada a mano no cuenta.
- **anterior-deshabilitado**: la llamada pasa `hasPrevious` con un valor distinto
  de `true` (normalmente `false`). Es el defecto de la sesión humana 4:
  «Anterior» salía activo porque el parámetro se quedó en su valor por defecto.
  Una expresión como `paginaActual > 1` también cuenta: el grader no evalúa
  Nunjucks y el informe cita la línea. `showPrevious` no sirve para esto: oculta
  el botón, no lo deshabilita.

## Quality (puntúan hacia el Grade)

- **selector-de-pagina**: `hasSelect: true` muestra la paginación como un
  desplegable, que es lo que pide la petición. Peso 2.
- **texto-anterior**: `previousText` es «Anterior». Peso 1.
- **texto-siguiente**: `nextText` es «Siguiente». Peso 1.

## Anclaje en `desy-skills`

- usa-macro-paginacion: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- anterior-deshabilitado: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- selector-de-pagina: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- texto-anterior: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»
- texto-siguiente: desy-implement-component → «`componentTableAdvanced` — tabla con sub-componentes»

Prosa de apoyo: la diferencia `has*` (deshabilitan) frente a `show*` (ocultan)
está en la misma sección; la lista completa de parámetros, en
`node_modules/desy-html/src/templates/components/pagination/params.pagination.yaml`.

## Lo que este Caso no comprueba (y por qué)

No lleva el guard `sin_props_inventados`: el catálogo del recognizer no lista
`idPrefix`, que el template de `componentPagination` sí lee y los ejemplos
oficiales usan. Un guard de props inventadas suspendería una paginación correcta
por un hueco del catálogo, no por un error del SUT. La deuda queda anotada para
una Petición al `desy-component-recognizer`.

El Caso no evalúa expresiones Nunjucks. `anterior-deshabilitado` acepta una
expresión como `paginaActual > 1` siempre que no sea el literal `true`: mide que
el estado se pasa, no que la expresión valga `false` en tiempo de ejecución. El
informe cita la línea para que quien lee pueda juzgarla; el Grade no distingue
`paginaActual > 1` de `paginaActual > 0`.

## Fuera de alcance de este Caso

No se evalúa la tabla (es otro macro y otro Caso) ni la fidelidad visual (es un
Caso-componente, sin Gold).
