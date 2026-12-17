# 52: el grader estático no evalúa una expresión Nunjucks en una prop

**What to build:** que un Caso-componente no suspenda una llamada correcta que
calcula un estado con una expresión Nunjucks. Hoy `propsDeNivelSuperior` sólo
parsea literales: ante `"hasPrevious": paginaActual > 1` el `JSON.parse` falla,
devuelve `{}` y **todas** las `macro_con_prop` de esa llamada fallan, no sólo la
del estado.

**Blocked by:** —

**Status:** open

- [ ] Decidir si el arreglo es del parser (serializar expresiones simples), del
      assert (un `macro_con_prop` que acepte una expresión) o del prompt del Caso
      (pedir el estado literal)
- [ ] Medir con el Caso `implement-component/componente/paginacion-estado` y la
      entrega que escribió `hasPrevious: paginaActual > 1`
- [ ] Cerrar con la entrega correcta en EXCELENTE o con el Caso declarando la
      limitación de forma explícita

## La evidencia

`npm run run -- --skill implement-component --case paginacion-estado --n 2`,
pin `061a41a`:

| Entrega | Grade | `hasPrevious` | `hasSelect` | Textos |
|---|---|---|---|---|
| 1 | INACEPTABLE | `paginaActual > 1` | `true` | «Anterior»/«Siguiente» |
| 2 | EXCELENTE | `false` | `true` | «Anterior»/«Siguiente» |

La entrega 1 es correcta: declara `{% set paginaActual = 1 %}` y la expresión
evalúa a `false`. El grader no la evalúa y, como el objeto entero no parsea,
tampoco acredita `hasSelect` ni los textos, que sí son literales.

El informe por Caso cita la línea (`hasPrevious: paginaActual > 1`), así que
quien lo lee ve el falso negativo; el Grade del Scorecard, no.

## Lo que no debe hacer

- No convertir el Caso en un `caso-pagina` para esquivar el problema: el
  contrato del macro se mide en el fuente (ADR-0006).
- No aceptar `hasPrevious: true` para que pase la entrega 1: el defecto que el
  Caso caza es justamente el estado activo por defecto.
- No tocar el pin ni `vendor/`: el defecto está en `desy-skills-test`.
