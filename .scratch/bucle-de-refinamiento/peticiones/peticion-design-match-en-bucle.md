# Que `desy-design-match` diga que es un bucle: se invoca varias veces y la última vuelta es la que cuenta

**Fichero destino:** `skills/desy-design-match/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, guard
`encadenado-canonico`, Ejecuciones 3, 15 y 19 (y la 8 del árbol anterior) del
árbol local.

**Estado:** mergeada (PR #42, commit `cbfb630`) y pin bumpeado; **no PASA sostenido** (enc 4/6, ver §8).

---

## 1. El cambio, en una frase

Que `desy-design-match` diga que **es un bucle y no un paso**: se puede invocar
desde que hay referencia (la primera vuelta sirve para leer el mockup, antes de
escribir código) y se invoca otra vez tras cada tanda de cambios; **la última
vuelta, sobre la página ya implementada, es la que cuenta** para el encadenado.
Hoy el skill solo se anuncia como verificación posterior, así que el agente que
necesita leer la referencia lo invoca pronto y no vuelve.

## 2. Por qué (evidencia)

El guard `encadenado-canonico` exige, en orden, `preflight-check →
choose-page-template → implement-* → design-match → validate-accessibility`. De
las 24 Ejecuciones del Caso, 8 fallan, y **el modo dominante es invocar
`design-match` antes de implementar**:

| # | Flujo observado (inicio / fin) | Grade | Modo |
|---|---|---|---|
| 3 | `preflight → design-match → component-recognizer → choose-page-template → …` | INACEPTABLE | `design-match` antes de `choose-page-template` |
| 15 | `preflight → design-match → choose-page-template → …` | INACEPTABLE | igual |
| 19 | `preflight → design-match → choose-page-template → … → validate` | INACEPTABLE | igual |
| 8 (árbol ant.) | `… → design-match` en el puesto 2 | INACEPTABLE | igual |

4 de las 8 caídas son este modo. El caso **simétrico** es la Ejecución 18:
`… → implement-layout-patterns → design-match → implement-pattern →
styles-reference → implement-component → validate`. El guard avanza con codicia
y el primer `implement-*` ya satisface ese paso, así que **pasa** —pero la
página que se entrega cambió después de medirse: tampoco la validó.

```
check:      encadenado-canonico
evidencia:  flujoObservado con `design-match` en el puesto 2
esperado:   `design-match` después de implementar y antes de la última validación
```

**Por qué el agente va pronto al skill.** `desy-design-match` es el único sitio
del sistema que enseña a **leer** un mockup: «Tipos de referencia — imagen
bitmap», «Gramática visual → clases», «Medidas canónicas». `desy-component-recognizer`
identifica componentes, no mide espacios (lo dice él: «el skill no genera código,
solo identifica»). Y sin embargo `design-match` solo se anuncia como
«afina… antes de darla por terminada» y su «Cargar» fija «tras
`desy-implement-*`». El conocimiento de lectura vive en un skill que dice
«cárgame después». El agente va a buscarlo antes porque lo necesita entonces; no
vuelve porque nadie le ha dicho que hay un segundo momento.

**Por qué «bucle» y no «dos momentos».** La primera versión de esta petición
hablaba de dos momentos fijos. Es falso: con un Gold-bitmap, invocar el skill al
principio es legítimo y útil. Lo que el skill no dice es que **se invoca varias
veces** y que **la última es la que cuenta**. «Dos» era una forma de forzar la
vuelta final; «bucle» describe lo que el skill hace de verdad.

Esto es distinto de la petición descartada
[`peticion-validar-la-version-final.md`](peticion-validar-la-version-final.md):
aquella añadía una regla de QA («si cambias, revalida») que el SUT leyó y no
obedeció (1 EXCELENTE de 4). Ésta no añade una regla nueva: **nombra dos momentos
que ya existen en el contenido del skill y faltan en su anuncio y su posición**.

## 3. La sección que lo causa

`desy-design-match`, «Cuándo usarla» (la línea *Cargar*) y «Posición en el
workflow DESY»:

> - **Cargar:** siempre que haya imagen de referencia, tras `desy-implement-*` y
>   antes de `desy-validate-accessibility`, **aunque la página parezca bien**. La
>   invoca `desy-preflight-check` como paso 4 de su secuencia.
>
> ## Posición en el workflow DESY
> Paso **4** de la secuencia de `desy-preflight-check` — después de
> `desy-implement-*`, antes de `desy-validate-accessibility`.

El contenido del skill (gramática visual, medidas canónicas) ya es de **lectura**;
lo que no dice es que ese contenido se usa **antes** de implementar.

## 4. Restricciones

- **No se cambia el orden canónico ni el Check `encadenado-canonico`**: el guard
  ya acepta invocaciones repetidas (es una subsecuencia), así que una primera
  invocación de lectura **no rompe** el guard. No hay que tocar el harness.
- **La condición de parada es objetiva**, no «el modelo cree que está bien»: la
  tabla de discrepancias no puede tener bloqueantes (≥ 4 px). «Está
  suficientemente bien» es ya un anti-patrón del propio skill.
- **No se toca el Caso** (`prompt.md`, `checks.json`, `rubric.md`): esto no es una
  regla nueva, es el anuncio de dos momentos que el skill ya contiene.
- **No se duplica la tabla de medidas**: se referencia la sección que ya existe.
- **No se convierte en «invoca `design-match` siempre»** para páginas sin imagen:
  el momento 1 solo aplica si hay referencia.
- El trigger de `desy-validate-accessibility` («al terminar de maquetar») no se
  toca: el problema no es cuándo valida, es que `design-match` no vuelve.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills> --n 3 --tope 4`
- [ ] **PASA sostenido**: dos corridas consecutivas PASA, con
      `encadenado-canonico` verde en todas las entregas.
- [ ] Sin regresión en `implement-layout-patterns/fieldset-grid-acciones` ni en
      `validate-accessibility/checklist-sin-servidor`.
- [ ] Se mide **junto** con el arreglo de las 5 columnas
      ([petición de las rejillas anidadas](peticion-5-columnas-en-rejillas-anidadas.md)),
      porque comparten rama y Caso.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-design-match` (es el fichero que cambia)
- `desy-preflight-check` (si hay que tocar la tabla de la secuencia; a decidir)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

<Qué cambió, en qué rama/PR, y con qué comando lo validó.>

## 8. Declaración de cierre (la rellena el agente que aplica)

Medido el 29/11/2026 sobre la rama `skill/reticula-y-dos-momentos` (`d391d76`),
6 entregas con página:

| | |
|---|---|
| `encadenado-canonico` | **4/6** (padre `baa7b32`: 1/4; «dos momentos» `f065fd2`: 3/6) |
| `fidelidad-gap` | 5/6 |
| regresión `fieldset-grid-acciones` | `EXCELENTE` ×2 |

Nadie invocó `design-match` dos veces en la tanda: la mejora es de **colocación**
(4 de 6 lo pusieron después de implementar). Las dos rojas son los modos de
siempre —leer y no volver (34) y la inversión `validate → design-match` (38)—.

**No se declara PASA sostenido**: el criterio era el encadenado verde en todas las
entregas. El PR #42 se mergeó (`cbfb630`) con el 4/6 declarado y el pin se bumpeó
a ese commit el 2026-11-29; el issue 42 sigue abierto.
