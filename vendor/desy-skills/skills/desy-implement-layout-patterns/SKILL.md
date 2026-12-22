---
name: desy-implement-layout-patterns
description: DESY structural patterns: fieldset+legend, grids, action sections, header with skip-link. Use for any page section that groups or grids content.
---

# desy-implement-layout-patterns

Patrones estructurales de maquetación DESY para agrupar, grid-ear y disponer acciones al final de cualquier sección de página (forms, cards, listados, cabeceras, FAQs, errores). Complementa a `desy-implement-component` (que cubre componentes individuales) y a `desy-implement-pattern` (que cubre patrones de negocio como datos-identidad, domicilio-postal, FAQs).

**Origen del nombre:** antes `desy-implement-form-patterns`, renombrado en 2026-07-03 porque su contenido (fieldset, grids responsive, section+ul, spacing) aplica a cualquier tipo de sección de página, no solo a forms.

**Hallazgo 2026-07-03 (test del wizard Paso 3 - Dirección postal):** El output del skill `desy-implement-component` por sí solo produce inputs coherentes pero sin agrupación semántica ni estructura responsive de grid. Este skill añade la capa estructural que falta.

**Hallazgo 2026-07-03 (acceso al repo `gorilas/desy.aragon.es`):** Estos patterns son transversales en el sitio oficial. Se aplican también a cards (`cards-misma-altura`), cabeceras (`cabecera-editar`), errores (`errores-estaticos`), notificaciones, FAQs, listados, etc.

## Cuándo usarla
- **Triggers:** *"estructura de fieldset+legend"*, *"fieldset sr-only"*, *"grid responsive con `lg:grid-cols-4`"*, *"spacing entre form groups"*, *"acciones al final del form"*, *"`mt-base mb-base lg:mt-0 lg:mb-0`"*, *"skip-link"*, *"cards grid misma altura"*, *"notificación con `role=status`"*, *"FAQ acordeón"*.
- **Cargar:** en paralelo con `desy-implement-pattern` + `desy-implement-component`, cuando la página tiene formularios o secciones repetibles.
- **NO usar para:** componente suelto (→ `desy-implement-component`), patrón atómico grande (→ `desy-implement-pattern`), afinar visualmente (→ `desy-design-match`), validar a11y de estructura (→ `desy-validate-accessibility`).

## Posición en el workflow DESY
Paso **3** de la secuencia de `desy-preflight-check` — en paralelo con `desy-implement-pattern` + `desy-implement-component`, antes de `desy-design-match`.

## Errores típicos que evita
- ❌ **Olvidar `<fieldset><legend class="sr-only">`** en grupos de inputs: WCAG 2.2 AA obligatorio.
- ❌ **`<div role="group">` en lugar de `<fieldset>`**: `role="group"` no es estándar, usar fieldset siempre.
- ❌ **`mb-sm` en h1 sin verificar `-mt-X` del siguiente**: causa overlap (benchmark 2026-06-08). El `c-h1` sin override + `-mt-base` en el lead es idiomático.
- ❌ **Skip-link como `<button>`**: debe ser `<a href="#content">` (navega, no ejecuta).
- ❌ **Cards con altura fija** (`height: 200px`): usar `h-full` para igualar altura en grid.
- ❌ **Notificaciones sin `role="status"` o `role="alert"`**: sin live region, los screen readers no las anuncian.
- ❌ **Cards con `<div>` en lugar de `<ul>/<li>`**: la semántica de lista es importante.
- ❌ **`flex-column-reverse` (con guion)**: bug del repo oficial. La clase correcta es `flex-col-reverse`.

## Siguiente paso obligatorio

Escribir el código no termina la página. Antes de darla por entregada:

1. **`desy-design-match`** — si hay referencia visual, la última vuelta sobre la
   página ya implementada. Sin ella no sabes si lo que has escrito se parece a lo
   que te pidieron.
2. **`desy-validate-accessibility`** — el checklist sobre el HTML final.

Las dos son invocaciones, no recordatorios: leer el nombre no las ejecuta. Una
entrega con el build en verde pero sin estas dos no está terminada; decirlo es
parte del trabajo.

Otros caminos: si la estructura usa componentes sueltos, `desy-implement-component`; si dudas de un token de spacing, `desy-styles-reference`.

Si target es Angular: `desy-angular-translator`.

## Paso 0: ¿tienes referencia visual? Bucle "compara → busca ejemplo → aplica tuneando"

**Cuándo aplica este paso:** antes de elegir el patrón estructural (header, footer, fieldset, grid, acciones), cuando tengas una referencia visual (gold del sitio oficial, mockup de Figma, captura de un sitio similar). NO aplica si solo tienes texto o si vas a implementar sin referencia.

