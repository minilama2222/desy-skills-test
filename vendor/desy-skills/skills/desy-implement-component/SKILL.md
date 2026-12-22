---
name: desy-implement-component
description: "Implementa cualquier componente DESY con el macro de su librería, sea botón, tabla, acordeón u otro. SIEMPRE un componente suelto, nunca una página entera."
---

# desy-implement-component

Genera código copy-pasteable para un componente DESY concreto en la librería adecuada, con los parámetros que pida el equipo, garantizando accesibilidad WCAG 2.2 AA.

## Regla fundamental (lee esto antes de implementar)

> **Confirma primero que hay un proyecto DESY debajo: el starter clonado (`desy-html-starter`, `desy-angular-starter`, `desy-ionic`) o, como mínimo, `node_modules/<librería>` instalado. Si hay librería, este skill aplica: sigue adelante. Si no la hay, no apliques este skill — primero `desy-scaffold-project` para clonar el starter y dejarlo listo.**

Razón: este skill trabaja **dentro** de un proyecto DESY (sobre la estructura de directorios, los macros de la librería, las convenciones de build del starter). Implementar componentes sin un starter DESY como base produce HTML/TSX/Angular que NO se compila con la toolchain oficial, NO usa los macros reales, y genera un output inconsistente con cualquier proyecto DESY real.

**Antes de aplicar estilos visuales (colores, espaciado, tipografía), consulta también `desy-styles-reference`** para conocer los tokens del proyecto (`bg-primary-base`, `p-base`, `c-h1`, etc.) y evitar inventar utility classes con valores por defecto de Tailwind. La combinación de macros (este skill) + tokens (`desy-styles-reference`) es lo que produce un output visualmente fiel al gold.

Si te piden "hazme una página X" y no estás en un starter DESY:
1. Aplica primero `desy-scaffold-project` (clonar el starter adecuado, `npm install`)
2. Verifica que `node_modules/<librería>` existe y que `npm run build` produce un `dist/`
3. **Ahora** aplica este skill para generar el componente o página dentro de ese proyecto
4. El output final debe ser el `dist/` compilado, no HTML suelto

## Cuándo usarla
- **Triggers:** *"implementa el botón X"*, *"genera el código del componente Y"*, *"necesito un input con autocomplete X"*, *"tabla con paginación"*, *"modal de confirmación"*, *"macro `componentButton`"*, *"`componentInput` con variante primary"*.
- **Cargar:** tras `desy-scaffold-project` + `desy-choose-page-template`. En paralelo con `desy-implement-pattern`.
- **NO usar para:** secciones de página completas (→ `desy-implement-pattern`), estructura de maquetación (→ `desy-implement-layout-patterns`), reconocer desde imagen (→ `desy-component-recognizer`), elegir librería/plantilla (→ `desy-choose-library` + `desy-choose-page-template`), proyecto sin starter (→ `desy-scaffold-project`).

## Posición en el workflow DESY
Paso **3** de la secuencia de `desy-preflight-check` — en paralelo con `desy-implement-pattern` y `desy-implement-layout-patterns`, antes de `desy-design-match`.

## Errores típicos que evita
- ❌ **Implementar sin starter DESY clonado**: HTML estático con clases DESY en proyecto vacío no se compila, no usa macros reales — es "imitación", no uso de la librería.
- ❌ **Inventar nombres de props**: validar siempre contra `params.<X>.yaml` o `_examples.X.njk`.
- ❌ **Utility classes Tailwind en tipografía** (`text-3xl font-semibold` en vez de `c-h1`): el sistema tiene clases semánticas dedicadas.
- ❌ **Sin FormGroup reactivo** en desy-angular (`<form novalidate>` no basta — `controlContainer` queda null).
- ❌ **Inputs sin `w-full`** dentro de grid: los componentes atómicos DESY NO llevan `w-full` por defecto.
- ❌ **Macros compuestos con params directos**: `componentInputGroup`, `componentCheckboxes`, `componentRadios`, `componentFieldset`, `componentTableAdvanced` esperan `items: []` con sub-ítems, no params directos.
- ❌ **HTML estático en vez de Nunjucks + macros**: el output de desy-html debe ser `.njk` que se compila con Vite.
- ❌ **Saltarse atributos ARIA** "porque el ejemplo ya los trae" — los ejemplos oficiales los incluyen.

## Siguiente paso obligatorio

Escribir el código no termina la página. Antes de darla por entregada:

1. **`desy-design-match`** — si hay referencia visual, la última vuelta sobre la
   página ya implementada. Sin ella no sabes si lo que has escrito se parece a lo
   que te pidieron.
