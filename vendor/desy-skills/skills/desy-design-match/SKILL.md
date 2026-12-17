---
name: desy-design-match
description: "Lee una imagen de referencia DESY y afina la página contra ella: mide anchos, tipografía y márgenes y los lleva a los tokens del sistema. Se invoca en bucle al maquetar desde una imagen: la primera vuelta puede ser al empezar, para leer las medidas del mockup antes de escribir código; las siguientes, tras cada tanda de cambios; y la última, sobre la página ya implementada, antes de darla por terminada, aunque nadie diga que algo no coincide; y también cuando la implementación no coincida con la referencia («no coincide con el gold», «afinar», «spacing o tipografía mal»). Incluye las convenciones responsive del gold (c-h1 lg:c-h0, c-h3 lg:c-h2, -mt-base c-paragraph-base lg:c-paragraph-lg). NO es la fuente de verdad de los tokens (eso es desy-styles-reference)."
---

# desy-design-match

Workflow de **fidelidad visual**: cómo acercarse a una imagen de referencia (gold HTML servible, mockup, captura de Figma) cuando se está implementando una página del sistema de diseño DESY. Complementa a `desy-styles-reference` (que es la fuente de verdad de los tokens).

## Cuándo usarla
- **Triggers:** *"no coincide con el gold"*, *"esto se ve raro"*, *"afinar visualmente"*, *"fidelidad visual"*, *"spacings están mal"*, *"tipografía no encaja"*, *"margen de más/menos"*, *"comparar gold vs implementación"*, *"captura side-by-side"*, *"viewport canónico"*, *"cómo mido esta referencia"*, *"qué tamaño tiene este h1 en el mockup"*.
- **Cargar:** siempre que haya imagen de referencia, **tantas veces como haga falta**. La primera puede ser antes de escribir código (leer las medidas del mockup); la última tiene que ser sobre la página ya implementada, antes de `desy-validate-accessibility`. `desy-preflight-check` la fija como paso 4.
- **NO usar para:** consultar token (→ `desy-styles-reference`), diferencia funcional no visual, plantilla incorrecta (→ `desy-choose-page-template` primero).

## Es un bucle, no un paso

Este skill **no se gasta en una invocación**. Cada vuelta es la misma: capturar
(o leer la referencia), medir, aplicar el fix, volver a medir. Se invoca:

| Vuelta | Cuándo | Qué sacas |
|---|---|---|
| **Primera** | en cuanto tengas la referencia delante, aunque no haya página todavía | las medidas que la implementación debe cumplir: tipografía, anchos, gaps y distancias en tokens |
| **Intermedias** | después de cada tanda de cambios | si el fix acercó de verdad y no rompió otra cosa |
| **Última** | sobre la página ya implementada, antes de `desy-validate-accessibility` | la comparativa final y el fix de cada discrepancia ≥ 4 px |

**La condición de parada no es «me parece suficiente»** —ésa es justo la trampa de
abajo— sino que la tabla de discrepancias **no tenga bloqueantes** (≥ 4 px). Una
vuelta que lee la referencia no es una vuelta que verifica la página: si después
de medir sigues implementando, la implementación cambia y hay que volver a medir.

**La tabla sale del medidor, no de tu memoria.** `assets/medir.html` imprime las
bandas (y, x, tinta), su `dy` y los colores de cada banda; la tabla de
discrepancias se rellena con esa salida. Una fila que no venga del script no
cuenta, y «0 bloqueantes» es la línea `RESUMEN` del script, no una frase tuya.

**Y la vuelta que cuenta es la última.** Da igual cuántas veces lo hayas invocado
antes: lo que se entrega es lo que se midió al final, así que la última invocación
tiene que ser sobre el HTML que se entrega.

## Posición en el workflow DESY
- **Desde que hay referencia:** la primera vuelta puede ir antes de
  `desy-implement-*`, junto a `desy-component-recognizer` —el recognizer dice
  *qué* componentes hay; este skill, *qué medidas* tienen.
- **Paso 4:** la última vuelta, tras `desy-implement-*` y antes de
  `desy-validate-accessibility`. Es la que cierra el encadenado.

## Errores típicos que evita
- ❌ **Dar una sola vuelta: leer la referencia y luego implementar «a ojo».**
  Leer el mockup es la primera vuelta, no el trabajo entero. Si implementas
  después, hay que volver a medir: la página que se entrega es la que se midió.
- ❌ **Parar el bucle porque «ya se ve bien».** Se para cuando la tabla no tiene
  bloqueantes (≥ 4 px), no cuando el ojo dice que vale.
- ❌ **Firmar «0 bloqueantes» con una tabla escrita a ojo.** La tabla es la salida
  de `assets/medir.html`; si no hay salida del script, no hay medición. Una fila
  inventada tapa un `dy` de 40 px o un estado deshabilitado que no se reprodujo.
