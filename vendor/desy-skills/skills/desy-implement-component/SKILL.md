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
- ❌ **Inventar nombres de props**: validar siempre contra `angular-md/demo-X.md` o `_examples.X.njk`.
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
2. **`desy-validate-accessibility`** — el checklist sobre el HTML final.

Las dos son invocaciones, no recordatorios: leer el nombre no las ejecuta. Una
entrega con el build en verde pero sin estas dos no está terminada; decirlo es
parte del trabajo.

Otros caminos: si va dentro de un patrón grande, `desy-implement-pattern`; si necesitas estructura, `desy-implement-layout-patterns`; si dudas del token, `desy-styles-reference`.

Si target es Angular: `desy-angular-translator`.

## Inputs que necesitas pedir

Antes de generar código, confirma con el equipo:

1. **Componente** (nombre exacto o descripción visual)
2. **Librería** (desy-html / desy-angular / desy-ionic)
3. **Parámetros clave:**
   - Texto / label
   - Variante (primary, secondary, danger, etc.) si aplica
   - Estado (default, disabled, loading, active, error)
   - Atributos ARIA / accesibilidad (si hay requisitos especiales)
   - Icono (si lo lleva, qué icono Streamline)
   - Link o acción (href, routerLink, onClick)
   - Para formularios: name, id, label asociado, validación
4. **Contexto de uso:**
   - ¿Está dentro de un formulario?
   - ¿Necesita preventDoubleClick?
   - ¿Es parte de un patrón conocido? (ej: acciones de tabla → ver `patrones-acciones-tabla`)

## Clases tipográficas de DESY (usar SIEMPRE, nunca utility classes Tailwind)

**Regla fundamental:** para tipografía en un proyecto DESY, usa las **clases semánticas de la librería**, NUNCA utility classes Tailwind como `text-3xl font-semibold` o `text-base leading-normal`. Las clases de la librería encapsulan el tipo, peso, tamaño, interlineado y color que el sistema de diseño ha definido como coherentes con el resto del proyecto.

### Catálogo (verificado en `node_modules/desy-html/src/css/styles.css` y usado en plantillas oficiales)

| Elemento | Clase | Notas |
|---|---|---|
| Título principal de página | `c-h1` | Una sola por página (el H1 visible). En otras plantillas, los H2 visuales también llevan `c-h1` (la jerarquía visual no siempre coincide con la jerarquía DOM) |
| Subtítulo | `c-h2` | Para secciones de segundo nivel |
| Encabezado menor | `c-h3` | Para sub-secciones |
| Encabezado auxiliar | `c-h4` | Rara vez, para tarjetas o items |
| Párrafo estándar | `c-paragraph-base` | El default para `<p>` |
| Párrafo destacado (lead) | `c-paragraph-lg` | Para el introductorio bajo el H1. En formularios por pasos, `-mt-base c-paragraph-base lg:c-paragraph-lg` (base en móvil, lg en desktop). **No existe `c-paragraph-lead`** |
| Párrafo pequeño | `c-paragraph-sm` | Para notas, hints, metadatos |

### Combinaciones habituales (vistas en `src/plantilla-editar-con-cabecera-fija-y-sidebar-sticky.html`)

- `<h2 class="c-h1 c-anchor-scroll-edit">Sección</h2>` — H2 con estilo de H1 y ancla editable
- `<p class="c-paragraph-base mb-0">` — párrafo estándar sin margen inferior
- `<p class="c-paragraph-base">` — párrafo estándar con margen inferior

### Reglas prácticas

1. **Un H1 con `c-h1` por página** (o un H2 con `c-h1` si la jerarquía visual lo requiere)
2. **Párrafos siempre con `c-paragraph-base`**, o `c-paragraph-lg` si es intro (con `lg:` si solo crece en desktop: `-mt-base c-paragraph-base lg:c-paragraph-lg`). `c-paragraph-lead` no existe en `desy-html`.
3. **NO** usar `text-*`, `font-*`, `leading-*` para tipografía — son la antítesis del sistema de diseño
4. **Excepción:** spacing (`mb-base`, `mt-sm`) y color contextual (`text-primary-base` para acentos) sí se pueden aplicar como utility classes encima de las `c-*`

### Por qué importa (lección del benchmark 2026-06-07)

Un agente que produce tipografía con utility classes Tailwind produce un output que **se ve coherente técnicamente** (estructura, ARIA, macros) pero **roto visualmente** — el h1 se ve más pequeño que el del gold, los párrafos tienen interlineado distinto, los acentos cromáticos no aparecen. La comparativa semántica pasa (es "Aceptable"), pero la visual falla.

## Plantillas oficiales del starter (cuándo usar cada una)

El proyecto `desy-html-starter` incluye **16 plantillas oficiales** (10 base + 6 spinners) en `src/`. Son el **punto de partida correcto** para cualquier página nueva — partir de una plantilla garantiza estructura, navegación, header, footer y patrones consistentes con el resto del sistema.