2. **`desy-validate-accessibility`** — el checklist WCAG 2.2 AA sobre el HTML
   final. **Es la fuente del checklist**; este skill no lo repite.

Las dos son invocaciones, no recordatorios: leer el nombre no las ejecuta. Una
entrega con el build en verde pero sin estas dos no está terminada; decirlo es
parte del trabajo.

Otros caminos: si va dentro de un patrón grande, `desy-implement-pattern`; si necesitas estructura, `desy-implement-layout-patterns`; si dudas del token, `desy-styles-reference`.

Si target es Angular: `desy-angular-translator`.

## Inputs que necesitas

1. **Componente** (nombre exacto o descripción visual).
2. **Librería** (desy-html / desy-angular / desy-ionic).
3. **Parámetros clave:** texto, variante, estado, icono, enlace/acción; en
   formularios, `name`, `id`, label asociado y validación.
4. **Contexto:** ¿está dentro de un formulario? ¿necesita `preventDoubleClick`?
   ¿es parte de un patrón conocido (acciones de tabla → `desy-implement-pattern`)?

Si falta un dato, pregúntalo; no lo inventes.

## Tipografía: la fuente es `desy-styles-reference`

Para tipografía usa las clases semánticas (`c-h1`…`c-h4`, `c-paragraph-base`,
`c-paragraph-lg`, `c-paragraph-sm`), nunca `text-*` / `font-*` / `leading-*` de
Tailwind. El catálogo, las combinaciones y las reglas (una sola `c-h1` por
página, el `lg:` del párrafo lead, `c-paragraph-lead` no existe) están en
**`desy-styles-reference` → «Tipografía»**. No las copies aquí: si cambian, la
fuente es ese skill.

## Plantillas: la fuente es `desy-choose-page-template`

Este skill implementa **dentro** de una plantilla; no elige la plantilla. Si la
tarea es una página completa, primero `desy-scaffold-project` y
`desy-choose-page-template` (10 plantillas base + 6 spinners, cómo extender y
qué bloque tocar). Aquí solo se montan los componentes en el `contentBlock`.

## Macros compuestos (input-group, fieldset, checkboxes, radios, table-advanced)

Varios macros de desy-html son **compuestos**: esperan un array `items: []` con
sub-ítems, no parámetros directos. Si pasas params de un input atómico
(`{id, name, type, label}`), el macro no renderiza nada o renderiza un shell
vacío.

**Regla general:** si el macro termina en `-group`, `-list`, o tiene un sufijo
que sugiere composición (`input-group`, `checkboxes`, `radios`, `fieldset`,
`table-advanced`), probablemente espera `items: []` o estructura anidada.

### `componentInputGroup` — el más usado

Espera `items: []`. La llamada mínima correcta:

```njk
{{ componentInputGroup({
  "id": "direccion-via",
  "namePrefix": "direccion",
  "fieldset": { "legend": { "text": "Dirección" } },
  "items": [
    { "name": "tipo-via", "label": { "text": "Tipo de vía" }, "isSelect": true,
      "selectItems": [{ "value": "calle", "text": "Calle", "selected": true }] },
    { "name": "via", "label": { "text": "Vía" }, "type": "text",
      "autocomplete": "address-line1", "required": true, "classes": "w-full lg:flex-1" }
  ]
}) }}
```

- `id` — id del grupo (no del input individual); `namePrefix` — prefijo de los
  `name` de cada item (`namePrefix + '-' + item.name`).
- `fieldset.legend.text` — legend que envuelve; `fieldset.legend.attributes.class`
  para esconderlo con `sr-only` si es decorativo.
- `items` — array de inputs/selects: `name`, `label.text`, `type`,
  `autocomplete`, `required`, `isSelect`, `selectItems`, `classes`.
- La lista completa está en `params.input-group.yaml`; las variantes, en
  `_examples.input-group.njk`.

### `componentCheckboxes` / `componentRadios` — similar a input-group

```njk
{{ componentCheckboxes({
  "idPrefix": "privacidad",
  "name": "acepta-privacidad",
  "fieldset": {
    "legend": { "text": "Política de privacidad y protección de datos", "classes": "sr-only" }
  },
  "items": [
    {
      "value": "si",
      "text": "Acepto la política de privacidad"
    }
  ]
}) }}
```

### `componentFieldset` — agrupa elementos con un legend

```njk
{{ componentFieldset({
  "id": "direccion-group",
  "legend": { "text": "Datos de dirección" },
  "classes": "mb-base"
}) }}
```

### `componentTableAdvanced` — tabla con sub-componentes

