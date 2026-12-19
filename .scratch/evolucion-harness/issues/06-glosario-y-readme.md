# 06: Glosario y README de la tasa

**What to build:** Que el vocabulario y el README digan lo mismo que el código:
qué es la tasa de acierto, qué es la de entrega, qué es la cobertura y qué
significan «chequeo rápido» y «refinado».

**Blocked by:** 02, 04, 05

**Status:** done

- [x] `GLOSSARY.md` gana `Tasa de acierto`, `Tasa de entrega`, `Cobertura` y `Chequeo rápido`, con su `_Avoid_`
- [x] `PASA sostenido` y `Refinado` se reescriben para no confundirse
- [x] El README gana `## La tasa` con `npm run tasa`, los dos niveles y el reinicio al cambiar de modelo
- [x] El README enlaza `.scratch/evolucion-harness/spec.md` y `docs/adr/0024-criterio-de-tasa.md`
- [x] `npm run verificar-acentos` en verde
- [x] `npm run verificar-readme` en verde

## Notas

- El README es el mapa, no la copia: el detalle vive en la spec y el ADR.
- No se toca el conteo de Casos: este ticket no añade ninguno.

## Comments

- 19/12/2026: `GLOSSARY.md` añade `Tasa de acierto`, `Tasa de entrega`,
  `Cobertura`, `Chequeo rápido` y `Refinado`, y reescribe `PASA sostenido` como el
  chequeo rápido del ADR-0024; el README documenta `npm run tasa` en `## Uso` y
  `## La tasa` (dos niveles, estados de `nivelDeCaso` y reinicio por modelo y
  `arbolHash`) y corrige las menciones obsoletas del bucle de refinamiento. Sin
  cambios de código ni de conteo de Casos; `npm run verificar-acentos`,
  `npm run verificar-readme` y `npm run precommit` en verde.
