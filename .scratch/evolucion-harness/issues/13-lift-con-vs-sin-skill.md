# 13: Lift — con skill vs sin skill en la tasa

**What to build:** Ver en `npm run tasa` (report-only) la tasa con skill, la del
control y el lift (la diferencia) por Caso; `—` si no hay control. Sin meter el
control en las cuentas de la tasa normal.

**Blocked by:** 12

**Status:** done

- [x] `npm run tasa` muestra, por Caso con control, la tasa con skill, la tasa del control y el lift (diferencia), con la muestra de cada uno
- [x] Sin control para un Caso, el lift se lee `—`, no como 0 ni como el 100%
- [x] El control no se suma a `correctas`/`entregas` de la tasa con skill ni altera el nivel, la cobertura ni los Casos por debajo del listón
- [x] `--json` incluye los campos del lift de forma estable
- [x] Tests con fixtures: con control, sin control, y control de otro modelo/versión que no se mezcla
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- «Lift» es la diferencia entre la tasa de acierto con skill y la de control; no
  es un veredicto ni mueve el gate en H2.
- El detalle de la spec está en «H2 — los ejes que faltan» (control sin skill).

## Comments

**19/12/2026** — `npm run tasa` agrega el control sin skill aparte, por el mismo
`arbolHash` y `modelo` que la tasa normal, y expone por Caso `control` y `lift`.
`CasoEnTasa` gana siempre `control` (`{ correctas, entregas, intentos,
tasaAcierto }` o `null`) y `lift: number | null` (diferencia de proporciones
`tasaAcierto − control.tasaAcierto`); el control de otro modelo o de otra versión
no se mezcla y un control con 0 entregas da `tasaAcierto` y `lift` nulos. Las
cuentas normales, el `nivel`, la cobertura y `porDebajoDelListon` no cambian: el
control sólo se cuelga de un Caso normal existente (no inventa Skill, Caso ni
cobertura) y una corrida sólo de control no cuenta como corrida con cuentas ni
sin cuentas. El control usa `CuentasDeControl` (`correctas`, `entregas`,
`intentos`), sin los campos de `CuentasDeCaso`. El texto añade por Skill la tabla
«Control y lift» con la muestra y la tasa de cada lado; sin control se lee `—`.
`--json` emite los campos estables.

**Ficheros:** `src/tasa.ts`, `src/cli.ts`, `test/fixtures/versiones.ts`,
`README.md`, `GLOSSARY.md`.

**Tests:** `test/tasa.test.ts` (agregación y aislamiento por modelo/versión,
control y lift por Caso, control vacío y render) y `test/tasa-cli.test.ts`
(texto y `--json` sobre `--reports` temporal). `npm test`, `npm run typecheck` y
`npm run precommit` en verde.
