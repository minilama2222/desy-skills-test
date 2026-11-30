# 45: El encadenado no se arregla con prosa: el estado tiene que estar fuera del modelo

**What to build:** un **plan de página** (`.desy/<pagina>.plan.md`) que el SUT
escribe al arrancar `desy-preflight-check` y actualiza con la evidencia de cada
paso. El plan se captura como un campo aparte de la Evidencia y se gradúa como
**eje de proceso** (`plan: ok/total`), junto a `encadenado`. La hipótesis: el
orden no falla porque el agente no lo sepa, sino porque el estado vive en su
memoria; en cuanto vive en un fichero, alguien puede leerlo —y un test,
verificarlo.

**Blocked by:** — (va después de la decisión de la vía 1, issue 42, que está
`done`).

**Status:** ready-for-human

**Status depende de:** las medidas de la v1, v2 y v3 están hechas; el plan se
queda como eje diagnóstico y el bloqueo real es el trigger (issue 43). Queda el
PR de `skill/plan-de-pagina` y el `bump-pin`.

**Ciclo:** [plan-de-pagina](../ciclos/plan-de-pagina.md)

---

## La evidencia que lo motiva (2026-11-29)

Cuatro palancas probadas sobre el mismo Caso, todas de prosa:

| Palanca | encadenado |
|---|---|
| prosa genérica del grid | 4/6 |
| `design-match` en bucle (PR #42) | 4/6 |
| testigo obligatorio (vía 2) | **11/12** |
| skill de cierre (paso 6) | 5/7 |

Y un intento de estado **dentro de la conversación**: la marca
`MEDICIÓN: …` de `design-match`. Se leyó y **no se emitió ni una vez**. La
conclusión: el modelo no mantiene estado que solo existe en su contexto.

## La idea

El repo ya usa este patrón para su propio desarrollo: issues en `.scratch/` con
`Status:` y `Blocked by:`, un *frontier* que se calcula leyendo ficheros, y
`npm run verificar-tracker` que **falla el commit** si un `done` tiene casillas
sin marcar. El estado no solo se lee: se verifica.

El equivalente para el trabajo del SUT es un plan por página:

```
.desy/pagina-formulario-paso-1.plan.md

## Pasos
- [x] preflight-check — plan creado
- [x] choose-page-template — plantilla: logged
- [x] implement-pattern — fichero: src/pagina-formulario-paso-1.html
- [x] design-match — tabla: 6 filas, 0 bloqueantes
- [x] validate-accessibility — h1 ✓ fieldset ✓ labels ✓ skip-link ✓

LISTO
```

Reglas:

- El plan se **escribe** al arrancar y se **relee** antes de cada paso.
- Al terminar un paso, se **marca** con la evidencia pedida.
- `LISTO` solo se escribe si todos los pasos están hechos o declarados como
  desviación.
- **El grader lee el plan**: si el modelo marca sin medir, la evidencia exigida
  no está y el eje lo ve. Ésa es la diferencia con la marca de la conversación:
  aquí el estado se gradúa.

## Decisiones (2026-11-30, tras el grill)

1. **Dónde vive.** `.desy/<pagina>.plan.md` dentro del `workDir` del sandbox. Se
   captura como **campo aparte** de la Evidencia (`plan`), nunca dentro de
   `artefactos.files` y **nunca cuenta como Entrega**. Así no contamina los
   Checks —que concatenan los artefactos— y sobrevive en el informe de la
   Ejecución. El repo del usuario no se ensucia.
2. **Quién lo escribe.** El SUT, al arrancar `desy-preflight-check`. El protocolo
   vive en una **Petición** a ese skill, no en el prompt del Caso: la spec del
   bucle rechaza el nudge en el prompt porque mediría un prompt inventado.
3. **Pasos.** Los mismos cinco del Flujo canónico: `preflight-check`,
   `choose-page-template`, `implement-*`, `design-match`,
   `validate-accessibility`. `LISTO` es un campo final, no un paso: «cerrar» no
   tiene skill contra el que cruzar la invocación.
4. **Evidencia.** Forma fija por paso: `plantilla: <id>`; `fichero:
   src/<...>.html`; `tabla: <N> filas, <M> bloqueantes`; los cuatro ítems de
   a11y con ✓/✗. El check verifica la forma, el criterio de `design-match`
   (`0 bloqueantes` en la última vuelta, o una desviación declarada) y que el
   skill nombrado aparezca en el transcript; **no** verifica el resto del
   contenido de la tabla.
5. **Válvula.** Línea `desviación: <paso> — <motivo>` en el plan. El check la
   acepta y la cuenta. `ask-desy` es un router **human-only** (ticket 46): no lo
   puede invocar el SUT y no sustituye a la línea.
6. **Gradúa como eje, no como guard.** `plan: ok/total` junto a `encadenado`,
   sin capar el Grade (ADR-0022). En v1 es diagnóstico: el cierre sigue siendo
   `encadenado`.
7. **Alcance de la medida.** Solo el Caso-página
   `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`, 2 corridas de 6
   intentos (la misma vara que el 11/12). Criterio de muerte: si el plan no está
   completo en ninguna Ejecución y no permite atribuir el fallo, se archiva; si
   permite atribuirlo, se queda aunque el pase no suba.
8. **`expected/` no cambia.** En los 14 Casos solo contiene `checks.json`; el
   plan es un artefacto observado, no una expectativa. No hay re-basar del Gold.

## Trabajo

- [x] ADR-0023 con la decisión.
- [x] Petición `peticion-plan-de-pagina.md` a `desy-preflight-check`.
- [x] `src/plan.ts`: parser y evaluador puros, con tests de borde.
- [x] Captura de `.desy/*.plan.md` en el runner, como campo aparte de la Evidencia.
- [x] Eje `plan` en el Scorecard y en el informe por Caso.
- [x] Medir 2×6 sobre `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif` y decidir.

## Cierre de la medida (2026-11-30)

Dos corridas de 6 intentos con la rama `skill/plan-de-pagina` (`6bbd219`):

| Corrida | Entregas | Correctas | Encadenado | Plan escrito | Plan completo |
|---|---|---|---|---|---|
| 1 | 3 | 1 | 3/3 | 6/6 | 5/6 (2/3 entregas) |
| 2 | 3 | 1 | 2/3 | 6/6 | 4/6 (1/3 entregas) |

El plan **no mejora** el encadenado (11/12 de baseline), pero **sí atribuye** los
fallos: la Ejecución 3 de la corrida 1 no cerró `design-match`/`validate` y falla
`fidelidad-gap`; la Ejecución 5 de la corrida 2 tiene plan 5/5 y la página falla
`labels-visibles`, `tokens` y `checkbox-rgpd`. Se queda como eje **diagnóstico**,
no gate. v2 medida: **2/3** y **2/2** correctas; plan **1/3** y **1/2**. El plan
se escribe en `## Pasos` + `## Testigos`; la v3 alinea plantilla y parser con ese
formato y deja la línea final de `design-match` en `tabla: N filas, 0
bloqueantes`. La v3 se midió: plan **1/1** y **0/1**; el trigger cae a **1/6** en
las dos corridas, que es el issue 43.

## Lo que no debe hacer

- No sustituir los Checks actuales: el plan es un eje más, no un atajo.
- No tocar el guard `encadenado-canonico` para que pase.
- No pedir shell: el SUT no lo tiene; leer y editar ficheros sí.
- No contar el plan como Artefacto ni como Entrega.
- No meter el plan en `src/`: se colaría en los Checks de tokens y texto.