### Plantillas base (10) — elige la que coincida con tu caso de uso

| Plantilla | Tamaño | Tipo de página | Cuándo usarla |
|---|---|---|---|
| `plantilla-con-header-advanced.html` | 1.3KB | **Portal público** con header de 3 bandas | Landing, home de portal, páginas de información pública con megamenú. Cabecera: header-advanced (3 bandas) |
| `plantilla-sin-loguear.html` | 1.3KB | **Pública minimalista** (sin sesión) | Login, acceso, error, página de aterrizaje sin navegación |
| `plantilla-logueado-con-titulo-de-app.html` | 1.3KB | **Webapp con sesión**, cabecera simple | Home de webapp, listado, página de inicio post-login |
| `plantilla-logueado-con-selector-de-app.html` | 1.3KB | **Webapp con selector de app** | Cuando el usuario puede cambiar entre aplicaciones del ecosistema |
| `plantilla-logueado-con-selector-de-app-y-subheader.html` | 1.4KB | **Webapp con selector + subheader** | Cuando hay navegación secundaria bajo la cabecera |
| `plantilla-logueado-con-selector-de-app-y-sidebar.html` | 8.7KB | **Webapp con sidebar lateral** | Listados con filtros en sidebar, navegación de secciones |
| `plantilla-logueado-con-cabecera-fija.html` | 1.4KB | **Webapp con cabecera fija al scroll** | Páginas largas donde la navegación debe estar siempre visible |
| `plantilla-logueado-con-cabecera-fija-headroom.html` | 1.5KB | **Webapp con cabecera inteligente** (aparece al scroll up) | Páginas muy largas, scroll denso |
| `plantilla-editar-con-cabecera-fija.html` | 1.5KB | **CRUD con cabecera fija** | Formularios de edición con guardado rápido |
| `plantilla-editar-con-cabecera-fija-y-sidebar-sticky.html` | 8.1KB | **CRUD con cabecera fija + sidebar sticky** | Edición de datos extensos, formularios largos con índice de secciones |

### Spinners (6) — variantes con `c-spinner` para indicar carga

| Plantilla | Tamaño | Descripción |
|---|---|---|
| `spinner-plantilla-sin-loguear.html` | 481B | Variante de `plantilla-sin-loguear` con spinner de carga |
| `spinner-plantilla-con-header-advanced.html` | 151B | Variante con header-advanced + spinner |
| `spinner-plantilla-logueado-con-titulo-de-app.html` | 145B | Variante con cabecera simple + spinner |
| `spinner-plantilla-logueado-con-cabecera-fija.html` | 159B | Variante con cabecera fija + spinner |
| `spinner-plantilla-logueado-con-selector-de-app-y-subheader.html` | 180B | Variante con selector + subheader + spinner |
| `spinner-plantilla-editar-con-cabecera-fija.html` | 253B | Variante de edición con cabecera fija + spinner |

### Cómo extender una plantilla

Para crear una nueva página a partir de una plantilla oficial:

1. **Lee la plantilla base** (`src/plantilla-X.html`) para entender su estructura: bloques, extends, includes
2. **Copia la plantilla** a un nuevo archivo `src/<mi-pagina>.html`
3. **Modifica solo el `contentBlock`** y los bloques específicos — NO toques header, footer, head, skip-link
4. **Si necesitas una variante con carga**, parte del spinner correspondiente
5. **Compila con `npm run build`** y verifica el output en `dist/`

### Anti-patterns

- ❌ Crear una página desde cero sin basarte en una plantilla oficial
- ❌ Modificar el header o footer directamente en cada página (en lugar de extender el template correcto)
- ❌ Usar una plantilla que no coincide con el caso de uso (ej: plantilla-sin-loguear para una webapp con sidebar)
- ❌ Olvidar poner el spinner en una página que carga datos asíncronos

### Catálogo visual de referencia

Screenshots de las 5 plantillas más representativas (1280x2400px) están disponibles en el directorio de assets/screenshots de tu proyecto (e.g. `~/.openclaw/workspace/benchmark-screenshots/tpl-*.png` en OpenClaw, o equivalente en otros entornos). Úsalas para verificar visualmente cómo se ve cada tipo de página antes de elegir.

## Macros compuestos (input-group, fieldset, checkboxes, radios, table-advanced)

**Hallazgo del benchmark 2026-06-07 (test end-to-end de `paso-3-direccion-postal`):** varios macros de desy-html son **compuestos** — esperan un array `items: []` con sub-ítems, no parámetros directos. Si pasas params de un input atómico (`{id, name, type, label}`), el macro no renderiza nada o renderiza un shell vacío.

**Regla general:** si el macro termina en `-group`, `-list`, o tiene un sufijo que sugiere composición (`input-group`, `checkboxes`, `radios`, `fieldset`, `table-advanced`), probablemente espera `items: []` o estructura anidada.