```njk
{{ componentTableAdvanced({
  "caption": "Lista de expedientes",
  "idPrefix": "expedientes",
  "firstCellIsHeader": true,
  "hasCheckboxes": true,
  "head": [
    { "text": "Asunto", "orderBy": "none", "hasFilter": true },
    { "text": "Registro", "orderBy": "none" }
  ],
  "rows": [...],  // array de filas
  "wrapper": { "classes": "max-w-full overflow-x-auto" }
}) }}

{# La paginación NO va dentro de la tabla: es su propio macro. #}
{{ componentPagination({
  "id": "expedientes-paginacion",
  "hasSelect": true,
  "totalItems": 64,
  "itemsPerPage": 10,
  "items": [{ "value": "1", "text": "1", "selected": true }],
  "hasPrevious": false,   // «Anterior» deshabilitado: no hay página previa
  "previousText": "Anterior",
  "nextText": "Siguiente"
}) }}
```

- `wrapper.classes` es el que hace que la tabla haga scroll **dentro de su caja**
  en móvil (`max-w-full overflow-x-auto`) sin que desborde la página. Sin
  `wrapper`, el macro pinta la tabla suelta.
- `hasCheckboxes` añade la columna de casillas; `firstCellIsHeader` convierte la
  primera celda de cada fila en `<th scope="row">`; `hasFilter` añade el filtro
  dentro de la celda de cabecera.
- `idPrefix` es el que da id a las casillas de cada fila; `componentTableAdvanced`
  **no** tiene un `id` propio (no está en el yaml ni lo lee el template).
- En paginación, `hasPrevious`/`hasNext` **deshabilitan**; `showPrevious`/
  `showNext` **ocultan**; `hasFirst`/`hasLast` y `showFirst`/`showLast` hacen lo
  mismo con primera/última.
- El ejemplo es un **subconjunto**: la lista completa está en
  `params.table-advanced.yaml` y `params.pagination.yaml`.

### Macros con `caller` (solo `desy-html`)

`componentCard`, `componentModal`, `componentDialog`, `componentDropdown`,
`componentDetails`, `componentAlert`, `componentItem`, `componentMediaObject`,
`componentFieldset` y `componentTooltip` reciben el contenido como **bloque
Nunjucks** (`caller`), no como un parámetro de texto. Se usan con `call`:

```njk
{% call componentCard({
  "classes": "h-full",
  "containerClasses": "p-base border border-neutral-base rounded-sm"
}) %}
  <h3 class="c-h3"><a href="#" class="c-link">Título</a></h3>
  <div class="prose max-w-none"><p>Texto.</p></div>
{% endcall %}
```

`caller` es el **slot** del macro: el macro decide dónde va el contenido; tú
pasas un bloque que puede contener HTML y otras llamadas a macros. No es un
dato: no lo pases como `title` o `text`. Algunos `_examples` lo pasan como
string pre-renderizado (`{% set contenido %}…{% endset %}` + `caller:
contenido`); eso vale si el contenido ya está montado, pero para anidar usa el
bloque.

Si necesitas una variante con nombre, **envuelve** el macro y pasa el bloque:

```njk
{% macro componentCardTramite(params) %}
  {% call componentCard({
    "classes": "h-full",
    "containerClasses": "flex flex-col p-base bg-neutral-light"
  }) %}
    <h3 class="c-h3"><a href="{{ params.href }}" class="c-link">{{ params.title }}</a></h3>
    <div class="prose max-w-none"><p>{{ params.text }}</p></div>
  {% endcall %}
{% endmacro %}
```

**No copies el HTML del macro.** Si escribes el `<article>`, el `<section>` o el
`<div class="c-…">` que el macro ya genera, estás reescribiendo el componente:
pierdes sus parámetros, sus clases y sus actualizaciones. El wrapper solo
aporta datos y contenido; el macro aporta la estructura.

Para el resto de macros con `caller` en `desy-html`, el patrón es el mismo:
mira el `_examples.<componente>.njk` de la librería y envuelve, no copies.

**Esto es de `desy-html` (Nunjucks).** En `desy-angular` no hay `caller`: el
contenido se pasa con proyección (`<ng-content>`) o con inputs/`ng-template`
según el componente. No traduzcas `{% call %}` a Angular; para Ionic, la API de
la librería.

### componentAccordionHistory — historial/seguimiento

Cuándo usarlo: timeline de fases de un trámite o historial de estados.

