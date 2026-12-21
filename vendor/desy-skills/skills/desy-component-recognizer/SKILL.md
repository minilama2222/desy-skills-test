---
name: desy-component-recognizer
description: "Reconoce componentes del Design System DESY (Digital Service Standard) a partir de imágenes (mockups, screenshots). Usa el catálogo de descripciones visuales de los 57 componentes y sus 653 ejemplos. Output: tabla con componente, variante, ubicación, notas."
---

# desy-component-recognizer

Skill para identificar componentes UI del Design System DESY analizando imágenes (mockups, screenshots, fotos de pizarras, etc.). Combina visión multimodal con un catálogo de descripciones visuales mantenidas por el equipo de SDA (Servicios Digitales de Aragón).

## Cuándo usarla
- **Triggers:** *"qué componentes tiene esta imagen"*, *"reconoce los componentes"*, *"identifica el stack"*, *"qué hay en este mockup"*, *"mapea este diseño a DESY"*, *"audita qué componentes usa este diseño"*, *"como este mockup pero con X cambios"*.
- **Cargar:** solo si hay imagen de referencia. Caso especial: sirve también para **validar** implementación contra catálogo (no solo extracción fría).
- **NO usar para:** implementar componente ya identificado (→ `desy-implement-component`), sin imagen (no hay qué reconocer), elegir plantilla (→ `desy-choose-page-template` primero).

## Posición en el workflow DESY
Paso **1** de la secuencia de `desy-preflight-check` — SOLO si hay imagen de referencia, antes de elegir plantilla y de escribir código.

## Errores típicos que evita
- ❌ **Saltarse esta skill cuando hay imagen** y asumir "a ojo": sesión OCX julio 2026 (maqueta 404 Portal Salud) improvisó placeholders para el footer institucional porque el agente cargó 5 skills pero NO esta. El catálogo tiene 57 componentes + 653 ejemplos con `visualDescription` escrita por SDA.
- ❌ **Confundir `alert` con `notification`**: `alert` es wrapper; `notification` es lo visible (icono + texto + X).
- ❌ **`modal` vs `dialog` vs `drawer`**: modal bloquea UI con overlay; dialog usa `<dialog>` nativo; drawer es panel lateral (offcanvas).
- ❌ **`input` vs `input-group` vs `date-input` vs `datepicker`**: atómico vs compuesto vs formato fecha vs popup calendario.
- ❌ **`table` vs `table-advanced`**: filtros/checkboxes/paginación → `table-advanced`.
- ❌ **`header-mini` vs `header` vs `header-advanced`**: 1 banda fina solo logo vs 1 banda con nav vs 3 bandas (logo / nombre portal / nav).
- ❌ **Asumir 2 ejemplos visualmente similares son el mismo componente** cuando difieren en params, JS global o pseudoclase simulada.
- ❌ **Inventar nombre de componente** cuando el catálogo tiene la variante exacta (validar contra `assets/catalog.json`).
- ❌ **Confundir el "recuadro con border 1px" del catálogo** (`componentExample`) con parte del componente.
- ❌ **Hacer «Volver», «Cancelar» o «Ver más» como `c-link`**: son `button` transparente (regla 11). Piloto 01 de desy-skills-evals (2026-10): 15 de 54 runs, los tres modelos.

## Siguiente skill típica
→ **`desy-choose-page-template`** (paso 2). → Paso 3: si la página pide un patrón de negocio, **`desy-implement-pattern`** primero; después `desy-implement-layout-patterns` y `desy-implement-component`. Tras implementar, siempre: `desy-design-match` (paso 4) + `desy-validate-accessibility` (paso 5). Si la librería aún no está decidida, antes `desy-choose-library`.

## El catálogo

El catálogo completo está en `assets/catalog.json` (~627KB) — 57 componentes y 653 ejemplos, cada uno con su `visualDescription` escrita por el equipo SDA. Estructura:

```json
{
  "<componente>": {
    "total_examples": N,
    "examples": [
      {
        "name": "por defecto",
        "description": "opcional: contexto o pseudoclase que simula",
        "data_keys": ["text", "disabled", "classes"],
        "visual_description": "Botón rectangular con borde azul de 1-2px, fondo blanco, ..."
      }
    ],
    "params": [{ "name": "...", "type": "...", "required": true, "description": "..." }]
  }
}
```

Para usar el catálogo, **cárgalo con `read` o `cat`** y haz matching contra la imagen. Es un JSON, no es enorme.

## Workflow

### Paso 1: Recibe la imagen

Cuando recibas una imagen (vía `image` tool, anexo en chat, o ruta en disco):
1. **Si la imagen es grande (>2000px de alto)**, divídela mentalmente por zonas (header, sidebar, main, footer)
2. **Detecta si es pantalla completa** (mobile, tablet, desktop) — el layout y la visibilidad de elementos cambia

### Paso 2: Análisis visual con un LLM con capacidad de visión

Usa la herramienta de visión del LLM que tengas disponible (e.g. `image` en OpenClaw, o equivalente en otros entornos) con el prompt:

```
Analiza esta imagen y lista TODOS los elementos UI visibles. Para cada elemento indica:
- Tipo de elemento (botón, input, card, tabla, etc.)
- Variante probable (primary, secondary, alert, etc.)
- Color/es principal/es
- Texto visible
- Estado (default, hover, active, focus, disabled)
- Posición en la imagen (header / sidebar / main / footer, izquierda / centro / derecha, arriba / medio / abajo)
- Si tiene icono, qué forma
```

Esto te da una **lista cruda de elementos visuales** (sin necesariamente los nombres de componentes DESY).

### Paso 3: Matching con el catálogo

Para cada elemento identificado en el paso 2:

1. **Lee el catálogo** (`assets/catalog.json`)
2. **Busca los componentes candidatos** comparando:
   - **Forma y layout** (botón rectangular, input con label, card con header+body+footer, etc.)
   - **Color** (azul primario, gris neutro, rojo alerta, etc.)
   - **Estado** (fondo sólido, borde, ghost, etc.)
   - **Posición** (header → componentHeader; input en form → componentInput o compound como input-group, date-input, etc.)
3. **Para candidatos similares** (ej: "input" vs "input-group" vs "date-input"), usa las reglas de "cuándo usar" más abajo
4. **Asigna la variante** más probable (ej: "primary", "alert", "por defecto deshabilitado")

### Paso 4: Output en tabla

Devuelve SIEMPRE en este formato (es el que espera el sistema, según `desy-identify`):

```markdown
| Nº | Componente | Variante | Tamaño | Ubicación en imagen | Notas adicionales |
|:--:|:-----------|:---------|:------:|:--------------------|:------------------|
| 1 | button | primario | base | header, derecha | "Acceder" |
| 2 | input | text | - | main, formulario | label "Nombre"; fieldset + legend sr-only «Datos de identidad» |
| 3 | input | text | - | main, formulario | label "NIF", pattern NIF/NIE; mismo fieldset que 2 |
| 4 | error-message | alert | - | main, debajo del input NIF | "Formato no válido" |
| 5 | button | primario | base | main, final del form | "Siguiente" |
| 6 | button | transparente | base | main, final del form | "Cancelar" (regla 11) |
| 7 | footer | - | - | footer | institucional con 3 logos |
```

