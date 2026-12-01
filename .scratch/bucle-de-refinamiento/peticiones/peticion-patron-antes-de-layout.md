# Que `desy-preflight-check` invoque `desy-implement-pattern` antes de layout y component

**Ficheros destino (dentro de `desy-skills`):** `skills/desy-preflight-check/SKILL.md`
(la ruta), `skills/desy-component-recognizer/SKILL.md` y
`skills/desy-choose-page-template/SKILL.md` (las frases «Siguiente skill típica»).

**Origen:** Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, árbol `fc5e1f4f…`: las seis Ejecuciones de `reports/suite/…`, las 3, 4 y 6 de `reports/pin-5590aa7-2/…` y las 1, 2, 4, 5 y 6 de `reports/pin-5590aa7-3/…`. Es un hallazgo de trigger: no hay un Check que falle.

**Estado:** aplicada (PR #46 mergeado; pin `ac957c6`).

---

## 1. El cambio, en una frase

Que la secuencia de página de `desy-preflight-check` presente
`desy-implement-pattern`, `desy-implement-layout-patterns` y
`desy-implement-component` como **capas, no alternativas**: si la página pide un
patrón de negocio (datos de identidad, contacto, domicilio, cookies, FAQ…),
`desy-implement-pattern` va **primero**. No se toca el frontmatter de
`desy-implement-pattern`.

## 2. Por qué (evidencia)

Tres suites completas del pin `5590aa7` (árbol `fc5e1f4f…`, 2026-11-30/12-01).
El Caso pide 6 intentos por corrida; solo 2 de 18 invocaron el skill:

| Corrida | Intentos | Alcanzaron el skill | Entregas | Veredicto |
|---|---|---|---|---|
| 1 | 6 | 0 | 0 | INDETERMINADO |
| 2 | 6 | 1 | 1 | PASA |
| 3 | 6 | 1 | 1 | SUSPENDE |

Los flujos que no lo invocaron son el mismo, con el orden cambiado:

```
preflight-check → component-recognizer → choose-page-template
  → implement-layout-patterns → implement-component → styles-reference
  → design-match → validate-accessibility
```

Las dos Ejecuciones que sí lo invocaron lo hicieron **después** de layout y
component (y una después de `styles-reference`):

```
preflight-check → component-recognizer → choose-page-template
  → implement-layout-patterns → implement-component → styles-reference
  → implement-pattern → design-match → validate-accessibility
```

No es un fallo de la página: las Ejecuciones 3, 4 y 6 de la corrida 2
entregaron un Artefacto EXCELENTE **sin** el skill. Es el hecho que el Scorecard
llama «hallazgo de trigger»: la ruta no lo pide, así que el agente no lo mide.

## 3. La sección que lo causa

En «Posición en el workflow DESY», la fila 3 de la tabla dice:

> | 3 | `desy-implement-pattern`, `desy-implement-layout-patterns`, `desy-implement-component` | Según la tabla del recognizer: patrón, estructura (fieldset, grid, acciones) o el componente que use la página | Las reglas de fieldset, acciones de página, tamaños y anchos están ahí |

El «o» presenta las tres skills como alternativas. El agente lee la tabla del
recognizer, que devuelve **componentes** (input, checkbox, button), no patrones:

> | Nº | Componente | Variante | Tamaño | Ubicación en imagen | Notas adicionales |

y monta la página con `implement-layout-patterns` (fieldset, rejilla, acciones) e
`implement-component` (los controles). Las dos cubren lo que la página necesita,
así que `implement-pattern` no llega a invocarse. El propio
`desy-implement-layout-patterns` se describe como «structural patterns:
fieldset+legend, grids, action sections» y sus triggers incluyen «fieldset
sr-only», «grid responsive» y «acciones al final del form»: es la skill que
mejor encaja con la tabla del recognizer.

La misma secuencia se repite en el Paso 4 y en «Siguiente skill típica», y las
tres apariciones tienen que decir lo mismo:

> 3. Las skills de implementación que pida la tabla del recognizer.

> → Si preflight OK y la tarea es una **página**: la secuencia de «Posición en el
> workflow DESY», empezando por `desy-component-recognizer` si hay imagen y
> terminando **siempre** en `desy-design-match` + `desy-validate-accessibility`.

La contradicción no acaba en `desy-preflight-check`. Las frases «Siguiente skill
típica» de las dos skills que se leen antes del paso 3 decían lo mismo al revés:

> → **`desy-choose-page-template`** (paso 2). → `desy-implement-pattern`,
> `desy-implement-layout-patterns` o `desy-implement-component` (paso 3) según la
> tabla de salida. (`desy-component-recognizer`)

> → Paso 3: **`desy-implement-layout-patterns`** para estructurar `contentBlock`,
> **`desy-implement-pattern`** para el patrón de negocio dentro, …
> (`desy-choose-page-template`)

La primera se lee justo después del recognizer y la segunda justo antes de
implementar; si se quedan como están, la última frase que lee el agente vuelve a
poner layout delante del patrón.

La `description` de `desy-implement-pattern` no es la causa: el agente ya había
cargado `desy-preflight-check` y tenía la skill en la tabla; lo que no tenía era
una instrucción que dijera que el patrón va **antes** y que no compite con
layout ni con component.

## 4. Restricciones

- No tocar `skills/desy-implement-pattern/SKILL.md`: su `description` no es la
  causa de este fallo; el agente no llegó a considerarla porque la ruta la
  presentaba como alternativa a layout y component.
- No tocar los Checks del Caso ni el guard `encadenado-canonico`.
- No cambiar el prompt del Caso para que nombre el skill: eso mediría el prompt,
  no el skill.
- Mantener coherentes las **tres** apariciones de la secuencia (tabla, Paso 4 y
  «Siguiente skill típica»): si una dice «patrón primero» y otra «según la tabla
  del recognizer», la que el agente lea última puede volver a mandarlo a layout.
- Alinear las frases «Siguiente skill típica» de `desy-component-recognizer` y
  `desy-choose-page-template`: son las dos skills que se leen entre el paso 2 y
  el paso 3, y hoy repiten el orden viejo (layout antes del patrón).
- No duplicar en `desy-preflight-check` el contenido de `desy-implement-pattern`
  (los 55 patrones, sus campos y sus URLs): la autoridad sigue siendo ese skill.
  Aquí solo se decide **cuándo** se invoca.
- No tocar `assets/catalog.json` ni `references/`.

## 5. Cómo se valida

- [x] En `desy-skills-test`, sobre la rama del cambio:
      `npm run suite -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --n 3 --tope 3 --reports reports/trigger-patron-v2-1 --skills-local <ruta de desy-skills>`
      (y la segunda corrida, con `--reports reports/trigger-patron-v2-2`).
- [x] Dos corridas consecutivas PASA, con las entregas contadas por separado.
- [x] Además, el criterio del ticket 47: en cada una, **3 entregas en 3
      intentos**, **3 Ejecuciones con el skill invocado** y **0 hallazgos de
      trigger**.
- [x] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-preflight-check`
- `desy-implement-pattern`
- `desy-component-recognizer`
- `desy-choose-page-template`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada y mergeada.** PR #46, merge `ac957c6`; `pin.json` y
`vendor/desy-skills` bumpeados a `ac957c6`. El cambio se midió primero en la
rama `improve/preflight-patron-en-pagina`, commit `535e315` sobre `5590aa7`, y
después sobre el pin. Tres ficheros: `desy-preflight-check` (la ruta),
`desy-component-recognizer` y `desy-choose-page-template` (las dos frases
«Siguiente skill típica» que decían el orden viejo). Árbol medido:
`14d60f1b32ee6dbe3a9f6f8946242a92a9f0e592608c6ddd3cdf261b5e0c2e35`.

### Ensayo previo

Un intento (`--n 1 --tope 1`) confirmó la ruta antes de gastar las dos corridas:
1 entrega, el skill invocado, 0 hallazgos de trigger. El flujo terminó en
`design-match` y no llegó a `validate-accessibility` (encadenado 0/1); el
`encadenado` es un eje diagnóstico y no forma parte del criterio de este ticket.

### Las dos corridas

| Corrida | Intentos | Entregas | Alcanzaron el skill | Correctas | Hallazgos de trigger | Encadenado | Plan |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 3 | 3 | 2 | 0 | 2/3 | 1/3 |
| 2 | 3 | 3 | 3 | 3 | 0 | 3/3 | 0/3 |

Las dos dan **PASA** y cumplen el criterio: **3 entregas en 3 intentos, 3
Ejecuciones con el skill invocado y 0 hallazgos de trigger**. PASA sostenido:
sí. El flujo observado empieza igual que antes (preflight → recognizer →
choose-page-template) y ahora **`implement-pattern` va antes** de layout y
component en las seis Ejecuciones.

### Regresión (suite completa)

`npm run suite -- --skills-local … --reports reports/suite-preflight-patron
--n 3`: **14/14 PASA**, 42 intentos y 42 entregas, 0 SUSPENDE y 0
INDETERMINADO. Contra el pin `5590aa7`, el único Caso que cambia es el del
ticket: pasa de INDETERMINADO 0/6 con 4 hallazgos de trigger a PASA 3/3 con 0.
Los otros 13 Casos conservan veredicto y entregas; `politicas-privacidad`
cierra en 3 intentos en vez de 4.

**Lo que no arregla esta petición.** En la corrida 1, una entrega se saltó
`design-match` (encadenado 2/3) y falló `un-solo-h1`; en la corrida 2 las tres
entregas fueron correctas. Son fallos de página o de cierre, no de trigger, y no
se tocan aquí: el ticket prohíbe tocar los Checks y el guard `encadenado-canonico`
para que pasen. El eje `plan` dio 1/3 y 0/3; el plan es estado y el ticket
excluye expresamente convertirlo en el disparador. Si el eje se sostiene bajo,
es otro ticket.

### Medida sobre el pin

Dos corridas del Caso sobre `ac957c6`, sin `--skills-local`:

| Corrida | Intentos | Entregas | Alcanzaron el skill | Correctas | Hallazgos de trigger | Encadenado | Plan |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 3 | 3 | 1 | 0 | 3/3 | 3/3 |
| 2 | 3 | 3 | 3 | 2 | 0 | 2/3 | 2/3 |

Las dos dan **PASA** y cumplen el criterio. Los fallos de página
(`fidelidad-gap`, `tokens-del-sistema`) no son de trigger y quedan fuera de esta
petición. Cerrada.