Macro y parámetros: `componentAccordionHistory`; `idPrefix` (obligatorio),
`headingLevel`, `allowToggle`, `allowMultiple`, `showControl`, `heading`
(`text`/`html`, `id`, `classes`), `classes`, `attributes` e `items[]` con
`id`, `headerText`/`headerHtml`, `text`/`html`, `status`
(`past`/`current`/`pending`/`muted`/`currentmuted`, por defecto `past`), `open`,
`disabled`, `show`/`hide` (`text`/`html`, `classes`), `classes` y `attributes`.
Punteros: `node_modules/desy-html/src/templates/components/accordion-history/params.accordion-history.yaml`
y `_examples.accordion-history.njk`. El catálogo de
`desy-component-recognizer` es visual: no sustituye esta ficha de
implementación.

Ejemplo mínimo (7 fases, `allowMultiple: true` y una fase `open: true`):

```njk
{% from "components/accordion-history/_macro.accordion-history.njk" import componentAccordionHistory %}

{{ componentAccordionHistory({
  "idPrefix": "seguimiento",
  "allowMultiple": true,
  "classes": "border-t border-b border-neutral-base",
  "items": [
    { "headerHtml": "<span class='font-bold'>Fase de inicio</span> <span class='block text-sm font-normal'>18 junio 2022</span>", "html": "<p>Solicitud registrada.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Requiere subsanación</span> <span class='block text-sm font-normal'>15 diciembre 2022</span>", "html": "<p>Documentación pendiente.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Subsanación recibida</span> <span class='block text-sm font-normal'>15 diciembre 2022</span>", "html": "<p>Documentación completa.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Fase de tramitación</span> <span class='block text-sm font-normal'>16 diciembre 2022</span>", "html": "<p>En revisión.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Fase de finalización</span> <span class='block text-sm font-normal'>16 diciembre 2022</span>", "html": "<p>Resolución emitida.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Fase de ejecución</span> <span class='block text-sm font-normal'>16 diciembre 2022</span>", "html": "<p>Pendiente de notificación.</p>", "status": "past" },
    { "headerHtml": "<span class='font-bold'>Notificación</span> <span class='block text-sm font-normal'>17 diciembre 2022</span>", "html": "<p>Trámite finalizado.</p>", "status": "current", "open": true }
  ]
}) }}
```

Bugs conocidos del macro (no prometas que la librería los haya corregido):

- Si hay varios ítems con `open: true` al inicio, solo se abre el último.
- Con `allowToggle: true` y un ítem abierto al inicio, el texto
  «Mostrar/Ocultar» se queda en «Ocultar» y no vuelve a «Mostrar» al cerrar.

Geometría del timeline: el macro usa clases Tailwind crudas para la línea y los
puntos (`-my-px`, `-top-px`, `-left-5`, `-left-6`, `h-6`, `top-6`, `top-5`,
`w-3 h-3`, `border-2`…); son de la librería, no las reescribas desde la página.
El espaciador interno del contenido puede requerir una clase cruda como `mt-6`
para paridad al píxel; si se usa, es una excepción justificada por el gold, no
un token inventado.

### Macros atómicos (siguen el patrón directo)

- `componentButton` — `{text, classes, href, type, disabled, ...}`
- `componentInput` — `{id, name, type, label, autocomplete, ...}` (un input individual)
- `componentSelect` — `{id, name, label, items: [{value, text}]}`
- `componentLink` — **NO EXISTE como macro** — usa `<a class="c-link" href="...">...</a>` **solo para enlaces dentro de texto o en listas de enlaces**. Las acciones de página («Volver», «Cancelar», «Saltar», «Ver más») no son enlaces: son `componentButton` con `"classes": "c-button--transparent"` (y `href` si navegan).
- `componentPill` — `{text, classes, type, href, ...}`
- `componentCard` — **usa el macro de la librería** con `caller` (y `super`/`sub`/`left`/`right`); no crees un macro nuevo que reescriba el `<article>`. Para envolverlo, ver «Macros con `caller` (solo `desy-html`)». Ver `_examples.card.njk` (`withButton` es la card con botón al pie). Si la card tiene un botón o más de un enlace, no uses `c-link--full` ni `hover:bg-neutral-light`: el título es `c-link` normal (ver `desy-implement-layout-patterns` → «Cards grid (misma altura)»). Si el botón tiene texto genérico («Leer más», «Ver más», «Más» o similar), apunta al título con `aria-labelledby` o `aria-describedby` (ver `desy-validate-accessibility` → «Botones»). En `desy-html`, si el botón navega, es `componentButton` con `href` (renderiza un `<a class="c-button">`, no un `c-link`); en `desy-angular`/`desy-ionic` puede ser un `<button>` con router, sin `href`. El icono de card va a 36 px en escritorio (`w-6 h-6 lg:w-9 lg:h-9`); ver `desy-styles-reference` → «Iconografía».

