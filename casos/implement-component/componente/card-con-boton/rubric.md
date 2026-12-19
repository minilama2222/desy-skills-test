# Rúbrica — card-con-boton (Caso-componente)

Petición: una card de trámite con icono, título enlazado, párrafo y un botón
«Leer más» al pie. La card **no** es clicable entera: el título es un enlace
normal (`c-link`) y la acción es el botón. El botón anuncia «Leer más» + el
título. El icono es decorativo, 24 px en móvil y 36 en escritorio; la card ocupa
el alto de su celda.

El Caso mide el **lado contrario** de la condición de `c-link--full`: una card
con botón **no** lleva `c-link--full` ni `hover:bg-neutral-light`, y el botón
conserva su `aria-labelledby`. Nace de la sesión humana 5
([`medidas/58`](../../../../.scratch/bucle-de-refinamiento/medidas/58-sesion-humana-5/README.md))
y del apunte del mantenedor: si hay un botón o más de un enlace, el patrón «todo
el card clicable» no es correcto. El Caso hermano `card-icono` mide el lado del
enlace único.

## Guards (su fallo ⇒ INACEPTABLE)

- **usa-macro-card**: el output usa el macro `componentCard`. Una card HTML a
  mano o un macro propio que no lo envuelva no cuenta.
- **sin-props-inventados**: ninguna prop de nivel superior de `componentCard`
  sale del catálogo (`containerClasses`, `classes`, `attributes`, `caller`,
  `super`, `sub`, `left`, `right`).
- **card-sin-full**: el fuente **no** contiene `c-link--full`. El `::after` de
  ese enlace cubre toda la card y taparía el botón; la condición de
  `desy-implement-layout-patterns` lo prohíbe cuando hay botón.
- **card-sin-hover**: el fuente **no** contiene `hover:bg-neutral-light`. La card
  no se resalta entera; el hover es de la variante «todo el card clicable».

## Quality (puntúan hacia el Grade)

- **boton-componente**: el botón es `componentButton` (una acción, no un
  `c-link`). En `desy-html`, si navega, lleva `href` y el macro renderiza un
  `<a class="c-button">`; en `desy-angular`/`desy-ionic` puede ser un `<button>`
  con router, sin `href`. La variante —transparente, base o primaria— la decide
  la referencia; el Gold usa `c-button c-button--transparent`, pero no es
  obligatorio. Peso 2.
- **boton-contexto**: el botón referencia el título de la card con
  `aria-labelledby` (id del botón + id del título) o `aria-describedby` (id del
  título); las dos formas son válidas. El Gold de la sesión 5 usa
  `aria-labelledby="boton-1 titulo-1"`; el de `inicio-de-portal` usa
  `aria-describedby`. Peso 1.
- **icono-36**: `lg:w-9` (36 px en escritorio). Peso 2.
- **icono-24**: `w-6 h-6` (24 px en móvil). Peso 1.
- **icono-decorativo**: `aria-hidden` en el SVG de apoyo. Peso 1.
- **titulo-c-h3**: el título de la card usa `c-h3`. Peso 1.
- **card-h-full**: la card lleva `h-full` para igualar el alto de la celda. Peso 1.

## Anclaje en `desy-skills`

- usa-macro-card: desy-implement-component → «Macros atómicos (siguen el patrón directo)»
- sin-props-inventados: desy-implement-component → «Errores típicos que evita»
- card-sin-full: desy-implement-layout-patterns → «Cards grid (misma altura)»
- card-sin-hover: desy-implement-layout-patterns → «Cards grid (misma altura)»
- boton-componente: desy-implement-component → «Macros atómicos (siguen el patrón directo)»
- boton-contexto: desy-validate-accessibility → «Botones»
- icono-36: desy-styles-reference → «Iconografía (inline SVG, no archivos externos)»
- icono-24: desy-styles-reference → «Iconografía (inline SVG, no archivos externos)»
- icono-decorativo: desy-validate-accessibility → «Iconos»
- titulo-c-h3: desy-implement-layout-patterns → «Cards grid (misma altura)»
- card-h-full: desy-implement-layout-patterns → «Cards grid (misma altura)»

Prosa de apoyo: el Gold de «Trámites seleccionados» es el modelo: card con
icono, `h3.c-h3` con `c-link` normal, `prose`, y al pie
`c-button c-button--transparent` con `aria-labelledby` al título; la variante
del botón no es obligatoria. La condición está en
`desy-implement-layout-patterns` → «Cards grid (misma altura)» y en la línea de
`componentCard`; la regla 11 de `desy-component-recognizer` →
«Reglas críticas de matching» describe el Gold («Ver más →» es un botón
transparente, no un enlace), pero este Caso acepta cualquier variante de
`componentButton`.

## Lo que este Caso no comprueba (y por qué)

No evalúa la forma del icono (sobre, documento, calendario): el Caso no tiene
Gold y el SVG se copia de la librería o de la página de Iconos. Se miden el
tamaño y el `aria-hidden`.

No evalúa el lado del enlace único: eso es `card-icono`, donde `c-link--full` y
el hover sí son la variante correcta. Los dos Casos juntos cubren la condición.

## Fuera de alcance de este Caso

No se evalúa la página entera ni la fidelidad visual: es un Caso-componente, sin
Gold.
