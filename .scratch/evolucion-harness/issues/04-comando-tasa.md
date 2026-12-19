# 04: `npm run tasa` — tasa, intervalo y entregas que faltan

**What to build:** Un comando barato (sin SUT ni red) que lea los scorecards de
versión y dé, por Caso, la tasa de acierto, su intervalo de Wilson al 95%, la
tasa de entrega y las entregas que faltan para el listón. Por Skill, cobertura y
lista de Casos por debajo; sin media.

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] `src/tasa.ts` puro: `intervaloDeWilson(k, n)`, agrupación por `arbolHash` y `modelo`, `entregasQueFaltan`, `nivelDeCaso`
- [ ] `npm run tasa` en `package.json` y en `src/cli.ts`
- [ ] Opciones `--version <hash>`, `--reports <dir>`, `--json`, `--modelo <id>`
- [ ] Por Caso: `correctas/entregas`, tasa, Wilson 95%, intentos, tasa de entrega, cobertura y nivel
- [ ] Por Skill: `Casos con dato / Casos` y la lista de Casos por debajo, sin media ni AND
- [ ] Sólo suma corridas con el mismo `arbolHash` y `modelo`; las que no declaran modelo salen aparte como «sin modelo declarado»
- [ ] `--json` emite la forma cruda y estable
- [ ] Sale con `0` siempre: en H1 es report-only
- [ ] Tests con fixtures: 3/3 → 43,8; 4/4 → 51,0; 6/6 → 61,0; 8/10 → 49,0; 9/10 → 59,6
- [ ] Tests de CLI sobre un `--reports` temporal, sin SUT
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- «Entregas que faltan» asume que las próximas son todas correctas. Es un número
  de planificación, no una predicción; el texto del comando lo dice.
- Si no hay ninguna versión, el comando lo dice y sale con `0`: no es un error,
  es que aún no hay historia.
