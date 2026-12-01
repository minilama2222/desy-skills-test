# 50: `fidelidad-gap` cae cuando `design-match` infiere la rejilla del bitmap

**What to build:** que `desy-design-match` no deduzca la **rejilla madre** de la
captura: en un bitmap la rejilla no se ve; se exige la canónica de
`desy-implement-layout-patterns` (`grid grid-cols-2 lg:grid-cols-4 gap-lg`) y su
ausencia es bloqueante aunque la referencia parezca de una columna. Una sola
columna en móvil se consigue con `col-span-2` en el hijo, no con `grid-cols-1`.
Las rejillas anidadas no son la madre: siguen el patrón del catálogo (p. ej.
`grid lg:grid-cols-5 gap-x-base`) y no se aplanan.

**Blocked by:** —

**Status:** ready-for-human
**Status depende de:** [PR #50](https://github.com/minilama2222/desy-skills/pull/50) pendiente de merge y `bump-pin`.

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

Decisión pendiente. Recomendación: que `desy-design-match` declare la rejilla
madre como excepción al bitmap —no se infiere de los píxeles; se exige la
canónica de layout— y que la fila no pueda cerrarse con «no hay rejilla» cuando
el Gold es un formulario de página.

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
lectura del bitmap. La primera medida de la rama destapó una segunda puerta: la
Ejecución 90 **vio** la rejilla que faltaba y la declaró «desviación no
bloqueante» («el formulario va a ancho completo»). El texto cierra las dos: la
rejilla no se infiere y no se declara; si falta, es bloqueante.

Petición:
[`peticion-rejilla-madre-bitmap.md`](../peticiones/peticion-rejilla-madre-bitmap.md).

### Cambio (2026-12-01)

Rama `improve/design-match-rejilla-bitmap` de `desy-skills`, commit `6905928`
sobre `0bc61cf`. [PR #50](https://github.com/minilama2222/desy-skills/pull/50).

- «Tipos de referencia» → bitmap: la rejilla madre no se infiere de los píxeles
  ni se declara como desviación; en página de formulario o ficha se exige la
  canónica, aunque la referencia «parezca de una columna» o el formulario ocupe
  el ancho visible. Que la página no sea el patrón completo no la exime.
- «Paso 3», fila 1: «que la referencia parezca de una columna» no cierra la
  fila; sólo una página de contenido sin reparto no tiene madre. Una columna en
  móvil es `col-span-2` en el hijo. Las anidadas no son la madre y no se aplanan.
  La rejilla no se anota como desviación declarada.
- «Paso 6»: el cierre autónomo exige tabla sin bloqueantes, y una desviación
  declarada no puede ser un bloqueante de la tabla.

### Medida (2026-12-01)

Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, `--skills-local` sobre
la rama, `--n 3 --tope 3`, árbol `2d7c83c1…`. Dos corridas de 3 entregas:

| Corrida | Ejecución | Grade | Rejilla madre | `fidelidad-gap` | Otros fallos |
|---|---|---|---|---|---|
| A | 91 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| A | 92 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| A | 93 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| B | 94 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |
| B | 95 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | `encadenado-canonico` |
| B | 96 | EXCELENTE | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | ✅ | — |

**6 de 6 entregas** con la madre canónica y `fidelidad-gap` verde. Las seis
invocan `design-match`. La 95 lo invoca antes de `preflight-check` y suspende
`encadenado-canonico`: eje distinto, fuera de este ticket.

Observación fuera de la medida: la 92 escribe dos rejillas canónicas (intro y
campos) en vez de una sola madre, y la 96 anida una segunda con las clases de la
madre. `fidelidad-gap` mide la primera y pasa; no son fallos de este check, se
dejan escritos para la agenda.

### Cierre (2026-12-01)

Medida hecha: 6 de 6. Falta el merge del
[PR #50](https://github.com/minilama2222/desy-skills/pull/50) y el `bump-pin` a
su commit; por eso el ticket queda `ready-for-human` con las casillas hechas.
