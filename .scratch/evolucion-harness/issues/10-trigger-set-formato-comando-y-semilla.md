# 10: Set de trigger — formato, comando y semilla

**What to build:** Un set declarativo de prompts de trigger por skill (los que
**deben** dispararla y los que **no**) y un comando a demanda `npm run trigger`
que los pasa por el SUT, mira el Flujo observado y reporta acierto/fallo por
prompt y por skill. Arranca con una skill de semilla para probar el camino
completo; fuera del gate y sin red en los tests.

**Blocked by:** —

**Status:** done

- [x] Existe el formato del set de trigger (prompt + skill objetivo + `debe`/`no debe`), con cargador y validación; un set inválido falla con un mensaje claro
- [x] `npm run trigger` (acotado por skill o caso, según el diseño) lee el set, corre cada prompt por el SUT real y mira si el Flujo observado invoca el skill esperado
- [x] El resultado se persiste en JSON + markdown legible con el Pin, el `arbolHash`, el modelo y, por prompt, acierto/fallo y flujo observado
- [x] Hay una skill de semilla con al menos un prompt de «debe» y uno de «no debe» medidos de punta a punta
- [x] No entra en `suite` ni en `precommit`; es un comando a demanda (el trigger vive fuera del gate, decisión del plan)
- [x] Tests sin red con doble del SUT: un «debe» que dispara pasa, uno que no dispara falla, un «no debe» que dispara falla
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño de detalle vive en `spec.md`, «H2 — los ejes que faltan» (set de
  trigger).
- Antes de escribirlo, decidir si el set vive como fixture propio o como un
  tipo de Caso; lo que no se hace es mezclarlo con el veredicto de la suite.
- No tocar `vendor/` ni el Pin: el comando lee el árbol que mide.

## Comments

### 19/12/2026 — Implementado el set de trigger y su comando

- **Formato y cargador**: `src/trigger.ts` define `triggers/<skill>.json` como
  `{ "skill": "<nombre normalizado>", "prompts": [{ "id", "prompt", "debe" }] }`.
  `parseSetDeTrigger` / `cargarSetDeTrigger` / `cargarSetsDeTrigger` validan la
  forma y dan errores claros (JSON roto, `skill` inválido, `prompts` vacío,
  `id` repetido, `prompt` vacío, `debe` no booleano, filtro sin set). El nombre
  del skill se normaliza sin el prefijo `desy-`, igual que el Flujo observado.
- **Evaluación**: `correrSetDeTrigger` corre cada prompt con un Caso sintético
  sin Checks (sólo interesa el Flujo observado) reutilizando `runCaso` con
  `RunDeps` inyectable; `correrSetsDeTrigger` escribe el JSON y el markdown por
  skill. Un fallo del SUT o una Ejecución sin dato por infraestructura queda en
  `error` y no acierta, sin tumbar el resto del set.
- **Comando**: `npm run trigger` (`trigger` en `src/cli.ts`) con `--skill`,
  `--reports` (por defecto `reports/trigger`), `--triggers` y `--skills-local`.
  Sale con `0` aunque algún prompt falle; con `≠ 0` si el set no carga, el filtro
  no casa o el skill no existe en el árbol que se mide. `usage()` y el bloque
  `## Uso` del README quedan actualizados. No entra en `suite` ni en
  `precommit`.
- **Semilla**: `triggers/implement-component.json` con un «debe» (`boton-primario`)
  y un «no debe» (`recomendar-libreria`).
- **Tests**: `test/trigger.test.ts` cubre cargador/validación, los cuatro casos
  de acierto/fallo con doble del SUT (sin red), errores del SUT/infraestructura,
  informe JSON + markdown y persistencia; `test/trigger-cli.test.ts` cubre los
  errores de uso/carga del proceso real sin SUT ni red.
- **Medida real de la semilla** (`npm run trigger -- --skill implement-component --reports /tmp/opencode/trigger-real-ticket10`, 19/12/2026):
  - Fecha: 2026-12-19 · Pin: `7d89a83` (2026-12-19) · Modelo:
    `deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214`
  - `arbolHash`: `43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
  - `boton-primario` (`debe: true`): invocó sí → **acierto**; Flujo observado:
    `preflight-check → implement-component → validate-accessibility`.
  - `recomendar-libreria` (`debe: false`): invocó no → **acierto**; Flujo
    observado: `choose-library`.
  - Resultado: **2/2 aciertos**, exit `0`.
  - **Orden de invocaciones**: el orden del Flujo observado puede variar entre
    corridas (las llamadas a skills pueden ser paralelas); la comprobación de
    trigger sólo afirma si el skill objetivo aparece, no su orden. Este registro
    y la línea base del ticket 11 no se contradicen aunque muestren otro orden.