### Enlaces externos (flecha diagonal)

`desy-html` **no trae** un icono de enlace externo. La documentación de DESY usa
esta flecha diagonal dentro del `<a>`, después del texto:

```njk
<a href="#" class="c-link" title="Se abre en ventana nueva" target="_blank">enlace en ventana nueva<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" height="0.8em" width="0.8em" class="inline-block mx-xs no-underline align-baseline" aria-hidden="true" focusable="false" role="presentation"><g><path fill="currentcolor" fill-rule="evenodd" d="M7.428571428571428 0.5714285714285714c-0.6311885714285713 0 -1.1428571428571428 0.5116742857142856 -1.1428571428571428 1.1428571428571428 0 0.6311771428571428 0.5116685714285714 1.1428571428571428 1.1428571428571428 1.1428571428571428h4.098057142857143L0.9061634285714285 13.477599999999999c-0.4463131428571428 0.4462857142857143 -0.4463131428571428 1.1699428571428572 0 1.6162285714285711 0.4463165714285714 0.4462857142857143 1.1699279999999999 0.4462857142857143 1.616248 0L13.142857142857142 4.473382857142857V8.571428571428571c0 0.6311771428571428 0.5116571428571428 1.1428571428571428 1.1428571428571428 1.1428571428571428s1.1428571428571428 -0.51168 1.1428571428571428 -1.1428571428571428v-6.857142857142857c0 -0.6311828571428572 -0.5116571428571428 -1.1428571428571428 -1.1428571428571428 -1.1428571428571428h-6.857142857142857Z" clip-rule="evenodd" stroke-width="1"></path></g></svg></a>
```

- El SVG va **dentro del `<a>`**, después del texto, con `aria-hidden="true"`,
  `focusable="false"` y `role="presentation"`: es decorativo; el texto y el
  `title` ya dicen que se abre en ventana nueva.
- `0.8em`, `viewBox="0 0 16 16"`, `fill="currentcolor"`,
  `fill-rule/clip-rule="evenodd"`. No cambies el `path`.
- Clases del SVG: `inline-block mx-xs no-underline align-baseline`. El
  `no-underline` evita el subrayado suelto; `mx-xs` (0.25rem) separa del texto.
- No uses un icono de caja, ni `role="img"`, ni un `stroke` dibujado a mano.
- Si el enlace no es externo (no abre ventana nueva), no lleva el icono.

### Tamaños: cada componente con su propia clase

| Componente | sm | base | lg |
|---|---|---|---|
| `componentButton` | `c-button--sm` | (sin clase) | `c-button--lg` |
| `componentDropdown` | `c-dropdown--sm` | (sin clase) | `c-dropdown--lg` |
| `componentMenubar` (cada item) | `c-menubar__button--sm` | (sin clase) | `c-menubar__button--lg` |
| `componentCheckboxes` / `componentRadios` | `c-checkboxes--sm` / `c-radios--sm` | (sin clase) | — |

- Alturas aproximadas: `sm` ~30 px (`px-2 py-1 text-sm`), base ~42 px (`px-3 py-2`), `lg` ~54 px (`px-4 py-3 text-lg`).
- El tamaño se aplica con la clase **del componente**: `c-button--sm` sobre un `c-dropdown` no lo achica y se queda con altura base.
- Acciones de página: tamaño base. Barras de acciones de tabla y acciones dentro de cards: `sm` (`c-menubar__button--sm`, `c-dropdown c-dropdown--secondary c-dropdown--sm`).
- Antes de poner `--sm` o `--lg`, compara la altura del control con la de sus vecinos en la referencia: si miden lo mismo, tienen el mismo tamaño.

## Ancho de inputs, selects y textareas en grid (patrón w-full)

Los componentes atómicos de DESY (`componentInput`, `componentSelect`,
`componentTextarea`) **NO llevan `w-full` por defecto**. Dentro de una grid hay
que aplicar la clase explícitamente; si no, el input se queda con su ancho
intrínseco y rompe el layout.

### Los 4 patrones de ancho

| Componente | Mobile | Desktop | Cómo aplicarlo | Cuándo usarlo |
|---|---|---|---|---|
| Input normal | `w-full` | `w-full` | `classes: "w-full"` | Inputs variables (nombre, apellidos, dirección, observaciones) |
| Select | intrínseco | `lg:w-full` | `classes: "lg:w-full"` | Selects (en mobile respeta ancho del navegador) |
| Campo corto con control responsive | `w-44` (o el ancho) | `lg:w-full` | `classes: "w-44 lg:w-full"` | Código postal, importes, edad, fechas cortas |
| Campo muy fijo (NIF, NIE) | intrínseco | intrínseco | `attributes.size: "19"` | NIF, NIE, teléfono corto |

