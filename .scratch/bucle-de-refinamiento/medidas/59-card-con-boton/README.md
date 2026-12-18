# Medida 59 — Caso `card-con-boton` (lado contrario de `c-link--full`)

**Fecha:** 2026-12-18
**Pin:** `bf16b7c` (PR `desy-skills#59`: condición de `c-link--full` e
iconos).
**Origen:** cierre de
[`peticion-card-un-solo-enlace`](../peticiones/peticion-card-un-solo-enlace.md).
El Caso hermano `card-icono` mide la card con **un único enlace** (donde
`c-link--full` y el hover sí valen); este mide la card con **botón**.

## La pregunta

¿El Caso `card-con-boton` distingue la card con botón de la variante «todo el
card clicable», y caza a un SUT que aplica la regla vieja?

## Protocolo

- `npm run run -- --skill implement-component --case card-con-boton --n 2`.
- Dos entregas con artefacto; sin reintentos extra.
- Evidencia: `reports/ejecuciones/implement-component/card-con-boton/1.json` y
  `2.json`.

## Resultado

**2/2 INACEPTABLE**, y las dos por el mismo guard: `usa-macro-card`.

| Ejecución | Qué entregó | Guards de la condición | Qué la tumba |
|---|---|---|---|
| 1 | Macro propio `componentCardTramite` que escribe la card a mano; README con la regla | `card-sin-full` y `card-sin-hover` **pasan** | `usa-macro-card` (no llama a `componentCard`) |
| 2 | Macro propio `tramite-card`; sin README | `card-sin-full` y `card-sin-hover` **pasan** | `usa-macro-card` |

Las dos ejecuciones **respetan la condición**: el título es `c-link`, la acción
es `c-button--transparent` con contexto y no hay `c-link--full` ni
`hover:bg-neutral-light` en el código. El fallo es anterior: en vez de usar el
macro `componentCard` de la librería, cada ejecución se inventa un macro. Es el
mismo fallo que la ejecución 2 de `card-icono`, ahora con un Caso que lo aísla.

## Dos falsos del grader, corregidos

La primera medida, antes del arreglo, daba 2/2 INACEPTABLE pero por motivos
falsos:

- **Falso negativo en `card-sin-full` / `card-sin-hover`.** El README de la
  ejecución 1 decía «la card **no** lleva `c-link--full` ni
  `hover:bg-neutral-light`». El assert negativo buscaba el texto en **todos**
  los ficheros, prosa incluida, y tumbaba la ejecución por documentar la regla.
- **Falso positivo en `usa-macro-card`.** El macro propio se llamaba
  `componentCardTramite`, y `macro_presente` hacía `includes("componentCard")`;
  el README también lo nombraba. El guard pasaba sin una sola llamada a
  `componentCard`.

Corrección en `desy-skills-test`:

- `html()` (grader) concatena solo **ficheros de código** (`.html`, `.njk`,
  `.ts`, `.tsx`, `.js`, `.vue`, `.svelte`, `.astro`, `.css`…); si no hay
  ninguno, usa el artefacto entero. Los hechos estructurales dejan de mirar
  README, YAML y JSON.
- `macro_presente` busca el macro con **límite de palabra** (`\b`), no por
  subcadena: `componentCardTramite` ya no cuenta como `componentCard`.
- Tests nuevos en `test/grader.test.ts` (prosa que nombra el macro, macro
  compuesto, llamada real, prosa negativa, mención positiva en README) y en
  `test/caso.test.ts` (`no_contiene_texto` en `parseChecks`).
- `npm run replay-grader`: **54/54** Ejecuciones de la suite re-graduadas con el
  mismo Grade. El cambio no mueve ninguna medida guardada.

## Cierre

El Caso mide lo que tiene que medir: la condición se cumple en las dos
ejecuciones y el guard que suspende es el del macro. Queda como guardarraíl del
lado «card con botón». El siguiente paso no es tocar el Caso, sino la prosa de
`desy-implement-component` si se quiere atacar el macro propio; eso será otra
Petición, con su propia medida.

No se ha vuelto a correr la suite de 19 Casos: el replay cubre la no-deriva del
grader y la medida puntual cubre el Caso nuevo.