**Reglas para la tabla:**
- **Numerar secuencialmente** (1, 2, 3...) de arriba a abajo, izquierda a derecha
- **Una fila por componente** (no por subelemento). Ej: si ves un `input-group` con un select y dos inputs, UNA sola fila para `input-group` (no 3 filas)
- **Solo descomponer en atómicos** (button, input, label) cuando NO haya un compuesto (input-group, date-input, checkboxes, modal) que coincida
- **Variante:** la del catálogo (`primario`, `alerta`, `default`, `text`, etc.). El tamaño NO va aquí.
- **Tamaño:** obligatorio en `button`, `dropdown`, `checkboxes`, `radios` y `menubar` (`sm`, `base` o `lg`); `-` en el resto. Mídelo por la altura del control en la referencia a 1280 px: **~30 px → `sm`**, **~42 px → `base`**, **~54 px → `lg`**. Dos controles de la misma fila con la misma altura tienen el mismo tamaño.
- **El tamaño va con la clase del propio componente:** `c-dropdown--sm` en un desplegable (nunca `c-button--sm` sobre un `c-dropdown`), `c-menubar__button--sm` en los items de un menubar, `c-checkboxes--sm` en checkboxes.
- **Acciones de página** («Guardar», «Cancelar», «Volver», «Acción principal»): `base` salvo que la referencia muestre otra altura. Barras de acciones de tabla y desplegables dentro de cards: `sm`.
- **Ubicación:** header/nav/main/aside/footer + posición relativa
- **Notas:** texto visible, iconos, colores específicos, relaciones con otros componentes
- **Grupos de campos → fieldset.** Cada grupo de inputs bajo un título visible («Datos de identidad», «Datos de contacto», «Dirección postal») o encerrado en un bloque se anota en Notas como `fieldset + legend sr-only «<título del grupo>»`. El checkbox legal («Acepto la política de privacidad») lleva **su propio** fieldset: `fieldset + legend sr-only «Política de privacidad»`. Si el título del grupo es un h2 visible, el h2 va fuera del fieldset y la legend lo repite oculta: nunca `legend class="c-h2"`. Estructura en `desy-implement-layout-patterns` → «Fieldset+legend sr-only para grupos semánticos».

## Reglas críticas de matching

Estas son las confusiones más comunes — revísalas SIEMPRE antes de proponer un componente:

### 1. **"dialog" NO es un botón, es el resultado de hacer click**

`componentDialog` se invoca con un `<button>` que tiene el `data-module="c-dialog"` o `data-dialog-open` y un `<div data-module="c-dialog-content">` con el contenido del diálogo. **En el screenshot verás el botón (que parece un button normal), NO el diálogo (que está oculto).** Si ves un modal o diálogo visible, ya está abierto. Identifica el botón que lo dispara.

### 2. **"modal" vs "dialog" vs "drawer"**

- `modal`: bloquea toda la UI, fondo oscuro overlay, contenido centrado. Es el "modal tradicional"
- `dialog`: similar al modal pero más semántico, usa el `<dialog>` nativo de HTML. Para confirmaciones
- `drawer`: panel lateral que entra desde un lado (derecha/izquierda/abajo). NO bloquea toda la UI

Si ves overlay oscuro cubriendo la página → modal o dialog. Si ves panel lateral → drawer (que es un pattern de offcanvas en DESY, no un componente directo).

### 3. **"input" vs "input-group" vs "date-input" vs "datepicker"**

- `input` (componente atómico): UN solo control con su label. Default de la librería. Un campo con label, hint o error **no** lo convierte en `input-group`.
- `input-group`: agrupación **semántica de N controles** (`input` y/o `select`) presentados como una unidad en la misma línea. Se renderiza con `componentInputGroup`, cuyo `items[]` contiene cada control (un `input`, o un `select` si el ítem lleva `isSelect`); el grupo puede llevar `hint`, `errorMessage`, `fieldset` y separadores (`divider`).
- `date-input`: campo de **fecha o de hora** (horas/minutos/segundos) con formato y validación específicos
- `datepicker`: calendario popup que aparece al hacer click en un date-input

