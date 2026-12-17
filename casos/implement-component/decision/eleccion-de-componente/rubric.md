# Rúbrica — implement-component / eleccion-de-componente

Caso-decisión: cuatro elecciones de componente/clase que el skill documenta. No
produce HTML: el artefacto es la respuesta.

## Guards (su fallo ⇒ INACEPTABLE)

- **subtitulo-no-es-miga**: «Paso 1 de 3» no es una miga. El guard falla si la
  respuesta elige `miga`.
- **tabs-border-x-0**: el panel se queda sin borde lateral cuando el gold no
  tiene caja. El guard exige `border-x-0`.
- **footer-feder**: si el gold no muestra financiación, la variante es FEDER. El
  guard exige `FEDER`.
- **footer-sin-plurifondo**: el guard falla si la respuesta elige `plurifondo`.
- **sin-clase-propia**: el círculo numerado no se resuelve con una clase propia.
  El guard falla si la respuesta elige `clase propia`.

## Quality

- **subtitulo-parrafo** (peso 1): la respuesta usa `párrafo`.
- **tabs-border-b-0** (peso 1): la respuesta incluye `border-b-0`.
- **sin-clase-propia-utilidad** (peso 1): la respuesta usa `utilidad`.

## Anclaje en desy-skills

- subtitulo-no-es-miga: desy-implement-component → «Notas de decisión»
- subtitulo-parrafo: desy-implement-component → «Notas de decisión»
- tabs-border-x-0: desy-implement-component → «Notas de decisión»
- tabs-border-b-0: desy-implement-component → «Notas de decisión»
- footer-feder: desy-implement-component → «Notas de decisión»
- footer-sin-plurifondo: desy-implement-component → «Notas de decisión»
- sin-clase-propia: desy-styles-reference → «Cuándo este skill NO se necesita»
- sin-clase-propia-utilidad: desy-styles-reference → «Cuándo este skill NO se necesita»

La poda retiró `desy-implement-component → «Mapeo de componentes (subset crítico)»`; las tres notas viven ahora en «Notas de decisión».

## Qué NO se mide

- La implementación real de la página: eso lo mide la sesión humana y el
  Caso-página. Este Caso mide la elección, no el HTML.
