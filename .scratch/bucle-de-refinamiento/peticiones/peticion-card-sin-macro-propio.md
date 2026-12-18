# Que `componentCard` se use con `caller`, no con un macro propio

**Ficheros destino:** `skills/desy-implement-component/SKILL.md` (la línea de
`componentCard` en «Macros atómicos»). Opcional: la descripción del ejemplo
«con botón» en `desy-component-recognizer/assets/catalog.json`, si se quiere que
el catálogo diga lo mismo.

**Origen:** la medida del Caso `card-con-boton`
([`medidas/59`](../medidas/59-card-con-boton/README.md)). Las dos ejecuciones
suspendieron por `usa-macro-card`: cada una se inventó un macro
(`componentCardTramite`, `tramite-card`) que escribe la card a mano, en vez de
llamar a `componentCard`. Los guards de la condición (`card-sin-full`,
`card-sin-hover`) pasaron: el fallo no es `c-link--full`, es el macro.

**Estado:** aplicada — PR #60 mergeado en `f82e4a8`; incluida en el pin
`48e7a69`.

---

## 1. El cambio, en una frase

Que la línea de `componentCard` diga que **se usa el macro de la librería con
`caller`** (y `super`/`sub`/`left`/`right` cuando haga falta), que **no se crea
un macro nuevo que reescriba el `<article>`**, y que `_examples.card.njk` ya
trae `withButton` para la card con botón al pie.

## 2. Por qué (evidencia)

La línea actual es:

> `componentCard` — patrón propio (ver `_examples.card.njk`)

«Patrón propio» se puede leer como «hazte tu propio macro», y es lo que hizo el
SUT en las dos ejecuciones. Pero el macro de la librería ya cubre la variante:
el catálogo declara `caller` como bloque de contenido y `super`, `sub`, `left`,
`right` como áreas; y `_examples.card.njk` trae `withButton`, `withIconContent`
y `postContent`, que son título + párrafo + botón al pie.

La card que pide el Caso (icono, título `c-link`, párrafo y «Leer más»
`c-button--transparent`) se puede escribir así:

```njk
{% set contenido %}
  <svg ... class="w-6 h-6 lg:w-9 lg:h-9" aria-hidden="true">...</svg>
  <h3 id="titulo-1" class="c-h3"><a href="#" class="c-link">Pedir cita previa</a></h3>
  <div class="prose max-w-none"><p>...</p></div>
  {{ componentButton({
    "text": "Leer más",
    "classes": "c-button--transparent",
    "attributes": { "aria-labelledby": "boton-1 titulo-1" }
  }) }}
{% endset %}
{{ componentCard({
  "containerClasses": "h-full flex flex-col p-base bg-white border border-neutral-base rounded-sm",
  "caller": contenido
}) }}
```

No hace falta un macro nuevo. Si el equipo quiere una variante con nombre
(`componentCardTramite`), que **envuelva** `componentCard` y le pase el
`caller`; no que reescriba el `<article>` y pierda los parámetros de la
librería.

## 3. La sección que lo causa

En «Macros atómicos (siguen el patrón directo)»:

> - `componentCard` — patrón propio (ver `_examples.card.njk`)

## 4. Restricciones

- **No prohibir los macros de envoltura.** Un `componentCardTramite` que llame a
  `componentCard` es válido y pasa `usa-macro-card`; lo que se corrige es
  reescribir la card a mano.
- No cambiar la librería ni `desy-html`.
- No convertir la línea en un ejemplo largo: el detalle ya está en
  `_examples.card.njk`; el skill solo tiene que decir «usa el macro, no lo
  reescribas» y nombrar `caller`.
- No tocar el Caso `card-con-boton`: su guard `usa-macro-card` es correcto; el
  cambio es de prosa.
- Si tras el cambio el SUT sigue inventando el macro, el siguiente sospechoso es
  el prompt del Caso («escribe el componente en un fichero nuevo»), no el guard.

## 5. Cómo se valida

- [ ] **Desk check:** la línea de `componentCard` dice «usa `componentCard` con
      `caller`; no crees un macro que reescriba la card» y nombra `withButton`.
- [ ] **Medida del Caso:** `npm run run -- --skill implement-component --case
      card-con-boton --n 2` con el pin nuevo. Se espera que al menos una
      ejecución use `componentCard` (con o sin envoltura) y pase
      `usa-macro-card`; los guards de la condición deben seguir pasando.
- [ ] **No romper el hermano:** `card-icono` sigue pasando sus 5 guards.
- [ ] **Replay del grader:** las Ejecuciones guardadas no cambian de Grade.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-component-recognizer` (el catálogo ya declara `caller`; enlazarlo, no
  duplicarlo)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No relajar `usa-macro-card` ni añadir una excepción para macros propios.
- No cambiar el prompt de `card-con-boton` en esta Petición: primero la prosa.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada y mergeada: PR #60 (`f82e4a8`), pin `48e7a69`. Medida final con el
Caso `card-con-boton --n 2` contra el pin: **2/2 EXCELENTE**; las dos
ejecuciones envuelven `componentCard` y pasan `usa-macro-card`, `card-sin-full`,
`card-sin-hover`, `boton-transparente`, `boton-contexto`, iconos y `h-full`.
La ejecución 6 usa `aria-labelledby`; el Caso acepta también
`aria-describedby` desde `contiene_alguno`.

No se toca el Caso ni el prompt.