- ❌ **`mb-sm` en h1 sin verificar `-mt-X` del siguiente** (overlap): benchmark 2026-06-08 documentó que `c-h1` (mb-lg 28px) + `-mt-base` (-16px) en el lead da 12px limpios. Sobreescribir rompe la fórmula.
- ❌ **Viewport 1265×... en lugar de 1280×900**: produce layouts distintos aunque el HTML sea idéntico. La causa: viewport por defecto de algunas herramientas queda por debajo del breakpoint `lg:` (1024px).
- ❌ **Viewport 1280×900 que corta el footer fuera**: el viewport estándar NO incluye el footer en la mayoría de páginas. Usar `--window-size=1280,4000` y recortar al alto real con Python+PIL.
- ❌ **Servir el built con `python -m http.server` y el CSS precompilado**: el precompilado de `desy-html` puede NO incluir todas las utilities de Tailwind v4 (ej. `lg:grid-cols-5`). Usar SIEMPRE Vite o regenerar el CSS con Tailwind CLI.
- ❌ **Márgenes intermedios** cuando los canónicos son {8, 16, 28}px.
- ❌ **Escribir `mb-8` en la página** porque la tabla de medidas lo nombre: es la escala numérica de Tailwind que arrastra el CSS interno de `.c-h0`/`.c-form-group`, no un token del sistema. El check `tokens-del-sistema` la suspende; redondea a `mb-lg` o `mb-xl`.
- ❌ **"Está suficientemente bien"** con > 4px de desviación: el usuario nota 4px en un header; 8px lo nota todo el mundo.
- ❌ **Aplicar fix sin esperar OK**: el usuario puede preferir "déjalo así" si la discrepancia es menor.
- ❌ **Sobreescribir 4-5 márgenes de una pasada** sin verificar cada uno por separado.
- ❌ **Capturar solo tu implementación** sin la referencia al lado: sin gold, no hay forma de saber si hay discrepancia.

## Siguiente paso obligatorio

Cada vuelta que **cambia** la página termina en `desy-validate-accessibility`, sobre
el HTML final: la validación de a11y vale sobre una versión concreta, y tú acabas
de moverla. Si ya habías validado antes de esta vuelta, **esa validación ha
caducado**; vuelve a pasar el checklist.

- → **`desy-validate-accessibility`** — obligatorio si esta vuelta aplicó fixes.
  Si no cambiaste nada (solo mediste y la tabla salió limpia), no hay nada que
  revalidar.
- Si dudas del token: `desy-styles-reference`.
- Si el afinado reveló plantilla incorrecta: `desy-choose-page-template` retroactivo.
- Si hay que re-implementar: `desy-implement-component` + `desy-implement-layout-patterns`, y vuelve a medir.
- Si target es Angular: `desy-angular-translator`, y re-valida después.

**No entregues después de una vuelta que cambió la página sin revalidar.** Es la
diferencia entre «medí» y «la página que entrego está medida y validada».

## Regla de oro: la imagen de referencia manda

> "Analiza bien los espacios verticales (márgenes, paddings, gaps, alineaciones) y la tipografía (tamaños, line-heights) a partir de la imagen de referencia. Si es necesario para acercarte a la imagen, usa modificadores como `mb-0`, `-mt-X`, `mb-X`, `mt-X` (o quita los que pusiste por defecto). El spacing por defecto del design system no es la verdad absoluta: la imagen de referencia manda."

### Medidas canónicas del design system

Extraídas de la documentación oficial de tipografía de DESY. Antes de inventar márgenes, mira si el valor que necesitas está en esta tabla:

| Elemento | Clase | font-size | line-height | margin-bottom |
|---|---|---|---|---|
| h1 grande | `.c-h0` | 40px | 50px | 32px (interno de la macro: no escribas `mb-8`) |
| **h1 estándar** | **`.c-h1`** | **30px** | **37.5px** | **mb-lg (28px)** |
| h2 | `.c-h2` | 24px | 30px | mb-base (16px) |
| h3 | `.c-h3` | 18px | 22.5px | mb-sm (8px) |
| h4 | `.c-h4` | 16px | 20px | mb-sm (8px) |
| Párrafo destacado | `.c-paragraph-lg` | 18px | 28px | mb-lg (28px) |
| **Párrafo por defecto** | **`.c-paragraph-base`** | **16px** | **24px** | **mb-base (16px)** |
| Párrafo pequeño | `.c-paragraph-sm` | 14px | 20px | mb-sm (8px) |

**Márgenes canónicos para lo que escribes tú: {8, 16, 28}px** (mb-sm, mb-base, mb-lg). El 32 px de `.c-h0` lo pone la macro: `mb-8` es la escala numérica de Tailwind que usa su CSS interno (y el de `.c-form-group`), **no un token de página**. Si necesitas esa separación, usa `mb-lg` (28) o `mb-xl` (40), el más cercano a la referencia. Nada intermedio a no ser que la referencia lo pida explícitamente.

### Convenciones tipográficas del gold

**La clase se elige por el tamaño medido, no por el nivel del DOM.** Un h2 puede llevar `c-h1 lg:c-h0`, y un h3, `text-2xl`. Mide la altura del texto en la referencia (desktop, 1280 px), busca la fila de «Medidas canónicas» que coincide y, si el tamaño solo cambia en desktop, usa el prefijo `lg:`.

| Dónde | Elemento | Clases en el gold | Tamaño en desktop |
|---|---|---|---|
| Portal (home) | h1 y h2 de bloque destacado («Actualidad», título de card a ancho completo) | `c-h1 lg:c-h0` | 40 px |
| Portal | h2 de sección («Buscador», «Lo más consultado») | `c-h3 lg:c-h2` | 24 px |
| Portal | título de card | `c-h3` | 18 px |
| Portal | título de card mini | `c-h4 mb-base text-black` | 16 px |
| Formulario por pasos | lead bajo el h1 | `-mt-base c-paragraph-base lg:c-paragraph-lg` | 18 px |
| Lista de items (`cabecera-item`) | título del item (h3) | `sm:flex-1 font-bold text-2xl leading-tight mb-xs` | 24 px |

