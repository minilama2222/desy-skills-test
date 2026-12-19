# 11: Set de trigger completo de los 12 skills

**What to build:** Los prompts de «debe» y «no debe» de los 12 skills,
revisados y corridos una vez para dejar la línea base de trigger.

**Blocked by:** 10

**Status:** ready-for-agent

- [ ] Cada uno de los 12 skills tiene al menos un prompt de «debe disparar» y otro de «no debe disparar», escritos contra su `description`/frontmatter real
- [ ] `npm run trigger` corre el set completo sin errores de carga y reporta el resultado por skill
- [ ] La línea base queda registrada (fecha, Pin, `arbolHash`, modelo) y los fallos se leen como hallazgo de trigger, no como juicio de contenido
- [ ] Tests de carga y de forma del set completo (sin red)
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- Si un prompt de «no debe» dispara el skill, es un problema de `description`;
  no se arregla aquí, se anota para una petición.
- Los prompts son contenido del set, no Casos con Grade.
