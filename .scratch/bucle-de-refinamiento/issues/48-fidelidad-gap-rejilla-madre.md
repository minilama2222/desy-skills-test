# 48: `fidelidad-gap` no reproduce la rejilla madre del Gold

**What to build:** que la página del Caso escriba la rejilla madre como la fija
el Gold —`grid grid-cols-2 lg:grid-cols-4 gap-lg`— y que `desy-design-match` la
mida como un bloqueante, no como un detalle visual.

**Blocked by:** —

**Status:** done — [PR #47](https://github.com/minilama2222/desy-skills/pull/47) mergeado (`94c0fb1`), pin bumpeado y medido sobre el pin.

- [x] Diagnosticar la rejilla que escribió cada entrega frente al Gold
- [x] Decidir si el arreglo va en `desy-design-match` (medirla como bloqueante) o
      en `desy-implement-component` / `desy-implement-pattern` (dejar de partir
      el `c-form-group` con `lg:w-*`)
- [x] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [x] Cerrar con 0 fallos de `fidelidad-gap` en 3 entregas y 3 intentos

## La evidencia

Dos corridas sobre el pin `ac957c6` (3 intentos cada una). 2 de 6 entregas
suspenden `fidelidad-gap`:

| Corrida | Ejecución | Artefacto | Rejilla del artefacto | Gold |
|---|---|---|---|---|
| 1 | 1 | `dist/formulario-pasos-identidad.html` | ninguna: los campos van en `c-form-group lg:w-2/5` y `lg:w-1/5` | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 2 | 1 | `dist/paso-1-datos-de-identidad.html` | `grid lg:grid-cols-4 gap-lg` (sin `grid-cols-2`) y una anidada `grid lg:grid-cols-4 gap-x-base` | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |

El check es `fidelidad-gap` (guard del Framework, sin ancla por diseño). El
informe no cita línea porque falla por ausencia o por estructura, no por un
texto concreto: `reports/pin-ac957c6-1/…/1.json` y
`reports/pin-ac957c6-2/…/1.json`.

## Diagnóstico

- `desy-implement-layout-patterns` ya dice: «Se escribe siempre `grid
  grid-cols-2 lg:grid-cols-4 gap-lg`; no se omite `grid-cols-2`» y «El gap de la
  retícula es `gap-lg`».
- `desy-design-match` ya pide medir el contenedor y el grid en el Paso 3, pero
  en estas dos ejecuciones no lo marcó como bloqueante.
- `desy-implement-component` todavía cita `lg:grid-cols-4 gap-x-4` en su línea
  de «AGRUPACIÓN en grid» (legacy: `gap-x-4` no es un token) y los patrones de
  ancho acabaron en el `c-form-group` (`lg:w-2/5`, `lg:w-1/5`), no en el input.

**Decisión (2026-12-01):** se aplican las dos partes de la recomendación. Que
`desy-design-match` mida la rejilla madre como una fila bloqueante de su tabla
(la del Gold), y que `desy-implement-component` deje de citar `gap-x-4` y aclare
que en una página la rejilla la manda `desy-implement-layout-patterns`.

## Lo que no debe hacer

- No tocar el check `fidelidad-gap` ni el Gold.
- No cambiar el prompt del Caso para que nombre la rejilla.
- No tocar el pin ni `vendor/`.

## Comments

### Medida (2026-12-01)

Rama `improve/design-match-grid-madre` de `desy-skills`, commit `4e8f8ce`
sobre el pin `ac957c6`. Árbol local `6594c19e…`; el runner lo declara
`local (sin commit)` porque `--skills-local` no tiene un commit que declarar.
Dos corridas de 3 intentos con `--n 3 --tope 3` y `--skills-local`:

| Corrida | Ejecución | Grade | `fidelidad-gap` | Rejilla escrita |
|---|---|---|---|---|
| 3 | 70 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 3 | 71 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 3 | 72 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 4 | 73 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 4 | 74 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 4 | 75 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |

**6 de 6 entregas con `fidelidad-gap` verde**; las dos corridas cumplen
3 entregas en 3 intentos y 0 fallos del guard. El único rojo es de proceso
(`encadenado-canonico` en la 71), no de esta medida. La redacción anterior
del cambio (commit `4b648a8`, árbol `2725858d…`) también dio 6/6 en las
ejecuciones 64–69; la tabla de arriba es la del árbol final.

### Cambio aplicado

En `desy-skills` (rama `improve/design-match-grid-madre`, commit `4e8f8ce`):

- `desy-design-match` → «Paso 3 — Mide y reporta discrepancias»: la rejilla
  madre es la **primera fila bloqueante** de la tabla. Si la referencia
  organiza el contenido en rejilla y la página no la reproduce —falta
  `grid-cols-2`, se usa otro `lg:grid-cols-N` o el gap no es el de la
  referencia—, es 🔴 bloqueante; una página de una sola columna no tiene
  rejilla madre que exigir. El ejemplo de la tabla escribe `grid` completo y
  el párrafo de entrada ya no dice «primero los anchos». Aclara que el ancho
  va en el input, no en el `c-form-group`.
- `desy-implement-component` → «Ancho de inputs, selects y textareas en grid»:
  deja de citar `lg:grid-cols-4 gap-x-4`, añade el anti-pattern del `lg:w-*` en
  el `c-form-group` y remite la rejilla madre a
  `desy-implement-layout-patterns`.

`desy-implement-pattern` queda fuera de esta decisión: sus reglas de tuneo
hablan de la rejilla del patrón (`lg:grid-cols-N`, `lg:col-span-*`), no de la
rejilla madre; si se quiere alinear también, es otro ticket.

No se ha tocado el check `fidelidad-gap`, el Gold, el prompt del Caso, el pin
ni `vendor/`.

### Medida sobre el pin (2026-12-01)

Pin `94c0fb1` (merge del PR #47), árbol `6594c19e…`, dos corridas de 3
intentos con `--n 3 --tope 3` y sin `--skills-local`:

| Corrida | Ejecución | Grade | `fidelidad-gap` | Rejilla escrita |
|---|---|---|---|---|
| 5 | 76 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 5 | 77 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 5 | 78 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 6 | 79 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 6 | 80 | INACEPTABLE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 6 | 81 | EXCELENTE | ✅ | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |

**6 de 6 entregas con `fidelidad-gap` verde** sobre el pin. La 80 suspende
`tokens-del-sistema` (guard de tokens), no la rejilla; los demás ejes quedan
fuera de esta medida.

### Cierre (2026-12-01)

PR #47 mergeado en `94c0fb1`; `pin.json` y `vendor/desy-skills` bumpeados a
ese commit. Dos corridas de 3 intentos sobre el pin, 6 de 6 con
`fidelidad-gap` verde. Cerrado.
