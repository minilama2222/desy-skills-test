# 52: el grader estático no evalúa una expresión Nunjucks en una prop

**What to build:** que un Caso-componente no suspenda una llamada correcta que
calcula un estado con una expresión Nunjucks. Hoy `propsDeNivelSuperior` sólo
parsea literales: ante `"hasPrevious": paginaActual > 1` el `JSON.parse` falla,
devuelve `{}` y **todas** las `macro_con_prop` de esa llamada fallan, no sólo la
del estado.

**Blocked by:** —

**Status:** done — `macro_con_prop` lee la prop cruda cuando el objeto no parsea,
y el Caso de paginación usa `distintoDe: "true"`; medido 2/2 y replay de la
entrega 1 en EXCELENTE.

- [x] Decidir si el arreglo es del parser (serializar expresiones simples), del
      assert (un `macro_con_prop` que acepte una expresión) o del prompt del Caso
      (pedir el estado literal)
- [x] Medir con el Caso `implement-component/componente/paginacion-estado` y la
      entrega que escribió `hasPrevious: paginaActual > 1`
- [x] Cerrar con la entrega correcta en EXCELENTE o con el Caso declarando la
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

## Cómo se cerró

El arreglo es del **assert**, no del parser ni del prompt:

- `macro_con_prop` ya no depende de que el objeto entero parsee. `objetosDeLlamada`
  separa el objeto crudo y `propsDeNivelSuperior` cae a
  `propsCrudosDeNivelSuperior` cuando el JSON no parsea: lee las props de primer
  nivel y su texto crudo. Así una expresión en una prop no oculta las demás
  (`hasSelect`, `previousText`…) y `sin_props_inventados` tampoco pasa en vacío
  cuando hay una expresión.
- `macro_con_prop` gana `distintoDe`: el Caso de paginación pide
  `hasPrevious` con un valor **distinto de** `true`. Rechaza el literal `true`
  (el defecto de la sesión) y acepta `false` o una expresión como
  `paginaActual > 1`.
- El Caso `paginacion-estado` pasa de `valor: "false"` a `distintoDe: "true"` y
  su rúbrica declara la limitación: el Grade no distingue `paginaActual > 1` de
  `paginaActual > 0`; el informe cita la línea para que quien lee la juzgue.

Medida:

- `npm run run -- --skill implement-component --case paginacion-estado --n 2`,
  pin `d8b8c8a`: **2/2 EXCELENTE** (ejecuciones 3 y 4).
- `npm run replay-grader -- --reports reports/ejecuciones`: la entrega 1
  histórica se re-graduía a **EXCELENTE** (`anterior-deshabilitado`,
  `selector-de-pagina`, `texto-anterior` y `texto-siguiente` pasan de ✗ a ✓). El
  JSON guardado no se reescribe: el replay es la prueba, no una edición de la
  Evidencia.

## Lo que no debe hacer

- No convertir el Caso en un `caso-pagina` para esquivar el problema: el
  contrato del macro se mide en el fuente (ADR-0006).
- No aceptar `hasPrevious: true` para que pase la entrega 1: el defecto que el
  Caso caza es justamente el estado activo por defecto.
- No tocar el pin ni `vendor/`: el defecto está en `desy-skills-test`.
