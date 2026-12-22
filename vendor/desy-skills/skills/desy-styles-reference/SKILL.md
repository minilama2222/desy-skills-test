---
name: desy-styles-reference
description: "Tokens de diseño DESY (colores, espaciado, anchos, tipografía, sombras) extraídos de desy-html. Úsala SIEMPRE que vayas a escribir una clase de utilidad que no sale de una macro (mb-, mt-, p-, gap-, w-, max-w-, grid-cols-, text-, bg-) al maquetar o afinar una página DESY, al revisar código y cuando Tailwind por defecto choque con el sistema. Prohíbe los valores arbitrarios ([372px], [3.375rem]) y la escala numérica de Tailwind (p-4, gap-x-4, mb-3!). Cubre la escala canónica de 8/16/28/32 px, las familias de color primary/neutral/warning/success/info/alert y las clases c-h* y c-paragraph-*."
---

# desy-styles-reference

Catálogo de los **tokens de diseño del sistema DESY** (colores, espaciado, tipografía, sombras), extraídos directamente del source CSS de la librería `desy-html`. Referencia obligatoria antes de aplicar cualquier estilo visual en un proyecto DESY.

## Cuándo usarla
- **Triggers:** *"¿qué color uso para...?"*, *"¿qué espaciado para este gap?"*, *"`p-base` o `p-4`?"*, *"`text-primary-base` o `text-blue-700`?"*, *"`mb-lg` o `mb-7`?"*, *"el h1 me sale más pequeño que en el gold, ¿qué clase uso?"*, *"¿qué font-size tiene `c-h1`?"*, *"¿qué radio tiene el botón?"*.
- **Cargar:** on-demand en cualquier paso de implementación, especialmente cuando el output no coincide con el gold.
- **NO usar para:** implementar componente con macro existente (la macro ya aplica tokens — no tocar), generar Nunjucks (→ `desy-implement-component`; consultar este solo para overrides), proyecto que NO es starter DESY (tokens distintos), validar contraste (→ `desy-validate-accessibility`).

> **Utilidades crudas dentro de un macro:** las clases Tailwind crudas que vienen
> dentro de la plantilla de un macro de `desy-html` (por ejemplo la geometría de
> `accordion-history`: `-my-px`, `-top-px`, `-left-5`, `w-3 h-3`…) son
> responsabilidad de la librería: no las reescribas ni las sustituyas por tokens
> desde la página. La prohibición de utilidades por defecto aplica al HTML y a
> los parámetros que escribe el maquetador; si una clase cruda es necesaria para
> reproducir el gold, documéntala como excepción en la ficha del componente.

## Posición en el workflow DESY
**On-demand** — se invoca en cualquier punto de la cadena cuando hay duda sobre qué token usar. Relación estrecha con `desy-implement-component` (overrides), `desy-design-match` (discrepancias), `desy-validate-accessibility` (ratios de contraste). Workflow completo en `desy-preflight-check`.

## Errores típicos que evita
- ❌ **Utility classes Tailwind por defecto** en lugar de tokens del proyecto: `text-blue-700`, `p-4`, `text-3xl font-semibold` rompen la coherencia cromática y tipográfica del sistema.
- ❌ **Colores hex hardcodeados** (`#00607a`) en vez de `bg-primary-base`: rompe si el sistema actualiza el token central.
- ❌ **Tipografía con `text-3xl font-semibold`** en lugar de `c-h1`: la clase semántica encapsula tipo + peso + tamaño + line-height + color. El utility class solo da una parte.
- ❌ **Valores de espaciado arbitrarios** (`gap-3`, `p-5`): el sistema usa escala canónica {8, 16, 28, 32}px.
- ❌ **Sombras de focus manuales** cuando las macros ya las aplican: las macros DESY ya traen `--shadow-outline-focus` correcto.
- ❌ **`lg:grid-cols-5` "no existe"** porque no aparece en el CSS precompilado: Vite genera utilities on-demand, el precompilado no las trae todas (patrón documentado en `desy-design-match`).

## Siguiente skill típica
→ **On-demand según la duda resuelta:** si era color de componente → `desy-implement-component`; si era spacing/tipografía contra gold → `desy-design-match`; si era contraste WCAG → `desy-validate-accessibility`; si era radio/sombra → `desy-implement-layout-patterns` o `desy-implement-component`. Típicamente NO es paso final — siempre vuelve a una skill de implementación.