### `componentInputGroup` — el más usado

❌ **No funciona** (lo que yo hice en el benchmark):
```njk
{{ componentInputGroup({
  "id": "via",
  "name": "via",
  "type": "text",
  "label": "Vía"
}) }}
```

✅ **Correcto** (estructura real):
```njk
{{ componentInputGroup({
  "id": "direccion-via",
  "namePrefix": "direccion",
  "fieldset": {
    "legend": { "text": "Dirección" }
  },
  "items": [
    {
      "name": "tipo-via",
      "label": { "text": "Tipo de vía" },
      "isSelect": true,
      "selectItems": [
        { "value": "calle", "text": "Calle", "selected": true },
        { "value": "avenida", "text": "Avenida" }
      ]
    },
    {
      "name": "via",
      "label": { "text": "Vía" },
      "type": "text",
      "autocomplete": "address-line1",
      "required": true,
      "classes": "w-full lg:flex-1"
    }
  ]
}) }}
```

**Estructura:**
- `id` — id del grupo (no del input individual)
- `namePrefix` — prefijo para los names de cada item (`namePrefix + '-' + item.name` = `direccion-tipo-via`)
- `fieldset.legend.text` — texto del legend del fieldset que envuelve
- `fieldset.legend.attributes.class` — para esconder visualmente con `sr-only` si solo es decorativo
- `items` — ARRAY de inputs/selects del grupo
  - `name` — nombre del input (sin prefijo)
  - `label.text` — etiqueta del input
  - `type` — `text`, `email`, `tel`, etc.
  - `autocomplete` — valor estándar (`address-line1`, `postal-code`, etc.)
  - `required` — boolean
  - `isSelect` — true si es un select (en lugar de input)
  - `selectItems` — array de opciones `{value, text, selected}` (solo si `isSelect: true`)
  - `classes` — utility classes para ancho (`w-full`, `w-full lg:w-1/4`, etc.)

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

### Macros atómicos (siguen el patrón directo)

- `componentButton` — `{text, classes, href, type, disabled, ...}`
- `componentInput` — `{id, name, type, label, autocomplete, ...}` (un input individual)
- `componentSelect` — `{id, name, label, items: [{value, text}]}`
- `componentLink` — **NO EXISTE como macro** — usa `<a class="c-link" href="...">...</a>` **solo para enlaces dentro de texto o en listas de enlaces**. Las acciones de página («Volver», «Cancelar», «Saltar», «Ver más») no son enlaces: son `componentButton` con `"classes": "c-button--transparent"` (y `href` si navegan).
- `componentPill` — `{text, classes, type, href, ...}`
- `componentCard` — patrón propio (ver ejemplo en `_examples.card.njk`)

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

### Cómo encontrar la estructura correcta

Para cualquier macro, la **lista completa de parámetros** está en
`node_modules/desy-html/src/templates/components/<X>/params.<X>.yaml`; los
`_examples.X.njk` del mismo directorio son un **subconjunto** (las variantes que
alguien documentó, no todos los parámetros). Abre el yaml antes de cerrar: un
parámetro que la captura muestra y el ejemplo no enseña se queda en su valor por
defecto y la página no coincide.

**Comando para explorar:**
```bash
ls node_modules/desy-html/src/templates/components/
# Lista completa de parámetros del macro:
cat node_modules/desy-html/src/templates/components/table-advanced/params.table-advanced.yaml
# Variantes documentadas (subconjunto):
cat node_modules/desy-html/src/templates/components/table-advanced/_examples.table-advanced.njk
```

### Por qué este gap existía

El catálogo extraído del repo `desy-html` (rama develop, 57 componentes) tiene los nombres de variantes pero NO la estructura detallada de cada macro. Esta sección se añadió tras descubrir el gap en el test end-to-end del 2026-06-07.

## Ancho de inputs, selects y textareas en grid (patrón w-full)

**Hallazgo 2026-07-03:** los componentes atómicos de DESY (`componentInput`, `componentSelect`, `componentTextarea`) **NO llevan `w-full` por defecto**. Cuando se colocan dentro de una grid, hay que aplicar la clase explícitamente; si no, el input se queda con su ancho intrínseco y rompe el layout del formulario.

Verificado en el ejemplo oficial: https://desy.aragon.es/componente-input-text-codigo.html.md — el HTML renderizado del input por defecto no tiene `w-full`, solo `block` y utilities de estilo. El `w-full` lo aplica el agente/componente a nivel del item del grid donde se monta.

### Los 4 patrones de ancho

| Componente | Mobile | Desktop | Cómo aplicarlo | Cuándo usarlo |
|---|---|---|---|---|
| Input normal | `w-full` | `w-full` | `classes: "w-full"` | Inputs variables (nombre, apellidos, dirección, observaciones) |
| Select | intrínseco | `lg:w-full` | `classes: "lg:w-full"` | Selects (en mobile respeta ancho del navegador) |
| Campo corto con control responsive | `w-44` (o el ancho) | `lg:w-full` | `classes: "w-44 lg:w-full"` | Código postal, importes, edad, fechas cortas |
| Campo muy fijo (NIF, NIE) | intrínseco | intrínseco | `attributes.size: "19"` | NIF, NIE, teléfono corto |