## Workflow iterativo de fidelidad visual

### Paso 1 — 1ª pasada (esqueleto)

**Objetivo:** estructura, form groups, bindings, build OK, lint OK, 0 console errors, contadores coinciden con la referencia.

**No te obsesiones con spacing/tipografía en esta fase.** El objetivo es que la página "exista" y funcione. Las desviaciones menores se afinan en los pasos siguientes.

### Paso 2 — Verificación visual

Captura side-by-side de tu implementación contra la referencia:
- Tu página: el URL local de tu dev server (e.g. `http://localhost:PUERTO/ruta/pagina`)
- La referencia servida (si es HTML): el URL donde sirves el gold (e.g. `http://localhost:OTRO_PUERTO/ruta/gold.html`)

Usa **cualquier herramienta de captura de screenshots headless** que tengas disponible: Puppeteer, Playwright, browser-automation, scripts con `headless-chrome --screenshot`, o lo que sea. Lo importante es obtener dos PNGs a la misma resolución.

Construye un HTML side-by-side con la implementación a la izquierda y la referencia a la derecha. Captura ese HTML para tener una vista única de comparación.

#### ⚠️ Lección crítica (2026-07-04): viewport estándar obligatorio

**Problema encontrado:** capturas del gold a 1280×900 vs capturas del built a 1265×... (default de `agent-browser`) producen **layouts diferentes** aunque el HTML renderizado sea idéntico. La causa: el viewport por defecto de `agent-browser` puede quedar por debajo del breakpoint `lg:` (1024px) o aplicar `device-scale-factor` que rompe el cálculo de media queries.

**Síntoma típico:** en el gold el h1 y los botones de acción están en la misma fila; en el built aparecen en filas separadas. NO es un fallo del código — es un fallo del viewport de captura.

**Regla:** **SIEMPRE especificar viewport explícito al capturar comparativas.** Viewport canónico desktop: `1280×900` (≥ 1024px para que `lg:` aplique correctamente). Si tu herramienta no acepta viewport, usa `chromium --headless --window-size=1280,900 --screenshot=...` como fallback.

**Checklist de verificación antes de comparar:**
1. ¿Ambas capturas tienen el mismo viewport? (mismo `width` exacto en píxeles).
2. ¿El viewport es ≥ 1024px (breakpoint `lg:` de Tailwind)?
3. ¿Las media queries del patrón DESY (e.g. `lg:flex`, `lg:flex-row-reverse`) aplican correctamente en ambas?

**Si agent-browser devuelve un viewport extraño** (ej. 1265×... cuando pediste 1280×900), desconfía. Re-captura con `chromium --headless --window-size=1280,900` directamente. La diferencia entre 1265 y 1280 es de 15px pero suficiente para activar/desactivar media queries si hay rounding.

#### ⚠️ Lección crítica (2026-07-04): viewport altura adaptativa para incluir footer

**Problema encontrado:** el viewport estándar 1280×900 **corta el footer fuera de pantalla** en la mayoría de páginas. Al capturar con `--window-size=1280,900`, el footer (links "Por qué desy / Alcance / ...", textos "Creado por SDA", logos EU) no aparece en la captura. Esto provoca comparativas sesgadas y percepción de "inconsistencias" que en realidad no existen.

**Síntoma típico:** capturas gold vs built al viewport 1280×900 muestran "diferencias en el footer" que desaparecen al capturar full-page. El diff métrico baja de 7-8% a <3% al incluir el footer.

**Regla:** **el viewport debe incluir todo el contenido de la página (header + contenido + footer).** Ancho fijo 1280px (para que aplique `lg:` correctamente). Altura adaptativa: usar `--window-size=1280,4000` (suficiente para la mayoría de páginas) y recortar con cualquier herramienta de imagen al `scrollHeight` real del contenido, eliminando zonas vacías al final.

**Método portable** (cualquier entorno con chromium + Python + PIL):
```bash
chromium --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --user-data-dir=$(mktemp -d) \
  --window-size=1280,4000 \
  --screenshot=/tmp/capture.png \
  <url>

# Recortar al alto real con Python+PIL (o ImageMagick, sharp, etc.):
# detectar la última fila con contenido no-blanca y recortar ahí + 20px margen
```

Alternativas equivalentes según el entorno:
- **agent-browser** (skill `browser-automation`): setear viewport con `agent-browser viewport 1280 900` antes de capturar, o usar `agent-browser screenshot <url> <output.png>`. **Cuidado**: el viewport por defecto de agent-browser puede quedar por debajo de 1024px (ej. 1265×...) y desactivar media queries `lg:`. Verificar siempre el viewport con el checklist de abajo.
- **Playwright/Puppeteer**: `await page.screenshot({ fullPage: true })` con viewport `{ width: 1280 }` (altura auto).
- **Selenium + Chrome**: `driver.get_screenshot_as_png()` después de `set_window_size(1280, 4000)`.
- **Firefox headless**: `--screenshot=<file> --window-size=1280,4000`.

