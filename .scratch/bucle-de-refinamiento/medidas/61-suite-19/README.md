# Medida 61 — suite completa de 19 Casos (pin `48e7a69`)

**Fecha:** 2026-12-18
**Pin:** `48e7a69` (`componentCard` con `caller` + prosa de accesibilidad).
**Comando:** `npm run suite` (19 Casos × 3).
**Resultado:** **18 PASA · 1 SUSPENDE · 0 INDETERMINADO** (58 intentos, 58
entregas).
**Versión:** `reports/versiones/0d4a8e39…json`.

## El único rojo: `card-icono`

`card-icono` sigue en **SUSPENDE**, 0/3 correctas. Sus cuatro Ejecuciones:

| Ejecución | Grade | Fallos |
|---|---|---|
| 1 | INACEPTABLE | `usa-macro-card`, `detalle-en-negrita` |
| 2 | BUENO | `detalle-en-negrita` |
| 3 | INACEPTABLE | `usa-macro-card`, `icono-24`, `detalle-en-negrita` |
| 4 | BUENO | `detalle-en-negrita` |

Dos fallos distintos, y solo uno es del SUT:

- **`usa-macro-card` (2/4)**: dos Ejecuciones escriben un macro propio
  (`_component.acceso-directo-card.njk`, `_pattern.accesos-directos.njk`) que no
  llama a `componentCard`. Es el fallo real que el guard caza; las otras dos sí
  lo usan.
- **`detalle-en-negrita` (4/4)**: el check exige el texto literal
  `<strong>4 notificaciones</strong>`, y las cuatro Ejecuciones escriben
  `<strong class="font-bold">4 notificaciones</strong>` (o `font-bold`).
  El prompt dice «va en negrita»; el SUT lo interpreta como bold y añade
  `font-bold`, pero el Gold usa `<strong>` (semibold) sin clase. La causa es la
  **ambigüedad del prompt** («negrita» ≠ `font-bold` en DESY) y, secundariamente,
  el check tan literal.
- **`icono-24` (1/4)**: la Ejecución 3 usa
  `w-6 lg:w-9 aspect-square` en el contenedor del icono, que da 24/36 px
  correctos; el check exige `w-6 h-6`. Es un falso negativo del check, no del
  SUT.

## Los que PASA pero con una entrega mal

| Caso | Correctas | Fallo de la entrega mala |
|---|---|---|
| `card-con-boton` | 2/3 | `usa-macro-card` (macro propio) |
| `tabla-advanced-parametros` | 2/3 | `filtro-en-asunto`, `titulo-visible` |
| `boton-primario` | 2/3 | `usa-macro-boton`, `variante-primaria` |
| `checklist-sin-servidor` | 2/3 | `detecta-h1-de-mas`, `detecta-fieldset-sin-legend` |
| `patron-pagina-paso-1-nombre-nif` | 3/3 | `encadenado-canonico` (eje, 2/3) |

`paginacion-estado` pasa a **3/3** (antes 2/3); `politicas-privacidad` 3/3;
`tabla` sale del rojo (era 0/3 en la suite de 18). La varianza del SUT sigue
siendo alta en `card-con-boton`, `tabla` y `boton-primario`: una entrega mala de
tres no hunde el Caso, pero impide decir «3/3».

## Re-medida de `card-icono` tras ajustar prompt y check

Prompt: «4 notificaciones» va en `<strong>` (semibold, sin `font-bold`).
`icono-24`: acepta `w-6 h-6` o `w-6` + `aspect-square`.

`card-icono --n 3` contra el pin `48e7a69`:

| Ejecución | Grade | Fallos |
|---|---|---|
| 5 | **EXCELENTE** | — |
| 6 | BUENO | `titulo-c-h3` (usa `h4.c-h4`) |
| 7 | INACEPTABLE | `usa-macro-card` (macro propio) |

Los dos arreglos funcionan: `detalle-en-negrita` ya no falla en ninguna
(antes 4/4) e `icono-24` tampoco (antes 1/4). Quedan dos fallos reales, no de
check:

- **`titulo-c-h3`**: la Ejecución 6 pone el título en `h4.c-h4`; el Gold y el
  patrón usan `h3.c-h3`.
- **`usa-macro-card`**: la Ejecución 7 escribe la card a mano en un macro
  propio; el guard la caza.

Con la regla actual del veredicto (`alguna entrega correcta ⇒ PASA`), la suite
de 19 quedaría **19/19 PASA**; pero `card-icono` está **1/3** y `pasaSostenido`
no lo daría por sostenido. El scorecard de `reports/suite` sigue siendo el
18/19 hasta que se vuelva a correr la suite completa.

## Re-medida con la Petición de `caller` (worktree)

Worktree `improve/caller-card` (commit `5803c73`): sección «Macros con
`caller` (solo `desy-html`)» y «Cards grid» con `{% call componentCard(...) %}`
en vez del `<article>` crudo. `card-icono --n 3 --skills-local`:

| Ejecución | Grade | Fallos |
|---|---|---|
| 8 | **EXCELENTE** | — |
| 9 | **EXCELENTE** | — |
| 10 | **EXCELENTE** | — |

**3/3 EXCELENTE.** La ejecución que copiaba el `<article>` del ejemplo de
layout ahora usa `componentCard`; también desaparece el `titulo-c-h3` (las tres
usan `h3.c-h3`). El ejemplo de layout era el cebo: al cambiarlo por la llamada
al macro y avisar de que no se copia, el SUT deja de reescribir la card.

Con esto, `card-icono` pasa de 1/3 a 3/3 en el worktree; falta mergear #63,
bumpear el pin y volver a correr la suite para que el scorecard lo recoja.

## Suite final con el pin `638f61a`

`main` con #63 mergeado, pin bumpeado y `npm run suite`:

**19 Casos · 57 intentos · 57 entregas → PASA 19 · SUSPENDE 0 ·
INDETERMINADO 0.**

- **`card-icono`: 3/3 EXCELENTE.** El cambio de «Cards grid» y la sección de
  `caller` eliminan el `usa-macro-card` y el `titulo-c-h3`.
- `card-con-boton`: 2/3, con una entrega que vuelve al macro propio y a un botón
  no transparente (`usa-macro-card`, `boton-transparente`). El Caso PASA, pero
  no es 3/3.
- `tabla-advanced-parametros`: 2/3 (`filtro-en-asunto` en una entrega).
- El resto, 3/3 o con una entrega mala que no cambia el veredicto.
- `pasaSostenido` seguiría mirando con lupa `card-con-boton` y `tabla` (2/3),
  pero el veredicto de la suite es 19/19.

## Lectura

- La suite sube de **16/18** a **18/19**: el único rojo es `card-icono`.
- De sus dos fallos, `usa-macro-card` es real (el SUT a veces escribe la card a
  mano); `detalle-en-negrita` es en gran parte del prompt/check, no del SUT.
- `card-con-boton` confirma que la prosa de `componentCard` con `caller` mueve
  al SUT, pero no siempre (2/3).

## Cierre

- **Prompt e `icono-24`:** aplicados (commit `adbaf4a`).
- **Caller:** Petición `caller-sin-html-a-mano` aplicada en #63, mergeada en
  `638f61a`; pin `638f61a`; `card-icono` **3/3**.
- **Suite:** **19/19 PASA**. Quedan dos Casos en 2/3 (`card-con-boton` y
  `tabla-advanced-parametros`); el veredicto es PASA, pero `pasaSostenido` no
  los daría por sostenidos. Si se quiere 3/3, el siguiente candidato es
  `card-con-boton` (una entrega vuelve al macro propio y a un botón no
  transparente), no `card-icono`.
