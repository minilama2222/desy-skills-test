# 04: `npm run tasa` — tasa, intervalo y entregas que faltan

**What to build:** Un comando barato (sin SUT ni red) que lea los scorecards de
versión y dé, por Caso, la tasa de acierto, su intervalo de Wilson al 95%, la
tasa de entrega y las entregas que faltan para el listón. Por Skill, cobertura y
lista de Casos por debajo; sin media.

**Blocked by:** 02, 03

**Status:** done

- [x] `src/tasa.ts` puro: `intervaloDeWilson(k, n)`, agrupación por `arbolHash` y `modelo`, `entregasQueFaltan`, `nivelDeCaso`
- [x] `npm run tasa` en `package.json` y en `src/cli.ts`
- [x] Opciones `--version <hash>`, `--reports <dir>`, `--json`, `--modelo <id>`
- [x] Por Caso: `correctas/entregas`, tasa, Wilson 95%, intentos, tasa de entrega, cobertura y nivel
- [x] Por Skill: `Casos con dato / Casos` y la lista de Casos por debajo, sin media ni AND
- [x] Sólo suma corridas con el mismo `arbolHash` y `modelo`; las que no declaran modelo salen aparte como «sin modelo declarado»
- [x] `--json` emite la forma cruda y estable
- [x] Sale con `0` siempre: en H1 es report-only
- [x] Tests con fixtures: 3/3 → 43,8; 4/4 → 51,0; 6/6 → 61,0; 8/10 → 49,0; 9/10 → 59,6
- [x] Tests de CLI sobre un `--reports` temporal, sin SUT
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- «Entregas que faltan» asume que las próximas son todas correctas. Es un número
  de planificación, no una predicción; el texto del comando lo dice.
- Si no hay ninguna versión, el comando lo dice y sale con `0`: no es un error,
  es que aún no hay historia.
- `--reports <dir>` apunta al directorio de versiones (`<dir>/*.json`, como
  `VERSIONES_DIR`); si `<dir>` es una raíz de reportes con `versiones/`, lee de
  ahí, para que valga tanto `--reports reports/versiones` como `--reports reports`.
  Por defecto lee `reports/versiones` (redirigible con `DESY_VERSIONES_DIR`).

## Comments

- 19/12/2026: `src/tasa.ts` implementa Wilson al 95% (z=1,96), la agrupación por
  `arbolHash` y `modelo` sin heredar el modelo del fichero a las corridas
  antiguas, `entregasQueFaltan` (planificación), `nivelDeCaso` y el render;
  `src/cli.ts` añade `tasa` con `--version`, `--reports`, `--json` y `--modelo`
  (por defecto `MODELO_FIJO`), siempre con exit 0 salvo error de uso. Un Caso
  con dato que no cumple ninguno de los dos niveles se presenta como «sin
  nivel» (no se disfraza de «sin datos» ni de «chequeo rápido»). Cubierto en
  `test/tasa.test.ts` y `test/tasa-cli.test.ts`; `npm run precommit` en verde.
