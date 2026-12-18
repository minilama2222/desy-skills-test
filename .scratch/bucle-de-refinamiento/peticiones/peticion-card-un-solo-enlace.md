# Que las skills digan cuándo NO usar `c-link--full` en una card

**Ficheros destino:** `skills/desy-implement-layout-patterns/SKILL.md`
(«Cards grid (misma altura)») y `skills/desy-implement-component/SKILL.md`
(«Macros atómicos (siguen el patrón directo)», la línea de `componentCard`).
Opcional: una nota en `skills/desy-validate-accessibility/SKILL.md` sobre
interactivos anidados.

**Origen:** apunte del mantenedor al cerrar el Caso `card-icono` de la sesión
humana 5 ([`medidas/58`](../medidas/58-sesion-humana-5/README.md)): «si el card
tiene un botón, un button link o más de un enlace dentro, entonces no sería
correcto hacer un hover de todo el card ni usar el `.c-link--full`». El Gold lo
cumple: las cards de acceso (un solo enlace) usan `c-link c-link--full` +
`relative hover:bg-neutral-light`; las de «Trámites seleccionados» (con «Leer
más/Ver más») usan `c-link` normal, sin hover y sin `--full`.

**Estado:** aplicada (skill) — PR #59 mergeado en `bf16b7c`; pin `bf16b7c`. El Caso `card-con-boton` queda pendiente.

---

## 1. El cambio, en una frase

Que el ejemplo de «Cards grid» y la línea de `componentCard` digan la condición:
**`c-link--full` + `hover:bg-neutral-light` solo si la card tiene un único enlace
y ningún botón ni otro interactivo**; si hay un botón, un button-link o más de un
enlace, el título va con `c-link` y la card no lleva hover ni `--full`.

## 2. Por qué (evidencia)

El skill dice la mitad de la regla, la que se copia:

```
check:      una card con botón no usa c-link--full ni hover de card
evidencia:  «c-link c-link--full en el <a> del título para que TODO el card sea
            clickable (no solo el texto)»
            (desy-implement-layout-patterns → «Cards grid (misma altura)»)
gold:       «Trámites seleccionados»: <a class="c-link">Título item 1</a> +
            <a class="c-button c-button--transparent" aria-labelledby="boton-1 titulo-1">
            «Accesos directos»: <a class="c-link c-link--full">…</a>
```

La condición sí está en el catálogo del recognizer, pero no en el ejemplo que el
SUT copia:

```
card → «todo el card clicable»: «Recuerda que sólo debe haber un enlace en este
tipo de cards clicables.»
```

Y el ejemplo «Con icono» de la página oficial de Card tiene un botón «Más» y
**no** usa `c-link--full`; el ejemplo «Todo el card clicable» no tiene botón. Son
dos variantes, no una con un extra.

El fallo que evita es de interacción, no de estilo: si el `::after` del
`c-link--full` cubre la card y dentro hay un botón, el clic en la card y el clic
en el botón compiten; el botón puede quedar tapado o el foco/lector de pantalla
anuncia una card entera clicable con controles dentro.

## 3. Las secciones que lo causan

En «Cards grid (misma altura)»:

> * `c-link c-link--full` en el `<a>` del título para que TODO el card sea
>   clickable (no solo el texto).

En «Macros atómicos»:

> - `componentCard` — patrón propio (ver `_examples.card.njk`)

## 4. Restricciones

- **No prohibir `c-link--full`.** Sigue siendo la variante correcta para la card
  con un único enlace y sin botón; el Caso `card-icono` la mide.
- No cambiar la librería ni `desy-html`: la condición es de uso, no de CSS.
- No convertir la condición en «nunca uses `c-link--full` en una card»: sería el
  error contrario y rompería las cards de acceso.
- La autoridad del catálogo sigue siendo `desy-component-recognizer` (ya tiene la
  frase «sólo debe haber un enlace»); el cambio es llevar esa condición al
  ejemplo que se copia.
- No tocar el Caso `card-icono`: su prompt ya dice que no lleva botón; este
  cambio es para que el SUT no aplique el patrón a la card con botón.

## 5. Cómo se valida

- [ ] **Desk check:** «Cards grid» dice las dos variantes y la condición; la
      línea de `componentCard` enlaza a la sección o repite la condición; el
      ejemplo de un solo enlace sigue igual.
- [ ] **Medida del lado que ya existe:** el Caso `card-icono` (un solo enlace,
      sin botón) sigue pasando sus guards `card-clicable-*`.
- [ ] **Medida del otro lado:** un Caso nuevo `card-con-boton` (la card de
      «Trámites seleccionados»: icono + título `c-link` + «Leer más»
      `c-button--transparent` con `aria-labelledby`) con:
      - `usa-macro-card` y `sin-props-inventados`;
      - `card-sin-full`: el título **no** lleva `c-link--full`;
      - `card-sin-hover`: `containerClasses` **no** lleva
        `hover:bg-neutral-light`;
      - `boton-contexto`: el botón lleva `aria-labelledby` al título;
      - `icono-36` / `icono-24` / `icono-decorativo`.
      Las dos comprobaciones negativas necesitan un assert que hoy no existe
      (`no_contiene_texto` o `macro_sin_prop`); es un cambio en
      `desy-skills-test`, no en `desy-skills`, y va en el mismo cierre.
- [ ] **Medida indirecta:** la próxima sesión humana con cards mixtas (acceso +
      trámites) comprueba que el SUT distingue las dos.

## 6. Skills sugeridos para el agente

- `desy-implement-layout-patterns`
- `desy-implement-component`
- `desy-component-recognizer` (la condición ya está en el catálogo; enlazarla)
- `desy-validate-accessibility` (si se añade la nota de interactivos anidados)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No cambiar el Caso `card-icono` ni su prompt.
- No añadir un catálogo nuevo ni duplicar la frase del recognizer: enlazarla.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `improve/iconos-card` (PR #59, mergeado en `bf16b7c`; pin
`bf16b7c`). «Cards grid» y la línea de `componentCard` dicen la condición:
`c-link--full` + `hover:bg-neutral-light` solo con un único enlace y sin botón;
con botón o más de un enlace, `c-link` normal. El Caso `card-icono` (un solo
enlace) pasa sus 5 guards en la suite. El lado contrario ya tiene Caso:
[`card-con-boton`](../../../casos/implement-component/componente/card-con-boton/)
y medida en [`medidas/59`](../medidas/59-card-con-boton/README.md). Las dos
ejecuciones **respetan la condición** (los guards `card-sin-full` y
`card-sin-hover` pasan) y suspenden por `usa-macro-card`: cada una se inventa un
macro en vez de usar `componentCard`. El assert `no_contiene_texto` está en
`desy-skills-test`; el grader mide los hechos estructurales solo sobre código,
no sobre la prosa del README.