**Por qué 4 patrones y no uno:** cada componente de DESY tiene un comportamiento
de ancho distinto por defecto. Aplicar `w-full` a un NIF descoloca el formulario;
aplicar `size` a un campo variable lo corta. Cada patrón resuelve un caso.

### Valores típicos para `attributes.size` (campos muy fijos)

Para un campo de longitud fija, `attributes.size` es más limpio que `w-44`:
NIF/NIE `19`, teléfono `12`, CP `8`, importe `10`, edad `3`. Si el campo es corto
pero variable, `w-44 lg:w-full` da control responsive.

### Anti-patterns

- ❌ Aplicar `w-full` a un campo que debería tener longitud fija (lo ensancha inútilmente)
- ❌ Aplicar `attributes.size` a un campo variable (lo corta siempre)
- ❌ No aplicar NADA (deja el ancho intrínseco que rompe la grid)
- ❌ Mezclar `w-full` y `attributes.size` en el mismo input (confunde los dos mecanismos)
- ❌ Poner el ancho de columna (`lg:w-2/5`, `lg:w-1/5`) en el `c-form-group`. En una página el reparto lo hace `col-span-*` sobre la rejilla madre (`desy-implement-layout-patterns`) y el input lleva su propio ancho.

### Referencia

El reparto horizontal de la página lo hace `col-span-*` sobre la rejilla madre
(`desy-implement-layout-patterns`); aquí solo se decide el ancho del input. No
pongas `lg:w-2/5`/`lg:w-1/5` en el `c-form-group`.

## Workflow

### Paso 1: Encuentra el macro y su carpeta

La fuente es `node_modules/desy-html/src/templates/components/<X>/` (o el
equivalente de la librería). La doc oficial sigue el patrón
`https://desy.aragon.es/componente-<nombre>-codigo.html.md` para HTML y
`https://desy.aragon.es/angular-md/demo-<nombre>.md` para Angular; el catálogo
completo está en `https://desy.aragon.es/componentes.html.md`.

```bash
ls node_modules/desy-html/src/templates/components/
ls node_modules/desy-html/src/templates/components/<X>/
```

El nombre del macro se deriva de la carpeta en kebab-case a PascalCase con
prefijo `component`: `menu-horizontal` → `componentMenuHorizontal`,
`accordion-history` → `componentAccordionHistory`, `description-list` →
`componentDescriptionList`. Si la carpeta existe, el macro existe: lee su
`params.<X>.yaml` y su `_examples.<X>.njk` antes de escribir.

**Cómo abrirla.** `node_modules` está ignorado por los globs del agente: un
`glob` sobre `node_modules/...` puede devolver «No files found» aunque la
carpeta exista. No es un macro ausente. Ábrela con `read` sobre la carpeta
(`node_modules/desy-html/src/templates/components/<X>/`) o con `ls`/`cat` en
bash. Los `src/templates/components/test-component*` del starter son andamiaje
de prueba, no la librería: no los copies como modelo.

### Paso 2: Lee el yaml y los ejemplos

`params.<X>.yaml` es la **lista completa de parámetros**; `_examples.<X>.njk`
son un **subconjunto** (las variantes que alguien documentó). Abre el yaml antes
de cerrar: un parámetro que la captura muestra y el ejemplo no enseña se queda
en su valor por defecto y la página no coincide.

```bash
ls node_modules/desy-html/src/templates/components/
cat node_modules/desy-html/src/templates/components/table-advanced/params.table-advanced.yaml
cat node_modules/desy-html/src/templates/components/table-advanced/_examples.table-advanced.njk
```

Si no puedes usar `cat`, `read` sobre la carpeta y luego sobre
`params.<X>.yaml` y `_examples.<X>.njk`. El `glob` no es la vía para
`node_modules`.

### Paso 3: Adapta los parámetros

Copia el ejemplo y sustituye los parámetros con los del equipo. Mantén:
- Las clases CSS oficiales (utility classes de Tailwind en desy-html, components en desy-angular)
- Los atributos ARIA del ejemplo (son obligatorios para accesibilidad)
- La estructura semántica del HTML (no sustituir `<button>` por `<div>`)
- **Listas de contenido:** no hay macro; usa `<ul class="c-ul">` / `<ol class="c-ol">` con `<li>` nativos. Para separadores entre ítems, `divide-y divide-neutral-base`. La tabla y la regla viven en `desy-styles-reference` → «Listas».

