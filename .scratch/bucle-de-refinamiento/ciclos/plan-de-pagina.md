# Ciclo: plan-de-pagina

**Estado:** midiendo
**Fase:** 4 (medida hecha; falta el gate de cierre)
**Base:** a6570b7021fd52cb868950845808b8f7bb3cfe9154633019d2ea0fadf18f373b (pin `77a8c7d`, el del 11/12 del issue 42)
**Skills en foco:** `preflight-check` (la petición); `implement-pattern` (el skill del Caso que se mide)
**Casos:** `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`

## Agenda

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `implement-pattern/patron-pagina-paso-1-nombre-nif` | `encadenado-canonico` en 1 de cada 12 entregas con el testigo obligatorio (11/12); la marca de medición en la conversación no se emitió ni una vez | El estado sale del modelo: un plan de página en `.desy/` que el SUT escribe, relee y actualiza con evidencia; se gradúa como eje `plan` | [peticion-plan-de-pagina.md](../peticiones/peticion-plan-de-pagina.md) |

**Fase 2 cerrada (2026-11-30).** Petición escrita y aplicada en la rama
`skill/plan-de-pagina` de `desy-skills` (`6bbd219`). El andamiaje del harness
está: `src/plan.ts`, captura aparte en el runner, eje `plan` en Scorecard e
informe, y tests.

## Medida (fase 4, hecha)

```bash
npm run suite -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif \
  --n 6 --tope 6 --skills-local /root/work/desy-skills-plan-de-pagina
```

- **Dos corridas de 6 intentos.** La misma vara que el 11/12 del issue 42.
- Mira el eje `plan` en el Scorecard y en el informe por Caso, y que `encadenado`
  no baje de 11/12.
- **Criterio de muerte:** si el plan no está completo en ninguna Ejecución y no
  permite atribuir el fallo, se archiva; si permite atribuirlo, se queda aunque
  el pase no suba.
- No se toca el repo mientras corre (ticket 17). El runner captura
  `.desy/*plan.md` aparte y no lo cuenta como Artefacto ni como Entrega.

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto | Encadenado | Plan |
|---|---|---|---|---|---|---|
| 2026-11-29 | `77a8c7d` (issue 42) | `patron-pagina-paso-1-nombre-nif` | 12 intentos | PASA | 11/12 | — (no existía) |
| 2026-11-30 | `skill/plan-de-pagina` (`6bbd219`), árbol `518ab46f…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 3 entregas | PASA (1/3 correctas) | 3/3 | 0/3 con el parser estricto; **5/6 planes escritos**, 2/3 entregas completas al re-leerlos |
| 2026-11-30 | `skill/plan-de-pagina` (`6bbd219`), árbol `518ab46f…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 3 entregas | PASA (1/3 correctas) | 2/3 | 1/3; **4/6 planes completos** |

**Primera corrida (2026-11-30).** El plan se escribió en las **6** Ejecuciones.
El eje salió 0/3 porque el parser exigía la evidencia pegada al nombre del paso y
el SUT escribe variantes naturales (`implement-component + implement-layout-patterns
— fichero: …`, `_template.logged-selector.njk` sin el prefijo `plantilla:`).
Corregido el parser antes de la segunda corrida. La Ejecución 3 —la única con el
plan incompleto— es también la que no cerró `design-match`/`validate-accessibility`
y la que falla `fidelidad-gap`: el plan **sí atribuye** el fallo. La Ejecución 1
declara `fieldset ✓` en el plan y la página falla `fieldset-con-legend`: el plan
no prueba la verdad de la evidencia; el guard de la página sí.

## Lectura de las dos corridas

- El plan se escribió en **12/12** Ejecuciones. No es un problema de disparo: el
  SUT lo crea y lo actualiza.
- Plan completo: **5/6** y **4/6**; sobre las entregas que cuentan, **2/3** y
  **1/3**. El punto débil es la evidencia de `design-match`: a veces es un resumen
  de medidas (`2 vueltas: … 0 bloqueantes`, `referencia medida a 1280 px …`) y no
  la línea `tabla: N filas, M bloqueantes`.
- Encadenado: **3/3** y **2/3**; el baseline era **11/12**. El plan **no mejora**
  el orden: en la corrida 2, la Ejecución 2 tiene el plan 5/5 pero el flujo va
  `validate → design-match → implement-pattern` y el guard la tumba. El plan y el
  encadenado miden cosas distintas y se complementan.
- El plan **sí atribuye**: la Ejecución 3 de la corrida 1 no cerró
  `design-match`/`validate` y falla `fidelidad-gap`; la Ejecución 1 de la corrida
  2 declara `0 bloqueantes` y la página falla `fidelidad-gap`; la Ejecución 5 de
  la corrida 2 tiene plan 5/5 y la página falla `labels-visibles`, `tokens` y
  `checkbox-rgpd`. El contraste plan vs. guards es el diagnóstico.
- **Decisión pendiente (gate):** el plan se queda como eje **diagnóstico** (no
  gate), que es lo que decidió el issue 45; el `encadenado` sigue siendo el
  cierre. La evidencia de `design-match` es la candidata a v2 (línea exacta o
  desviación declarada), no un motivo para archivar.
