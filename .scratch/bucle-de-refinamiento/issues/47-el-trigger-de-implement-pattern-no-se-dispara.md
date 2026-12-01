# 47: El trigger de `implement-pattern` no se dispara en la página de referencia

**What to build:** que `desy-implement-pattern` se invoque cuando la tarea es una
página con patrón. Es el espejo del
[issue 43](43-el-trigger-de-implement-component-sigue-sin-dispararse.md): allí
era `implement-component` en un componente suelto; aquí es `implement-pattern`
en una página.

**Blocked by:** —

**Status:** done — PR #46 mergeado (`ac957c6`) y pin bumpeado; medido sobre el pin.

- [x] Diagnosticar la ruta: leer la `description`, el prompt del Caso y los
      Flujos de las Ejecuciones que no lo llamaron
- [x] Decidir si el arreglo va en `desy-preflight-check` (ruta de página con
      patrón) o en el frontmatter de `implement-pattern`
- [x] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [x] Cerrar con el criterio que salga del diagnóstico (propuesta: 3 entregas en
      3 intentos con el skill invocado y 0 hallazgos de trigger)

## La evidencia

Tres suites completas del pin `5590aa7` (árbol `fc5e1f4f…`, 2026-11-30/12-01).
El Caso tiene 6 intentos por corrida; solo algunos alcanzan el skill:

| Corrida | Intentos | Alcanzaron el skill | Veredicto |
|---|---|---|---|
| 1 | 6 | 0 | INDETERMINADO |
| 2 | 6 | 1 | PASA |
| 3 | 6 | 1 | SUSPENDE |

**2 de 18 intentos** invocaron `desy-implement-pattern`. Las otras Ejecuciones
entregaron un Artefacto EXCELENTE por otra ruta:

`preflight-check → component-recognizer → choose-page-template →
implement-layout-patterns → implement-component → styles-reference →
design-match → validate-accessibility`

El Caso pide «maqueta una página DESY a partir de la referencia visual» con un
formulario de identidad. El agente lo resuelve con layout + componentes y no
llega al patrón.

No es nuevo del plan: el historial de versiones ya muestra la caída (entregas
con dato 3 → 2 → 1 → 0/1 entre `44c27a7` y `5590aa7`). Puede que la ruta del
componente suelto del issue 43 la haya agravado; hay que diagnosticarlo, no
suponerlo.

## Lo que no debe hacer

- No tocar los Checks ni el guard `encadenado-canonico` para que pase.
- No convertir el plan de página en el disparador: el plan es estado, no gate.

## Comments

### Medida que abre el ticket (2026-12-01)

Sale de la validación del pin `5590aa7` con tres corridas completas. El único
caso que cambia de veredicto es este; el resto de la suite se sostiene, incluido
`implement-component/boton-primario` (3/3 en las tres). El detalle por corrida
está en `reports/versiones/fc5e1f4f…json` y en los Scorecards locales
`reports/pin-5590aa7-2` y `reports/pin-5590aa7-3`.

### Diagnóstico (2026-12-01)

El fallo **no está en la `description` de `desy-implement-pattern`**. Las
Ejecuciones que no lo invocaron ya habían cargado `desy-preflight-check` y
`desy-component-recognizer`; el skill estaba en la tabla del orquestador. Lo que
no había era una instrucción que dijera que el patrón va **antes** y que no
compite con layout ni con component.

- Los 16 intentos que no lo invocaron siguen el mismo flujo:
  `preflight-check → component-recognizer → choose-page-template →
  implement-layout-patterns → implement-component → styles-reference →
  design-match → validate-accessibility`.
- Los 2 que sí lo invocaron lo hicieron **después** de layout y component (uno
  después de `styles-reference`). Es el patrón como ocurrencia tardía, no como
  paso de la ruta.
- La fila 3 de `desy-preflight-check` decía «Según la tabla del recognizer:
  patrón, estructura (fieldset, grid, acciones) **o** el componente». El «o»
  convierte las tres skills en alternativas; la tabla del recognizer devuelve
  componentes (input, checkbox, button), no patrones. El agente elige layout +
  component, que cubren fieldset, rejilla y acciones, y no llega al patrón.
