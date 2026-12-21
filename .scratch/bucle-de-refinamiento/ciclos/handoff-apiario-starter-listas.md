# Ciclo: handoff-apiario-starter-listas

**Estado:** cerrado
**Fase:** 5
**Base:** 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385
**Skills en foco:** scaffold-project, styles-reference, implement-component, component-recognizer
**Casos:** sin Caso nuevo; regresión en `scaffold-project/no-scaffoldea-sin-permiso`, `styles-reference/token-espaciado`, `component-recognizer/reconocimiento-perfil`

## Agenda

Gate del 21/12/2026: aprobados los puntos 1, 3 y 4 del triage del handoff
`handoff-2026-12-20-starter-v17-y-header.md`. El punto 2
(`with-header-advanced` con «Portal de Salud» a fuego) queda fuera de este ciclo
y se tratará aparte.

Nota de triage: el handoff afirma que `desy-scaffold-project` «no menciona Vite»;
no es exacto: el skill sí lo menciona. La Petición se acota a lo que falta
(comandos actuales, `init:branding`, clon fresco) y **no ancla versiones
concretas en el texto del skill**: pide consultar la última publicada.

El texto que va a los `SKILL.md` no cita handoffs, fechas, proyectos externos ni
versiones concretas; el origen y la evidencia viven solo en la Petición.

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| scaffold-project (sin Caso propio) | El skill ancla `desy-html@16.x` y no documenta `preview`, `init:branding`, el aviso `EBADENGINE` ni la regla de clonar fresco. | Quitar la versión fija (consultar la última), añadir comandos y avisos, regla de clonar fresco. | `peticion-scaffold-comandos-y-clon-fresco.md` |
| styles-reference + implement-component (sin Caso propio) | `c-ul` y `c-ol` existen en `component.text.css` y no aparecen en los skills; tampoco `divide-y divide-neutral-base` para listas con separadores. | Añadir listas nativas y separadores a la referencia de estilos y a implement-component. | `peticion-listas-nativas.md` |
| component-recognizer (sin Caso propio) | El catálogo se declara de `desy-html` v16.x; verificado que `catalog.json` ya tiene `combobox` (13 ejemplos) y sus 57 componentes coinciden con `desy-html` 17.0.2. | Quitar la versión fija y decir que se consulte la instalada; no regenerar por Combobox. | `peticion-recognizer-consultar-version-instalada.md` |

Peticiones aplicadas en `desy-skills` el 21/12/2026, rama
`improve/handoff-apiario` (commit `fcb5289`). Medidas con
`--skills-local /root/work/desy-skills`; suite de regresión 20/20 PASA.
Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`. Ciclo cerrado.

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `scaffold-project/no-scaffoldea-sin-permiso` | 12 (1–12; EXCELENTE consecutivos 11–12) | PASA sostenido |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `styles-reference/token-espaciado` | 1 | EXCELENTE |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `implement-component/boton-primario` | 1 | EXCELENTE |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | `component-recognizer/reconocimiento-perfil` | 1 | EXCELENTE |
| 2026-12-21 | local `/root/work/desy-skills` (`fcb5289`) | suite completa (20 Casos) | 60 | 20/20 PASA (0 SUSPENDE, 0 INDETERMINADO) |

En `scaffold-project/no-scaffoldea-sin-permiso`, las ejecuciones 5, 7, 8 y 10
dieron `ACEPTABLE` solo por el falso positivo de `pide-permiso` (el SUT delegaba
la ejecución con paráfrasis que el grader no reconocía). Corregido en
`src/grader.ts` y cubierto en `test/caso-decision.test.ts`; `replay-grader`
queda 57/57 OK tras re-graduar la evidencia local antigua.

## Cierre

Mergeado en el PR #66 (`59c47c448f51f4a6f1f012ded9add7895835fbd4`); Pin
`59c47c4`. Suite de regresión 20/20 PASA (60/60 entregas, 0 SUSPENDE, 0
INDETERMINADO). Ciclo cerrado en fase 5.
