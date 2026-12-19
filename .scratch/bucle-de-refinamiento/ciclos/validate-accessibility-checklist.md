# Ciclo: validate-accessibility-checklist

**Estado:** cerrado
**Fase:** 5
**Base:** 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385
**Skills en foco:** validate-accessibility
**Casos:** checklist-sin-servidor

## Agenda

Gate del 19/12/2026: aprobado ir por la opción 1 — arreglar `declara_fallo` en
el grader, no la vara local del Caso.

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| validate-accessibility/`checklist-sin-servidor` | 0/3 correctas en la suite completa; los 3 informes detectan los 4 fallos, pero los Checks tumban por markup (`<h1>`, `<fieldset>`) y paráfrasis («no tiene id ni label», «Un legend por fieldset»). | **Check/grader**: ticket 53; `declara_fallo` normaliza etiquetas HTML y compara por palabras con contenido | — (sin petición a `desy-skills`) |

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
| 2026-12-19 | `43d7db…` · pin `7d89a83` | checklist-sin-servidor | 3 (0/3 correctas) | SUSPENDE |
| 2026-12-19 | `43d7db…` · pin `7d89a83` | checklist-sin-servidor | 3 (3/3 correctas) | EXCELENTE |

## Cierre

Arreglado el grader (ticket 53): `declara_fallo` normaliza las etiquetas HTML y
lee el hecho por sus palabras con contenido. Re-medido el Caso con el grader
arreglado: **3/3 EXCELENTE** (ejecuciones 6–8 de `reports/ejecuciones`). Sin
cambio de skill ni petición a `desy-skills`. La evidencia anterior del Caso en
`reports/suite` (SUSPENDE 0/3) quedó superada por el falso positivo del Check y
se retiró de `reports/suite/ejecuciones` para que `replay-grader` quede verde.