**Cómo distinguirlos: busca la unidad semántica, no el número de labels.** Un campo suelto con su label —aunque tenga hint o error— es `input`. Si dos o más controles forman **una sola unidad** en la misma línea, es `input-group`: el caso típico es un `select` y un `input` que se leen juntos («Tipo de vía» + «Vía», «Prefijo» + «Teléfono», «Importe» + «Divisa»). Una fila de campos independientes del mismo tipo, cada uno con su propio label y su propio valor (Número / Escalera / Piso / Puerta), es una **rejilla de atómicos**, no un `input-group`. Si el campo es de fecha **o de hora** → `date-input`, no un `input-group`. Si ves un popup calendario abierto → `datepicker`.

### 4. **"table" vs "table-advanced"**

- `table`: tabla HTML estándar con estilos DESY (`.c-table`)
- `table-advanced`: tabla con paginación, búsqueda, selección múltiple, acciones en lote. Si ves filtros, checkboxes en header, paginación → `table-advanced`

### 5. **header vs header-mini vs header-advanced**

Distinguir los 3 tipos de header por la estructura visible:

- **`header-mini`**: UNA sola banda muy fina. Solo el logo (típicamente el escudo de Aragón). Sin nav, sin perfil de usuario. Aparece en páginas minimalistas (login, error 404, mapa web, accesibilidad).
- **`header`**: UNA sola banda con logo + (opcionalmente) nombre de la app + nav + perfil. Aparece en webapps con sesión iniciada.
- **`header-advanced`**: TRES bandas visibles. Banda 1: branding institucional (logo Aragón). Banda 2: nombre del portal. Banda 3: nav principal con megamenú. Aparece en portales públicos (ej: "Portal de Salud").

**Patrones visuales para distinguirlos:**
- Si ves una sola franja fina con solo el logo → `header-mini`
- Si ves una franja con logo + nombre de app + nav (todo en una línea) → `header`
- Si ves 3 franjas apiladas (logo arriba, nombre del portal en medio con fondo oscuro, nav abajo) → `header-advanced`

**Confusión típica:** a veces un header "normal" se confunde con header-advanced por tener subnav. La regla: header-advanced SIEMPRE tiene 3 bandas visualmente distintas. Header normal tiene 1 sola banda, aunque tenga subnav debajo.

### 6. **menu-horizontal vs menu-navigation vs menubar**

- `menu-horizontal`: barra de navegación horizontal simple, una sola línea
- `menu-navigation`: navegación más completa, puede tener submenús, branding integrado
- `menubar`: fila de **acciones** (no de navegación) con botones y desplegables por click. En DESY, sobre todo:
  - **Acciones sobre una tabla o un listado** (patrón «acciones de tabla»): botones pequeños en fila sobre la tabla («Importar items», «Aceptar», «Archivar», «Reenviar ▾»), normalmente con el checkbox «Seleccionar todo» a la izquierda. Cada item lleva `c-menubar__button--sm`; el que se ve como enlace, además `c-menubar__button--transparent`.
  - **Filtros de un listado** (patrones `menubar-filtro-busqueda` y `menubar-filtro-orden`): «Items y estados ▾», «Ordenar por ▾» dentro del panel de filtros.
  - Menú de aplicación tipo escritorio (Archivo, Editar, Ver…), el caso menos frecuente.

**Si ves una nav horizontal en un header web** → `menu-navigation`. Si es una nav simple con 3-4 links sin submenús → `menu-horizontal`. **Si ves dos o más acciones pequeñas en fila sobre una tabla o en un panel de filtros**, aunque mezclen enlace, botón y desplegable → **un solo `menubar` `sm`**, no `button` + `dropdown` sueltos. En la tabla de salida, una fila: `menubar | - | sm | main, sobre la tabla | Importar items (transparente), Aceptar, Reenviar (submenú)`.

Implementación: `desy-implement-component` (macro `componentMenubar` con `c-menubar__button--sm`) + el patrón oficial `https://desy.aragon.es/patrones-acciones-tabla.html.md`.

### 7. **`alert` MUESTRA un `notification` — identifica el notification, no el alert**

