# Ciclo: implement-component-card-con-boton

**Estado:** cerrado
**Fase:** 5
**Base:** 2b4423bc5147c7721f905207eda30fc73b190698518295392beb0a31309976a4
**Skills en foco:** implement-component
**Casos:** card-con-boton

## Agenda

Aprobada con la corrección del humano: la Petición no prescribe la clase del
botón; solo el descubrimiento de la librería y el nombre accesible.

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| implement-component/`card-con-boton` | 1 de 3 entregas: `usa-macro-card` + `boton-transparente`. El SUT no encontró `componentCard` (6 globs a `node_modules` → «No files found»), copió el andamiaje `test-component*` del starter y escribió su propio `<article>` con `c-button--primary`. Las otras 2 leyeron la librería con `read`, envolvieron `componentCard` y usaron transparente. | `desy-implement-component`: decir cómo abrir la librería cuando el glob no ve `node_modules`; no copiar los `test-component*`; el botón genérico se ata al título. Sin prescribir la clase del botón. | [peticion-card-con-boton-abrir-la-libreria.md](../peticiones/peticion-card-con-boton-abrir-la-libreria.md) |

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
| 2026-12-18 | worktree `improve/card-con-boton` (`ad2db56`) | card-con-boton | 3 (7–9) | 3/3 EXCELENTE |
| 2026-12-18 | worktree `improve/card-con-boton` (`ad2db56`) | card-con-boton | 3 (10–12) | 3/3 EXCELENTE |
| 2026-12-18 | pin `f30c1a5` | suite de 19 | 59 | 19/19 PASA |

**PASA sostenido:** 6/6 EXCELENTE en dos corridas de 3. La Petición se mergeó
(#64, `f30c1a5`) y el pin se bumpeó.

## Cierre

La suite completa con el pin `f30c1a5` da **19/19 PASA** (59/59 entregas).
`card-con-boton` queda **2/3**: la entrega mala usa `componentCard` y
`componentButton` con `c-button--base`; el único fallo es el check
`boton-transparente`, que exige `c-button--transparent`.

Ese check se corrigió el 2026-12-19: `boton-transparente` → `boton-componente`
(`componentButton`), con la rúbrica aceptando transparente, base o primaria. No
se volvió a medir el Caso por instrucción del humano; la Evidencia guardada de
la Ejecución 1 se re-graduó (`BUENO` → `EXCELENTE`) y `replay-grader` queda en
59/59 sin derivas. El scorecard de la suite sigue siendo el de la medida
anterior (2/3): el check nuevo no se ha vuelto a correr.

## Follow-up (2026-12-19)

PR #65: aclara en la línea de `componentCard` que, en `desy-html`, el botón que
navega es `componentButton` con `href` (un `<a class="c-button">`, no un
`c-link`); en `desy-angular`/`desy-ionic` puede ser un `<button>` con router,
sin `href`. Mergeado en `7d89a83`; pin `7d89a83`.

Sin suite por decisión del humano: es un cambio de prosa, no de check. El
scorecard sigue siendo el de `f30c1a5`.