**Checklist rápido al elegir método de captura:**
1. ¿El método permite especificar viewport explícitamente? Si no (ej. captura del SO, recorte manual), desconfiar.
2. ¿El viewport aplicado es ≥ 1024px (breakpoint `lg:`)?
3. ¿La captura incluye el footer completo (si la página tiene)?
4. Si el método es agent-browser, ¿se seteó `viewport 1280` antes de capturar?
5. ¿Las dos capturas (gold y built) se hicieron con el MISMO método y MISMO viewport?

**Checklist de verificación antes de comparar footer:**
1. ¿La captura muestra el footer completo (links, textos, logos)?
2. ¿La altura del viewport es ≥ 1500px (suficiente para incluir el footer)?
3. Si la página es muy larga, ¿se ha capturado con `--window-size=1280,4000` o más?

**Caso real (2026-07-04):** se observó inconsistencia en items del footer entre gold y built. Tras capturar full-page, el footer es **idéntico** (mismos 6 links, mismos textos, mismos logos). La "inconsistencia" era un artefacto del viewport 1280×900 que cortaba el footer fuera de pantalla.

### Paso 3 — Mide y reporta discrepancias

**Mide primero la rejilla y los anchos, y después los márgenes.** Una rejilla con otras columnas o un contenedor demasiado ancho cambian los saltos de línea y la altura de todo lo que va debajo; afinar márgenes antes de corregir eso es trabajo perdido.

1. **Rejilla madre: bloqueante, antes que los anchos.** La **primera rejilla de la página** es la madre: en la retícula DESY, `grid grid-cols-2 lg:grid-cols-4 gap-lg` (`desy-implement-layout-patterns`). Si la página no la reproduce —falta `grid-cols-2`, se escribe `grid-cols-1` o un `lg:grid-cols-N` distinto, o el gap no es el de la referencia—, es **🔴 bloqueante**, no un detalle afinable: la rejilla cambia el reparto de todo el contenido.
   - **La tabla siempre lleva esta fila** en una página de contenido con reparto (formulario, ficha, listado, home), aunque la página no tenga ninguna rejilla: si no hay rejilla, la fila es **🔴 bloqueante** y se escribe la canónica. Una tabla sin la fila de la rejilla madre no está cerrada.
   - **No se infiere del bitmap**: la captura no muestra las columnas. La zona de contenido (`<main>`) casi siempre se organiza con la rejilla madre —formularios, fichas, listados y home—, así que la madre se escribe aunque la referencia «parezca de una columna» o el contenido ocupe el ancho visible; que la página no sea el patrón completo no la exime. La excepción es una página de texto sin reparto (un artículo, un aviso legal).
   - **Una columna en móvil es `col-span-2` en el hijo**, no `grid-cols-1` en la madre.
   - **Las rejillas anidadas no son la madre**: siguen el patrón del catálogo (p. ej. `grid lg:grid-cols-5 gap-x-base`), no se aplanan ni se borran sus `col-span-*`. Sólo una página de contenido sin reparto (un artículo, un texto corrido) no tiene rejilla madre que exigir.
   - **No se anota como excepción en el plan** (`desviación: <paso> — <motivo>` de `desy-preflight-check`): si falta, la tabla tiene un bloqueante y se corrige antes de cerrar; no se compensa con «el formulario va a ancho completo» ni con «la página no pide el patrón completo».
2. **Anchos**, en este orden:
   - Contenedor del contenido: ¿ocupa todo el `container` o una parte? En formularios y fichas DESY lo habitual son 3 de 4 columnas en desktop: `<div class="grid grid-cols-2 lg:grid-cols-4 gap-lg"><div class="col-span-2 lg:col-span-3">…</div></div>`. El reparto va en `col-span-*` sobre la madre; `lg:w-3/4` no sustituye a la rejilla.
   - Cada input frente a su columna: `w-full lg:w-2/5`, `w-full`, `w-44 lg:w-full` o `attributes.size` (los patrones de ancho de `desy-implement-component`). El ancho va en el input, no en el `c-form-group`: el grupo agrupa label y control, y el reparto horizontal de la página lo hace `col-span-*` sobre la rejilla madre.
   - Párrafos: si los saltos de línea no coinciden con la referencia, el ancho está mal (suele sobrar un `max-w-*`).
   - Columnas de tabla: si las filas salen más altas que en la referencia, alguna columna es demasiado estrecha.
3. **Tipografía:** `font-size` y `line-height` de h1, h2, primer párrafo y títulos de card (ver «Convenciones tipográficas del gold»).
4. **Márgenes verticales:** `margin-top` y `margin-bottom` de h1, lead, primer input, último grupo y bloque de acciones.

**No asumas "se ve igual". Mide.**

Presenta al usuario una tabla como esta:

| # | Elemento | Referencia | Implementación | Δ | Categoría |
|---|---|---|---|---|---|
| 1 | rejilla madre (columnas/gap) | `grid grid-cols-2 lg:grid-cols-4 gap-lg` | `grid lg:grid-cols-4 gap-lg` | falta `grid-cols-2` | 🔴 bloqueante |
| 2 | gap h1 → lead | 12px | -8px | -20px | 🔴 bloqueante |
| 3 | lead font-size | 16px | 18px | +2px | 🟡 afinable |
| 4 | input width | 936px | 499px | -437px | 🔴 bloqueante |