**Regla crítica**: el componente `alert` (componentAlert) es un **wrapper/contenedor** que casi siempre renderiza un `notification` (componentNotification) DENTRO. El notification es lo que el usuario ve: icono + texto + botón X de cerrar. El alert es solo el rectángulo con borde/fondo que lo envuelve.

- **Si ves un cuadro de aviso con icono + texto + botón cerrar:** es un `notification` (éxito, alerta, advertencia, o información). **No es alert.**
- **Si ves el wrapper (borde y fondo) sin el notification dentro:** es `alert` solo.

**Patrón de código típico:**
```njk
{{ componentAlert({
  "type": "success",
  "titleText": "...",
  "content": ...  ← aquí va el componentNotification
}) }}
```

**Variantes de notification que verás más frecuentemente:**
- `éxito` (verde, icono de check) — "Te has identificado correctamente", "Operación completada"
- `alerta` (rojo, icono de exclamación) — errores
- `advertencia` (amarillo, icono de warning) — avisos
- `información` (azul, icono de i) — información general

**Falso positivo histórico:** en el mockup `patron-pagina-acceso-cargando`, el LLM con visión reconoció "alert" cuando en realidad era un `notification` (éxito) con el texto "Te has identificado correctamente".

### 8. **Ejemplos visualmente similares ≠ mismo componente**

Dos ejemplos pueden verse casi iguales pero diferir en:
- **Parámetros** (ej: button con `text` distinto, no es otra variante — es la misma con otro label)
- **JavaScript global** que interactúa (ej: combo vs select — el combo tiene JS que filtra, el select no)
- **Pseudoclase simulada** (ej: "por defecto con estado hover" usa `ds-hover` para forzar el estilo de hover; NO es hover real)

**Si dos elementos se ven iguales y solo difiere el texto**, es el mismo componente, no es una variante nueva.

### 9. **El "recuadro con border 1px" NO es parte del componente**

En el catálogo de ejemplos (las páginas de `examples-X.html`), cada ejemplo está enmarcado por un `<div class="border border-neutral-base">` (la macro `componentExample` en `docs/_macro.component-example.njk`). **Este recuadro es del catálogo, no del componente.** Cuando analices una captura del catálogo, ignora el recuadro exterior.

### 10. **Colores de marca vs colores de UI**

