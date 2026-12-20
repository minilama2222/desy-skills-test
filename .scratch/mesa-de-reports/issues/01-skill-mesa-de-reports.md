# 01: Skill `mesa-de-reports` y protocolo de conversación

**What to build:** Un skill de OpenCode a demanda que lee los reports de los
jueces y los informes, abre una conversación guiada sobre la evidencia y deja
un acta con pistas verificadas y propuestas clasificadas. No puntúa ni modifica
skills, Checks ni el gate.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] Existe `.opencode/skills/mesa-de-reports/SKILL.md` y `PROTOCOLO.md`, manuales (`disable-model-invocation: true`), con la forma de `refinar-skill`
- [ ] El protocolo carga reports de texto y visión, informes, Ejecuciones, Casos y `SKILL.md` con su procedencia (modelo, Ejecución, `arbolHash`, secciones citadas/Pin/`--skills-local`)
- [ ] Antes de opinar, el protocolo fija el ámbito con el humano: si no lo da, lista los reports disponibles (fecha, tipo, skill/Caso, modelo, Ejecución y procedencia) y pregunta; si no hay reports lo dice y ofrece generarlos; el ámbito se puede ampliar o cambiar de forma explícita y queda en el acta
- [ ] El protocolo conversa con 1–3 preguntas por turno y verifica cada pista contra la evidencia primaria antes de proponerla
- [ ] Clasifica cada propuesta en skill / Check-rúbrica-Caso / harness-juez / política-ADR / ruido y para en un gate humano antes de escribir una Petición o un ticket
- [ ] La mesa no ejecuta `suite`, `bump-pin`, no escribe en `vendor/` ni en `desy-skills`, y no cambia Checks, rúbricas ni el gate
- [ ] El skill enlaza con `refinar-skill` para las mejoras de skill y no duplica su bucle
- [ ] `npm run precommit` en verde

## Notas

- Spec: [`.scratch/mesa-de-reports/spec.md`](../spec.md), «Implementation
  Decisions».
- El acta y la plantilla viven en `.scratch/mesa-de-reports/sesiones/`; su
  formato concreto es el ticket 02.
- La prueba de flujo se hará con los reports de `reports/juez/` del 20/12/2026
  sin tocar `reports/suite` ni `reports/ejecuciones`.