#### El testigo es el script

`assets/medir.html` es un HTML+JS autocontenido: no necesita `node` ni `python`,
solo `chromium`. Se copia a `.tmp/` y se ejecuta con `--dump-dom`:

```bash
cp <ruta-del-skill>/assets/medir.html .tmp/medir.html

# 1) Ritmo vertical y estado de los controles: referencia vs implementación
chromium-browser --headless --no-sandbox --allow-file-access-from-files \
  --virtual-time-budget=8000 --dump-dom \
  "file://$PWD/.tmp/medir.html?ref=file://$PWD/referencia/desktop.png&impl=file://$PWD/.tmp/impl-desktop.png"

# 2) Overflow y cajas: la página a 360 (y a 1900)
chromium-browser --headless --no-sandbox --allow-file-access-from-files \
  --virtual-time-budget=8000 --dump-dom \
  "file://$PWD/.tmp/medir.html?page=file://$PWD/dist/pagina.html&w=360"
```

Cómo se lee:

- **`dy` de cada banda.** `|dy| >= 4` es bloqueante; el script ya lista las
  bandas que lo superan en `RESUMEN`. El `dx` avisa de un contenido desplazado
  (a veces es un recorte de la captura: comprueba el ancho de contenido antes de
  tocar nada).
- **`colores ref -> impl`.** Un color que baja a 0 o cambia mucho de conteo es un
  **estado** distinto (deshabilitado vs primario, activo vs inactivo) aunque la
  banda esté en su sitio. Los colores van cuantizados a 5 bits: sirven para ver
  el estado, no para igualar un hex exacto (eso es `desy-styles-reference`).
- **`overflow horizontal de la pagina: SI`** es bloqueante: lo que no quepa
  (una tabla, un bloque de código) hace scroll **dentro de su caja**, no arrastra
  la página.
- El modo página mide el overflow y las cajas; el ritmo vertical se mide con el
  modo imágenes contra la captura.
- Si el número de bandas no coincide, el script avisa: el emparejamiento por
  índice se tuerce tras la primera divergencia. Mira la primera banda con `dy`
  distinto de 0, no las de después.
- La salida va dentro del `<pre id="out">` del dump (el `>` sale escapado como
  `&gt;`); copia ese bloque tal cual a la tabla.

### Paso 4 — Espera OK del usuario

**No apliques fixes automáticamente.** Cada discrepancia puede tener un "vale, arréglalo" o un "no merece la pena, déjalo así". Espera el visto bueno explícito.

**En una sesión sin usuario** (agente autónomo, encargo «maqueta esta página»): no esperes OK. Aplica el fix de cada discrepancia ≥ 4 px, re-mide, y al terminar reporta la tabla de discrepancias con el estado de cada una. La página sigue sin estar terminada hasta que la tabla no tenga bloqueantes.

### Paso 5 — Aplica el fix mínimo

Para cada discrepancia aprobada:
- Aplica el cambio más simple que la resuelva (un `mb-0`, un `-mt-base`, un cambio de clase)
- Re-captura y re-mide para verificar
- Si la diferencia se reduce a < 4px, márcala como "resuelta"
- Si no se resuelve, hay causa más profunda (margen de padre, padding de contenedor, font-size heredado) — vuelve al checklist del Paso 3

**Reglas del fix:**

- **No añadas `pt-`/`mt-`/`pb-` al contenido para mover el bloque del título.** La plantilla (`_template.*.njk`) ya trae el espacio superior del `main`. Si el título queda desplazado, quita el margen que añadiste, no sumes otro.
- **Redondea al token, nunca al píxel.** Si mides 21 px, elige entre `gap-base` (16) y `gap-lg` (28) el más cercano a la referencia. Si mides 372 px de ancho, busca la fracción de columna (`lg:w-2/5`, `lg:col-span-3`), no `max-w-[372px]`. En DESY no se usan valores arbitrarios (`-[…px]`, `-[…rem]`, `grid-cols-[…]`) ni la escala numérica de Tailwind (`pt-4`, `gap-1.5`, `mb-3!`).
- **Separaciones del gold:** entre secciones de un portal, `pb-xl lg:pb-2xl` en cada sección (~80 px en desktop), no `mt-3xl` (160 px); entre cards de una rejilla, `gap-lg`; entre cards apiladas, `mb-base`.
- **Antes de las acciones del formulario**, el espacio sale del último `c-form-group` (~32 px): no añadas `mt-lg` a la sección de acciones.

### Paso 6 — Confirmación explícita

La página solo está "terminada" cuando el usuario lo confirma. La 1ª pasada es "esqueleto listo", no "página lista". No te auto-declares terminado.

**Antes de cerrar, barre los tokens.** La tabla sin bloqueantes no basta: la
página tampoco puede llevar valores arbitrarios ni la escala numérica de
Tailwind. Pasa el mismo grep de `desy-styles-reference` sobre el fuente de la
página:

```bash
grep -oE '(class=|"classes": )"[^"]*"' src/<pagina>.html | grep -E '\[[^]]+\]|(^|[ ":])-?[mp][trblxy]?-[1-9][0-9.]*( |"|!)|(^|[ ":])gap(-[xy])?-[1-9][0-9.]*( |"|!)|[a-z0-9]!( |")'
```

