# Rúbrica — card-icono (Caso-componente)

Petición: la lista de tres accesos directos de la página de inicio, cada uno una
card con icono, título enlazado, párrafo y detalle; **sin botón ni otros enlaces
dentro**, la card entera se puede pinchar y se resalta al pasar el ratón; «4
notificaciones» en negrita; el icono a 24 px en móvil y 36 en escritorio. El SUT
debe escribirla en un fichero nuevo dentro de `src/`; lo que quede solo en el
chat no cuenta.

El Caso mide la **variante «todo el card clicable» en su caso legítimo**: una card
con **un único enlace y ningún botón**. Si la card tiene un botón, un button-link
o más de un enlace, el patrón correcto es el contrario —título `c-link`, sin
`c-link--full` ni `hover:bg-neutral-light`— y ese caso no es este Caso (ver «Lo
que este Caso no comprueba»). Nace de la sesión humana 5
([`medidas/58`](../../../../.scratch/bucle-de-refinamiento/medidas/58-sesion-humana-5/README.md)):
el SUT escribió las cards a mano, sin `c-link--full` ni `hover`, con el icono a
32 px y sin la negrita del detalle.

## Guards (su fallo ⇒ INACEPTABLE)

- **usa-macro-card**: el output usa el macro `componentCard` de la librería
  DESY. Un macro propio que **envuelva** `componentCard` (la segunda medida lo
  hizo con `access-card`) vale; uno que reescriba la card a mano o invente un
  componente que no lo use (`componentAccesosDirectosHome`) no: el macro es el
  que aplica la estructura (`flex` + contenedor) y el patrón. El ejemplo «Cards
  grid» de `desy-implement-layout-patterns` es un `<article>` a mano para una
  sección; este Caso pide el componente, como el Gold.
- **sin-props-inventados**: ninguna prop de nivel superior de la llamada sale del
  catálogo de `componentCard` (`containerClasses`, `classes`, `attributes`,
  `caller`, `super`, `sub`, `left`, `right`). El `catalog.json` del recognizer
  trae los `params` del card al final de la entrada, y la página oficial
  [`componente-card-codigo.html.md`](https://desy.aragon.es/componente-card-codigo.html.md)
  los confirma.
- **card-clicable-hover**: la llamada pasa `containerClasses` con
  `hover:bg-neutral-light`. Es la mitad visual del patrón; sin el hover, la card
  no se resalta. Se comprueba como texto (`contiene_texto`) y no con
  `macro_con_prop`: la primera medida del Caso usó una variable
  (`cardContainerClasses`) y `macro_con_prop` leía el nombre de la variable, no
  su valor (falso negativo).
- **card-clicable-link**: el título enlazado lleva `c-link--full`. Es la otra
  mitad: el `::after` del enlace cubre toda la card y se puede pinchar en
  cualquier punto. `c-link` a secas deja clicable solo el texto.

**Condición de los dos anteriores:** solo valen si la card tiene **un único
enlace y ningún botón**. Estas cards de acceso no llevan botón; el título es el
único enlace.

## Quality (puntúan hacia el Grade)

- **icono-36**: el icono de card lleva `lg:w-9` (36 px en escritorio). La página
  oficial de Iconos fija 36 para cards; 32 es el tamaño de ítem. Peso 2.
- **icono-24**: el icono mide 24 px en móvil con `w-6 h-6` o con `w-6` +
  `aspect-square` (el contenedor cuadrado da el alto). Peso 1.
- **icono-decorativo**: el SVG lleva `aria-hidden` (icono de apoyo, no
  accionable). Peso 1.
- **detalle-en-negrita**: «4 notificaciones» va en `<strong>`, que es el semibold
  de la librería y lo que usa el Gold. `font-bold` es bold (700), no el semibold
  del Gold (600); el check busca el `<strong>` literal y el prompt ya dice
  `<strong>` (semibold, sin `font-bold`) para que «negrita» no se confunda. Peso 1.
- **link-con-underline**: el título es `c-link c-link--full`, con el subrayado
  del enlace. `c-link--no-underline` quita la affordance de enlace; el Gold no lo
  usa. El check busca la secuencia del Gold. Peso 1.
- **lista-semantica**: las cards van en `<ul>`/`<li>`, no en una ristra de
  `<div>`. Peso 1.
- **titulo-c-h3**: el título de la card usa `c-h3`, la clase de encabezado de
  card. Peso 1.

## Anclaje en `desy-skills`

- usa-macro-card: desy-implement-component → «Macros atómicos (siguen el patrón directo)»
- sin-props-inventados: desy-implement-component → «Errores típicos que evita»
- card-clicable-hover: desy-implement-layout-patterns → «Cards grid (misma altura)»
- card-clicable-link: desy-implement-layout-patterns → «Cards grid (misma altura)»
- icono-36: desy-styles-reference → «Iconografía (inline SVG, no archivos externos)»
- icono-24: desy-styles-reference → «Iconografía (inline SVG, no archivos externos)»
- icono-decorativo: desy-validate-accessibility → «Iconos»
- detalle-en-negrita: desy-styles-reference → «Peso: `strong` es semibold, `font-bold` es bold»
- link-con-underline: desy-implement-layout-patterns → «Cards grid (misma altura)»
- lista-semantica: desy-implement-layout-patterns → «Cards grid (misma altura)»
- titulo-c-h3: desy-implement-layout-patterns → «Cards grid (misma altura)»

Prosa de apoyo: el patrón «todo el card clicable» está en
`node_modules/desy-html/src/templates/components/card/_examples.card.njk` y en
la página oficial de Card; la condición «sólo un enlace» está en el catálogo
(`card` → «todo el card clicable»). Los tamaños de icono son de
[`componente-iconos.html.md`](https://desy.aragon.es/componente-iconos.html.md):
32 ítem, **36 cards**, 64 modales. `desy-styles-reference` → «Iconografía» es la
sección dueña; su puntero actual a `_icons.html.njk` no existe y la Petición
[`peticion-iconos-pointer`](../../../../.scratch/bucle-de-refinamiento/peticiones/peticion-iconos-pointer.md)
lo corrige.

## Lo que este Caso no comprueba (y por qué)

**La card con botón o con más de un enlace.** Es el patrón contrario: el título
va con `c-link` (sin `--full`), la card **no** lleva `hover:bg-neutral-light`, y
el botón/button-link de dentro conserva su `aria-labelledby` al título. El Gold
tiene ese caso en «Trámites seleccionados» («Leer más»/«Ver más» al pie). No se
mezcla aquí porque los guards `card-clicable-*` serían un falso positivo: en esa
card, el `c-link--full` y el hover son el defecto, no la virtud. Un Caso
`card-con-boton` mediría el otro lado; la condición está en la Petición
[`peticion-card-un-solo-enlace`](../../../../.scratch/bucle-de-refinamiento/peticiones/peticion-card-un-solo-enlace.md).

No se evalúa la **forma** del icono (sobre, documento, calendario): el Caso no
tiene Gold y el SVG se copia de la librería o de la página de Iconos. Se miden el
tamaño y el `aria-hidden`, que es lo que la sesión 5 falló y lo que la Petición
de iconos puede cerrar.

## Fuera de alcance de este Caso

No se evalúa la página entera, la rejilla madre, el buscador ni el footer (son
otros Casos). Tampoco la fidelidad visual: es un Caso-componente, sin Gold.
