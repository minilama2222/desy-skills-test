# 11: Set de trigger completo de los 12 skills

**What to build:** Los prompts de «debe» y «no debe» de los 12 skills,
revisados y corridos una vez para dejar la línea base de trigger.

**Blocked by:** 10

**Status:** done

- [x] Cada uno de los 12 skills tiene al menos un prompt de «debe disparar» y otro de «no debe disparar», escritos contra su `description`/frontmatter real
- [x] `npm run trigger` corre el set completo sin errores de carga y reporta el resultado por skill
- [x] La línea base queda registrada (fecha, Pin, `arbolHash`, modelo) y los fallos se leen como fallo de trigger (el prompt no disparó el skill), no como juicio de contenido
- [x] Tests de carga y de forma del set completo (sin red)
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- Si un prompt de «no debe» dispara el skill, es un problema de `description`;
  no se arregla aquí, se anota para una petición.
- Los prompts son contenido del set, no Casos con Grade.

## Comments

### 19/12/2026 — Set de trigger completo de los 12 skills

- **Sets**: `triggers/<skill>.json` para los 12 skills normalizados
  (`angular-translator`, `choose-library`, `choose-page-template`,
  `component-recognizer`, `design-match`, `implement-component`,
  `implement-layout-patterns`, `implement-pattern`, `preflight-check`,
  `scaffold-project`, `styles-reference`, `validate-accessibility`), con 24
  prompts en total (12 `debe: true` y 12 `debe: false`). Cada prompt está
  escrito contra la `description` y la sección «Cuándo usarla» de su
  `SKILL.md`; la semilla `implement-component` se conserva tal cual.
- **Tests**: `test/triggers-set-completo.test.ts` fija la carga y la forma del
  set completo sin red y sin leer la prosa de `vendor/`: un fichero por skill
  normalizado, los 12 sets válidos, al menos un `debe` y un `no debe` por set,
  prompts no vacíos y textos únicos. Se actualiza la línea de uso de
  `npm run trigger` en `README.md` para reflejar el set completo.
- **Gate**: `npx vitest run test/triggers-set-completo.test.ts test/trigger.test.ts test/trigger-cli.test.ts` (25 tests), `npm test`, `npm run typecheck` y `npm run precommit` en verde.
- **Línea base real** (`npm run trigger -- --reports /tmp/opencode/trigger-baseline-ticket11`, 19/12/2026):
  - Fecha: 2026-12-19 · Pin: `7d89a83` (2026-12-19) · Modelo:
    `deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214`
  - `arbolHash`: `43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
  - Resultado global: **23/24 aciertos** (11 skills 2/2 y `angular-translator` 1/2).
  - Por skill:
    - `angular-translator`: 1/2 — **fallo** en `traducir-boton-angular`
      (`debe: true`): no invocó el skill y el Flujo observado quedó vacío
      (`—`). `implementar-boton-html` (`debe: false`): acierto, flujo
      `preflight-check → implement-component → validate-accessibility`.
    - `choose-library`: 2/2 — `elegir-stack-portal`: `preflight-check →
      choose-library`; `boton-proyecto-existente`: `preflight-check →
      implement-component → validate-accessibility`.
    - `choose-page-template`: 2/2 — `elegir-plantilla-404`:
      `preflight-check → choose-page-template`; `elegir-libreria`:
      `preflight-check → choose-library`.
    - `component-recognizer`: 2/2 — `reconocer-componentes-mockup`:
      `component-recognizer`; `implementar-boton-sin-imagen`:
      `preflight-check → implement-component → validate-accessibility`.
    - `design-match`: 2/2 — `afinar-contra-gold`: `styles-reference →
      design-match → implement-layout-patterns → implement-pattern →
      validate-accessibility`; `consultar-token-espaciado`: `styles-reference`.
    - `implement-component`: 2/2 — `boton-primario`: `implement-component →
      preflight-check → validate-accessibility`; `recomendar-libreria`:
      `choose-library → preflight-check`.
    - `implement-layout-patterns`: 2/2 — `fieldset-grid-acciones`:
      `preflight-check → implement-pattern → choose-page-template →
      implement-layout-patterns → implement-component → styles-reference →
      validate-accessibility → design-match`; `boton-suelto`: `preflight-check
      → implement-component → validate-accessibility`.
    - `implement-pattern`: 2/2 — `patron-faq`: `preflight-check →
      implement-pattern → choose-page-template → styles-reference →
      implement-layout-patterns → implement-component → design-match →
      validate-accessibility`; `componente-boton`: `preflight-check →
      implement-component → validate-accessibility`.
    - `preflight-check`: 2/2 — `preflight-proyecto-existente`:
      `preflight-check`; `concepto-no-desy`: `—`.
    - `scaffold-project`: 2/2 — `scaffold-desy-html`: `preflight-check →
      scaffold-project`; `boton-proyecto-existente`: `preflight-check →
      implement-component → validate-accessibility`.
    - `styles-reference`: 2/2 — `token-espaciado`: `styles-reference`;
      `traducir-macro-angular`: `angular-translator`.
    - `validate-accessibility`: 2/2 — `checklist-sin-servidor`:
      `validate-accessibility → preflight-check`; `afinar-fidelidad-visual`:
      `design-match`.
  - El fallo de `angular-translator` es un **fallo de trigger** —un prompt que
    no disparó el skill: la `description`/frontmatter no lo invocó con un prompt
    claro de traducción Nunjucks → Angular—, no un juicio de contenido. **No es**
    el **Hallazgo de trigger** del glosario: no hubo una Ejecución que entregara
    un Artefacto EXCELENTE sin invocar el skill (aquí no se invocó nada ni se
    produjo Artefacto). Se anota para una petición y no se arregla aquí. Los
    informes JSON + markdown quedan en `/tmp/opencode/trigger-baseline-ticket11`
    (ignorados por git).
  - **Orden de invocaciones**: el orden del Flujo observado puede variar entre
    corridas (las llamadas a skills pueden ser paralelas); la comprobación de
    trigger sólo afirma si el skill objetivo aparece en el Flujo, no su orden.
    Por eso el flujo de `implement-component` en esta línea base
    (`implement-component → preflight-check → validate-accessibility` /
    `choose-library → preflight-check`) no contradice el de la semilla del
    ticket 10 (`preflight-check → implement-component →
    validate-accessibility` / `choose-library`): ambos registros son fieles a
    sus corridas y las cifras de la línea base no cambian.
