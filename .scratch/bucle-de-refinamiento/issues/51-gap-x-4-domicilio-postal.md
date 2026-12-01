# 51: el patrón de domicilio postal usa `gap-x-4` en la doc oficial

**What to build:** que al copiar `_pattern.formularios-direccion-postal.njk` no
se arrastren sus 8 `gap-x-4`: el gap del patrón es `gap-x-base`. La skill de
pattern debe decir que el código del catálogo es legado en ese punto; si se
corrige en origen (repo `desy-html`), mejor, pero aquí se protege al SUT.

**Blocked by:** —

**Status:** done — PR #49 mergeado en `0bc61cf`, pin bumpeado y medida sobre el
pin: 2 de 2 entregas con 0 `gap-x-4` y `gap-x-base` presente.

- [x] Diagnosticar si el `gap-x-4` del patrón llega al artefacto cuando el SUT
      copia el patrón
- [x] Decidir si el arreglo va en `desy-implement-pattern` (nota de traducción)
      o en la doc oficial de `desy-html` (corregir el patrón en origen)
- [x] Medir: no hay Caso que use el patrón de domicilio; decidir si se añade uno
      o se mide con un grep del fuente que escribe el SUT
- [x] Cerrar con 0 `gap-x-4` y `gap-x-base` en el artefacto

## La evidencia

Auditoría de las 24 páginas de patrones de la doc oficial
(`https://desy.aragon.es/<pagina>.html.md`), extrayendo `class="..."` y
`"classes": "..."` y clasificando cada `gap-*` contra la escala de
`desy-styles-reference`. Solo una página tiene `gap` no-token:

| Página | Clase | Ocurrencias | Líneas |
|---|---|---:|---|
| `patrones-domicilio-postal` | `gap-x-4` | 8 | 49, 91, 92, 140, 224, 247, 248, 291 |

Son las dos versiones del ejemplo (Nunjucks y HTML) y los tres grids:
`grid lg:grid-cols-4 gap-x-4`, el anidado `grid grid-cols-4 gap-x-4` y
`grid lg:grid-cols-5 gap-x-4`. El resto de patrones usan `gap-sm`, `gap-base`,
`gap-lg`, `gap-xl`, `gap-y-0`… sin números.

`gap-x-4` y `gap-x-base` valen 1rem, así que visualmente no cambia nada; el
problema es que `gap-x-4` es la escala numérica de Tailwind y no el token, y el
check `tokens-del-sistema` la suspende si no viene del Gold.

## Diagnóstico

- `desy-styles-reference` ya lista `gap-x-4` → `gap-x-base` como prohibida.
- `desy-implement-layout-patterns` ya dice «nunca `gap-x-4`» y escribe
  `gap-x-base` en su ejemplo de grid anidado.
- El riesgo es que el SUT copie el patrón oficial verbatim y arrastre
  `gap-x-4`. El grep de salida de `desy-preflight-check` exime lo «copiado tal
  cual de un patrón oficial»; la autoridad de tokens dice que el reference
  manda, así que esa excepción no debería cubrir `gap-x-4`.
- La doc oficial vive fuera de este repo (`gorilas/desy-html`). Corregir el
  patrón en origen es lo limpio; la nota en `desy-implement-pattern` protege al
  SUT mientras tanto.

## Lo que no debe hacer

- No tocar el check `tokens-del-sistema`.
- No tocar el Gold ni el prompt del Caso.
- No tocar el pin ni `vendor/`.
- No copiar `gap-x-4` «porque está en el patrón oficial».

## Medida propuesta

No hay Caso que use el patrón de domicilio (`implement-pattern` solo tiene
`politicas-privacidad` y el formulario de identidad). La medida puede ser:

- un Caso nuevo de `implement-pattern` para domicilio postal, o
- un grep del fuente que el SUT escribe al copiar el patrón, con 0
  `gap-x-4` y `gap-x-base` presente.

La decisión del Caso es parte del ticket; no se toca el prompt de los Casos
existentes.

## Fuera de este ticket

Los ejemplos internos de `docs/ds` del repo `desy-html` usan `gap-5` en 10
sitios (`_ds.example.border.njk`, `_ds.example.colores-*.njk`,
`_ds.section.color.njk`). Son las rejillas de las páginas de colores, no el
código de los patrones que copia el SUT; se quedan fuera.