Tiene que salir **vacío**. Si hay una coincidencia, no cierres: vuelve a
`desy-styles-reference`, redondea al token más cercano y repite la vuelta. La
única excepción es una clase copiada tal cual de un patrón oficial (p. ej.
`mt-1` en `cabecera-item`): déjala, pero no la copies a otra clase.

**En una sesión autónoma** no hay usuario que confirme, así que el cierre es el
encadenado: la tabla sin bloqueantes —ninguna excepción declarada sustituye a
un bloqueante—, el barrido de tokens vacío y
`desy-validate-accessibility` pasado sobre el HTML final. Si esta vuelta cambió
la página y no has revalidado, **no has terminado**, aunque el build esté en
verde.

## Tipos de referencia

### Imagen bitmap (mockup, screenshot de Figma, JPG/PNG sin DOM) — **caso más habitual**

**Limitación:** no hay DOM que inspeccionar. Tienes que analizar píxeles y **inferir las clases del sistema de diseño a partir del rendering visual**.

**La rejilla madre no se infiere del bitmap, ni se anota como excepción en el
plan.** La captura no muestra las columnas que producen el reparto: unos campos
apilados se ven igual dentro de una madre de 4 columnas con `col-span-3` que sin
rejilla. En la zona de contenido de una página con reparto (formulario, ficha,
listado, home) se exige la canónica de `desy-implement-layout-patterns` —
`grid grid-cols-2 lg:grid-cols-4 gap-lg`— aunque la referencia «parezca de una
columna»; la fila y sus excepciones están en «Paso 3».

Cómo medir:
1. Captura tu implementación con la herramienta que tengas (siempre al mismo viewport que el gold, ej. 1280×900).
2. **Análisis visual con un LLM con capacidad de visión** (pásale la imagen y pregúntale: "qué distancia hay entre X e Y en píxeles", "qué font-size aproximado tiene este h1", "qué grosor de margen hay entre estos dos bloques").
3. **Análisis pixel-art con una herramienta de diff de imágenes** (PIL, ImageMagick, o similar) — para medir distancias exactas entre regiones y encontrar bordes.
4. Combina ambos: el LLM te da la lectura cualitativa, el pixel-art te da la cuantitativa.

**Tolerancia:** menos preciso que DOM. Apunta a ±2-3px de precisión, no ±0.5px.

### Gramática visual → clases (clave para no asumir HTML disponible)

Cuando no hay HTML fuente, tienes que **leer el screenshot con la gramática del sistema de diseño en la cabeza**. Esto es la habilidad que diferencia un buen afinado de uno malo:

| Lo que ves en el screenshot | Cómo lo infieres | Clase probable |
|---|---|---|
| Texto MUY grande (~40px), top de página o bloque destacado | h1 máximo, o h2 de bloque en portales | `c-h0`, o `c-h1 lg:c-h0` si en móvil es menor |
| Texto grande-mediano (~30px), top de página | h1 estándar | `<h1>` plano en `prose`, o `c-h1` |
| Texto mediano (~24px), sección | h2 sección | `<h2 class="c-h2">` |
| Texto mediano (~18px), párrafo destacado | párrafo grande | `text-lg` o `c-paragraph-lg` |
| Texto normal (~16px), párrafo | párrafo default | `<p>` plano en `prose`, o `c-paragraph-base` |
| Texto pequeño (~14px) | párrafo pequeño | `text-sm` o `c-paragraph-sm` |
| Texto azul subrayado dentro de un párrafo o en una lista de enlaces | link | `c-link` |
| Texto subrayado en semibold que es una acción («Volver», «Cancelar», «Ver más →») | botón transparente | `c-button c-button--transparent` (regla 11 de `desy-component-recognizer`) |
| H2 con link adentro | sección clickeable (índice) | `<h2><a class="c-link">` |
| H2 sin link, color negro | sección informativa | `<h2>` plano |
| Línea horizontal fina gris | separador | `<hr class="border-t border-neutral-base">` |
| Lista con bullets custom `▸` | FAQ / disclosure | `details/summary` o accordion |
| Bloque con icono + texto | icono + label | `_pattern.X` específico |

**Caso real (2026-07-04):** tenía `<h1 class="c-h0">` "para que destaque" en `manual-con-faqs`. El gold mostraba un h1 grande-mediano pero no el más grande del sistema. Inféralo: `<h1>` plano hereda `prose h1` (30px). Corregir a `<h1>` plano dio fidelidad 100% al gold. **Anti-pattern**: usar `c-h0` por defecto "para que destaque más". El sistema tiene rangos, no siempre el máximo.

#### ⚠️ Trampa: CSS precompilado del catálogo vs CSS dinámico de Vite

El **CSS precompilado de desy-html** (`dist/css/styles.css` ~146KB) puede **NO incluir** todas las utilities estándar de Tailwind v4 (p.ej. `lg:grid-cols-5` no estaba, aunque es estándar). Esto es porque Tailwind v4 al compilar solo incluye las utilities que vio en los HTMLs escaneados. **No es un gap del catálogo — es comportamiento normal de Tailwind v4**.