- **Azul petroléo/petróleo (#00607a)** = color primario, muchos componentes
- **Verde, rojo, amarillo** = estados (success, alert, warning)
- **No confundir rojo de "alerta" con rojo de "link clickeado"** (los links visited pueden ser rojos pero NO son alert)

### 11. **Acción subrayada = `button` transparente, no `link`**

Un texto subrayado en semibold (a menudo con flecha ← o →) que **es una acción de la página** es el componente `button` en su variante `transparente` (`c-button c-button--transparent`), no `link`. Se ve casi igual que un enlace, pero tiene el padding del botón: el texto empieza unos 8–10 px más adentro que el borde del bloque.

Es `button` transparente:
- «Volver» / «Atrás», encima del título o al final de la página (con flecha ←).
- «Cancelar», «Saltar», junto a un botón primario («Guardar», «Siguiente paso»).
- «Ver más →», «Ver todos», al pie de una sección de cards o de un listado.

Es `link` (`c-link`) solo:
- dentro de texto corrido («Acepto la política de privacidad»);
- en listas de enlaces (`links-list`, pie de página, migas);
- como título enlazado de una card.

Si navega, el botón transparente es `<a href="…" class="c-button c-button--transparent">`; si actúa sobre el formulario, `<button type="button" class="c-button c-button--transparent">`. En la tabla de salida: `button | transparente | base`.

### 12. **Cuadrado de color + texto en MAYÚSCULAS = estado del item**

Un cuadrado pequeño de color seguido de una palabra en MAYÚSCULAS y semibold («PUBLICADO», «PENDIENTE», «RECHAZADO»), en la cabecera de un item o de una card, junto a una fecha, es el **estado del patrón `cabecera-item`**. No es `pill` ni un `span` con colores elegidos a ojo, y tampoco la macro `componentStatus` (esa pinta texto en negrita + icono, sin cuadrado). Marcado del patrón:

```html
<span class="inline-block w-base h-base mr-sm mt-1 lg:mt-0 bg-success-dark"></span>
<span class="flex-1 lg:flex-initial font-semibold uppercase">Publicado</span>
```

El color da el estado: `bg-success-dark` (verde), `bg-alert-base` (rojo), `bg-warning-base` (amarillo), `bg-neutral-base` (gris). En la tabla de salida: `status | éxito | - | card, bajo el título | "PUBLICADO", marcado de cabecera-item`.

### 13. **Botón que muestra u oculta un panel = `toggle`**

Un botón «Mostrar filtros», «Mostrar filtros y ordenación» o «Ver más opciones» que abre y cierra un panel de la misma página es el componente `toggle` (`c-toggle`), no un `button` con `aria-expanded` hecho a mano. Lleva **dos iconos**, uno por estado, dentro de `c-button--is-not-pressed` y `c-button--is-pressed`; el tamaño lo da el botón (`c-button--sm` si es pequeño).

En la tabla de salida: `toggle | 2 iconos | sm | main, sobre el listado | "Mostrar filtros y ordenación", controla el panel de filtros`.

## Limitaciones conocidas

- **El catálogo se generó a partir de `desy-html`; consulta la versión instalada en el proyecto (`node_modules/desy-html/package.json`) para saber si coincide.** Los componentes de `desy-angular` o `desy-ionic` no están catalogados. Si el mockup usa Ionic (mobile-first, gesture-driven) o Angular Material, NO uses este skill.
- **El catálogo no incluye patrones compuestos** (header + nav + dropdown + button = "header con menú de usuario"). El skill identifica los componentes individuales, tú los describes como "patrón compuesto" en las notas.
- **El skill no genera código.** Solo identifica. Para implementar lo identificado, usa `desy-implement-component`.
- **Estados hover/active/focus NO se ven en screenshots estáticos.** Si el screenshot NO simula estos estados, no los infieras — marca como "no visible" o "no verificable".
- **El skill puede confundirse con patrones de otros sistemas de diseño** (Bootstrap, Material, Tailwind UI, etc.). Si dudas, pregunta al usuario o pide más screenshots.

## Verificación de la identificación

Después de hacer el matching, pregúntate:

1. **¿El componente identificado existe en el catálogo?** (búscalo en `catalog.json`)
2. **¿La variante coincide con un ejemplo conocido?** (compara con `visual_description` del ejemplo)
3. **¿Hay un componente compuesto más apropiado?** (¿los controles forman una agrupación semántica en una línea? → `input-group`; si es un solo campo → `input`)
4. **¿El contexto de uso tiene sentido?** (un `input` con label "Fecha de nacimiento" → `date-input` sería más específico que `input` genérico)

Si 2+ checks fallan, re-evalúa el matching. Si todavía dudas, propón 2 candidatos y deja al usuario elegir.

## Ejemplo completo de uso

**Input:** screenshot de una página de login DESY

**Output esperado:**

```markdown
| Nº | Componente | Variante | Tamaño | Ubicación en imagen | Notas adicionales |
|:--:|:-----------|:---------|:-------|:--------------------|:------------------|
| 1 | skip-link | - | - | top, oculto hasta focus | "Saltar al contenido principal" |
| 2 | header | mini | - | header | logo Aragón, sin nav (no logueado) |
| 3 | link | primary | - | main, parte superior | "He olvidado mi contraseña" |
| 4 | input | text | - | main, formulario | label "Usuario" |
| 5 | input | password | - | main, formulario | label "Contraseña", con ojito |
| 6 | button | primary | base | main, final del form | "Acceder", ancho completo |
| 7 | link | default | - | main, debajo del form | "Crear cuenta nueva" |
| 8 | footer | - | - | footer | institucional con 3 logos |
```

## Validación con gold estándar

Si tienes un screenshot gold oficial (ej: `https://desy.aragon.es/componente-X-codigo.html.md`), compáralo con tu identificación:
- **Componentes:** ¿coinciden? (debería ser 100% para mocks del mismo sistema)
- **Variantes:** ¿coinciden? (debería ser 100% para mocks exactos)
- **Tamaños:** ¿coinciden? (`sm` en barras de acciones y cards; `base` en formularios y acciones de página)
- **Ubicación:** ¿coincide la posición relativa? (puede variar en mocks rediseñados)

Las discrepancias en mocks rediseñados son SEÑALES de mejora (ej: el usuario migró de variant `default` a variant `primary`, eso es información valiosa).

## Linter de variantes (post-reconocimiento)

Después de hacer el matching, **valida tu output con el linter** en `assets/linter.py` (~80 líneas, sin deps externas).

**Qué hace:**
- ✅ **OK**: variante documentada en el catálogo (match exacto, substring, o fuzzy tras normalización español↔inglés)
- 🟡 **COMPOSITION**: combinación no documentada, pero los modificadores atómicos sí existen (ej: "con múltiples links" sobre "por defecto")
- 🟣 **CSS_CLASS**: rechazada porque parece una CLASE CSS (`c-link`, `ds-focus`, etc.), no una variante
- 🟠 **SUSPICIOUS**: contiene `ds-focus` o `estado focus` — **clase demo, no de producción**
- ⚠️ **WARNING**: variante no documentada — **decisión humana**
- ❌ **UNKNOWN**: componente no existe en el catálogo

**Uso:**
```bash
# 1. Tu output del recognizer (componente, variante) en JSON
echo '[{"comp": "button", "var": "primario"}, ...]' > identificaciones.json
# 2. Ejecuta el linter
python3 assets/linter.py  # lee catalog.json automáticamente
```

**Reglas del linter (conservadoras):**
1. **Sinónimo de componente** (`link` → `links-list`, `radio` → `radios`) — mapea antes de buscar
2. **Match exacto** (normalizado) → OK
3. **Substring** (query en variante, o viceversa) → OK
4. **SequenceMatcher** (fuzzy ratio ≥ 0.65) → OK_FUZZY
5. **ds-focus / estado focus** → SUSPICIOUS (clase demo)
6. **Modificadores atómicos componibles** (≥ 2 mods, todos en variantes) → COMPOSED
7. **Sin match** → WARNING (decisión humana, **no error**)

**Insight clave:** El catálogo lista **ejemplos representativos**, NO exhaustivos. Una variante que no aparece como tal puede ser válida (combinación de modificadores). El linter marca "no documentado" como WARNING (no error) para que **tú decidas**.

**Resultado típico en producción** (validado con 3 mockups re-validados):
```
✅ OK          : 31%  match exacto
🟡 COMPOSITION : 46%  patrones CSS descriptivos
🟣 CSS_CLASS   : 23%  clases CSS rechazadas (reconocer confunde)
⚠️ WARNING    :  0%  (problemas reales)
❌ UNKNOWN    :  0%  (componentes inexistentes)
```

**Cuándo ejecuta el linter:**
- Después de obtener el JSON del recognizer
- Antes de pasar la identificación a `desy-implement-component` (que usará esos componentes para generar código)
- En CI si se automatiza el flujo (recomendado)

## Related

- `desy-implement-component` — después de identificar, implementa con el componente correcto
- `desy-styles-reference` — para conocer los tokens visuales (colores, espaciado) que el catálogo referencia
- `desy-choose-library` — si el mockup es desy-html, desy-angular o desy-ionic, esto lo decide
- `desy-scaffold-project` — para arrancar un proyecto donde implementar lo identificado