## Related

- `desy-implement-component` — cómo usar las macros de la librería (este skill es la base visual, implement es la aplicación práctica).
- `desy-scaffold-project` — cómo arrancar el proyecto donde se aplican estos tokens.
- `desy-validate-accessibility` — para validar que el uso de color cumple ratios WCAG (los pares `*-base` sobre `*-light` y blanco están pensados para AA).
- `desy-design-match` — para diagnosticar discrepancias visuales post-implementación.

**Aplica siempre utility classes de Tailwind 4 con los tokens semánticos del proyecto, NUNCA utility classes con valores por defecto.**

| ❌ Incorrecto | ✅ Correcto | Por qué |
|---|---|---|
| `text-blue-700` | `text-primary-base` | `text-blue-700` es de la paleta Tailwind por defecto; rompe la coherencia cromática del sistema de diseño del Gobierno de Aragón |
| `text-3xl font-semibold` (en un h1) | `c-h1` | La tipografía tiene clases semánticas dedicadas que encapsulan el sistema |
| `p-4` | `p-base` | `p-4` no existe como token del proyecto; `p-base` (= 1rem) es la unidad base del spacing |
| `text-red-600` | `text-alert-base` | El rojo del sistema de alertas tiene un matiz específico (`#d22333`), no el rojo de Tailwind |
| `bg-gray-100` | `bg-neutral-lighter` | El gris del sistema es `#f6f6f5`, más cálido que el `gray-100` de Tailwind |
| `gap-4` | `gap-base` | Mismo motivo que `p-base` |
| `rounded-md` | `rounded-sm` o `rounded` (sin prefijo → 0) | Los radius del proyecto son distintos |
| `max-w-[372px]`, `w-[205px]`, `lg:w-[59rem]` | `w-full lg:w-2/5`, `lg:w-3/4`, `col-span-2 lg:col-span-3` | Los anchos son fracciones de la columna o del grid, no px. Mide qué parte de la columna ocupa el elemento en la referencia |
| `md:grid-cols-[173px_362px_1fr]` | `lg:grid-cols-4` + `lg:col-span-N` | Las rejillas de DESY son de columnas iguales; el ancho de cada campo sale de `col-span` |
| `gap-[21px]`, `mt-[18px]` | `gap-base` o `gap-lg`, `mt-base` | Un valor arbitrario se redondea al token más cercano a la referencia |
| `gap-x-4`, `px-6 pt-6`, `pb-5`, `gap-1.5` | `gap-x-base`, `px-lg pt-lg`, `pb-base`, `gap-sm` | La escala numérica de Tailwind no es la de DESY |
| `mb-3!` | `mb-sm` | El `!` final de Tailwind v4 fuerza la clase por encima de la macro: si hace falta, el token o la macro están mal elegidos |
| `style="background-color: #92949b"` | `bg-neutral-base` | Nada de `style` con colores: todos los colores del sistema tienen utilidad |

**Cómo verificar que estás usando bien los tokens:** después de `npm run build`, abre `dist/css/styles.css` y comprueba que las utility classes que usaste (`bg-primary-base`, `p-base`, etc.) aparecen en el CSS compilado. Si usaste algo como `text-3xl` y NO aparece, el sistema de diseño lo está ignorando.

## Colores (tokens semánticos del proyecto)

Fuente: `node_modules/desy-html/src/css/styles.css` (variables CSS que Tailwind 4 expone como utility classes).

### Paleta primaria (Gobierno de Aragón)

| Token | Valor | Uso típico |
|---|---|---|
| `--color-primary-base` | `#00607a` | Color principal: links, botones primary, acentos |
| `--color-primary-dark` | `#00475c` | Hover/active de primary |
| `--color-primary-light` | `#d6eaf0` | Fondo de elementos primary (selección, hover sutil) |

**Utility classes:** `bg-primary-base`, `bg-primary-light`, `text-primary-base`, `text-primary-dark`, `border-primary-base`, `ring-primary-base`, etc.

### Paleta neutral (texto y superficies)

| Token | Valor | Uso típico |
|---|---|---|
| `--color-neutral-dark` | `#5e616b` | Texto secundario (descripciones, hints) |
| `--color-neutral-base` | `#92949b` | Texto deshabilitado, bordes sutiles, separadores |
| `--color-neutral-light` | `#ededec` | Fondo de hover, separadores |
| `--color-neutral-lighter` | `#f6f6f5` | Fondo de página (body) |

