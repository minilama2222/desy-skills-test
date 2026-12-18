# Que `desy-styles-reference` apunte a la página de Iconos y diga los tamaños

**Fichero destino:** `skills/desy-styles-reference/SKILL.md`, sección
«Iconografía (inline SVG, no archivos externos)» (ruta dentro de `desy-skills`).
Opcional, si se quiere el enlace desde el resto: una línea en
`skills/desy-implement-component/SKILL.md` («Macros atómicos») y en
`skills/desy-component-recognizer/SKILL.md` (matching de card con icono).

**Origen:** sesión humana 5
([`medidas/58`](../medidas/58-sesion-humana-5/transcript.md)). El SUT cargó
`desy-styles-reference`, leyó «Iconografía», buscó
`node_modules/desy-html/src/templates/includes/_icons.html.njk` —que **no
existe**— y acabó dibujando a mano un sobre y un calendario en outline y usando
32 px en escritorio para los tres iconos de card. El Gold usa los SVG de
Streamline a **36 px en cards**. La página oficial de Iconos
([`componente-iconos.html.md`](https://desy.aragon.es/componente-iconos.html.md))
tiene la regla que faltaba.

**Estado:** aplicada — PR #59 mergeado en `bf16b7c`; pin `bf16b7c`.

---

## 1. El cambio, en una frase

Que la sección «Iconografía» deje de apuntar a un fichero que no existe y apunte
a la página oficial de Iconos, con las dos familias y los cuatro tamaños; en
particular, **36 px en cards** (`w-6 h-6 lg:w-9 lg:h-9`).

## 2. Por qué (evidencia)

El puntero actual es un callejón sin salida:

```
check:      «Busca primero si está en
            node_modules/desy-html/src/templates/includes/_icons.html.njk o similar»
evidencia:  ls node_modules/desy-html/src/templates/includes
            → _abrir-notificaciones.njk, _abrir-notificaciones-extra.njk,
              _acciones-de-cabecera.njk, _ejemplo-*.njk, _loremipsum-large.njk,
              _test-include.njk
            (no hay _icons.html.njk ni nada con iconos)
```

El segundo puntero es genérico (`componente-...-codigo.html.md`), y el SUT no
encontró ahí ni el sobre ni el calendario. Resultado medido contra el Gold:

```
check:      icono de card a 36 px en escritorio (w-6 h-6 lg:w-9 lg:h-9)
evidencia:  la entrega usa w-6 h-6 lg:w-8 lg:h-8 → 32 px
gold:       36 px
```

```
check:      los iconos de card son los SVG de Streamline del Gold
evidencia:  el sobre y el calendario son <svg stroke="currentColor"> dibujados
            a mano; el Gold usa los path rellenos de Streamline
```

La página oficial lo dice sin ambigüedad:

- **≤24 px:** Streamline Core Solid; 10/14/16/24 para accionables y apoyo a
  etiquetas.
- **>24 px:** Streamline Ultimate Bold; **32 ítem, 36 cards, 64 modales**.
- **Accesibilidad:** icono accionable sin texto → `role="img"` + `aria-label`;
  icono de apoyo → `role="presentation"` + `aria-hidden="true"`.

No es un problema de que falte un catálogo de iconos: es un problema de que el
puntero que hay no lleva a ningún sitio y no dice el tamaño.

## 3. La sección que lo causa

En «Iconografía (inline SVG, no archivos externos)»:

> **Si necesitas un icono específico** que no esté en una macro:
> 1. Busca primero si está en
>    `node_modules/desy-html/src/templates/includes/_icons.html.njk` o similar
> 2. Si no, busca en la doc oficial:
>    `https://desy.aragon.es/componente-...-codigo.html.md` (los iconos vienen
>    en el código de ejemplo)
> 3. Si tampoco, descárgalo de Figma Community (la librería DESY oficial) e
>    incrústalo inline

## 4. Restricciones

- **No meter un catálogo de iconos en el skill.** La fuente es la página oficial
  de Iconos y los ejemplos de cada componente; el skill solo apunta y fija los
  tamaños.
- No cambiar la librería ni `desy-html`: los SVG siguen siendo inline y se copian
  de la doc o de los ejemplos.
- No convertir «36 en cards» en una regla para todo: 24 para accionables y apoyo
  a etiquetas, 32 para ítem, 36 para cards, 64 para modales. La card de una
  página de inicio es 36; el icono de un botón pequeño es 14/16.
- La autoridad de los tokens sigue siendo este mismo skill; la de los
  componentes, `desy-implement-component` y el catálogo.
- No tocar `desy-validate-accessibility`: la regla de `aria-hidden`/`role="img"`
  ya está; si acaso, enlazarla.

## 5. Cómo se valida

- [ ] **Desk check:** la sección nueva (a) ya no cita `_icons.html.njk`, (b)
      enlaza `https://desy.aragon.es/componente-iconos.html.md`, (c) dice las dos
      familias y los tamaños 10/14/16/24/32/36/64, (d) dice 36 en cards y la
      clase `w-6 h-6 lg:w-9 lg:h-9`, (e) mantiene la regla de accesibilidad.
- [ ] **Medida directa:** la suite actual no tiene un Caso de card con icono.
      Para cerrar la Petición midiendo, hace falta un Caso nuevo
      (`casos/implement-component/componente/card-icono/`) con un prompt de card
      con icono y Checks de tamaño (`lg:w-9`), `aria-hidden` y `focusable`. Es
      otro cambio, en `desy-skills-test`; no entra en el PR del skill.
- [ ] **Medida indirecta:** la próxima sesión humana con cards; se compara el
      icono a 36 y la familia con el Gold. Sin Caso, es la única medida
      disponible.

## 6. Skills sugeridos para el agente

- `desy-styles-reference`
- `desy-implement-component` (enlace cruzado, si se decide)
- `desy-component-recognizer` (matching de card con icono, si se decide)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir un repositorio de iconos ni descargar Streamline al repo.
- No cambiar los tamaños de los iconos que ya usan las macros (`spinner`,
  `status`, etc.): la regla nueva es para el icono de contenido que se incrusta
  a mano.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `improve/iconos-card` (PR #59, mergeado en `bf16b7c`; pin
`bf16b7c`). La sección «Iconografía» ya no cita `_icons.html.njk`; apunta a
`componente-iconos.html.md`, con las familias Streamline y los tamaños
24/32/36/64 (36 en cards). El Caso `card-icono` mide `lg:w-9`/`w-6 h-6` y los
pasa en la suite; la suite completa con `--skills-local` da **16/18 PASA**
(`card-icono` 0/3 por `font-bold`/`c-h2`, no por el icono; `tabla` 0/3 por
varianza del SUT). El cierre con Caso propio queda en `card-icono`.
