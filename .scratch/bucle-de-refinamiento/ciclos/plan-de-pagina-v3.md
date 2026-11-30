# Ciclo: plan-de-pagina-v3

**Estado:** cerrado
**Fase:** 5
**Base:** 702dae42352e2eb5eaf1b49200662ee07f6906bcbafe1f754ff00c65b6cf8d83 (la versión de la v2)
**Skills en foco:** `preflight-check` (la petición); `implement-pattern` (el skill del Caso que se mide)
**Casos:** `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`

## Agenda

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `implement-pattern/patron-pagina-paso-1-nombre-nif` | La v2 escribió el plan en `## Pasos` + `## Testigos`; el parser solo leía la forma de una línea y el eje `plan` daba 1/3 y 1/2 aunque los planes estaban completos. | v3: la plantilla muestra las dos secciones; el parser fusiona el testigo con su paso; la línea final de `design-match` es `tabla: N filas, 0 bloqueantes` y la historia va en `## Notas`. | [peticion-plan-de-pagina.md](../peticiones/peticion-plan-de-pagina.md) (v3, `8c569db`) |

**Fase 2 cerrada (2026-11-30).** La v3 está en la misma rama
`skill/plan-de-pagina`, commit `8c569db`. El parser de `desy-skills-test` lee
`## Testigos` y lo fusiona con `## Pasos`.

## Medida (fase 4, hecha)

```bash
npm run suite -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif \
  --n 6 --tope 6 --skills-local /root/work/desy-skills-plan-de-pagina
```

- **Dos corridas de 6 intentos.**
- Mira el eje `plan`: el testigo de cada paso y la última vuelta de
  `design-match` con 0 bloqueantes o desviación.
- `encadenado` no debe bajar de 11/12.
- **Criterio de muerte:** si el plan no está completo en ninguna Ejecución y no
  permite atribuir el fallo, se archiva; si permite atribuirlo, se queda.
- No se toca el repo mientras corre (ticket 17).

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto | Encadenado | Plan |
|---|---|---|---|---|---|---|
| 2026-11-30 | `8c569db`, árbol `0b9bea35…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 1 entrega | PASA (1/1) | 1/1 | 1/1; 4/6 planes completos en total (5/6 aceptables) |
| 2026-11-30 | `8c569db`, árbol `0b9bea35…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 1 entrega | PASA (1/1) | 1/1 | 0/1; 2/6 planes completos en total (3/6 aceptables) |

**Lectura de la primera corrida (2026-11-30).** El parser lee `## Testigos`: la
única entrega tiene el plan **5/5** y el encadenado 1/1. El plan está escrito en
las 6 Ejecuciones; 4/6 completos (la 4 con una desviación aceptable, la 6 con
3/5). El problema de esta corrida es el **trigger**: 5 de 6 artefactos no
invocaron `implement-pattern` (3 EXCELENTE). Es el issue 43, no el plan: el paso
`implement-*` no fuerza el skill bajo test, y el `encadenado` usa el mismo
comodín.

## Cierre (2026-11-30)

La v3 confirma que el parser y la plantilla se entienden: el plan se escribe en
`## Pasos` + `## Testigos` y se lee. Las dos corridas dejan **1 entrega cada
una**; el plan de esa entrega es **1/1** y **0/1**; el encadenado 1/1 y 1/1; la
página, EXCELENTE en las dos.

El bloqueo real es el **trigger**: 5 de 6 artefactos por corrida no invocan
`implement-pattern` (3 EXCELENTE en cada una). El plan no lo arregla: su paso
`implement-*` acepta cualquier skill de implementación y el `encadenado` usa el
mismo comodín. Es el issue 43, que se trabaja aparte.

El plan se queda como eje **diagnóstico**, no gate: se escribe, se lee y
atribuye; no mejora el orden ni el disparo. La v3 cierra el ciclo del plan. PR #45 mergeado y pin `5590aa7`.