**Por qué 4 patrones y no uno:** cada componente de DESY tiene un comportamiento de ancho distinto por defecto. Intentar aplicar `w-full` a un NIF descolocaría el form porque obligaría a llenar la columna de un campo que semánticamente debe ser estrecho. Cada patrón resuelve un caso distinto.

### Valores típicos para `attributes.size` (campos muy fijos)

| Campo | Tamaño | Razón |
|---|---|---|
| NIF | `size: "19"` | 8 dígitos + letra + separadores |
| NIE | `size: "19"` | X/Y/Z + 7 dígitos + letra |
| Teléfono | `size: "12"` | Con prefijo internacional |
| Código postal — variante `size` | `size: "8"` | CP español (5 dígitos + espacio + 2 dígitos) |
| Cantidad/importe — variante `size` | `size: "10"` | Con decimales |
| Edad | `size: "3"` | 2-3 caracteres |

Si el campo tiene longitud fija o casi fija, **`size` es más limpio** que `w-44`. Si el campo es corto pero variable (CP con o sin dígitos extra, importe variable), **`w-44 lg:w-full` da control responsive**.

### Anti-patterns

- ❌ Aplicar `w-full` a un campo que debería tener longitud fija (lo ensancha inútilmente)
- ❌ Aplicar `attributes.size` a un campo variable (lo corta siempre)
- ❌ No aplicar NADA (deja el ancho intrínseco que rompe la grid)
- ❌ Mezclar `w-full` y `attributes.size` en el mismo input (confunde los dos mecanismos)
- ❌ Poner el ancho de columna (`lg:w-2/5`, `lg:w-1/5`) en el `c-form-group`. En una página el reparto lo hace `col-span-*` sobre la rejilla madre (`desy-implement-layout-patterns`) y el input lleva su propio ancho (`w-full`, `w-44 lg:w-full`, `attributes.size`).

### Referencia

Patrón verificado en el Paso 3 (Dirección postal) del wizard oficial: inputs `Vía`, `Número`, `Escalera`, `Piso`, `Puerta` llevan `w-full`; el CP lleva `w-44 lg:w-full`; selects `Provincia`/`Municipio` llevan `lg:w-full`.

Para el patrón de AGRUPACIÓN en grid (fieldset+legend sr-only, `grid grid-cols-2 lg:grid-cols-4 gap-lg`, grid anidado, acciones en `<section>`) consulta **`desy-implement-layout-patterns`**. En una página, la rejilla madre la manda ese skill: aquí solo se decide el ancho del input (`w-full`, `w-44 lg:w-full`, `attributes.size`). No pongas `lg:w-2/5`/`lg:w-1/5` en el `c-form-group`: el reparto horizontal se hace con `col-span-*` sobre la rejilla madre.

## Workflow

### Paso 1: Identifica la URL del ejemplo "copia y pega"

Usa la tabla de mapeo de la sección **Mapeo de componentes** más abajo. Cada componente tiene su URL canónica en la documentación. Hay 3 formatos:
- **HTML / Nunjucks (desy-html):** `https://desy.aragon.es/componente-<nombre>-codigo.html.md`
- **Angular (desy-angular):** `https://desy.aragon.es/angular-md/demo-<nombre>.md`
- **Ionic (desy-ionic):** Storybook en `https://desy.aragon.es/desy-ionic` o repo en Bitbucket

### Paso 2: Lee el ejemplo oficial

`web_fetch` la URL del ejemplo. La doc viene con:
- Descripción visual
- Parámetros del componente (YAML en desy-html, tabla de inputs/outputs en desy-angular)
- Ejemplo en macro Nunjucks y HTML (desy-html) o código TS + template (desy-angular)
- Múltiples variantes (estados, tamaños)

### Paso 3: Adapta los parámetros

Copia el ejemplo y sustituye los parámetros con los del equipo. Mantén:
- Las clases CSS oficiales (utility classes de Tailwind en desy-html, components en desy-angular)
- Los atributos ARIA del ejemplo (son obligatorios para accesibilidad)
- La estructura semántica del HTML (no sustituir `<button>` por `<div>`)

**Barrido de parámetros (no lo saltes).** Para cada macro que uses, abre su
`params.<X>.yaml` y recorre la lista. Cada parámetro está **o pasado en la
llamada, o dejado en su valor por defecto a sabiendas**. Si la captura muestra un
estado (deshabilitado, seleccionado), un contenedor (scroll, ancho) o una pieza
(filtro, casilla, caption), ese parámetro se pasa. El ejemplo de este skill es un
subconjunto; la lista es el yaml. Cerrar sin haber abierto el yaml del macro es
cerrar a ciegas.