## Comments

### Diagnóstico (2026-12-01)

El `gap-x-4` **sí llega al artefacto** si el SUT copia el patrón sin la nota de
traducción: el código del catálogo lo trae en las tres rejillas y el check
`tokens-del-sistema` lo suspende si no viene del Gold. El skill
`desy-implement-layout-patterns` ya dice «nunca `gap-x-4`» y escribe
`gap-x-base`, pero el que copia el patrón oficial es `desy-implement-pattern` y
no decía nada de los tokens del código copiado.

La autoridad es `desy-styles-reference`: `gap-x-4` es la escala numérica de
Tailwind y su token es `gap-x-base` (1rem). La excepción de
`desy-preflight-check` para lo «copiado tal cual de un patrón oficial» no puede
cubrir una clase que la autoridad de tokens prohíbe.

### Decisión (2026-12-01)

El arreglo va en **`desy-implement-pattern`**, no en el origen. El patrón oficial
vive en `gorilas/desy.aragon.es`, fuera de este repo y del `desy-html` local;
corregirlo allí es lo limpio, pero la nota en el skill protege al SUT mientras
tanto. Se añaden dos líneas al skill: una regla en «Paso 3: Adapta el macro» y
un anti-pattern en «Anti-patterns de tuneo», junto al de
`flex-column-reverse`.

Petición:
[`peticion-gap-x-base-domicilio-postal.md`](../peticiones/peticion-gap-x-base-domicilio-postal.md).

### Medida (2026-12-01)

Se descarta añadir un Caso nuevo al catálogo y se mide con un **grep del fuente
que escribe el SUT**, como permite el ticket. El prompt y el medidor viven en
[`medidas/51-domicilio-postal/`](../medidas/51-domicilio-postal/); no entran en
`casos/` ni en la suite.

Worktree `improve/patron-domicilio-gap` de `desy-skills`, commit `54fd180` sobre
`aa2d389`, árbol `ba0aced9a9147b3e40862921e669841c83955b5a7b665af6fba1dcdadb032c51`.
Dos intentos reales del SUT:

| Intento | Grade | Entrega | `gap-x-4` en clases | `gap-x-base` en clases | Flujo |
|---|---|---|---|---|---|
| 1 | EXCELENTE | con-artefacto | 0 | 3 | preflight → implement-pattern → choose-page-template → implement-layout-patterns → implement-component → styles-reference → design-match → validate-accessibility |
| 2 | EXCELENTE | con-artefacto | 0 | 3 | preflight → implement-pattern → choose-page-template → styles-reference → implement-layout-patterns → implement-component → validate-accessibility |

Las dos entregas pasan `tokens-del-sistema` y el Quality `gap-de-la-rejilla`.
Las dos dejan un comentario Nunjucks que dice que la escala numérica del
catálogo se ha traducido al token; ese comentario **nombra** `gap-x-4`, pero no
se renderiza y no es una clase. El grep de clases lo excluye con
`sinComentariosNunjucks`, la misma regla que usa el grader.

### Cierre (2026-12-01)

[PR #49](https://github.com/minilama2222/desy-skills/pull/49) mergeado en
`0bc61cf`. `pin.json` y `vendor/desy-skills` bumpeados a ese commit; la medida
se repite sobre el pin, sin `--skills-local`:

| Intento | Grade | Entrega | `gap-x-4` en clases | `gap-x-base` en clases | Flujo |
|---|---|---|---|---|---|
| 1 | EXCELENTE | con-artefacto | 0 | 2 | preflight → implement-pattern → implement-layout-patterns → choose-page-template → styles-reference → implement-component → design-match → validate-accessibility |
| 2 | EXCELENTE | con-artefacto | 0 | 3 | preflight → choose-page-template → implement-pattern → implement-layout-patterns → implement-component → styles-reference → validate-accessibility |

Las dos entregas pasan `tokens-del-sistema` y `gap-de-la-rejilla`, invocan
`implement-pattern` y **no nombran `gap-x-4` ni en las clases ni en el texto**.
El cierre queda medido sobre el árbol del pin
`ba0aced9a9147b3e40862921e669841c83955b5a7b665af6fba1dcdadb032c51`.