**Utility classes:** `text-neutral-dark`, `text-neutral-base`, `bg-neutral-light`, `bg-neutral-lighter`, `border-neutral-base`, `border-neutral-dark`, `border-neutral-light`, `divide-neutral-base`.

### Paleta semántica (estados)

| Token | Valor | Uso típico |
|---|---|---|
| `--color-alert-base` | `#d22333` | Errores, validación fallida, acciones destructivas |
| `--color-alert-dark` | `#a40014` | Hover de alert |
| `--color-alert-light` | `#fbd3ce` | Fondo de error suave, bordes de error |
| `--color-warning-base` | `#fdcb33` | Foco visible, avisos |
| `--color-warning-dark` | `#b88e12` | Hover de warning |
| `--color-warning-light` | `#fef6b2` | Fondo de aviso |
| `--color-success-base` | `#24d14c` | Confirmaciones, success |
| `--color-success-dark` | `#1aa23a` | Hover de success |
| `--color-success-light` | `#dcf8e2` | Fondo de success |
| `--color-info-base` | `#fa99002` | Información |
| `--color-info-dark` | `#c97a00` | Hover de info |
| `--color-info-light` | `#feebcc` | Fondo de info |

**Utility classes:** `text-alert-base`, `bg-alert-light`, `border-alert-base`, `text-warning-base`, `bg-success-light`, etc.

### Tipografía estructural

| Token | Valor | Uso típico |
|---|---|---|
| `--color-heading-base` | `#3c4c5c` | Color base de headings (si no usas las clases `c-h*`) |
| `--color-heading-dark` | `#26374a` | Headings destacados |
| `--color-code` | `#c10007` | Texto de `<code>` |

### Básicos

| Token | Valor | Uso típico |
|---|---|---|
| `--color-white` | `#ffffff` | Fondo de cards, botones secundarios |
| `--color-black` | `#1f2331` | Texto principal, focus rings, sombras |
| `--color-transparent` | `transparent` | Fondos invisibles |

## Espaciado (escala de tokens del proyecto)

**Unidad base: 1rem (`--spacing-base`).** Todo el espaciado del proyecto se basa en múltiplos de esta unidad. NO uses valores arbitrarios (`p-4`, `m-2`, `gap-3`) — usa los tokens.

| Token | Valor | Equivalente aproximado | Uso típico |
|---|---|---|---|
| `--spacing-xs` | 0.25rem | ~4px | Espaciado muy fino (entre icono y texto inline) |
| `--spacing-sm` | 0.5rem | ~8px | Separación pequeña (label-input, texto-texto) |
| `--spacing-base` | 1rem | 16px | **Unidad base** — separación estándar entre bloques |
| `--spacing-lg` | 1.75rem | ~28px | Separación entre secciones de la misma página |
| `--spacing-xl` | 2.5rem | ~40px | Separación entre bloques principales (form-botones) |
| `--spacing-2xl` | 5rem | ~80px | Separación entre secciones de la página |
| `--spacing-3xl` | 10rem | ~160px | Separación entre hero y contenido |

**Utility classes (todas funcionan con los tokens):**

- **Padding:** `p-base`, `p-sm`, `p-lg`, `px-base`, `py-base`, `pt-base`, `pb-base`, `p-xs`, `p-xl`, `p-2xl`, `p-3xl`, etc.
- **Margin:** `m-base`, `mt-sm`, `mb-lg`, `mx-auto`, `my-base`, etc.
- **Gap (flex/grid):** `gap-base`, `gap-sm`, `gap-lg`, `gap-x-base`, `gap-y-sm`
- **Space-between (con `>`):** `space-y-base`, `space-y-sm`

**Importante:** el sistema no tiene `p-4` o `m-2`. Si necesitas `1rem` usa `p-base`; si necesitas `0.5rem` usa `p-sm`; si necesitas `0.25rem` usa `p-xs`. Si necesitas un valor que no está en la escala, probablemente no lo necesitas — usa el token más cercano.

## Tipografía (clases semánticas `c-h*` y `c-paragraph-*`)

Fuente de verdad de la tipografía. Resumen:

