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

## Segunda medida (Petición aplicada en un worktree)

Worktree `/root/work/desy-skills-card-caller` (rama `improve/card-caller`,
commit `10e91c8`): la línea de `componentCard` pasa a decir «usa el macro de la
librería con `caller`; no crees un macro que reescriba el `<article>`» y nombra
`withButton`. `run --n 2 --skills-local` contra ese árbol:

| Ejecución | Grade | Qué pasó |
|---|---|---|
| 3 | **EXCELENTE** | Envuelve `componentCard` en `componentCardTramite` y le pasa el `caller`; título `c-link`, botón `c-button--transparent` con `aria-labelledby`, icono 24/36, `h-full`; sin `c-link--full` ni hover en el código |
| 4 | **INACEPTABLE** | Sigue con un macro propio (`card-tramite`) que no llama a `componentCard` (`usa-macro-card`) y el botón no es `c-button--transparent` (`boton-transparente`) |

La Petición mueve al SUT: una de las dos ejecuciones usa el macro de la
librería y cumple la condición entera. La otra mantiene el fallo de macro, que
es el que la Petición ataca; no es un fallo del Caso.

### El comentario que tumbaba la ejecución 3

La ejecución 3 escribió en el macro:

```
{# La card NO es clicable entera: no usa c-link--full ni hover:bg-neutral-light. #}
```

El assert `no_contiene_texto` buscaba el texto en el código **con comentarios**,
así que la ejecución correcta suspendía por documentar la regla. Ahora
`no_contiene_texto` quita comentarios Nunjucks, HTML, CSS y JS antes de buscar.
`contiene_texto` se queda como estaba a propósito: cambiarlo movía
`politicas-privacidad` 1 de la suite (su `texto-politica` solo estaba en un
comentario) y el replay daba 1 deriva; el arreglo de los positivos será otra
Petición, con su re-medida. Con el cambio actual, `replay-grader` sigue en
**54/54** con el mismo Grade.

## Tercera medida (pin `48e7a69`, las dos Peticiones mergeadas)

`main` de `desy-skills` en `48e7a69` (PR #60 y #61, este último llevado a main
en #62). Pin bumpeado y `run --n 2` contra el pin:

| Ejecución | Grade | Qué pasó |
|---|---|---|
| 5 | **EXCELENTE** | Envuelve `componentCard` en `componentCardTramite`, pasa el `caller`, título `c-link`, botón transparente con `aria-labelledby`, icono 24/36 y `h-full`; todos los guards y quality en verde |
| 6 | **EXCELENTE** | Igual, con `aria-labelledby` y el comentario que dice que no usa `c-link--full`; el assert negativo ya no lo lee |

**2/2 EXCELENTE**. Es la primera vez que el Caso sale entero en verde con el
pin: la ejecución 5 viene de la prosa de `componentCard` con `caller`; la 6
demuestra que el arreglo de comentarios de `no_contiene_texto` no la tumba. El
`boton-contexto` pasa con `aria-labelledby`; el assert nuevo `contiene_alguno`
acepta también `aria-describedby`, que es la forma del gold de
`inicio-de-portal`.

## Cierre

El Caso mide lo que tiene que medir: la condición se cumple en las dos
ejecuciones, el macro es `componentCard` y el botón tiene contexto. Queda como
guardarraíl del lado «card con botón». La Petición
[`peticion-card-sin-macro-propio`](../peticiones/peticion-card-sin-macro-propio.md)
está aplicada y mergeada; la de
[`accesibilidad-acciones-repetidas`](../peticiones/peticion-accesibilidad-acciones-repetidas.md)
también, y el Caso ya acepta las dos formas de contexto.

No se ha vuelto a correr la suite de 19 Casos: el replay cubre la no-deriva del
grader y las medidas puntuales cubren el Caso nuevo. La prosa de listas y
jerarquía de encabezados no se ha medido en una página; la próxima sesión humana
con cards repetidas es su medida natural.
