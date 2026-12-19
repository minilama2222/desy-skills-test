# 05: `pasaSostenido` es el chequeo rápido; `estaRefinado` es la tasa

**What to build:** Que el código tenga las dos reglas separadas y que `npm run
tasa` imprima el nivel de cada Caso. `pasaSostenido` se queda como está; la regla
nueva es `entregas ≥ 10` y cota inferior de Wilson ≥ 0,5.

**Blocked by:** 02, 04

**Status:** ready-for-agent

- [ ] `pasaSostenido` se documenta como **chequeo rápido**, no como «refinado»
- [ ] `estaRefinado(cuentas)` implementa la regla de H1
- [ ] `npm run tasa` imprime `sin datos`, `chequeo rápido` o `refinado`
- [ ] Tests: 10/10 y 9/10 son refinado; 8/10 no; 3/3 y 6/6 no por faltar entregas; 0/0 no
- [ ] El gate no cambia: ningún test de `suite` ni de `scorecard` cambia de expectativa por esta regla
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- `estaRefinado` vive junto a `pasaSostenido` para que las dos reglas se lean
  juntas y no puedan divergir en la definición de «entrega».
- La regla es dura a propósito: con 10 entregas, 8/10 no llega. Si el mantenedor
  la quiere más blanda, se cambia el ADR-0024 primero.
