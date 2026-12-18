# Ciclo: implement-component-card-con-boton

**Estado:** pendiente-merge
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

**PASA sostenido:** 6/6 EXCELENTE en dos corridas de 3. Sin `usa-macro-card`
ni `boton-transparente`. Pendiente el merge de #64, el `bump-pin` y la suite
de 19.
