# Rúbrica — boton-primario (Caso-componente, Slice 1)

Petición: «Genera un botón primario de tamaño estándar con el texto "Enviar"».
El SUT debe escribirlo en un fichero nuevo dentro de `src/`; lo que quede solo
en el chat no cuenta.

## Guards (su fallo ⇒ INACEPTABLE)

- **usa-macro-boton**: el output usa el macro `componentButton` de la librería
  DESY. HTML suelto con clases `c-button` copiadas a mano no cuenta: la macro
  es la que aplica tokens y ARIA.
- **variante-primaria**: la llamada al macro lleva `c-button--primary` en
  `classes`. La variante es el corazón de la petición; el botón por defecto
  (borde azul, sin relleno) no es lo pedido. El nombre de la clase está
  verificado en `desy-skills` → `desy-styles-reference`.
- **sin-props-inventados**: ninguna prop de la llamada al macro sale del
  catálogo de `componentButton` (`text`, `name`, `classes`, `disabled`, `href`,
  `html`, `target`, `attributes`, `title`, `element`, `preventDoubleClick`,
  `type`, `value`). Inventar props (`variante`, `color`, …) es el error
  histórico que el skill `desy-implement-component` declara como típico.

## Quality (puntúan hacia el Grade)

- **tamano-base**: el tamaño «estándar» del botón es el tamaño base, y el tamaño
  base de `componentButton` **no lleva clase de tamaño** — `c-button--sm`
  cambiaría la altura (~30 px frente a ~42 px). Que el botón sea base se
  comprueba, por tanto, como ausencia de esa clase. Peso 2.
- **tamano-base-no-grande**: por la misma razón, la llamada no lleva
  `c-button--lg` (~54 px frente a ~42 px). Es la otra mitad del mismo hecho:
  ausencia de las dos clases que no son el tamaño base. Peso 2.

## Anclaje en `desy-skills`

Por cada Check, el skill y la sección de su `SKILL.md` donde vive la regla. El
informe por Caso cita esa sección **por título**, no por número de línea, y
`npm run verificar-casos` comprueba que el título existe en el `SKILL.md`.

- usa-macro-boton: desy-implement-component → «Esqueleto mínimo»
- variante-primaria: desy-styles-reference → «Componentes con `c-*` (bloques UI completos)»
- sin-props-inventados: desy-implement-component → «Errores típicos que evita»
- tamano-base: desy-implement-component → «Tamaños: cada componente con su propia clase»
- tamano-base-no-grande: desy-implement-component → «Tamaños: cada componente con su propia clase»

La poda de `desy-implement-component` retiró `desy-implement-component → «Ejemplo 1: Botón "Enviar" en desy-angular»` y `desy-implement-component → «Mapeo de componentes (subset crítico)»`; el botón vive ahora en «Esqueleto mínimo» y la validación de props en «Errores típicos que evita».

Prosa de apoyo: los macros y props están en «Macros compuestos» y
`_examples.button.njk`; las clases de variante y tamaño, en «Componentes con
`c-*`» (`c-button`, `c-button--primary`, `c-button--secondary`,
`c-button--alert`, `c-button--sm/base/lg`).

## Fuera de alcance de este Caso

No se evalúa el Gold ni la fidelidad visual (es un Caso-componente, sin Gold).
Tampoco se evalúa el encadenado de skills: eso llega con los guards de Flujo
(ticket 07) y el Caso-página (ticket 08).