**Pre-requisito del Paso 0 (Paso -0.5):** identifica primero la **plantilla de página** que vas a extender con `desy-choose-page-template` (por ejemplo: `_template.with-header-advanced.njk` para portales institucionales, `_template.logged-selector.njk` para webapps autenticadas, `_template.logged-out.njk` para páginas públicas sin auth). Sin la plantilla correcta, el header y el footer no se montarán como en el gold (ej. usar `_template.home.njk` para un portal da header local del starter en vez del header-advanced institucional).

**El bucle (3 pasos):**

1. **Compara** la referencia contra tu 1ª pasada. Identifica qué difiere estructuralmente. Usa `desy-design-match` para medir discrepancias si tienes el gold servible (HTML o screenshot).
2. **Busca el ejemplo concreto** del catálogo DESY que más se acerca a la referencia. Para header, `desy-component-recognizer` (regla 5) clasifica por nº de bandas: `header-mini` (1 banda fina), `header` (1 banda con nav+user), `header-advanced` (3 bandas). Para otros componentes, cada `_examples.<componente>.njk` lista ejemplos tuneables (header: 14, footer: 15, etc.).
3. **Aplica tuneando.** El ejemplo concreto da la estructura (bandas, posiciones, clases, anchos). Los params del componente (texto, items, dropdown) se ajustan al caso concreto.

**Ejemplo validado 2026-07-04 (wizard paso-1, Gobierno de Aragón):**

