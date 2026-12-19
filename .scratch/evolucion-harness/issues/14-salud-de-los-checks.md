# 14: Salud de los checks

**What to build:** Un comando report-only que agrega las Ejecuciones guardadas y,
por Check, cuenta cuántas veces pasó/falló y marca los que siempre pasan o
siempre fallan, con el tamaño de muestra a la vista. Fuera del gate; tests con
fixtures.

**Blocked by:** —

**Status:** done

- [x] Existe un comando report-only que lee las Ejecuciones guardadas de un árbol de reportes y agrupa por skill/Caso/Check
- [x] Por Check muestra evaluaciones, pasadas, falladas y marca «siempre pasa» / «siempre falla» con la muestra mínima visible (no declara con 1 sola evaluación)
- [x] Los Checks del Framework y los del Caso se distinguen o se agrupan sin mezclar Casos distintos
- [x] No entra en `suite` ni en `precommit`; sale con 0 salvo error de uso
- [x] Tests con fixtures: siempre-pasa, siempre-falla, mezcla y muestra insuficiente
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- Sirve para cazar Checks que no vigilan nada o imposibles; no cambia ningún
  Grade.
- `reports/` está ignorado: en un clon limpio el comando dice que no hay
  Evidencia.

## Comments

### 19/12/2026

Implementado `npm run salud` (ticket 14): comando report-only que lee las
Ejecuciones guardadas y agrega, por Skill/Caso/Check, evaluaciones, pasadas,
falladas, origen (`framework`/`caso`) y señal (`siempre pasa`, `siempre falla`,
`mezcla` o `muestra insuficiente`). `MUESTRA_MINIMA = 3` es un **umbral de
trabajo fijado antes de ver datos reales y todavía no validado** con una
distribución de Evidencia (no se presenta como una cifra medida); queda visible
en el texto.

Decisiones:
- Sólo cuentan las Ejecuciones `con-artefacto` y sin `infraestructura`; las
  `sin-artefacto` no se cuentan como fallos (el grader fuerza `passed: false`
  sin Artefacto) y las de control (`control: true`) se excluyen aparte.
- El origen sale de `frameworkDeChecks(tipo)`, no de `IDS_DEL_FRAMEWORK`: un
  Check de negocio con id compartido en un Caso-componente queda como `caso`.
- `--reports` resuelve `<dir>/ejecuciones` si existe; si no, trata `<dir>` como
  el directorio de Ejecuciones, salvo una raíz de reportes con
  `versiones/`/`legado/`/`scorecard` pero sin `ejecuciones/`, que se lee como
  sin Evidencia.
- El informe puro (`InformeDeSalud`) es la forma que prueba `test/salud.test.ts`;
  el CLI sólo presenta el texto legible, sin exponer una salida JSON cruda.

Ficheros: `src/salud.ts`, `src/reportes.ts` (`directorioDeEjecuciones`),
`src/cli.ts` (subcomando `salud` + `usage()`), `package.json` (script
`salud`), `README.md` (`## Uso`), `test/salud.test.ts`,
`test/salud-cli.test.ts`, `test/fixtures/salud.ts`, `test/fixtures/cli.ts`.

Tests: `test/salud.test.ts` y `test/salud-cli.test.ts` cubren siempre-pasa,
siempre-falla, mezcla, muestra insuficiente, origen framework/caso, mismo id
en Casos distintos, exclusión de `sin-artefacto`, infraestructura y control,
render, `--reports` sin valor y ausencia de Evidencia. `npm test` y
`npm run typecheck` en verde.

Cómo correrlo: `npm run salud`, `npm run salud -- --reports reports/suite`,
`npm run salud -- --reports reports/ejecuciones`.