**Barrido de parámetros (no lo saltes).** Para cada macro que uses, abre su
`params.<X>.yaml` y recorre la lista. Cada parámetro está **o pasado en la
llamada, o dejado en su valor por defecto a sabiendas**. Si la captura muestra un
estado (deshabilitado, seleccionado), un contenedor (scroll, ancho) o una pieza
(filtro, casilla, caption), ese parámetro se pasa. El ejemplo de este skill es un
subconjunto; la lista es el yaml. Cerrar sin haber abierto el yaml del macro es
cerrar a ciegas.

### Paso 4: Valida accesibilidad (CRÍTICO)

Invoca **`desy-validate-accessibility`**: su checklist WCAG 2.2 AA es la fuente.
Si algo falla, corrige antes de devolver el código. Este skill no repite el
checklist para no tener dos versiones que deriven.

### Paso 5: Genera el snippet final

Devuelve el código en un bloque con el lenguaje correcto (`html`, `typescript`,
`angular`, `ionic`). Indica también:
- Archivo donde va (ruta en el proyecto)
- Props de TypeScript si es Angular/Ionic
- Dependencias a importar
- Notas de uso (restricciones, combinaciones)

## Cómo elegir el componente y la variante

El nombre del macro y su carpeta están en
`node_modules/desy-html/src/templates/components/`; la lista completa de
parámetros, en `params.<X>.yaml`; las variantes documentadas, en
`_examples.<X>.njk`. Para la doc oficial: `componente-<nombre>-codigo.html.md`
(HTML) o `angular-md/demo-<nombre>.md` (Angular); el catálogo completo, en
`https://desy.aragon.es/componentes.html.md`.

### Componentes con trampa (no los improvises)

- `accordion-history` — timeline de fases; `status`
  (`past`/`current`/`pending`/`muted`/`currentmuted`), `allowMultiple`, `open`;
  tiene bugs documentados y geometría propia (ver la ficha de arriba y
  `params.accordion-history.yaml` / `_examples.accordion-history.njk`).
- `breadcrumbs` — `items[{text, href}]`; el último elemento suele ir sin `href`
  (texto actual) y el macro le añade `aria-current`; también admite
  `collapseOnMobile`, `inlineOnMobile`, `inlineOnDesktop` y `hasBackButton`.
- `character-count` — `name`, `id`, `maxlength`, `label`, `rows` y el resto de
  opciones de `textarea`; pinta el contador y el texto de ayuda.
- `description-list` — `items[{term: {text|html}, definition: {text|html}}]`;
  término y definición son objetos, no strings sueltos.
- `menu-horizontal` — `items[{text|html, href, active}]`; usa
  `c-menu-horizontal--tabs-mobile` para pestañas con iconos en móvil.
- `footer` (`componentFooter`) — `meta`, `description`, `logo`, `navigation`,
  `classes`; `meta.html` y la `description` por defecto se suman (ver
  `desy-choose-page-template` → «Personalizar el footer de `componentFooter`»).
- `header` (`componentHeader`) — `homepageUrl`, `mobileTitle`, `subnav`,
  `navigation`, `customNavigationHtml`, `dropdown`, `offcanvas`; los logos
  salen de `branding` si existe.
- `nav` (`componentNav`) — `idPrefix`, `items`, `hasNav`, `classes`,
  `attributes`; `items[]` admite `active`, `disabled` y `divider`.

Para el resto de componentes: `ls` + leer su yaml y sus ejemplos; no hace falta
una ficha en el skill.

### Notas de decisión

- **Migas de pan:** son navegación jerárquica. Un texto que solo presenta la
  sección (por ejemplo, «Paso 1 de 3» antes del `h1`) es un párrafo o un
  subtítulo, no una miga: no uses `componentBreadcrumbs` para texto que no
  navega.
- **Pestañas (tabs):** el panel del componente trae `p-base border mt-base`. Si
  el gold muestra una línea continua sin caja alrededor del contenido, quita el
  borde lateral e inferior del panel (`border-x-0 border-b-0`); no inventes una
  clase propia para eso.
- **Footer:** si el gold no muestra una financiación concreta, usa la variante
  por defecto (**FEDER**): el componente sin `logo.type` cae en FEDER. No
  deduzcas `plurifondo` de los logos de la captura; elige la variante solo si la
  referencia la identifica sin ambigüedad.

## Esqueleto mínimo

```njk
{% from "components/button/_macro.button.njk" import componentButton %}

{{ componentButton({
  "text": "Enviar",
  "type": "submit",
  "classes": "c-button--primary"
}) }}
```

