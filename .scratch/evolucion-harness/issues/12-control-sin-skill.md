# 12: Control sin skill — correr un Caso con el sandbox vacío

**What to build:** Poder ejecutar un Caso sin copiar skills al sandbox (modo
control), graduarlo con los mismos Checks y persistir la Ejecución marcada como
control, sin que se mezcle con las cuentas normales de `tasa`/versiones.

**Blocked by:** —

**Status:** done

- [x] Existe un modo de ejecución sin skills (flag o subcomando) que corre el mismo Caso y prompt con el sandbox sin skills
- [x] La Ejecución se gradúa con los mismos Checks del Caso y se persiste marcada como control (campo explícito, no inferido por el nombre)
- [x] Las Ejecuciones de control no entran en las cuentas de la suite ni en `tasa` normal ni en los veredictos de versión; se pueden listar por separado
- [x] El flujo observado en control no se confunde con alcanzar el skill
- [x] Tests sin red con doble del SUT: control no copia skills, se marca y no contamina el scorecard normal
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- Es el grupo de control del experimento: sin skill no se espera invocación; el
  Grade mide si el modelo resuelve el Caso igual.
- No tocar `vendor/` ni el Pin.

## Comments

**19/12/2026** — Construido el modo control sin skill en `run` y `suite` con
`--control`. En control `runCaso` no llama a `copySkills`, sí configura el
sandbox y corre el SUT con el mismo prompt, Checks, Evidencia, artefactos,
`exitCode` y `salida`; el `arbolHash` se calcula con `hashDelArbolDeSkills`
sobre el árbol fuente que se habría medido (`vendor/` o `--skills-local`). La
Ejecución se persiste con `control: true` explícito y `flujoAlcanzoSkill: false`
aunque el transcript mencione el skill; `daDato` devuelve `false` para control y
`cuentaComoEntrega` cuenta la entrega con Artefacto para cerrar el presupuesto
de la muestra de control. `suite --control` es report-only: sale con `0` aunque
el Grade sea INACEPTABLE.

**Forma de datos para el ticket 13 (lift):**

- `ResultadoEjecucion.control?: boolean`: presente sólo como `true` en las
  Ejecuciones de control; los JSON antiguos sin el campo son normales.
- `CuentasDeControl` (`correctas`, `entregas`, `intentos`) es la forma de las
  cuentas de control (ticket 12): no lleva `conDato`, `alcanzaronSkill` ni
  `hallazgosDeTrigger`, que siempre serían cero porque control no mide el skill
  ni produce dato o trigger.
- `Scorecard.control?: Record<string, CuentasDeControl>` indexado por
  `skill/caso`, sólo presente si hay Ejecuciones de control. `agregarScorecard`
  separa normales y control antes de agrupar: `skills`, veredictos, cuentas y
  hallazgos de trigger normales no se contaminan. `cuentasDeControl` construye
  las cuentas de control con `correctas` (con-artefacto + EXCELENTE), `entregas`
  (con-artefacto) e `intentos` (todas las de control).
- `ScorecardDeVersion.control?: Record<string, CuentasDeControl>` y
  `CorridaDeVersion.control?: Record<string, CuentasDeControl>`:
  `scorecardDeVersion` copia el campo y `agregarCorrida` lo copia a la corrida
  nueva sin meterlo en `veredictos` ni en `cuentas` normales. Una corrida sólo
  de control omite `cuentas` (`skills: []`). Un Scorecard sólo de control
  (`skills: []`, `control` presente) conserva `skills` y `pin` de la versión
  anterior si existe; si no existe, deja `skills: []`. `validarVersion` sigue
  aceptando ficheros antiguos sin `control` y con objetos de `control` que
  traigan los campos extra a cero; se ignoran al agregar.
- `renderScorecard` añade una sección «Control (sin skill)» sólo si hay control;
  el render normal no cambia. `report` sobre un árbol mixto lista normal y
  control por separado y el informe por Caso excluye las Ejecuciones de control.

**Ficheros:** `src/ejecutar.ts`, `src/runner.ts`, `src/scorecard.ts`,
`src/versiones.ts`, `src/suite.ts`, `src/cli.ts`, `README.md`, `GLOSSARY.md`.

**Tests:** `test/ejecutar.test.ts` (control no copia skills, se marca, mismos
Checks, `flujoAlcanzoSkill` falso y hash fuente), `test/runner.test.ts`
(`hashDelArbolDeSkills`), `test/caso-presupuesto-correr-caso.test.ts` (control
en el presupuesto), `test/scorecard.test.ts` (separación normal/control y
render), `test/suite.test.ts` (exit 0 de control y resumen normal),
`test/reportes.test.ts` (persistencia de `control`), `test/versiones.test.ts`
(copia, historial, control-only, validación antigua y diff),
`test/tasa.test.ts` (control fuera de la tasa normal),
`test/informe-cli.test.ts` (report mixto), `test/suite-cli.test.ts` (`suite
--control` con doble del SUT). `npm run typecheck` y `npm run precommit` en
verde.
