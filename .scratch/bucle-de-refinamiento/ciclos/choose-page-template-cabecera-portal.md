# Ciclo: choose-page-template-cabecera-portal

**Estado:** cerrado
**Fase:** 5
**Base:** 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385
**Skills en foco:** choose-page-template
**Casos:** `choose-page-template/portal-vivienda-cabecera` (nuevo; regresión en `404-portal-publico`)

## Agenda

Gate del 21/12/2026: aprobado documentar que las plantillas de `desy-html` son
puntos de partida/demos con bloques de ejemplo y explicar cómo personalizarlos
(override del bloque o copia de la plantilla a `src/templates/pages/`), con
`with-header-advanced` como caso concreto. Descartado upstream en `desy-html` y
la plantilla `edit-fixed-with-sticky-sidebar`.

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `choose-page-template/portal-vivienda-cabecera` (nuevo) | El skill dice «no override `headerBlock`; pasa params» y no explica que las plantillas traen bloques de ejemplo (`headerBlock`, notificaciones, spinners) ni las dos vías de personalización. | Explicar plantillas demo, bloques de ejemplo y personalización de `with-header-advanced`; actualizar anti-patrón y bloques. | `peticion-plantillas-demo-y-cabecera.md` |

Petición aplicada en `desy-skills` el 21/12/2026, rama
`improve/handoff-apiario` (commit `fcb5289`). El Caso nuevo se midió con
`--skills-local /root/work/desy-skills`; suite de regresión 20/20 PASA.
Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`. Ciclo cerrado.

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `choose-page-template/portal-vivienda-cabecera` | 2 (1–2) | 2/2 EXCELENTE |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `choose-page-template/404-portal-publico` | 1 | EXCELENTE |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | suite completa (20 Casos) | 60 | 20/20 PASA (0 SUSPENDE, 0 INDETERMINADO) |

## Cierre

Mergeado en el PR #66 (`59c47c448f51f4a6f1f012ded9add7895835fbd4`); Pin
`59c47c4`. Suite de regresión 20/20 PASA (60/60 entregas, 0 SUSPENDE, 0
INDETERMINADO). Ciclo cerrado en fase 5.