El import y la carpeta salen de
`node_modules/desy-html/src/templates/components/<X>/`; las variantes, de
`_examples.<X>.njk`. No hay un ejemplo largo por componente: el yaml y los
ejemplos oficiales son la fuente.

## Gotchas

- **El output NO es HTML estático, es Nunjucks que se compila con Vite.** En el **starter stock** las páginas que compila el build viven en `src/<pagina>.html`: su `processNunjucksFiles` hace `glob('*.html', { cwd: 'src' })` y escribe `dist/<pagina>.html`. La ruta `src/templates/pages/*.njk` es la de proyectos derivados que personalizan su `vite.config.js`; no es la del starter oficial. Si el proyecto no es el starter stock, comprueba su `vite.config.js` antes de elegir la ruta. Los componentes se invocan como **macros** (`{% from "components/<x>/_macro.<x>.njk" import componentX %}` + `{{ componentX({...params}) }}`). El HTML final que ve el navegador es el resultado de `npm run build`. Si el agente genera HTML estático con clases DESY, **NO es el flujo correcto** — está imitando, no usando la librería.
- **Si te piden una PÁGINA COMPLETA (no un componente suelto), primero clona el starter o trabaja dentro de uno.** Pasos: (1) `git clone https://bitbucket.org/sdaragon/desy-html-starter.git` a un dir temporal, (2) `npm install`, (3) generar la página en `src/<pagina>.html` (starter stock; en proyectos derivados, la ruta que compile su `vite.config.js`), (4) `npm run build`, (5) comprobar `test -f dist/<pagina>.html` y servir el `dist/`. La elección de plantilla es de `desy-choose-page-template`.
- **Build verde falso en versiones anteriores del starter.** En versiones anteriores del starter, el `processNunjucksFiles` del `vite.config.js` capturaba los errores de render Nunjucks con un `console.error` (`Error processing file <fichero>: …`) y no fallaba el build: terminaba con «✅ Custom build completed» y exit 0. El starter actual ya hace fallar `npm run build` con exit distinto de 0 (`Error processing Nunjucks file(s): …`). En cualquier caso, no te fíes solo del «✅»: después de `npm run build`, comprueba que existe `dist/<pagina>.html` (`test -f dist/<pagina>.html`) y busca `Error processing file` en la salida. Si aparece, corrige el error de Nunjucks y vuelve a compilar.
- **Rutas relativas al cambiar de carpeta.** Si una página pasa de `dist/templates/pages/` a `dist/`, reescribe las rutas relativas: `../../images/` → `images/` y `../../files/` → `files/`.
- **El CSS que recibe el navegador es CSS compilado del proyecto, no de la librería.** Tailwind 4 escanea el proyecto y solo incluye las clases USADAS. Si el agente inventa una clase que no se usa en Nunjucks, no aparecerá en el CSS compilado y la página se verá rota. Paths inventados que NO debes usar: `/assets/css/main.css`, `/assets/img/logo-X.svg`. Paths reales: `src/css/styles.css`, `public/images/<archivo>`, inline SVG para logos.
- **En Angular/Ionic, importar el componente.** Olvidar el import en `imports: []` es el error más común.
- **En desy-html, usar `params.classes` del macro Nunjucks, no escribir `class="..."` en el HTML directamente.**
- **No mezclar librerías.** Un proyecto no debería tener desy-html y desy-angular al mismo tiempo para el mismo componente.
- **El `autocomplete` no es opcional.** Es accesibilidad: el navegador autocompleta, el usuario no tiene que recordar. Usar `autocomplete="email"`, `autocomplete="tel"`, `autocomplete="postal-code"`, etc.
- **Las acciones destructivas SIEMPRE piden confirmación modal.** No usar toast ni notificación — el usuario debe confirmar conscientemente.

## Related

- **Skill: `desy-choose-library`** — paso anterior, qué librería usar
- **Skill: `desy-scaffold-project`** — paso siguiente, setup del proyecto
- **Catálogo completo:** `https://desy.aragon.es/componentes.html`
- **Patrones:** `https://desy.aragon.es/patrones.html`
- **Versiones:** `https://desy.aragon.es/desarrollo-versiones.html` (qué versión de desy-html corresponde a cada versión de desy-angular)
- **Mapa del ecosistema DESY:** [`/docs/ecosystem-map.md`](../../docs/ecosystem-map.md) (en este repo)
- **Accesibilidad WCAG 2.2:** `https://www.w3.org/TR/WCAG22/`
- **W3C ARIA Authoring Practices:** `https://www.w3.org/WAI/ARIA/apg/`