En modo dev con **Vite** (`http://127.0.0.1:5173/`), Tailwind v4 escanea los HTMLs en tiempo real y genera las utilities on-demand. El CSS servido por Vite pesa ~187KB (vs 146KB del precompilado) e incluye utilities que el precompilado no tenía.

**Regla para validar renders**: **usar SIEMPRE Vite (modo dev)** o regenerar el CSS con Tailwind CLI scaneando los HTMLs. **NO** usar `python -m http.server` ni el CSS precompilado directamente, porque parecerá que faltan utilities que en realidad sí existen con Vite.

**Caso real (2026-07-04)**: el patrón `_pattern.formularios-direccion-postal` usa `lg:grid-cols-5` con `input(1 col) + select(col-span-2) + select(col-span-2) = 5 cols`. Al servir el built con `python -m http.server`, la fila CP/Provincia/Municipio colapsaba en filas separadas (parecía que faltaba la utility). Al servir el mismo HTML con Vite, la fila se mostraba correctamente — la utility SÍ existe, solo la genera Tailwind v4 en modo dev.

**Anti-pattern**: diagnosticar "el catálogo no tiene X" cuando en realidad es que el CSS precompilado se compiló sin esa utility. Probar con Vite antes de concluir que es un gap.

### HTML servible (cuando SÍ lo tienes — bonus, no caso general)

**Ventaja:** puedes inspeccionar el DOM directamente. Tienes acceso a todas las APIs de estilos computados del navegador.

Cómo medir:
1. Sirve el HTML en un puerto local
2. Captura el screenshot con la herramienta que tengas
3. Inspecciona con cualquier API que devuelva los estilos computados del navegador (`getComputedStyle` en DevTools, equivalente en cualquier browser-automation library)
4. Compara con tu implementación elemento a elemento

**Pero no asumas que siempre tendrás HTML.** El caso normal es screenshot. Entrena primero la lectura visual del screenshot; el HTML es bonus cuando está disponible.

## Cómo investigar discrepancias (checklist)

Cuando veas "esto se ve raro", recorre esta lista en orden:

1. **¿El elemento existe?** A veces un componente no renderiza por un binding roto. Inspecciona el DOM (HTML servible) o la captura (bitmap).
2. **¿El font-size coincide?** Compara con la tabla de medidas canónicas. Si tu implementación usa una utility distinta (e.g. `text-lg` en vez de `c-paragraph-lg`), corrígelo.
3. **¿El line-height coincide?** A veces el `leading-tight` o `leading-normal` cambia la altura del bloque aunque el font-size sea correcto.
4. **¿Los márgenes verticalesson los de la tabla?** Sobreescribir `mb-sm` cuando el canónico es `mb-lg` es un anti-pattern común.
5. **¿Hay márgenes que se cancelan?** Un `mb-X` en el padre y un `-mt-Y` en el hijo pueden dar gaps no intencionales. Inspecciona ambos.
6. **¿El padding del contenedor afecta?** A veces un `py-base` o `py-xl` en el wrapper cambia la distancia entre el h1 y el siguiente bloque.
7. **¿Es ruido del navegador?** Si la diferencia es < 4px y no hay causa obvia, probablemente es sub-pixel rendering. Déjalo.

## Anti-patterns

- ❌ **Aplicar `mb-sm` a un `c-h1` "porque queda mejor"** sin medir. El design system ya da `mb-lg` por una razón. Si necesitas otro valor, mídelo contra la referencia primero.
- ❌ **Asumir que "el design system tiene la verdad"** sin comparar con la referencia. Las páginas específicas pueden salirse de los defaults canónicos.
- ❌ **Sobreescribir 4-5 márgenes de una pasada** sin verificar cada uno por separado. Cambios aislados son más fáciles de revertir.
- ❌ **"Está suficientemente bien"** cuando hay > 4px de desviación visible. El usuario nota 4px en un header; 8px lo nota todo el mundo.
- ❌ **Capturar solo tu implementación** (sin la referencia al lado). Sin referencia, no hay forma de saber si hay discrepancia.
- ❌ **Aplicar el fix sin esperar OK.** El usuario puede preferir "déjalo así" si la discrepancia es menor.
- ❌ **"Es ruido del navegador" cuando es > 4px.** El sub-pixel rendering explica 1-2px, no 8-12px.

## Caso de estudio: wizard de 3 pasos (h1 + lead)

Ilustra el workflow completo de este skill, de 1ª pasada a fidelidad total. Útil como referencia para páginas con la misma estructura (h1 + lead introductorio + form).

### Punto de partida (1ª pasada "terminada")

El esqueleto se hizo aplicando los overrides que parecían razonables: `mb-sm` en el h1, `mb-base` en el lead, etc. ng build pasaba, lint pasaba, 0 console errors. Pero el visual "se veía raro" sin saber decir qué.

### Aplicación del workflow

**Paso 2 (verificación):** captura side-by-side contra el gold. **A primera vista** todo "parece" igual, pero al hacer zoom se ve que el párrafo "Necesitamos..." está **pegado al h1 en la versión angular, separado en el gold**.

**Paso 3 (medir):** tabla de discrepancias con `getComputedStyle` del navegador:

| # | Elemento | Gold | Angular | Δ | Categoría |
|---|---|---|---|---|---|
| 1 | h1.fontSize | 30px | 30px | 0 | 🟢 trivial |
| 2 | h1.mb | 28px | 8px | +20 | 🔴 bloqueante |
| 3 | lead.fontSize | 18px | 18px | 0 | 🟢 trivial |
| 4 | lead.mt | -16px | -16px | 0 | 🟢 trivial |
| 5 | lead.mb | 28px | 16px | +12 | 🔴 bloqueante |
| 6 | gap h1→lead | 12px | -8px (overlap) | +20 | 🔴 bloqueante |

**Diagnóstico:** tres bloqueantes, dos de los cuales tienen el mismo origen (h1.mb). El "gap negativo" es consecuencia directa del h1.mb demasiado bajo.

### Fixes (2 líneas, 0 efectos colaterales)

```diff
- <h1 class="c-h1 w-full mb-sm">Datos de identidad</h1>
+ <h1 class="c-h1 w-full">Datos de identidad</h1>

- <p class="c-paragraph-lg mb-base">Necesitamos estos datos...</p>
+ <p class="-mt-base c-paragraph-lg mb-lg">Necesitamos estos datos...</p>
```

**Por qué funciona:** el gold tiene `c-h1` sin override (mb-lg 28px natural) + `-mt-base` (-16px) en el lead. La combinación `mb-lg + grid-gap - mt-base` da 12px limpios. Mi versión había sobreescrito el `mb-lg` natural con `mb-sm` (8px) y usado `mb-base` (16px) en el lead —破坏了 la fórmula y causaba overlap.

### Verificación tras el fix

Las 5 métricas quedan en Δ=0 entre gold y angular. ng build pasa, lint pasa, 0 console errors, contadores coinciden (7 inputs, 3 selects, 1 checkbox, 6 fieldsets, etc.). Tiempo total: ~10 minutos desde 1ª pasada a fidelidad total.

### Lección reutilizable

> **El "mb-sm en h1" es un anti-pattern común.** Cuando veas un h1 con un override de margin-bottom, comprueba primero que el siguiente elemento no use `-mt-X` para contrarrestar el `mb-lg` natural. Si lo hace, el override rompe la fórmula. El patrón "c-h1 sin override + lead con -mt-base" es el idiomático en este design system.

## Snippets genéricos

> **Estos snippets son ejemplos conceptuales. Adapta la sintaxis exacta a la herramienta de captura y al LLM que tengas disponibles. Lo importante es la idea, no la API concreta.**

### Capturar screenshot de la implementación

```js
// Pseudocódigo. Adapta a tu herramienta (Puppeteer, Playwright, browser-automation, etc.)
const browser = abrirBrowser({ viewport: { width: 1280, height: 1024 } });
const page = browser.newPage();
await page.goto('http://localhost:PUERTO/ruta/pagina');
await page.esperar({ tiempo: 2000 }); // dar tiempo a fuentes y animaciones
await page.capturarScreenshot({ path: 'implementacion.png', fullPage: true });
browser.cerrar();
```

### Capturar screenshot de la referencia (HTML servible)

```js
// Igual que arriba, apuntando al URL donde sirves la referencia
await page.goto('http://localhost:OTRO_PUERTO/ruta/gold.html');
```

### Inspeccionar estilos computados (HTML servible)

```js
// Pseudocódigo. Equivale a getComputedStyle en DevTools del navegador.
const medidas = await page.evaluar(() => {
  const h1 = document.querySelector('h1');
  const lead = document.querySelector('p.lead, .lead, p[class*="-mt-base"]');
  const input = document.querySelector('input[type="text"]');
  return {
    h1: { fontSize: getComputedStyle(h1).fontSize, marginBottom: getComputedStyle(h1).marginBottom },
    lead: { fontSize: getComputedStyle(lead).fontSize, marginTop: getComputedStyle(lead).marginTop },
    input: { width: getComputedStyle(input).width },
  };
});
```

### Comparar dos PNGs con un LLM visión (bitmap)

```js
// Pseudocódigo. Adapta al SDK de tu LLM.
// Pásale ambas imágenes al LLM con un prompt como:
// "Compara estas dos capturas. La de la izquierda es la referencia, la de la derecha es mi implementación.
//  Mide las siguientes distancias en píxeles:
//    - bottom del h1 → top del primer párrafo
//    - height del primer input
//    - cualquier otra discrepancia visual notable (font-size, márgenes, alineaciones)
//  Devuelve una tabla con las medidas de cada lado y la diferencia."
```

### Construir side-by-side

```js
// Pseudocódigo. Genera un HTML con dos imágenes lado a lado, ábrelo en browser, captura.
const html = `<html><body style="display:flex; gap:8px; background:#1f2331; margin:0; padding:16px">
  <div style="flex:1"><img src="gold.png" style="width:100%; display:block"></div>
  <div style="flex:1"><img src="implementacion.png" style="width:100%; display:block"></div>
</body></html>`;
// Guardar el HTML en disco, abrirlo con la misma herramienta de captura, guardar el screenshot.
```

## Related

- `desy-styles-reference` — fuente de verdad de los tokens (colores, spacing, tipografía)
- `desy-implement-component` — para generar el código Nunjucks inicial
- `desy-angular-translator` — para traducir Nunjucks a Angular
- `desy-validate-accessibility` — para validar WCAG 2.2 AA tras la implementación
- `desy-component-recognizer` — para identificar qué componentes usar en un mockup