| Elemento | Clase | Notas |
|---|---|---|
| Título principal | `c-h1` | Uno por página. En portales, `c-h1 lg:c-h0` (40 px en desktop) |
| Subtítulo | `c-h2` | En portales, las secciones son `c-h3 lg:c-h2` |
| Encabezado menor | `c-h3` | |
| Encabezado auxiliar | `c-h4` | |
| Párrafo estándar | `c-paragraph-base` | Default para `<p>` |
| Párrafo destacado (lead, bajo el H1) | `c-paragraph-lg` | En formularios por pasos, `-mt-base c-paragraph-base lg:c-paragraph-lg`. **`c-paragraph-lead` no existe** en `desy-html`: no la uses |
| Párrafo pequeño | `c-paragraph-sm` | Hints, notas, metadatos |

**Regla:** para tipografía, `c-h*` o `c-paragraph-*`, con prefijo `lg:` si la referencia cambia de tamaño en desktop. La excepción es el título del patrón `cabecera-item` (`sm:flex-1 font-bold text-2xl leading-tight mb-xs`), que el patrón oficial escribe con utilidades: cópialo tal cual.

### Combinaciones habituales

- `<h2 class="c-h1 c-anchor-scroll-edit">Sección</h2>` — H2 con estilo de H1 y ancla editable.
- `<p class="c-paragraph-base mb-0">` — párrafo estándar sin margen inferior.
- `<p class="c-paragraph-base">` — párrafo estándar con margen inferior.

### Reglas prácticas

1. **Un H1 con `c-h1` por página** (o un H2 con `c-h1` si la jerarquía visual lo requiere).
2. **Párrafos siempre con `c-paragraph-base`**, o `c-paragraph-lg` si es intro (con `lg:` si solo crece en desktop: `-mt-base c-paragraph-base lg:c-paragraph-lg`). `c-paragraph-lead` no existe en `desy-html`.
3. **NO** usar `text-*`, `font-*`, `leading-*` para tipografía — son la antítesis del sistema de diseño.
4. **Excepción:** spacing (`mb-base`, `mt-sm`) y color contextual (`text-primary-base` para acentos) sí se pueden aplicar como utility classes encima de las `c-*`.

### Listas

| Elemento | Clase | Notas |
|---|---|---|
| Lista con viñetas | `c-ul` | `<ul class="c-ul">`; punto, sangría y separación entre ítems ya incluidos. Variante sin puntos: `c-ul--no-bullets` |
| Lista numerada | `c-ol` | `<ol class="c-ol">`; numeración, sangría y separación entre ítems ya incluidas |
| Lista con separadores | `divide-y divide-neutral-base` | Para ítems separados por líneas horizontales; `neutral-base` es el color de separadores del sistema |

**Regla:** para listas de contenido no imites con `list-disc` / `list-decimal` / `space-y-*`; usa `c-ul` / `c-ol`. Si necesitas separadores entre ítems, usa `divide-y` con `divide-neutral-base` (como hace `links-list` por defecto). No uses `c-ul` / `c-ol` para rejillas de cards: ahí la lista es `<ul class="grid …">` (ver `desy-validate-accessibility` → «Listas y elementos repetidos»).

### Peso: `strong` es semibold, `font-bold` es bold

`desy-html` define `strong` como **semibold** (`base.css`: `strong { @apply font-semibold; }`). Por eso:

- **`strong`** — énfasis **semibold**. Es lo que sale por defecto; no lo uses cuando la referencia se ve bold.
- **`font-bold`** — bold de verdad. Solo para un **encabezado** o un tramo que **simula** un encabezado (por ejemplo, la palabra «Encabezado» dentro de un párrafo de la página de tipografía). No es la negrita genérica.
- **`c-h*`** — para un encabezado real (`<h1>`–`<h4>`). Ahí manda la clase semántica, no `font-bold`.

## Sombras y focus (tokens específicos)

El proyecto tiene sombras semánticas para focus rings y elevación:

| Token | Valor | Uso |
|---|---|---|
| `--shadow-outline-focus` | `inset 0 -2px 0 0 var(--color-black)` | Foco de links y botones |
| `--shadow-outline-focus-input` | `inset 0 0 0 3px var(--color-black)` | Foco de inputs (alto contraste) |
| `--shadow-outline-black` | `0 0 0 3px var(--color-black)` | Foco externo |
| `--shadow-outline-warning` | `0 0 0 3px var(--color-warning-base)` | Foco amarillo (legacy, no recomendado) |
| `--shadow-outline-alert` | `0 0 0 2px var(--color-alert-base)` | Foco de error |
| `--shadow-solid-primary-base` | `0 1px 0 0 var(--color-primary-base)` | Sombras sólidas (1px) sobre primary |

