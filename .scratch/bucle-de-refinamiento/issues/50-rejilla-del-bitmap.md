# 50: `fidelidad-gap` cae cuando `design-match` infiere la rejilla del bitmap

**What to build:** que `desy-design-match` no deduzca la **rejilla madre** de la
captura: en un bitmap la rejilla no se ve; se exige la canónica de
`desy-implement-layout-patterns` (`grid grid-cols-2 lg:grid-cols-4 gap-lg`) y su
ausencia es bloqueante aunque la referencia parezca de una columna. Una sola
columna en móvil se consigue con `col-span-2` en el hijo, no con `grid-cols-1`.
Las rejillas anidadas no son la madre: siguen el patrón del catálogo (p. ej.
`grid lg:grid-cols-5 gap-x-base`) y no se aplanan.

**Blocked by:** —

**Status:** done — [PR #50](https://github.com/minilama2222/desy-skills/pull/50)
mergeado en `e8f7d05`; pin bumpeado a ese commit, árbol `b3427548…`.

- [x] Diagnosticar por qué 82 y 84 no escriben la rejilla madre
- [x] Decidir si el arreglo va en `desy-design-match` (excepción bitmap en la
      fila de la rejilla) o en `desy-implement-layout-patterns` (reforzar la
      canónica)
- [x] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [x] Cerrar con 0 fallos de `fidelidad-gap` en 2 corridas de 3 entregas

## La evidencia

Dos corridas de 3 intentos sobre la rama `improve/design-match-barrido-tokens`
(árbol `3ee2e402…`), en la medida del ticket 49:

| Corrida | Ejecución | Rejilla escrita | Lo que dijo `design-match` |
|---|---|---|---|
| 1 | 82 | ninguna | «el gold es de una columna (sin reparto), no hay rejilla que exigir» |
| 1 | 84 | ninguna (`lg:w-3/4`) | «rejilla `container` + `lg:w-3/4` ✓» |

El Gold trae `grid grid-cols-2 lg:grid-cols-4 gap-lg`; el check `fidelidad-gap`
es un Guard del Framework sin ancla (ticket 17) y detecta la ausencia. Las otras
cuatro entregas (83, 85, 86, 87) escriben la rejilla y pasan el check: 2 de 6
suspenden.

## Diagnóstico

- En el sandbox del SUT el Gold llega **solo como `gold.png`**:
  `adjuntarImagenDeCaso` copia la captura al `workDir` y la adjunta con `--file`;
  el `gold.html` se queda en el harness (para `utilidadesDelGold` y para la
  captura). El SUT no puede leer el DOM del Gold, y no debe: sería leer la
  respuesta.
- `desy-design-match` dice en «Tipos de referencia» que con un bitmap hay que
  «inferir las clases del sistema de diseño a partir del rendering visual». El
  modelo aplicó esa regla a la rejilla madre.
- La rejilla es estructural y no se ve en el bitmap: los campos van apilados
  dentro de un `col-span-3`, y el reparto de 4 columnas no se deduce de los
  píxeles. La fila canónica ya está en el Paso 3 desde el ticket 48, pero el
  modelo la sustituyó por su lectura del contenedor.
- `desy-implement-layout-patterns` ya fija la canónica: «Se escribe siempre
  `grid grid-cols-2 lg:grid-cols-4 gap-lg`; no se omite `grid-cols-2`».
- La canónica es solo de la **rejilla madre**. Las rejillas anidadas (domicilio
  postal: `grid lg:grid-cols-4 gap-x-base`, `grid lg:grid-cols-5 gap-x-base`)
  siguen el patrón del catálogo; este ticket no las toca. En móvil, una sola
  columna es `col-span-2` en el hijo, no `grid-cols-1` en la madre.

Decisión: el arreglo va en `desy-design-match` —la rejilla no se infiere del
bitmap y la fila es bloqueante— y en el testigo de `desy-preflight-check`, que
dejaba anotar el bloqueante como excepción en el plan. La canónica de
`desy-implement-layout-patterns` no se toca.

## Lo que no debe hacer

- No tocar el check `fidelidad-gap`.
- No tocar el Gold ni el prompt del Caso.
- No tocar el pin ni `vendor/`.
- No pedir al SUT que lea el `gold.html`: no está en su sandbox y sería leer la
  respuesta.
- No convertir una rejilla anidada en la madre ni borrar sus `col-span-*`.
- No cambiar `grid-cols-2` por `grid-cols-1` para conseguir una columna en
  móvil: se usa `col-span-2` en el hijo.

## Medida propuesta

Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, dos corridas de 3
entregas con `--n 3 --tope 3`, `fidelidad-gap` verde en las seis y la madre
`grid grid-cols-2 lg:grid-cols-4 gap-lg` en cada entrega, con las rejillas
anidadas del patrón intactas.

## Fuera de este ticket

En la misma medida, 83 y 87 (2 de 6) suspenden `encadenado-canonico` porque no
invocan `validate-accessibility`, y 82 suspende `fidelidad-escala-h1` por usar
`c-h2`. Son ejes distintos: se quedan en la agenda y no se mezclan con este
ticket.

## Comments

### Decisión (2026-12-01)

El arreglo va en `desy-design-match`, no en `desy-implement-layout-patterns`: la
canónica ya está en layout y el fallo era que `design-match` la sustituía por su
lectura del bitmap. La medida de la rama destapó dos puertas más: la Ejecución
90 **vio** la rejilla que faltaba y la declaró excepción no bloqueante («el
formulario va a ancho completo»), y la 98 no incluyó siquiera la fila («14
filas, 0 bloqueantes»). El texto cierra las tres: la tabla lleva siempre la fila
de la rejilla madre, no se infiere del bitmap y no se anota como excepción; si
falta, es bloqueante. El testigo de `desy-preflight-check` deja de aceptar «0
bloqueantes o una excepción declarada».

Petición:
[`peticion-rejilla-madre-bitmap.md`](../peticiones/peticion-rejilla-madre-bitmap.md).

### Cambio (2026-12-01)

Rama `improve/design-match-rejilla-bitmap` de `desy-skills`, commit `093e2f5`
sobre `0bc61cf`. [PR #50](https://github.com/minilama2222/desy-skills/pull/50).

- «Tipos de referencia» → bitmap: la rejilla madre no se infiere de los píxeles
  ni se anota como excepción en el plan; la zona de contenido (`<main>`) casi
  siempre se organiza con la madre, y en una página con reparto (formulario,
  ficha, listado, home) se exige la canónica aunque la referencia «parezca de
  una columna» o el contenido ocupe el ancho visible. La excepción es una página
  de texto sin reparto.
- «Paso 3», fila 1: la tabla lleva siempre la fila de la rejilla madre en una
  página con reparto; si no hay rejilla, es bloqueante. Una columna en móvil es
  `col-span-2` en el hijo. Las anidadas no son la madre, no se aplanan ni se les
  borran sus `col-span-*`. La rejilla no se anota como excepción.
- «Paso 3», fila 2: `lg:w-3/4` deja de ofrecerse como equivalente a la madre.
- «Paso 6»: el cierre autónomo exige tabla sin bloqueantes; ninguna excepción
  declarada sustituye a un bloqueante.
- `desy-preflight-check`: el testigo de `design-match` deja de aceptar «0
  bloqueantes o una excepción declarada»; una excepción declara un paso que no
  se pudo hacer, nunca un bloqueante.

### Medida (2026-12-01)

Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, `--skills-local` sobre
la rama, `--n 3 --tope 3`, árbol `b3427548…`. Dos corridas de 3 entregas:

| Corrida | Ejecución | Grade | Rejilla madre | `fidelidad-gap` | Otros fallos |
|---|---|---|---|---|---|
| D | 100 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| D | 101 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| D | 102 | INACEPTABLE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | `labels-visibles` |
| E | 103 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| E | 104 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| E | 105 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |

**6 de 6 entregas** con la madre canónica y `fidelidad-gap` verde. Las seis
invocan `design-match`. La 102 suspende `labels-visibles` (a11y, otro eje) pero
la rejilla está y `fidelidad-gap` pasa.

Las rejillas anidadas del patrón quedan intactas: la 103 usa
`grid grid-cols-2 lg:grid-cols-4 gap-x-base` con hijos `col-span-2 lg:col-span-1`,
y la 105 `grid grid-cols-2 gap-x-base` con los mismos `col-span-*`. La 102
escribe dos rejillas canónicas (intro y campos) en vez de una sola madre;
`fidelidad-gap` mide la primera y pasa. Son observaciones fuera de este check,
se dejan escritas para la agenda.

### Cierre (2026-12-01)

Medida hecha sobre el árbol `b3427548…` (commit `093e2f5`): 6 de 6.
[PR #50](https://github.com/minilama2222/desy-skills/pull/50) mergeado en
`e8f7d05`; `pin.json` y `vendor/desy-skills` bumpeados a ese commit. El árbol del
pin vuelve a dar `b3427548…`, el mismo que se midió: la medida de la rama es la
del pin y no se repite la corrida. Cerrado.