### Paso 4: Verifica accesibilidad (CRÍTICO)

Comprueba el [checklist de accesibilidad](#checklist-de-accesibilidad-wcag-22-aa) más abajo. Si algo falla, corregir antes de devolver el código.

### Paso 5: Genera el snippet final

Devuelve el código en un bloque con el lenguaje correcto (`html`, `typescript`, `angular`, `ionic`). Indica también:
- Archivo donde va (ruta en el proyecto)
- Props de TypeScript si es Angular/Ionic
- Dependencias a importar
- Notas de uso (restricciones, combinaciones)

## Mapeo de componentes (subset crítico)

Las URLs siguen el patrón: `https://desy.aragon.es/componente-<nombre>-codigo.html.md` para HTML y `https://desy.aragon.es/angular-md/demo-<nombre>.md` para Angular.

### Componentes principales (obligatorios)

| Componente | URL HTML | URL Angular | Notas |
|---|---|---|---|
| **Button** | `componente-botones-codigo.html.md` | `angular-md/demo-button.md` | 4 variantes (default/primario/transparente/alerta), 3 tamaños, estados (default/loading/success) |
| **Header (webapp)** | `componente-cabeceras-app-codigo.html.md` | `angular-md/demo-header.md` | Cabecera estándar 1 banda, 56px alto |
| **Header-mini (parte de advanced)** | `componente-cabeceras-mini-codigo.html.md` | `angular-md/demo-header-mini.md` | Banda de 45px, obligatoria en portales |
| **Header-advanced (portal)** | `componente-cabeceras-codigo.html.md` | `angular-md/demo-header-advanced.md` | 3 bandas + hero opcional |
| **Footer** | `componente-footer-codigo.html.md` | `angular-md/demo-footer.md` | 5 variantes de financiación UE (FEDER/FEADER/FSE+/Plurifondo/Sólo UE) |
| **Skip-link** | `componente-cabeceras-skiplink-codigo.html.md` | `angular-md/demo-skip-link.md` | Obligatorio para accesibilidad en cada cabecera |

> **Footer:** si el gold no muestra una financiación concreta, usa la variante
> por defecto (**FEDER**): el componente sin `logo.type` cae en FEDER. No
> deduzcas `plurifondo` de los logos de la captura; elige la variante solo si la
> referencia la identifica sin ambigüedad.

### Formularios

| Componente | URL HTML | URL Angular |
|---|---|---|
| **Input text** | `componente-input-text-codigo.html.md` | `angular-md/demo-input.md` |
| **Input fieldset** | `componente-input-text-fieldset-codigo.html.md` | — |
| **Textarea** | `componente-textarea-codigo.html.md` | `angular-md/demo-textarea.md` |
| **Selector** | `componente-selector-codigo.html.md` | `angular-md/demo-select.md` |
| **File upload** | `componente-file-upload-codigo.html.md` | `angular-md/demo-file-upload.md` |
| **Datepicker** | `componente-datepicker-codigo.html.md` | `angular-md/demo-datepicker.md` |
| **Radio** | `componente-radios-codigo.html.md` | `angular-md/demo-radios.md` |
| **Checkbox** | `componente-checkboxes-codigo.html.md` | `angular-md/demo-checkboxes.md` |
| **Tree** | `componente-tree-codigo.html.md` | `angular-md/demo-tree.md` |
| **Bloques de datos** | `componente-bloques-de-datos-codigo.html.md` | — |
| **Label** | `componente-label-codigo.html.md` | `angular-md/demo-label.md` |
| **Pista (hint)** | `componente-pista-codigo.html.md` | `angular-md/demo-hint.md` |
| **Mensaje de error** | `componente-mensaje-error-codigo.html.md` | `angular-md/demo-error-message.md` |

### Datos y avisos

| Componente | URL HTML | URL Angular |
|---|---|---|
| **Tabla simple** | `componente-tabla-simple-codigo.html.md` | `angular-md/demo-table.md` |
| **Tabla avanzada** | `componente-tabla-simple-codigo.html.md` (filtros/ordenación) | `angular-md/demo-table-advanced.md` |
| **Tabla con árbol** | `componente-tabla-con-arbol-codigo.html.md` | `angular-md/demo-table-tree.md` |
| **Item** | `componente-item-codigo.html.md` | `angular-md/demo-item.md` |
| **Item de estado** | `componente-status-codigo.html.md` | `angular-md/demo-status.md` |
| **Listado descripciones** | `componente-description-list-codigo.html.md` | `angular-md/demo-description-list.md` |
| **Píldoras** | `componente-pills-codigo.html.md` | `angular-md/demo-pill.md` |
| **Modal** | `componente-modal-codigo.html.md` | `angular-md/demo-modal.md` |
| **Modal dialog** | `componente-modal-dialog-codigo.html.md` | — |
| **Notificaciones** | `componente-notificaciones-codigo.html.md` | `angular-md/demo-notification.md` |
| **Resumen de errores** | `componente-error-summary-codigo.html.md` | `angular-md/demo-error-summary.md` |
| **Card** | `componente-card-codigo.html.md` | `angular-md/demo-card.md` |
| **Spinner** | `componente-spinner-codigo.html.md` | `angular-md/demo-spinner.md` |

### Navegación y mostrar/ocultar

| Componente | URL HTML | URL Angular |
|---|---|---|
| **Barra de búsqueda** | `componente-searchbar-codigo.html.md` | `angular-md/demo-search-bar.md` |
| **Listado de enlaces** | `componente-links-list-codigo.html.md` | `angular-md/demo-links-list.md` |
| **Menú de navegación** | `componente-menu-navigation-codigo.html.md` | `angular-md/demo-menu-navigation.md` |
| **Menú horizontal** | `componente-menu-horizontal-codigo.html.md` | `angular-md/demo-menu-horizontal.md` |
| **Menú vertical** | `componente-menu-vertical-codigo.html.md` | `angular-md/demo-menu-vertical.md` |
| **Migas de pan** | `componente-breadcrumbs-codigo.html.md` | `angular-md/demo-breadcrumbs.md` |
| **Paginación** | `componente-paginacion-codigo.html.md` | `angular-md/demo-pagination.md` |
| **Acordeón** | `componente-acordeon-codigo.html.md` | `angular-md/demo-accordion.md` |
| **Acordeón histórico** | `componente-acordeon-historico-codigo.html.md` | `angular-md/demo-accordion-historic.md` |
| **Barra de menús** | `componente-menubar-codigo.html.md` | `angular-md/demo-menubar.md` |
| **Desplegable** | `componente-dropdown-codigo.html.md` | `angular-md/demo-dropdown.md` |
| **Detalles** | `componente-detalles-codigo.html.md` | `angular-md/demo-details.md` |
| **Globo de ayuda (tooltip)** | `componente-tooltip-codigo.html.md` | `angular-md/demo-tooltip.md` |
| **Interruptor (toggle)** | `componente-toggle-codigo.html.md` | `angular-md/demo-toggle.md` |
| **Pestañas (tabs)** | `componente-tabs-codigo.html.md` | `angular-md/demo-tabs.md` |

> **Migas de pan:** son navegación jerárquica. Un texto que solo presenta la
> sección (por ejemplo, «Paso 1 de 3» antes del `h1`) es un párrafo o un
> subtítulo, no una miga: no uses `componentBreadcrumbs` para texto que no
> navega.
>
> **Pestañas (tabs):** el panel del componente trae `p-base border mt-base`. Si
> el gold muestra una línea continua sin caja alrededor del contenido, quita el
> borde lateral e inferior del panel (`border-x-0 border-b-0`); no inventes una
> clase propia para eso.

> Para el **catálogo completo** y componentes no listados: `https://desy.aragon.es/componentes.html.md`

## Checklist de accesibilidad WCAG 2.2 AA

Aplica a cada componente que generes:

### General
- [ ] **Landmarks presentes:** `<header>`, `<nav>`, `<main>`, `<footer>` en la página
- [ ] **Skip-link** en cada cabecera (salta a `<main>`)
- [ ] **Foco visible** siempre (no `outline: none` sin alternativa)
- [ ] **No `<br>` para espaciado** (usar margins)
- [ ] **Unidades `rem`** (no `px` absolutos)
- [ ] **No tablas para maquetación**
- [ ] **No widgets externos de accesibilidad** (lectores de pantalla incrustados, etc.)

### Botones
- [ ] Elemento `<button>` (no `<div>` ni `<a>` salvo que enlace)
- [ ] Etiqueta clara (verbo en infinitivo, 1-2 palabras, no mayúsculas)
- [ ] Si lleva icono + texto: `aria-hidden=true` en SVG, texto describe la acción
- [ ] Si lleva solo icono: `role=img` + `aria-label` que describe la acción
- [ ] Si `target=_blank`: atributo `title` avisando

### Inputs / Formularios
- [ ] `<label>` visible y único, apunta al `id` del input
- [ ] `id` único por input
- [ ] `name` para envío del formulario
- [ ] `autocomplete` cuando aplique (navegador puede autocompletar)
- [ ] `type` correcto (`text`, `email`, `tel`, `date`, etc.)
- [ ] Si tiene hint: `<p id="hint">` + `aria-describedby` en el input
- [ ] Si tiene error: `<p id="error">` con `<span class="sr-only">Error:</span>` + `aria-errormessage` en el input + `aria-invalid=true`
- [ ] Foco al error-summary al submit con errores
- [ ] `<form>` con `aria-label` o `aria-labelledby`

### Tablas
- [ ] `<table role=grid>` con `<caption>` (visible o sr-only)
- [ ] `<thead>`, `<tbody>`, `<tfoot>` separados
- [ ] `<th scope=col|row>`, `tabindex=-1` en cabeceras
- [ ] `aria-sort` en columnas ordenables
- [ ] Navegación con flechas entre celdas
- [ ] En anchuras pequeñas: scroll horizontal + caption siempre visible

### Modales
- [ ] `role=dialog`, `aria-modal=true`, `aria-labelledby` al título
- [ ] Foco atrapado dentro del modal
- [ ] Esc cierra el modal
- [ ] Click fuera del contenedor cierra el modal
- [ ] Icono de cierre con `aria-label`
- [ ] Variante destructiva: botón principal a la derecha, color `alert`

### Imágenes
- [ ] `alt` descriptivo (o `alt=""` si decorativa)
- [ ] Si SVG personalizado: `role=img` + `aria-label`

### Iconos
- [ ] Si acompañan texto: `aria-hidden=true` (el texto ya describe la acción)
- [ ] Si van solos: `role=img` + `aria-label` que describa la acción, no el icono

### Contraste
- [ ] Texto sobre fondo blanco: usar colores `neutral-base` o más oscuros
- [ ] Texto sobre colores `base` (botones): solo permitido si peso semibold y ≥16px
- [ ] Texto sobre colores `light`: en mensajes de estado, no en texto principal

## Examples

### Ejemplo 1: Botón "Enviar" en desy-angular

**Input del equipo:**
- Componente: Button
- Librería: desy-angular
- Texto: "Enviar"
- type: submit
- preventDoubleClick: true
- disabled dinámico: `formulario.invalid`

**Snippet generado (template):**

```html
<desy-button
  [type]="'submit'"
  [text]="'Enviar'"
  [disabled]="formulario.invalid"
  [preventDoubleClick]="true"
  (clickEvent)="onSubmit()">
</desy-button>
```

```typescript
// app/formulario.component.ts
import { Component } from '@angular/core';
import { DesyButtonComponent } from 'desy-angular';

@Component({
  selector: 'app-formulario',
  standalone: true,
  imports: [DesyButtonComponent, ReactiveFormsModule],
  templateUrl: './formulario.component.html',
})
export class FormularioComponent {
  formulario = this.fb.group({ /* ... */ });
  constructor(private fb: FormBuilder) {}
  onSubmit() { /* lógica */ }
}
```

**Accesibilidad verificada:**
- ✅ Elemento `<desy-button>` renderiza `<button type="submit">`
- ✅ `aria-disabled` automático cuando `disabled=true`
- ✅ `preventDoubleClick` evita doble submit
- ✅ El texto describe la acción ("Enviar")
- ✅ Contraste OK (variant default)

### Ejemplo 2: Tabla con acciones en lote en desy-html (patrón `acciones-de-tabla`)

**Input del equipo:**
- Pantalla: webapp con lista de expedientes
- Componente: Tabla + acciones en lote
- Librería: desy-html
- Patrón: `acciones-de-tabla` (no reinventar)

**Snippet generado (macro):**

```njk
{% from "components/checkboxes/_macro.checkboxes.njk" import componentCheckboxes %}
{% from "components/details/_macro.details.njk" import componentDetails %}
{% from "components/menubar/_macro.menubar.njk" import componentMenubar %}

{# Instrucciones de funcionamiento de la tabla #}
{% call componentDetails({
  "summary": { "html": "Acerca de esta tabla" },
  "classes": "mb-xs text-sm"
})  %}
    <div id="descTableExpedientes" class="grid gap-sm">
      <p>En la primera columna es posible seleccionar uno o más expedientes. Puedes seleccionar todos con la casilla "Seleccionar todo".</p>
      <p>La segunda columna contiene enlaces al detalle del expediente.</p>
      <p>Las cabeceras tienen opción de ordenación.</p>
      <p>Puedes realizar acciones sobre los expedientes seleccionados con los botones superiores.</p>
    </div>
{% endcall %}

{# Barra de Acciones #}
<section class="flex flex-col lg:flex-row lg:flex-wrap lg:w-full" aria-labelledby="acciones-expedientes">
  <h3 id="acciones-expedientes" class="sr-only">Selección múltiple y Acciones sobre la tabla de expedientes</h3>
  <div class="lg:flex sm:flex-1">
    <form action="#">
      {{ componentCheckboxes({
        "idPrefix": "todos-expedientes",
        "name": "todos-expedientes",
        "classes": "c-checkboxes--sm mt-sm -mb-xl ml-base",
        "items": [{
          "value": "todas",
          "text": "Seleccionar todo",
          "label": { "classes": "text-sm -mt-1" }
        }]
      }) }}
    </form>
  </div>
  <div class="flex lg:items-start lg:ml-auto lg:pl-base order-first lg:order-last">
    {{ componentMenubar({
      "id": "actions-expedientes-menubar",
      "ariaLabel": "Acciones sobre los expedientes seleccionados",
      "items": [
        { "text": "Aceptar", "id": "actions-exp-aceptar", "href": "#", "classes": "c-menubar__button--sm mb-sm mr-sm" },
        { "text": "Archivar", "id": "actions-exp-archivar", "href": "#", "classes": "c-menubar__button--sm mb-sm mr-sm" },
        { "text": "Reenviar", "id": "actions-exp-reenviar", "href": "#", "classes": "c-menubar__button--sm mb-sm mr-sm", "sub": {
          "items": [{ "role": "menuitem", "text": "A una bandeja personal" }, { "role": "menuitem", "text": "A un organismo" }],
          "attributes": { "aria-labelledby": "actions-exp-reenviar" }
        }}
      ]
    }) }}
  </div>
</section>

{# Tabla #}
{# Aquí iría la tabla con las columnas y filas #}
```

**Accesibilidad verificada:**
- ✅ `<details>` con summary focuseable (skip-link a instrucciones de la tabla)
- ✅ `<section aria-labelledby="acciones-expedientes">` con `<h3 class="sr-only">`
- ✅ Checkbox "Seleccionar todo" con label visible y `aria-label` único
- ✅ Menubar con `ariaLabel` y submenús con `role=menuitem`
- ✅ Tabla con `role=grid`, `aria-sort` en columnas ordenables, navegación por teclado

### Ejemplo 3: Modal de confirmación destructiva en desy-ionic

**Input del equipo:**
- Componente: Modal
- Librería: desy-ionic
- Tipo: Destructiva (botón "Eliminar" con color alert)
- Título: "¿Eliminar este expediente?"
- Cuerpo: "Esta acción no se puede deshacer. Se eliminarán también todos los documentos asociados."

**Snippet generado:**

```html
<ion-modal [isOpen]="isModalOpen" (didDismiss)="cerrarModal()">
  <ng-template>
    <ion-header>
      <ion-toolbar>
        <ion-title>¿Eliminar este expediente?</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p>Esta acción no se puede deshacer. Se eliminarán también todos los documentos asociados.</p>
      <div class="ion-text-end">
        <ion-button fill="clear" (click)="cerrarModal()">Cancelar</ion-button>
        <ion-button color="danger" (click)="confirmarEliminar()">Eliminar</ion-button>
      </div>
    </ion-content>
  </ng-template>
</ion-modal>
```

**Accesibilidad verificada:**
- ✅ `role=dialog`, `aria-modal=true` (automático en `ion-modal`)
- ✅ Título claro que describe la acción a confirmar
- ✅ Foco atrapado en el modal
- ✅ Esc cierra el modal
- ✅ Botón destructivo (`color="danger"`) a la derecha
- ✅ Botón secundario (`fill="clear"`) a la izquierda

## Gotchas

- **No inventar nombres de props.** Si un prop no aparece en la tabla oficial, pregunta al equipo o consulta la URL de la demo. Un prop mal nombrado pasa el compile pero no funciona.
- **El output NO es HTML estático, es Nunjucks que se compila con Vite.** Cuando trabajas con `desy-html`, las páginas son archivos `.njk` (Nunjucks) en `src/templates/pages/`, y los componentes se invocan como **macros** (`{% from "components/<x>/_macro.<x>.njk" import componentX %}` + `{{ componentX({...params}) }}`). El HTML final que ve el navegador es el resultado de `npm run build`, no el `.njk` literal. Si el agente genera HTML estático con clases DESY, **NO es el flujo correcto** — está imitando, no usando la librería. Esto fue un fallo crítico del benchmark 2026-06-07: el agente generó HTML estático en lugar de Nunjucks + macros.
- **Si te piden una PÁGINA COMPLETA (no un componente suelto), primero clona el starter o trabaja dentro de uno.** Pasos: (1) `git clone https://bitbucket.org/sdaragon/desy-html-starter.git` a un dir temporal, (2) `npm install` para tener la librería `desy-html` en `node_modules/`, (3) generar el `.njk` en `src/templates/pages/`, (4) `npm run build` para compilar, (5) servir el `dist/` resultante. Revisa la sección `## Estructura de directorios del proyecto (modelo librería/starter/build)` de `desy-scaffold-project` para paths reales.
- **El CSS que recibe el navegador es CSS compilado del proyecto, no de la librería.** Tailwind 4 escanea el proyecto y solo incluye las clases USADAS. Si el agente inventa una clase que no se usa en Nunjucks, no aparecerá en el CSS compilado y la página se verá rota. Paths inventados (observados en benchmarks con IA) que NO debes usar: `/assets/css/main.css`, `/assets/img/logo-X.svg`. Paths reales: `src/css/styles.css`, `public/images/<archivo>`, inline SVG para logos.
- **No saltarse atributos ARIA.** DESY los incluye por defecto en sus ejemplos. Si los quitas, rompes accesibilidad.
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
