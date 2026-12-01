# 49: `tokens-del-sistema` suspende por un `mb-8` inventado

**What to build:** que la página no invente escala numérica de Tailwind —
`mb-8`— y que el cierre de `desy-design-match` haga el barrido de tokens antes
de dar la página por terminada.

**Blocked by:** —

**Status:** done — [PR #48](https://github.com/minilama2222/desy-skills/pull/48)
mergeado en `aa2d389` y pin bumpeado a ese commit; 6/6 entregas con
`tokens-del-sistema` verde en la medida de la rama.

- [x] Diagnosticar la clase ofensora y la sección que la permite
- [x] Decidir si el arreglo va en `desy-design-match` (barrido de tokens al
      cerrar), en `desy-styles-reference` (ejemplo explícito) o en
      `desy-validate-accessibility` (gate)
- [x] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [x] Cerrar con 0 fallos de `tokens-del-sistema` en 3 entregas y 3 intentos

## La evidencia

Corrida 1 sobre el pin `ac957c6`, Ejecución 2
(`reports/pin-ac957c6-1/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/2.json`):

- Artefacto: `dist/formulario-identidad.html`.
- Clase ofensora: `<fieldset class="mb-8">`.
- `mb-8` no aparece en el Gold; `utilidadesDelGold` no la exime y
  `esUtilityTailwindPorDefecto` la marca como escala numérica.
- El resto de la página pasó; el fallo es solo esa clase.

## Diagnóstico

- `desy-styles-reference` ya prohíbe la escala numérica (`p-4`, `gap-3`,
  `mb-3!`) y da la escala de tokens (1rem, 1.75rem…).
- `desy-design-match` ya dice «redondea al token, nunca al píxel» y prohíbe
  `pt-4`, `gap-1.5`, `mb-3!`, pero no ejecuta el grep de tokens al cerrar.
- `desy-preflight-check` tiene el grep en el checklist de salida, pero el flujo
  lo leyó al principio, no al final.
- El `mb-8` es un valor de 2rem que no existe en la escala; el token más cercano
  es `mb-lg` (1.75rem) o `mb-xl` (2.5rem).

Decisión: el arreglo va en `desy-design-match`. La sección que lo permitía era
su propia tabla de «Medidas canónicas»: la fila del h1 grande nombraba `mb-8`
(32 px) y la línea siguiente lo declaraba canónico. `mb-8` es la escala numérica
de Tailwind que usa el CSS interno de `.c-h0`/`.c-form-group`, no un token de
página; el modelo la copió a un `fieldset`.

## Lo que no debe hacer

- No tocar el check `tokens-del-sistema`.
- No cambiar el prompt del Caso.
- No tocar el pin ni `vendor/`.

## El cambio

Rama `improve/design-match-barrido-tokens` de `desy-skills`, commit `7d0bbb3`,
sobre `94c0fb1`. [PR #48](https://github.com/minilama2222/desy-skills/pull/48)
mergeado en `aa2d389`.

- La tabla de medidas ya no ofrece `mb-8` como margen escribible: el 32 px es
  interno de la macro y, si hace falta, se redondea a `mb-lg` (28) o `mb-xl`
  (40). El canónico de lo que escribe la página queda en {8, 16, 28} px.
- El Paso 6 añade el barrido de tokens antes de cerrar: el mismo grep de
  `desy-styles-reference` sobre el fuente, que tiene que salir vacío. Con una
  coincidencia no se da la página por terminada.
- El cierre autónomo pasa a exigir tabla sin bloqueantes + barrido vacío +
  `desy-validate-accessibility`.

## Medida sobre la rama (2026-12-01)

Caso `implement-pattern/patron-pagina-paso-1-nombre-nif` con
`--skills-local ../desy-skills-tokens --n 3 --tope 3`, árbol `3ee2e402…`, dos
corridas de 3 intentos:

| Corrida | Intento | Ejecución | Grade | `tokens-del-sistema` | Rejilla escrita | Otros fallos |
|---|---|---|---|---|---|---|
| 1 | 1 | 82 | INACEPTABLE | ✅ | ninguna (declara el Gold de una columna) | `fidelidad-escala-h1`, `fidelidad-gap` |
| 1 | 2 | 83 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | `encadenado-canonico` |
| 1 | 3 | 84 | INACEPTABLE | ✅ | ninguna (`lg:w-3/4`) | `fidelidad-gap` |
| 2 | 1 | 85 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | — |
| 2 | 2 | 86 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | — |
| 2 | 3 | 87 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | `encadenado-canonico` |

**6 de 6 entregas con `tokens-del-sistema` verde.** Ninguna escribe escala
numérica ni valores arbitrarios; el `mb-8` del `fieldset` desaparece (83 usa
`mt-base`; el resto no le pone margen). El modelo cargó el skill modificado y
ejecutó el barrido de tokens al cerrar en las seis entregas.

**Hallazgo colateral (fuera de este ticket):** 82 y 84 suspenden
`fidelidad-gap` porque no escriben la rejilla madre. 83 y 87 suspenden
`encadenado-canonico` (no invocan `validate-accessibility`) y 82
`fidelidad-escala-h1` (`c-h2`). Son ejes distintos: se dejan escritos para la
agenda y no se mezclan con el cierre de tokens.

## Cierre (2026-12-01)

PR #48 mergeado en `aa2d389` y `pin.json` + `vendor/desy-skills` bumpeados a
ese commit. La medida de la rama (6/6 `tokens-del-sistema` verde) es la del
mismo skill que ahora sirve el pin; no se repitió la corrida sobre el pin.
Cerrado.