- *Referencia (gold):* header con logo Aragón + dropdown "Gestor de expedientes" + nav Inicio/Expedientes/Bandejas + dropdown "Ana Pérez". Footer con links + Creado por SDA + CC BY 4.0 + dirección + logos EU/Fondos Europeos.
- *Componente clasificado:* `header` (1 banda, webapp autenticada). NO `header-advanced` (que sería 3 bandas).
- *Ejemplo del catálogo elegido:* "Con todo" (`_examples.header.njk`, ejemplo #13) — coincide estructuralmente con el gold.
- *Tuneo header:* cambiar `navigation.items` (Navigation item 1/2/3 → Inicio/Expedientes/Bandejas) y `dropdown.items` (Marta Pérez → Ana Pérez).
- *Ejemplo del catálogo elegido footer:* "Con logo feder y otros logos personalizados" (`_examples.footer.njk`) — coincide con los logos EU/Fondos Europeos del gold.
- *Tuneo footer:* el ejemplo ya trae los logos correctos; ajustar solo textos de los links.

**Nomenclatura validada (2026-07-04, corregir uso):**

- NO usar "chrome" para el logo. Usar **logo extendido** (`yourlogo-expanded.svg`, con texto, header webapp) y **logo contraído** (`yourlogo-compact.svg`, sin texto, móvil / header-mini). Existe también **logo mini** (`yourlogo-mini.svg`) para header-mini en pantallas muy estrechas.

**Cuándo NO aplicar este paso:**

- ❌ Si no tienes referencia visual (implementas solo con texto del usuario).
- ❌ Si el componente no está en el catálogo (caso edge; documentar primero antes de improvisar).
- ❌ Si la referencia coincide exactamente con un ejemplo ya aplicado (no hace falta re-trabajar).

**Relación con `desy-design-match`:**

`desy-design-match` afina la fidelidad visual fina (spacing, tipografía, márgenes) en 2ª pasada. Este Paso 0 elige el patrón estructural correcto en 1ª pasada. Orden: primero Paso 0 (estructura), luego `desy-design-match` (fidelidad).

## Fieldset+legend sr-only para grupos semánticos

**Regla:** cualquier grupo de inputs relacionados **se envuelve en `<fieldset>` con `<legend class="sr-only">`**, incluso si el grupo es un único checkbox.

El legend SIEMPRE va con `class="sr-only"`:
- Es accesible para screen readers (lee "Domicilio postal" al entrar al grupo)
- No aparece visualmente (el título visible va en un H1/H2 fuera del fieldset)
- Cumple WCAG 2.2 (cada grupo tiene su landmark navegable)

### Patrón de grupo de inputs relacionados

```html
<fieldset>
  <legend class="sr-only">Domicilio postal</legend>
  <div class="grid lg:grid-cols-4 gap-x-base">
    <!-- inputs del grupo -->
  </div>
</fieldset>
```

### Patrón de un único checkbox (privacidad, términos)

```html
<fieldset>
  <legend class="sr-only">Política de privacidad y protección de datos</legend>
  <div class="c-checkboxes" data-module="c-checkboxes">
    <div class="relative flex items-start py-base">
      <div class="flex items-center mx-sm">
        <input class="w-6 h-6 ..." id="politicas-rgpd" name="check-politicas" type="checkbox">
      </div>
      <div class="pt-0.5 leading-5">
        <label class="block" for="politicas-rgpd">Acepto la <a href="#" class="c-link">política de privacidad</a> (Obligatorio)</label>
      </div>
    </div>
  </div>
</fieldset>
```

**Por qué fieldset incluso para un solo checkbox:** el campo tiene valor legal (consentimiento). Sin fieldset+legend, no hay agrupación semántica que un screen reader pueda anunciar al entrar.

### Anti-patterns

- ❌ Poner el título del grupo dentro del `<legend>` visible (debe sr-only para evitar redundancia con el H1/H2)
- ❌ Usar `<div>` con `role="group"` (no es estándar, mejor fieldset que ya lo provee)
- ❌ Olvidar `<fieldset>` y meter los inputs sueltos (rompe navegación por landmarks)
- ❌ Anidar un `c-form-group` dentro de otro, por ejemplo envolviendo en `c-form-group` un `componentInputGroup` o un `componentCheckboxes`, que ya lo traen: los márgenes se suman y el bloque de acciones baja 16–32 px. Un `c-form-group` por campo o por grupo, nunca uno dentro de otro.
- ❌ Dejar el checkbox legal sin fieldset: «Acepto la política de privacidad» va siempre en su propio `<fieldset>` con `<legend class="sr-only">`, aunque sea un único checkbox. Con la macro: `componentCheckboxes({ "fieldset": { "legend": { "text": "Política de privacidad y protección de datos", "classes": "sr-only" } }, … })`.
- ❌ Usar la `legend` como título visible (`<legend class="c-h2">`): el `main` se queda sin encabezados. El título visible es un h2 fuera del fieldset; la legend lo repite con `sr-only`.

## Grid responsivo del formulario

### Grid madre: las columnas y el gap salen de la referencia

```html
<div class="grid grid-cols-2 lg:grid-cols-4 gap-lg">
  <!-- items del grid -->
</div>
```

- **La rejilla madre de la página es la retícula DESY: 4 columnas en escritorio (`lg`) y 2 en móvil.** Se escribe siempre `grid grid-cols-2 lg:grid-cols-4 gap-lg`; no se elige un número de columnas distinto por página. Los hijos se reparten con `col-span-*` / `lg:col-span-*` sobre esas 4 columnas:
  - 100%: `col-span-2 lg:col-span-4`.
  - 50 / 50: `col-span-1 lg:col-span-2` en cada hijo.
  - 75 / 25: `col-span-2 lg:col-span-3` + `col-span-2 lg:col-span-1`.
  - Cuatro cuartos: `col-span-1 lg:col-span-1` en cada hijo.
  - Mixto (1 corto + 2 largos): `col-span-2 lg:col-span-1` + `col-span-2 lg:col-span-1` + `col-span-2 lg:col-span-2`.

  En móvil sólo hay dos combinaciones: una columna (`col-span-2`) o dos (`col-span-1`). No uses `grid-cols-1`, no omitas `grid-cols-2` y no cambies el número de columnas de la rejilla madre por otro.

  **Esto vale para la rejilla madre, no para las rejillas anidadas.** Una fila de campos cortos dentro de un grupo puede llevar su propia rejilla, y seguirá el patrón del catálogo para ese caso (p. ej. `grid lg:grid-cols-5 gap-x-base` para `input(1) + select(col-span-2) + select(col-span-2)`, como en el formulario de dirección postal). Lo que no cambia es la rejilla que estructura la página.

- **El gap de la retícula es `gap-lg`** (1.75rem, 28 px). En una rejilla anidada de campos cortos puede ser `gap-x-base` (1rem, 16 px) si la referencia separa eso; nunca `gap-x-4` ni un valor arbitrario. `gap-base` no es el gap de la retícula madre.
- **No inventes una rejilla para la intro.** Si la referencia pone la intro y los campos en la misma rejilla, la intro es un hijo con `col-span-*`; una rejilla extra delante se convierte en la primera de la página y rompe la fidelidad.
- Separación vertical entre filas viene de `gap-y-*` del form padre (no del grid).

Fuente: [Retícula — DESY](https://desy.aragon.es/estilos-reticula.html).

### Reparto de la retícula (siempre 4 columnas en `lg`)

| Reparto | Rejilla | Hijos |
|---|---|---|
| 100% | `grid-cols-2 lg:grid-cols-4` | `col-span-2 lg:col-span-4` |
| 50 / 50 | `grid-cols-2 lg:grid-cols-4` | `col-span-1 lg:col-span-2` cada uno |
| 75 / 25 | `grid-cols-2 lg:grid-cols-4` | `col-span-2 lg:col-span-3` + `col-span-2 lg:col-span-1` |
| Cuatro cuartos | `grid-cols-2 lg:grid-cols-4` | `col-span-1 lg:col-span-1` cada uno |
| 1 corto + 2 largos | `grid-cols-2 lg:grid-cols-4` | `col-span-2 lg:col-span-1` + `col-span-2 lg:col-span-1` + `col-span-2 lg:col-span-2` |

**Regla práctica:** el número de columnas no cambia; cambia el reparto. Si tus inputs más anchos ocupan 3 de 4 columnas, los demás ocupan el resto.

### Items del grid: `col-span-*`

```html
<div class="c-form-group lg:col-span-3">
  <label>Vía</label>
  <input class="w-full">
</div>
```

- Mobile: cada item = 1 fila completa (implícito).
- Desktop: `lg:col-span-*` indica columnas a ocupar.
- `col-span-1` por defecto si no se especifica (omítelo si es 1).

### Patrón para campos cortos múltiples (grid anidado)

Cuando necesitas 4 inputs cortos (Número, Escalera, Piso, Puerta) en una sola fila desktop:

```html
<div class="grid lg:grid-cols-4 gap-x-base">
  <div class="lg:col-span-2 grid grid-cols-4 gap-x-base">
    <!-- grid anidado de 4 cols, vive dentro del col-span-2 del padre -->
    <div class="c-form-group"><label>Número</label><input class="w-full"></div>
    <div class="c-form-group"><label>Escalera</label><input class="w-full"></div>
    <div class="c-form-group"><label>Piso</label><input class="w-full"></div>
    <div class="c-form-group"><label>Puerta</label><input class="w-full"></div>
  </div>
  <div class="c-form-group lg:col-span-2">
    <label>Indicaciones adicionales</label>
    <input class="w-full" autocomplete="address-line2">
  </div>
</div>
```

- Padre: `lg:col-span-2 grid grid-cols-4 gap-x-base` — el grid anidado vive en 50% desktop del grid madre.
- Children: cada input es `col-span-1` del grid anidado.
- Indicaciones: `lg:col-span-2` (50% desktop) en el grid madre, junto al grupo anidado.

**Anti-pattern:** ❌ crear grid de 4 cols separados para cada campo corto. Mejor un grid anidado si van juntos.

## Acciones de página al final del form

**Regla:** toda acción de formulario (Siguiente paso, Atrás, Saltar, Cancelar) se monta en una `<section>` con `<h2 class="sr-only">` que actúa como landmark.

```html
<section class="mt-base mb-base lg:mt-0 lg:mb-0" aria-labelledby="acciones-de-pagina-3">
  <h2 id="acciones-de-pagina-3" class="sr-only">Acciones de página</h2>
  <ul class="flex flex-wrap gap-sm">
    <li><button type="submit" class="c-button c-button--primary">Siguiente paso</button></li>
    <li><button class="c-button c-button--transparent">Saltar</button></li>
  </ul>
</section>
```

### Variantes de botón

| Variante | Cuándo | Ejemplo |
|---|---|---|
| `c-button c-button--primary` | Acción principal del form | Siguiente paso, Enviar, Guardar |
| `c-button c-button--transparent` | Acción secundaria o de salida; se ve como texto subrayado en semibold | Volver, Cancelar, Saltar, Ver más |
| `c-button` | Acción secundaria con borde, al mismo nivel que la principal | Acción secundaria, Guardar borrador |
| `c-button c-button--alert` | Acción destructiva | Eliminar, Rechazar (con confirmación modal previa) |

**Importante:** «Volver», «Cancelar», «Saltar» y «Ver más» son `c-button c-button--transparent`, **nunca** `<a class="c-link">`. Si navega (Volver, Ver más): `<a href="…" class="c-button c-button--transparent">`. Si actúa sobre el formulario (Cancelar, Saltar): `<button type="button" class="c-button c-button--transparent">`. Tamaño base salvo que la referencia muestre otra altura: no añadas `c-button--sm` a «Volver».

### Layout de los botones

- `<ul class="flex flex-wrap gap-sm">` en formularios por pasos (Siguiente paso + Cancelar o Saltar): los botones se reagrupan en móvil si no caben en una fila.
- `<ul class="flex flex-col lg:flex-row gap-sm">` en fichas de edición (Guardar + Cancelar): apilados en móvil, en fila en desktop.
- Cada botón en su `<li>`.
- Orden: principal primero (a la izquierda del flujo natural), secundarios después.
- **No añadas `mt-lg` ni `pt-` a la sección de acciones:** el espacio previo (~32 px en desktop) ya sale del `c-form-group` anterior.

### Spacing contextual

- **Mobile:** `mt-base mb-base` (separación clara entre la sección de acciones y el form).
- **Desktop:** `lg:mt-0 lg:mb-0` (sin márgenes, porque ya está en el grid flow).
- Patrón: `class="mt-base mb-base lg:mt-0 lg:mb-0"`.

## Spacing responsive entre bloques del form

Cuando el form tiene varias secciones (Datos personales, Domicilio, Ubicación, Acciones), el ritmo entre ellas cambia entre mobile y desktop:

```html
<section class="mt-base mb-base lg:mt-0 lg:mb-0">
  <!-- bloque de sección -->
</section>
```

| Breakpoint | Comportamiento | Razón |
|---|---|---|
| Mobile | `mt-base mb-base` | Sin grid, cada sección ocupa fila propia. Necesita margen para respirar. |
| Desktop (`lg+`) | `lg:mt-0 lg:mb-0` | En grid flow, el `gap-x-base` ya separó los items. Márgenes extra serían doble espaciado. |

**Regla:** aplica estos márgenes solo a los HIJOS del form (no al form raíz). El form raíz usa `my-base` o similar como separador con el resto de la página.

## Cuándo `lg:mt-0 lg:mb-0` SÍ y cuándo NO

El patrón `mt-base mb-base lg:mt-0 lg:mb-0` solo aplica cuando los inputs están **dentro de UN SOLO `<desy-input-group>` con fieldset padre** que envuelve varios grupos semánticos con grids internos (como el código oficial del Paso 3 — Domicilio). En ese caso, los grids comparten el mismo form-group padre y `lg:mt-0` en cada grid interno no afecta la separación entre grupos.

**NO apliques `lg:mt-0 lg:mb-0` cuando cada grupo semántico es su PROPIO `<desy-input-group>` separado.** En ese caso, `lg:mt-0` quita la separación visual entre los grupos en desktop y los inputs quedan pegados al input anterior.

### Cómo decidir

| Situación | ¿`lg:mt-0 lg:mb-0`? |
|---|---|
| **Un solo `<desy-input-group>`** con fieldset padre y grids internos | ✅ SÍ (el `lg:mt-0` no afecta entre grupos porque comparten form-group) |
| **Múltiples `<desy-input-group>` separados** (uno por grupo semántico) | ❌ NO — deja solo `mt-base mb-base` |
| **`<section>` de acciones al final del form** | ✅ SÍ — viene después del último grupo de inputs, no necesita margen extra |

### Anti-pattern

❌ Poner `lg:mt-0 lg:mb-0` en cada `<desy-input-group>` cuando son independientes. Resultado: en desktop, los labels del segundo grupo (Número, Código postal, Provincia...) quedan pegados al último input del grupo anterior, con 0px de separación visible.

❌ Asumir que `lg:mt-0` siempre es "mejor" porque "menos es más". En este contexto, separar `mt-base` (8px) entre grupos es la legibilidad correcta.

## Putting it together: estructura de wizard step

```html
<form action="proximo-paso.html">
  <div class="my-base">

    {# Botón volver (atrás) #}
    <a href="/" class="c-button c-button--transparent">
      <svg ...>←</svg>Volver
    </a>
  </div>

  {# Header del paso #}
  <div class="flex flex-col-reverse">
    <h1 id="page-title-3" class="c-h1 w-full">Dirección postal</h1>
    <p class="c-paragraph-base mb-0 text-neutral-dark">Paso 3 de 3</p>
  </div>

  {# Intro y campos comparten la rejilla madre cuando la referencia las pone juntas #}
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-lg">
    <div class="col-span-2 lg:col-span-3">
      <p class="-mt-base c-paragraph-base lg:c-paragraph-lg">
        Necesitamos estos datos para enviarte avisos puntuales sobre tus trámites y notificaciones.
      </p>
    </div>
  </div>

  {# Grupo 1: Domicilio #}
  <fieldset>
    <legend class="sr-only">Domicilio postal</legend>
    <div class="grid lg:grid-cols-4 gap-x-base">
      <!-- Tipo de vía (col-span-1) + Vía (col-span-3) -->
      <!-- Número/Escalera/Piso/Puerta (grid anidado) + Indicaciones -->
    </div>
  </fieldset>

  {# Grupo 2: Ubicación #}
  <fieldset>
    <legend class="sr-only">Ubicación</legend>
    <div class="grid lg:grid-cols-5 gap-x-base">
      <!-- CP (w-44 lg:w-full) + Provincia (col-span-2) + Municipio (col-span-2) -->
    </div>
  </fieldset>

  {# Checkbox legal #}
  <div class="c-form-group mt-base">
    <fieldset>
      <legend class="sr-only">Política de privacidad y protección de datos</legend>
      <div class="c-checkboxes" data-module="c-checkboxes">
        <!-- checkbox + label -->
      </div>
    </fieldset>
  </div>

  {# Acciones #}
  <section class="mt-base mb-base lg:mt-0 lg:mb-0" aria-labelledby="acciones-de-pagina-3">
    <h2 id="acciones-de-pagina-3" class="sr-only">Acciones de página</h2>
    <ul class="flex flex-wrap gap-sm">
      <li><button type="submit" class="c-button c-button--primary">Siguiente paso</button></li>
      <li><button class="c-button c-button--transparent">Saltar</button></li>
    </ul>
  </section>
</form>
```

**Notas finales:**
- Cada input individual usa los patrones de `w-full` / `lg:w-full` / `w-44 lg:w-full` documentados en `desy-implement-component` (PR paralelo).
- Los headings (H1, H2) dentro de grid también llevan `w-full`.
- Los párrafos intro pueden usar `col-span-*` para indicar columnas a ocupar en lugar de `w-full`.

## Otros patrones estructurales (no son forms)

Los patrones estructurales de maquetación aplican también a cards, cabeceras, listados, FAQs, errores, notificaciones. El skill `desy-implement-pattern` documenta **qué patrón de negocio** usar; este skill documenta **cómo estructurar la maquetación** cuando esos patrones se renderizan.

### Cabecera con skip-link (header pattern)

Convención oficial de DESY (ver `_pattern.cabecera-editar.njk` y `_pattern.cabecera-item.njk`):

```html
<header class="z-40 bg-white border-b border-neutral-base">
  <div class="container mx-auto px-base">
    <!-- headerSkipLinkBlock — SIEMPRE primero para accesibilidad -->
    <a href="#content" class="c-skip-link">Saltar al contenido principal</a>
    <!-- /headerSkipLinkBlock -->
    <div class="lg:flex lg:flex-wrap lg:w-full py-base">
      <div class="flex-1 mb-base lg:mb-0">
        <!-- headerTitleBlock -->
        <h1 class="c-h1">Título de la página</h1>
        <!-- /headerTitleBlock -->
      </div>
      <!-- headerActionsBlock -->
      <section aria-labelledby="acciones-de-cabecera">
        <h2 id="acciones-de-cabecera" class="sr-only">Menú de acciones</h2>
        <ul class="flex flex-wrap flex-col-reverse lg:flex-row-reverse gap-sm lg:items-center lg:ml-auto lg:pl-base">
          <li><button class="c-button c-button--primary c-button--sm">Guardar y salir</button></li>
          <li><button class="c-button c-button--sm">Guardar</button></li>
          <li><button class="c-button c-button--sm">Salir</button></li>
        </ul>
      </section>
      <!-- /headerActionsBlock -->
    </div>
  </div>
</header>
```

**Reglas:**

* `z-40` para que el header quede por encima del contenido scrollable.
* `border-b border-neutral-base` separa visualmente del main.
* `container mx-auto px-base` alinea el contenido al ancho del container de DESY.
* Skip-link **SIEMPRE PRIMERO** dentro del header (accesibilidad WCAG 2.4.1).
* Acciones a la derecha en desktop con `lg:ml-auto lg:pl-base`.

### Subcabecera de detalle (subheaderBlock)

Cuándo usarlo: páginas de detalle de un trámite, expediente o ficha con migas,
título, metadatos desplegables y pestañas de navegación. Es una composición
concreta que se sobrescribe en `subheaderBlock`; no es un bloque ausente.
`logged-selector-subheader` ya trae una subcabecera demo con los sub-bloques
`subheaderNavigation`, `subheaderActions`, `subheaderTitle` y `subheaderMenu`.

Composición observada:

- `componentBreadcrumbs` con las migas (`items[{text, href}]`).
- Un `h3` con una etiqueta pequeña («Trámite») y el título visible en un
  `span` con `lg:c-h2`.
- `componentDetails` («Mostrar detalles») con un grid
  `lg:grid-cols-4 lg:gap-lg` y varios `componentDescriptionList`; la columna
  central puede ocupar `col-span-2`.
- `componentMenuHorizontal` con `c-menu-horizontal--tabs-mobile` e iconos
  `lg:hidden` para las pestañas.

Regla de jerarquía: el título visible del trámite va en el `h3` de la
subcabecera; el `h1` único de la página es el título de sección («Seguimiento»
u otro) y puede ir con `lg:sr-only` si el gold no lo muestra en escritorio. No
conviertas el título del trámite en un `h1` visible para «cumplir a11y»: se
rompe la paridad visual. El inventario de bloques de
`desy-choose-page-template` (`subheaderBlock` y sub-bloques) enlaza a este
patrón.

### Cards grid (misma altura)

Convención oficial de DESY (ver `_pattern.cards-misma-altura.njk`):

> **No copies el `<article>` a mano.** Es el HTML que genera `componentCard`;
> usa el macro con `{% call %}` (ver `desy-implement-component` → «Macros con
> `caller` (solo `desy-html`)»). El ejemplo queda para leer la estructura y las
> clases.

```njk
{% from "components/card/_macro.card.njk" import componentCard %}

<ul class="grid grid-cols-2 lg:grid-cols-4 content-stretch gap-base">
  <li>
    {% call componentCard({
      "classes": "h-full",
      "containerClasses": "h-full p-base border border-neutral-base rounded-sm relative hover:bg-neutral-light"
    }) %}
      <h3 id="titulo-card-1" class="c-h3">
        <a href="#" class="c-link c-link--full">Servicios sociales</a>
      </h3>
      <div class="prose max-w-none mb-base">
        <p>Información de discapacidad, dependencia y hogares.</p>
      </div>
    {% endcall %}
  </li>
  <li>
    {% call componentCard({
      "classes": "h-full",
      "containerClasses": "h-full p-base border border-neutral-base rounded-sm relative hover:bg-neutral-light"
    }) %}
      <h3 id="titulo-card-2" class="c-h3">
        <a href="#" class="c-link c-link--full">Oposiciones</a>
      </h3>
      <div class="prose max-w-none mb-base">
        <p>Consulta las próximas oposiciones.</p>
      </div>
    {% endcall %}
  </li>
  <!-- ... más cards ... -->
</ul>
```

**Reglas:**

* `<ul>` con `<li>` por cada card (semántica de lista).
* Las cards de una colección (noticias, accesos, trámites) van en `<ul>/<li>`, no en una pila de `<div>`; si el CSS impide la lista (por ejemplo, `display: contents` que rompa el grid), conserva el papel con `role="list"`/`role="listitem"` y documenta la excepción. Para el contexto de las acciones repetidas («Ver más», «Más»), ver `desy-validate-accessibility` → «Botones».
* `grid-cols-2 lg:grid-cols-4` (mobile 2 cols, desktop 4 cols).
* `content-stretch gap-base` — `content-stretch` hace que los items del grid tengan la misma altura; `gap-base` separa las celdas.
* `h-full` en cada `<article>` para que el contenido crezca dentro del item.
* `border border-neutral-base rounded-sm` para card con borde sutil.
* `hover:bg-neutral-light` para feedback visual al pasar el ratón.
* `c-link c-link--full` en el `<a>` del título para que TODO el card sea clickable (no solo el texto) **solo si la card tiene un único enlace y ningún botón ni otro interactivo**. Si hay un botón, un button-link o más de un enlace, el título va con `c-link` normal, la card no lleva `hover:bg-neutral-light` ni `c-link--full`, y el botón conserva su `aria-labelledby` al título (el `::after` del `--full` taparía el botón).
* `prose max-w-none` para contenido con tipografía enriquecida.

### Error message (role="alert")

Convención oficial de DESY (ver `_pattern.errores-estaticos.njk` y `_pattern.errores-javascript.njk`):

```html
<div role="alert" class="border border-error-base bg-error-lighter rounded-sm p-base mb-base">
  <div class="flex items-start">
    <svg class="w-5 h-5 text-error-base mr-base flex-shrink-0" aria-label="Error" viewBox="0 0 140 140">
      <!-- icono de error (X o triángulo) -->
    </svg>
    <div class="flex-1">
      <h3 class="c-h3 text-error-base">Ha ocurrido un error</h3>
      <p class="c-paragraph-base mt-xs">No se ha podido procesar la solicitud. Inténtalo de nuevo.</p>
      <button class="c-button c-button--primary mt-base">Reintentar</button>
    </div>
  </div>
</div>
```

**Reglas:**

* `role="alert"` es **obligatorio** (live region — los screen readers lo anuncian automáticamente).
* `aria-labelledby` o `aria-label` en el icono SVG para accesibilidad.
* Color semántico: `text-error-base` y `bg-error-lighter` (o `bg-warning-lighter` para warnings).
* Icono + mensaje + acción correctiva (botón Reintentar, enlace Reportar error, etc.).

### Notification / toast (role="status")

Convención oficial de DESY (ver `_pattern.notificacion-identificado.njk`):

```html
<div class="c-notification c-notification--success mt-base" role="status" aria-live="polite">
  <div class="h-full mr-base">
    <svg class="w-5 h-5 text-success-dark" aria-label="Éxito" viewBox="0 0 140 140">
      <!-- icono de check -->
    </svg>
  </div>
  <div class="lg:flex flex-1 self-center">
    <div class="lg:flex-1 lg:self-center">
      <p id="notif-success-title" class="font-bold pr-base focus:outline-hidden focus:underline" tabindex="-1">
        El documento se ha cargado correctamente
      </p>
    </div>
    <div class="absolute top-0 right-0 p-sm">
      <button type="button" class="c-notification-button__close p-sm focus:bg-warning-base focus:border-warning-base focus:shadow-outline-black focus:text-black focus:outline-hidden" aria-label="Cerrar notificación">
        <svg class="w-4 h-4 pointer-events-none" viewBox="0 0 140 140" aria-hidden="true" role="presentation">
          <!-- icono de X -->
        </svg>
      </button>
    </div>
  </div>
</div>
```

**Reglas:**

* `role="status" aria-live="polite"` para notificaciones de éxito (no interrumpe al screen reader).
* `role="alert"` SOLO para errores que requieren atención inmediata.
* `c-notification c-notification--success` (o `--error`, `--warning`, `--info`) para variante visual.
* Botón de cerrar con `aria-label="Cerrar notificación"`.
* `tabindex="-1"` en el título para que screen readers puedan enfocarlo programáticamente.

### FAQs acordeón

Convención oficial de DESY (ver `_pattern.faqs-acordeon.njk`):

```html
<h2 class="c-h3">Preguntas frecuentes</h2>
<div class="c-accordion" data-module="c-accordion">
  <details>
    <summary>
      <h3 class="c-h4 flex-1">¿Qué hacer si surge un error?</h3>
      <svg class="w-4 h-4" aria-hidden="true"><!-- chevron --></svg>
    </summary>
    <div class="py-base">
      <p class="c-paragraph-base">Respuesta de la FAQ...</p>
    </div>
  </details>
  <details>
    <summary>
      <h3 class="c-h4 flex-1">¿Cómo dar permisos a una persona?</h3>
      <svg class="w-4 h-4" aria-hidden="true"><!-- chevron --></svg>
    </summary>
    <div class="py-base">
      <p class="c-paragraph-base">Otra respuesta...</p>
    </div>
  </details>
</div>
```

**Reglas:**

* Usar `<details>` + `<summary>` HTML nativo (sin JavaScript).
* `<h3>` dentro del `<summary>` para que screen readers anuncien correctamente.
* Chevron (SVG) al final del `<summary>` con `aria-hidden="true"` (decorativo).
* `allowMultiple` solo si la pregunta del usuario lo requiere (normalmente un solo acordeón abierto a la vez).
* Si necesitas un comportamiento más complejo (e.g. analítica de apertura), usa `componentAccordion` con JS.

## Convención de bloques `<!-- blockName -->`

En las páginas oficiales del sitio DESY, las secciones dentro de `<form>` o del layout principal están delimitadas por comentarios HTML con el formato `<!-- blockName -->` y `<!-- /blockName -->`. Esta convención es usada por el `markdown-generator` (script de `markdown-generator.config.js`) para extraer secciones al generar la documentación.

```html
<form>
  <!-- notificationHeaderBlock -->
  <!-- /notificationHeaderBlock -->

  <!-- contentBlock -->
  <fieldset>
    <legend class="sr-only">Datos de identidad</legend>
    <!-- contenido del grupo -->
  </fieldset>
  <!-- /contentBlock -->

  <!-- notificationFooterBlock -->
  <!-- /notificationFooterBlock -->
</form>
```

**Reglas:**

* Comentarios `<!-- blockName -->` y `<!-- /blockName -->` son **exactamente simétricos** (mismo `blockName`).
* El `blockName` sigue convención `kebab-case` y empieza con la categoría (e.g. `header`, `content`, `notification`, `actions`).
* Los bloques se usan para delimitar secciones que el markdown-generator puede extraer y documentar.
* Si tu proyecto no usa markdown-generator, la convención sigue siendo útil para organizar el HTML y hacer bloques claramente identificables.

## Anti-patterns estructurales (adicionales)

Además de los anti-patterns ya documentados al inicio:

❌ **`flex-column-reverse` (con guion).** Esta clase NO existe en Tailwind. Es un bug del repo oficial `gorilas/desy.aragon.es` presente en 5 archivos (e.g. `_pattern.acciones-de-cabecera.njk`). La clase correcta es `flex-col-reverse`. Si copias el código del repo tal cual, el patrón de acciones no funcionará en mobile. **Siempre reemplaza `flex-column-reverse` por `flex-col-reverse`** al implementar.

❌ **`<div>` con `role="group"` en lugar de `<fieldset>`.** Para agrupar inputs relacionados semánticamente, usa `<fieldset><legend>` (con legend sr-only si no debe verse). `role="group"` no es estándar y no lo reconoce screen readers consistentemente.

❌ **Skip-link fuera del header o como `<button>`.** Debe ser `<a href="#content">` dentro del `<header>` (o antes del `<main>`). Como `<button>` no funciona porque no tiene href.

❌ **Cards con altura fija (`height: 200px`) en lugar de `h-full`.** Las cards en grid deben tener `h-full` para que igualen altura con las demás. Altura fija rompe en mobile y con contenido variable.

❌ **Notificaciones sin `role="status"` o `role="alert"`.** Sin live region, los screen readers no anuncian el cambio. Errores usan `role="alert"`, éxitos/información usan `role="status"`.

❌ **Botón cerrar notificación sin `aria-label`.** El botón X debe tener `aria-label="Cerrar notificación"` porque solo tiene icono (sin texto).

❌ **Cards grid usando `<div>` en lugar de `<ul>/<li>`.** La semántica de lista es importante para screen readers y navegación por items. Usa `<ul>` para el contenedor y `<li>` para cada card.

## Related

- **Skill: `desy-implement-component`** — sección "Ancho de inputs, selects y textareas en grid (patrón w-full)" para los 4 patrones de ancho que aplican aquí
- **Skill: `desy-implement-pattern`** — para implementar uno de los 55 patrones de negocio (cards, FAQs, errores, headers, listados, megamenu, soporte, cookies, pagination). Complementario: este skill (layout-patterns) define las convenciones ESTRUCTURALES que esos patrones usan.
- **Skill: `desy-validate-accessibility`** — para auditar el fieldset+legend sr-only, los landmarks y la jerarquía de headings tras aplicar estos patrones
- **Skill: `desy-styles-reference`** — para tokens concretos (`mt-base`, `mb-base`, `gap-x-base`, `lg:grid-cols-4`)
- **Skill: `desy-scaffold-project`** — para crear el proyecto donde va este form (paso previo)
- **Catálogo:** https://desy.aragon.es/patrones.html
- **Ejemplo gold verificado:** wizard del Paso 3 (Dirección postal) en https://desy.aragon.es/patrones.html