- La misma secuencia se repite en el Paso 4 («Las skills de implementación que
  pida la tabla del recognizer») y en «Siguiente skill típica», sin nombrar el
  patrón de negocio.
- Las dos skills que se leen entre el paso 2 y el paso 3 también decían el orden
  viejo: `desy-component-recognizer` («`implement-pattern`, layout **o**
  component… según la tabla de salida») y `desy-choose-page-template` («layout
  para estructurar `contentBlock`, pattern para el patrón dentro»). La segunda se
  lee justo antes de implementar.

Decisión: el arreglo va en **`desy-preflight-check`**, no en el frontmatter de
`implement-pattern`. Es el espejo del ticket 43: el orquestador no tenía una
rama que pusiera el patrón delante de layout y component.

Petición:
[`peticion-patron-antes-de-layout.md`](../peticiones/peticion-patron-antes-de-layout.md).

### Medida (2026-12-01)

Aplicada en `desy-skills`, rama `improve/preflight-patron-en-pagina`, commit
`535e315` sobre `5590aa7`. Tres ficheros: la ruta de `desy-preflight-check` y
las frases «Siguiente skill típica» de `desy-component-recognizer` y
`desy-choose-page-template`. Árbol medido `14d60f1b…`. Dos corridas de 3
intentos con `--n 3 --tope 3` y `--skills-local`:

| Corrida | Intentos | Entregas | Alcanzaron el skill | Correctas | Hallazgos de trigger | Encadenado | Plan |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 3 | 3 | 2 | 0 | 2/3 | 1/3 |
| 2 | 3 | 3 | 3 | 3 | 0 | 3/3 | 0/3 |

Las dos dan **PASA** y cumplen el criterio: **3 entregas en 3 intentos, 3
Ejecuciones con el skill invocado y 0 hallazgos de trigger**. El flujo observado
mantiene el principio (`preflight-check → component-recognizer →
choose-page-template`) y ahora invoca `implement-pattern` **antes** de
`implement-layout-patterns` y `implement-component` en las seis Ejecuciones.

Los ejes que no son de trigger no se tocan: en la corrida 1, una entrega se
saltó `design-match` (encadenado 2/3) y falló `un-solo-h1`; en la corrida 2 las
tres entregas fueron correctas. El `plan` dio 1/3 y 0/3; el ticket excluye
expresamente convertirlo en el disparador, así que no se toca aquí. Si el eje se
sostiene bajo, es otro ticket.

### Regresión (suite completa, 2026-12-01)

`npm run suite -- --skills-local … --reports reports/suite-preflight-patron
--n 3`: **14/14 PASA**, 42 intentos y 42 entregas, 0 SUSPENDE y 0
INDETERMINADO. Contra el pin `5590aa7`, el único Caso que cambia es este:
`patron-pagina-paso-1-nombre-nif` pasa de INDETERMINADO 0/6 con 4 hallazgos de
trigger a PASA 3/3 con 0. Los otros 13 Casos conservan veredicto y entregas.

### Cierre (2026-12-01)

PR #46 mergeado en `ac957c6`; `pin.json` y `vendor/desy-skills` bumpeados a ese
commit. Dos corridas del Caso sobre el pin, sin `--skills-local`:

| Corrida | Intentos | Entregas | Alcanzaron el skill | Correctas | Hallazgos de trigger | Encadenado | Plan |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 3 | 3 | 1 | 0 | 3/3 | 3/3 |
| 2 | 3 | 3 | 3 | 2 | 0 | 2/3 | 2/3 |

Las dos dan **PASA** y cumplen el criterio: **3 entregas en 3 intentos, 3/3 con
`implement-pattern` invocado y 0 hallazgos de trigger**. Los fallos de página
(`fidelidad-gap`, `tokens-del-sistema`) siguen ahí y no son de trigger; si se
quieren atacar, son otro ticket. Cerrado.
