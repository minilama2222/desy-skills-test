# 10: Set de trigger — formato, comando y semilla

**What to build:** Un set declarativo de prompts de trigger por skill (los que
**deben** dispararla y los que **no**) y un comando a demanda `npm run trigger`
que los pasa por el SUT, mira el Flujo observado y reporta acierto/fallo por
prompt y por skill. Arranca con una skill de semilla para probar el camino
completo; fuera del gate y sin red en los tests.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] Existe el formato del set de trigger (prompt + skill objetivo + `debe`/`no debe`), con cargador y validación; un set inválido falla con un mensaje claro
- [ ] `npm run trigger` (acotado por skill o caso, según el diseño) lee el set, corre cada prompt por el SUT real y mira si el Flujo observado invoca el skill esperado
- [ ] El resultado se persiste en JSON + markdown legible con el Pin, el `arbolHash`, el modelo y, por prompt, acierto/fallo y flujo observado
- [ ] Hay una skill de semilla con al menos un prompt de «debe» y uno de «no debe» medidos de punta a punta
- [ ] No entra en `suite` ni en `precommit`; es un comando a demanda (el trigger vive fuera del gate, decisión del plan)
- [ ] Tests sin red con doble del SUT: un «debe» que dispara pasa, uno que no dispara falla, un «no debe» que dispara falla
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño de detalle vive en `spec.md`, «H2 — los ejes que faltan» (set de
  trigger).
- Antes de escribirlo, decidir si el set vive como fixture propio o como un
  tipo de Caso; lo que no se hace es mezclarlo con el veredicto de la suite.
- No tocar `vendor/` ni el Pin: el comando lee el árbol que mide.