**Regla:** el foco de los componentes ya está implementado en las macros (`c-button`, `c-input`). No añadas sombras de focus manuales. Para focus personalizado, usa `--shadow-outline-focus` (negro inset) — es el patrón consistente del sistema.

## Radius (redondeo de bordes)

Los radius del proyecto son discretos. No uses `rounded-md` ni `rounded-lg` por defecto:

| Token | Valor | Uso |
|---|---|---|
| `--radius-xs` | 0.125rem | Bordes muy sutiles (a veces invisible) |
| `--radius-sm` | 0.25rem | **Default** para inputs, botones, cards (lo aplica Tailwind como `rounded-sm`) |
| `--radius-lg` | 0.5rem | Cards grandes, modales |

**Utility classes:** `rounded-xs`, `rounded-sm`, `rounded-lg`. Si quieres sin redondeo: `rounded-none`.

## Iconografía (inline SVG, no archivos externos)

**Regla:** los iconos de DESY van **inline en el HTML/TSX**, no como archivos externos. Cada macro que necesita icono lo acepta como parámetro `icon` o lo incluye directo en su template.

**Familias y tamaños** (página oficial: [`componente-iconos.html.md`](https://desy.aragon.es/componente-iconos.html.md)):
- ≤24 px: **Streamline Core Solid**; 10/14/16/24 para accionables y apoyo a etiquetas.
- >24 px: **Streamline Ultimate Bold**; 32 (ítem), **36 (cards)**, 64 (modales).
- En una card, el icono va a 36 px en escritorio y 24 en móvil (`w-6 h-6 lg:w-9 lg:h-9`).

**Si necesitas un icono específico** que no esté en una macro:
1. No hay un sprite en `desy-html`: los SVG van inline. Mira los ejemplos de la página del componente (`componente-...-codigo.html.md`) o la página de Iconos para la familia y el tamaño.
2. Si el icono no está en la doc, descárgalo de la librería Streamline/Figma Community de DESY e incrústalo inline.

**Regla para SVG inline:** `aria-hidden="true"` y `focusable="false"` en iconos decorativos; `role="img"` y `aria-label="..."` en iconos con significado.

## Componentes con `c-*` (bloques UI completos)

Para 107 bloques UI ya implementados (botones, inputs, tablas, modales, menús, etc.), consulta el catálogo oficial (`https://desy.aragon.es/componentes.html.md`) y las carpetas de `node_modules/desy-html/src/templates/components/`. Los más usados:

- `c-button`, `c-button--primary`, `c-button--secondary`, `c-button--alert`, `c-button--sm/base/lg`
- `c-input`, `c-input--sm/base/lg`
- `c-breadcrumbs`
- `c-link`, `c-link--neutral`, `c-link--alert`
- `c-pill`, `c-pill--primary/alert/success/warning`
- `c-notification`, `c-notification--primary/alert/success/warning`
- `c-table`, `c-table-advanced`, `c-table--no-responsive`
- `c-skip-link`, `c-form-group`, `c-form-group--error`

## Cómo verificar que el output usa los tokens del proyecto

**Checklist de auto-verificación post-build:**

1. `npm run build` termina sin errores
2. Abre `dist/css/styles.css` y comprueba que las utility classes que usaste (`bg-primary-base`, `p-base`, etc.) aparecen en el archivo
3. Si una utility class que usaste **NO** aparece en el CSS compilado, significa que Tailwind 4 no la reconoce — probablemente usaste un valor por defecto en lugar del token del proyecto
4. Compara el output visualmente con el gold oficial — si los colores o espaciados difieren, probablemente hay un token que no se aplicó

**Comando de verificación rápida (en la raíz del proyecto):**

```bash
# ¿Qué utility classes se generaron en el CSS compilado?
grep -oE '\.(bg|text|border|p|m|gap)-(primary|neutral|alert|warning|success|info)' dist/css/styles.css | sort -u
```

Si la lista de utility classes que ves en el grep NO incluye las que tú escribiste, revisa los tokens.

**Autocomprobación de las clases que escribiste**, en el fuente de la página (no en el CSS compilado). Tiene que salir vacío; si una coincidencia viene copiada tal cual de un patrón oficial, déjala:

```bash
grep -oE '(class=|"classes": )"[^"]*"' src/<pagina>.html | grep -E '\[[^]]+\]|(^|[ ":])-?[mp][trblxy]?-[1-9][0-9.]*( |"|!)|(^|[ ":])gap(-[xy])?-[1-9][0-9.]*( |"|!)|[a-z0-9]!( |")'
```

## Ejemplos: bueno vs malo

### ❌ Malo (utility Tailwind por defecto)

```html
<h1 class="text-3xl font-semibold mb-4 text-gray-900">Datos de identidad</h1>
<p class="text-base text-gray-700 leading-normal mb-2">Indica tus datos...</p>
<button class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">Siguiente</button>
```

**Problemas:**
- `text-3xl font-semibold` → debería ser `c-h1`
- `text-gray-900` → debería ser `text-black` o `text-heading-dark` (gris del proyecto)
- `bg-blue-600` → debería ser `bg-primary-base`
- `rounded-md` → debería ser `rounded-sm`

### ✅ Bueno (tokens del proyecto)

```html
<h1 class="c-h1">Datos de identidad</h1>
<p class="c-paragraph-base">Indica tus datos...</p>
<button class="c-button c-button--primary">Siguiente</button>
```

**Para casos donde necesitas tokens sueltos (no hay macro):**

```html
<!-- Eyebrow encima del h1 -->
<p class="text-sm font-semibold text-primary-base">Paso 1 de 3</p>
<!-- Equivalente con c-paragraph-sm: -->
<p class="c-paragraph-sm text-primary-base">Paso 1 de 3</p>

<!-- Separación entre bloques -->
<div class="py-xl">...</div>
<!-- Equivalente en spacing: -->
<div class="py-2xl">...</div>

<!-- Fondo neutro sutil -->
<section class="bg-neutral-lighter p-base">...</section>
```

## Cuándo este skill NO se necesita

- Estás implementando un componente con macro existente (`componentButton`, `componentInput`, etc.) → no toques tokens, la macro ya los aplica
- Estás modificando `custom.css` del proyecto para overrides específicos del proyecto → usa este skill como referencia pero el override es legítimo
- Estás en un proyecto que **no** es un starter DESY → este skill no aplica, el sistema de diseño es otro

**Criterio para overrides en `custom.css`:** un override es legítimo solo si no
hay utilidad ni token que lo resuelva; debe ser mínimo, con un comentario de por
qué, y no duplicar una clase oficial. Antes de crear una clase propia, comprueba
si Tailwind o una clase de DESY ya lo resuelven (por ejemplo, un círculo
numerado se resuelve con `rounded-full`, `aspect-auto`, `text-center` y los
tokens de tamaño y color; no hace falta una clase nueva). Si el override no se
puede justificar en una línea, no lo hagas.

## Anti-patterns

- ❌ Usar `text-blue-*`, `text-red-*`, `text-green-*` de Tailwind por defecto
- ❌ Usar `text-3xl`, `text-4xl` o `font-bold` **en un encabezado real** en lugar de `c-h*`. (`font-bold` sí para un tramo bold dentro de un texto que simula un encabezado; `strong` es semibold, no bold.)
- ❌ Usar `p-4`, `m-2`, `gap-3` (valores arbitrarios de Tailwind en lugar de tokens)
- ❌ Usar `bg-gray-*` para fondos neutros (debería ser `bg-neutral-*`)
- ❌ Usar `rounded-md/lg` sin verificar el radius del proyecto
- ❌ Añadir sombras de focus manuales en lugar de las que ya aplican las macros
- ❌ Hardcodear colores hex (`#00607a`) en lugar de `bg-primary-base`
- ❌ Reescribir o sustituir por tokens las utilidades crudas internas de un macro de `desy-html` (son de la librería; ver «Cuándo usarla»)

## Related

- `desy-implement-component` — cómo usar las macros de la librería (este skill es la base visual, implement es la aplicación práctica)
- `desy-scaffold-project` — cómo arrancar el proyecto donde se aplican estos tokens
- `desy-validate-accessibility` — para validar que el uso de color cumple ratios WCAG (los pares `*-base` sobre `*-light` y blanco están pensados para AA)
