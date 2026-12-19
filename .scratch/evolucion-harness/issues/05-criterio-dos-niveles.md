# 05: `pasaSostenido` es el chequeo rápido; `estaRefinado` es la tasa

**What to build:** Que el código tenga las dos reglas separadas y que `npm run
tasa` imprima el nivel de cada Caso. `pasaSostenido` se queda como está; la regla
nueva es `entregas ≥ 10` y cota inferior de Wilson ≥ 0,5.

**Blocked by:** 02, 04

**Status:** done

- [x] `pasaSostenido` se documenta como **chequeo rápido**, no como «refinado»
- [x] `estaRefinado(cuentas)` implementa la regla de H1
- [x] `npm run tasa` imprime `sin datos`, `chequeo rápido` o `refinado`
- [x] Tests: 10/10 y 9/10 son refinado; 8/10 no; 3/3 y 6/6 no por faltar entregas; 0/0 no
- [x] El gate no cambia: ningún test de `suite` ni de `scorecard` cambia de expectativa por esta regla
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- `estaRefinado` vive junto a `pasaSostenido` para que las dos reglas se lean
  juntas y no puedan divergir en la definición de «entrega».
- La regla es dura a propósito: con 10 entregas, 8/10 no llega. Si el mantenedor
  la quiere más blanda, se cambia el ADR-0024 primero.

## Comments

- 19/12/2026: `estaRefinado` vive en `src/scorecard.ts` junto a `pasaSostenido`
  y usa el `intervaloDeWilson` extraído a `src/wilson.ts` (sin ciclo de
  importación; `src/tasa.ts` lo re-exporta). `pasaSostenido` queda documentado
  como **chequeo rápido** sin cambiar firma ni comportamiento; `nivelDeCaso`
  delega en las dos reglas. Se mantiene `sin nivel` como cuarto estado honesto
  para Casos con dato que no alcanzan ninguno de los dos niveles (no se disfraza
  de `sin datos` ni de `chequeo rápido`); `npm run tasa` imprime `sin datos`,
  `chequeo rápido` y `refinado` en texto y en `--json`. Cubierto en
  `test/tasa.test.ts`, `test/tasa-cli.test.ts` y `test/caso-veredicto-entregas.test.ts`;
  `npm test`, `npm run typecheck` y `npm run precommit` en verde.
