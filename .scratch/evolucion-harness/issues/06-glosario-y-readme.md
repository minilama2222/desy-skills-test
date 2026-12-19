# 06: Glosario y README de la tasa

**What to build:** Que el vocabulario y el README digan lo mismo que el código:
qué es la tasa de acierto, qué es la de entrega, qué es la cobertura y qué
significan «chequeo rápido» y «refinado».

**Blocked by:** 02, 04, 05

**Status:** ready-for-agent

- [ ] `GLOSSARY.md` gana `Tasa de acierto`, `Tasa de entrega`, `Cobertura` y `Chequeo rápido`, con su `_Avoid_`
- [ ] `PASA sostenido` y `Refinado` se reescriben para no confundirse
- [ ] El README gana `## La tasa` con `npm run tasa`, los dos niveles y el reinicio al cambiar de modelo
- [ ] El README enlaza `.scratch/evolucion-harness/spec.md` y `docs/adr/0024-criterio-de-tasa.md`
- [ ] `npm run verificar-acentos` en verde
- [ ] `npm run verificar-readme` en verde

## Notas

- El README es el mapa, no la copia: el detalle vive en la spec y el ADR.
- No se toca el conteo de Casos: este ticket no añade ninguno.
