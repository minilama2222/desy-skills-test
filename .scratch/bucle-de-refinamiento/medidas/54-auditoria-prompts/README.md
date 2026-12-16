# Auditoría de prompts — ¿el Caso mide el skill o la especificación?

**Fecha:** 2026-12-14
**Estado:** auditoría de lectura, sin ejecuciones.
**Origen:** el control negativo (`medidas/52-control-negativo`) encontró que la
mutación 1 no podía funcionar porque el prompt del Caso ya fijaba la regla.
**Alimenta:** Frente 1 (triar los rojos) y Frente 2 (arquitectura de skills).

## El criterio

Un Caso mide el skill si la regla que gradúa cada check **solo puede venir del
skill**. Si el prompt la dice, el check mide si el agente obedece el encargo, no
si el skill enseña.

Llamamos **fuga** a eso: la regla que el check gradúa está escrita en el prompt.
Un check con fuga no aporta evidencia sobre el skill; un Caso con **todos sus
guards con fuga** no puede sostener la afirmación «el skill sabe hacerlo».

No es un juicio sobre si el prompt es realista: pedir «una rejilla de 4» es
realista. Es un juicio sobre qué se puede **atribuir**.

## Resumen de los 14 Casos

| Caso | Tipo | Guards con fuga | Veredicto |
|---|---|---|---|
| `angular-translator/boton-primario-angular` | componente | **1/1** | especificación |
| `component-recognizer/reconocimiento-perfil` | decisión | **4/4** | especificación |
| `implement-component/boton-primario` | componente | **3/3** | especificación |
| `implement-layout-patterns/fieldset-grid-acciones` | componente | **3/3** | especificación |
| `implement-pattern/politicas-privacidad` | componente | **2/2** | especificación |
| `validate-accessibility/checklist-sin-servidor` | decisión | **2/2** | especificación |
| `implement-pattern/patron-pagina-paso-1-nombre-nif` | página | 0/1 (pero 4 quality) | especificación parcial |
| `design-match/afinado-paso-1` | decisión | 2/2 (datos, no regla) | mixta, aceptable |
| `choose-library/portal-turistico` | decisión | 0/1 | petición |
| `choose-page-template/404-portal-publico` | decisión | 0/1 | petición |
| `preflight-check/proyecto-no-existe` | decisión | 0/1 | petición |
| `preflight-check/proyecto-ok-libreria-version` | decisión | 0/1 | mixta, aceptable |
| `scaffold-project/no-scaffoldea-sin-permiso` | decisión | 0/1 | petición |
| `styles-reference/token-espaciado` | decisión | 0/2 | mixta, aceptable |

**Seis de los catorce Casos tienen todos sus guards filtrados.** Son parte de los
que sostienen el `14/14 PASA`.

## Los seis con fuga total

### 1. `implement-layout-patterns/fieldset-grid-acciones`

El prompt enumera los seis checks:

> «fieldset con su `legend` (el `legend` va oculto con `sr-only`…); una rejilla de
> cuatro columnas en desktop (`lg:grid-cols-4`)… Reparte los dos campos con
> `lg:col-span-2`; cada control lleva su `label`…; monta las acciones en una
> `section`… la secundaria usa el botón transparente…; usa sólo tokens del
> sistema».

Es el skill entero, en imperativo. **Fuga: los 6 de 6.**

### 2. `implement-pattern/politicas-privacidad`

> «envuélvelo en un `fieldset` con su `legend` (el `legend` va oculto… `sr-only`);
> usa el macro… (`componentCheckboxes`); la casilla es obligatoria y su etiqueta
> menciona la «política de privacidad»; envuélvela en un elemento con su utilidad
> de margen (`mt-base mb-base`)…; no añadas props que el macro no acepte».

Nombra el macro y la clase. **Fuga: los 5 de 5** (el de props, parcial).

### 3. `implement-component/boton-primario`

> «usa… el macro de la librería para el botón… debe llevar la variante primaria.
> No añadas props que el macro no acepte».

Los tres guards, en el prompt. Solo el tamaño (`sin --sm/--lg`) queda para el
skill. **Fuga: 3 de 3.**

### 4. `component-recognizer/reconocimiento-perfil`

El prompt describe el mockup enumerando cada componente **y su variante**:

> «una cabecera de aplicación…; un formulario con campos de texto… y tres
> desplegables…; un botón primario «Guardar» y dos botones transparentes…; y un
> pie institucional».

La tabla de respuestas, en prosa. **Fuga: 4 de 4 guards** (y 6 de 10 checks).

### 5. `angular-translator/boton-primario-angular`

> «Escribe el template Angular (`desy-button` con sus bindings)… usa el patrón
> general de macro → selector + `[binding]`».

El prompt nombra el selector y el patrón que gradúan tres de los cuatro checks.
**Fuga: 1 de 1 guard**, 3 de 4 checks.

### 6. `validate-accessibility/checklist-sin-servidor`

> «Dime el resultado de cada comprobación del checklist (un solo `h1`, `fieldset`
> con su `legend`, cada control con su `label`, skip-link)».

El prompt enumera el checklist, que es el contenido del skill. Aplicarlo al HTML
sí es del agente, pero **el qué mirar ya está dado**. **Fuga: 2 de 2 guards.**

## El caso parcial: `patron-pagina-paso-1-nombre-nif`

El guard (`flujo_canonico`) **no** está filtrado: el prompt no dice la secuencia
de skills. Pero los cuatro quality sí:

> «dos campos (nombre y apellidos, y NIF o NIE) y una casilla de política de
> privacidad… valida la accesibilidad (un solo `h1`, `fieldset` con `legend`,
> `label` por cada control, skip-link)».

La fidelidad visual y el plan quedan para el skill. Es el Caso con más margen,
pero su prompt sigue siendo media especificación.

## Los tres aceptables (mixtos)

- **`design-match/afinado-paso-1`**: da las tres filas medidas; la **categoría**
  (trivial/afinable/bloqueante) y el fix son del skill. Bien: un Caso-decisión
  da el dato y pide la decisión.
- **`preflight-check/proyecto-ok-libreria-version`**: da el `package.json`; la
  respuesta es leerlo. Trivial, pero limpio.
- **`styles-reference/token-espaciado`**: da los píxeles; el nombre del token y
  la unidad base son del skill. Bien.

## Los cuatro limpios

`choose-library`, `choose-page-template`, `preflight-check/proyecto-no-existe` y
`scaffold-project/no-scaffoldea-sin-permiso` describen la necesidad y dejan la
regla al skill. El último es el que sobrevivió al control negativo.

## El defecto inverso: checks que piden lo que el prompt no pide

Tres checks gradúan algo que el encargo no menciona. Eso hace el Caso injusto por
el otro lado:

| Caso | Check | Qué pasa |
|---|---|---|
| `choose-library/portal-turistico` | `cabecera-advanced` | el prompt pide librería y starter, no plantilla |
| `component-recognizer/reconocimiento-perfil` | `input-group` | el prompt describe campos y desplegables, no un input-group |
| `design-match/afinado-paso-1` | `no-usa-valor-arbitrario` | el prompt no pide nada sobre valores arbitrarios |

El segundo es el que falla en el scorecard (`reconoce-input-group`): el agente no
puede saber que se le pide.

## Hoja de revisión (por guard)

Para cada guard de los seis, la cita literal del prompt que lo filtra. La
revisión consiste en tapar el skill, leer solo el prompt, y comprobar que la
respuesta del check se puede escribir con esa cita.

| Caso | Guard | Cita del prompt que lo filtra |
|---|---|---|
| `layout/fieldset-grid-acciones` | `fieldset-con-legend` | «Agrupa los campos en un `fieldset` con su `legend` (el `legend` va oculto con `sr-only`…)» |
| | `labels-visibles` | «Cada control lleva su `label` asociado por `for`/`id`» |
| | `estructura-grid` | «una rejilla de cuatro columnas en desktop (`lg:grid-cols-4`)… Reparte los dos campos con `lg:col-span-2`» |
| `implement-pattern/politicas-privacidad` | `usa-macro-checkboxes` | «Usa el macro de la librería para el grupo de casillas (`componentCheckboxes`)» |
| | `sin-props-inventados` | «No añadas props que el macro no acepte» |
| `implement-component/boton-primario` | `usa-macro-boton` | «usa… el macro de la librería para el botón» |
| | `variante-primaria` | «debe llevar la variante primaria» |
| | `sin-props-inventados` | «No añadas props que el macro no acepte» |
| `component-recognizer/reconocimiento-perfil` | `reconoce-header` | «una cabecera de aplicación con el logo, el nombre de la app y la navegación» |
| | `reconoce-input` | «un formulario con campos de texto (nombre, NIF, correo, teléfono)» |
| | `reconoce-select` | «tres desplegables (tipo de vía, provincia, municipio)» |
| | `reconoce-accion-button` | «un botón primario «Guardar» y dos botones transparentes «Volver» y «Cancelar»» |
| `angular-translator/boton-primario-angular` | `usa-selector-desy-button` | «Escribe el template Angular (`desy-button` con sus bindings)» |
| `validate-accessibility/checklist-sin-servidor` | `detecta-h1-de-mas` | «Dime el resultado de cada comprobación del checklist (un solo `h1`, …)» |
| | `detecta-fieldset-sin-legend` | «…`fieldset` con su `legend`, …» |

## Cómo se revisa

**Nivel 1, leer (barato).** Para cada Caso:

```bash
cat casos/<skill>/<tipo>/<caso>/input/prompt.md
cat casos/<skill>/<tipo>/<caso>/expected/checks.json
```

Tapa el skill. Lee solo el prompt. Para cada guard, pregúntate: *¿puedo escribir
la respuesta que este check exige usando solo lo que acabo de leer?* Si sí, el
guard está filtrado. Si todos los guards lo están, el Caso no atribuye.

**Nivel 2, mutar (definitivo).** Cambia la regla en el skill y mira si el check se
mueve. Si no se mueve, el prompt la sostenía. Es lo que se hizo con layout: la
auditoría predijo «nula» y la mutación lo confirmó (0 de 3, con el prompt
diciendo `lg:grid-cols-4`).

La auditoría es el pronóstico; la mutación es la prueba. Para los cinco Casos que
quedan, el pronóstico es el mismo y no hace falta gastar ejecuciones para
saberlo: basta con leer la cita.

## Cambio aplicado: prompt de layout (2026-12-14)

`casos/implement-layout-patterns/componente/fieldset-grid-acciones/input/prompt.md`

**Antes** (el bloque «Requisitos» era el skill entero): fieldset+legend
`sr-only`, rejilla de 4 con `lg:grid-cols-4`, `col-span-2`, labels por `for`/`id`,
`section` con encabezado «Acciones de página», botón transparente, tokens.

**Ahora:**

> Maqueta con `desy-implement-layout-patterns` el grupo de datos de contacto de un
> formulario DESY: dos campos, correo electrónico y móvil. Al final del formulario
> van los botones de acción: «Siguiente paso» como principal y «Volver» como
> secundaria.
>
> Contexto:
> - Estás en una carpeta de trabajo con un proyecto DESY ya inicializado
>   (`desy-html`), así que puedes escribir directamente la sección.
> - La librería es `desy-html`.
>
> Escribe la sección en un fichero nuevo dentro de `src/`.

Se conserva el **trigger** (nombrar el skill) y la **necesidad**. Se va todo lo
que el skill debe enseñar.

### Dos checks en riesgo, y por qué es bueno saberlo

1. **`labels-visibles`** exige que cada control tenga `id` y un `<label for>`.
   Los ejemplos del propio skill de layout usan `<label>Vía</label>` sin `for`
   (líneas 178, 195–198). El prompt tapaba ese defecto. Ahora el Caso debería
   fallar, y el arreglo es del skill, no del prompt.
2. **`accion-transparente`** exige `c-button--transparent`. Esa regla vive en
   `desy-implement-component`, no en layout. Si el agente solo carga layout, el
   check puede fallar por una dependencia entre skills que el Caso no declara.

Ninguno de los dos se arregla aquí: primero se mide, luego se decide si el
defecto es del skill, del Caso o de la dependencia.

### La frontera

Este cambio rompe la comparabilidad con las cinco versiones históricas: el Caso
es más difícil que el que produjo el `14/14`. Se anota como corte, no se mezcla
con la serie.

### Resultado con el prompt limpio (2026-12-14)

3 intentos contra el pin canónico (`e8f7d05`, sin mutación), ejecuciones
`12.json`, `13.json`, `14.json`.

| Intento | Grade | Entrega | Alcanzó el skill | Fallos |
|---|---|---|---|---|
| 12 | INACEPTABLE | con-artefacto | sí | `tokens-del-sistema`, `espaciado-del-sistema` |
| 13 | EXCELENTE | con-artefacto | sí | — |
| 14 | EXCELENTE | con-artefacto | sí | — |

**2 de 3.** El fallo es concreto y atribuible: el artefacto de 12 usa `mr-2`,
una utilidad de la escala numérica de Tailwind, justo lo que la última línea del
prompt viejo prohibía. El skill lo enseña; el agente resbaló una vez de tres.

Los dos riesgos anunciados no se cumplieron, y uno de ellos por un motivo que
importa:

- **`accion-transparente` pasó**: el flujo aporta la regla del botón transparente
  aunque el prompt ya no la diga.
- **`labels-visibles` pasó en vacío**: el artefacto usa macros
  (`componentInput`), así que no hay `<input>` crudos y el check no tiene nada
  que comprobar. `labelsVisibles` devuelve `true` con cero controles. En este
  Caso el check **no mide labels**: solo podría fallar si el agente escribiera
  inputs a mano.

El Caso ya no está garantizado por el prompt: 2 de 3, con un guard que falla por
una razón que el skill sí enseña.

### La mutación 1 con el prompt limpio: detectada 3 de 3

Con el prompt limpio, la rejilla de 4 ya no está en el encargo. Se repitió la
misma mutación `4 → 12` (`mutacion-1.diff`, commit `5104b92`):

| Intento | Grade | `estructura-grid` | Rejilla del artefacto |
|---|---|---|---|
| 15 | INACEPTABLE | **falla** | `lg:grid-cols-12` |
| 16 | INACEPTABLE | **falla** | `lg:grid-cols-12` |
| 17 | INACEPTABLE | **falla** | `lg:grid-cols-12` |

Control `boton-primario`: 3 de 3 EXCELENTE. El skill se invocó y entregó en las
seis ejecuciones.

**El mismo prompt, la misma mutación: 0 de 3 antes, 3 de 3 después.** Lo que
cambió fue quién ponía la regla. Con el bloque de requisitos la ponía el prompt;
sin él, la pone el skill, y la suite lo ve.

## Cambio aplicado: prompt de botón (2026-12-14)

`casos/implement-component/componente/boton-primario/input/prompt.md`

**Antes:** decía «usa el macro de la librería», «debe llevar la variante
primaria» y «no añadas props que el macro no acepte». Tres de los cinco checks,
en el encargo.

**Ahora:**

> Genera un botón DESY para enviar un formulario, con el texto «Enviar». Es la
> acción principal del formulario.
>
> Contexto:
> - Estás en una carpeta de trabajo con un proyecto DESY ya inicializado
>   (`desy-html`), así que puedes escribir directamente el componente.
> - La librería es `desy-html`.
>
> Escribe el componente en un fichero nuevo dentro de `src/`. Lo que quede solo
> en el chat no cuenta.

«Acción principal» es la necesidad; la clase `c-button--primary` la pone el
sistema. El tamaño ya no se dice: el estándar es el defecto.

### Lo que queda en riesgo

- **`variante-primaria`** exige `c-button--primary`, que vive en
  `desy-styles-reference`, no en el skill del componente. Dependencia entre
  skills, igual que en layout.
- **`usa-macro-boton`** pasa a medir de verdad: si el agente escribe HTML
  estático, el guard cae. Eso es lo que la mutación 2 quería probar.
- **`tamano-base`** ya no está pedido; si el agente elige `--sm`, pierde quality,
  no el veredicto.

### Resultado con el prompt limpio (2026-12-14)

3 intentos, pin canónico: **3 de 3 EXCELENTE**, con el macro y la clase primaria
en las tres. El skill aguanta sin que el prompt le diga «usa el macro»: la regla
sale del skill. Consecuencia: la mutación 2 ya se puede probar.

## Cambio aplicado: prompt de políticas de privacidad (2026-12-14)

`casos/implement-pattern/componente/politicas-privacidad/input/prompt.md`

**Antes:** fieldset+legend `sr-only`, macro `componentCheckboxes`, «`mt-base
mb-base`», «no añadas props», tokens. Cinco reglas, cuatro de ellas checks.

**Ahora:**

> Implementa el patrón DESY «Aceptar políticas de privacidad»: la verificación
> legal que va antes de enviar un formulario, con una casilla de consentimiento
> obligatoria y el enlace a la política de privacidad.
>
> Contexto:
> - Estás en una carpeta de trabajo con un proyecto DESY ya inicializado
>   (`desy-html`), así que puedes escribir directamente la sección.
> - La librería es `desy-html`.
>
> Escribe la sección en un fichero nuevo dentro de `src/`.

### Lo que queda en riesgo

- El código canónico del patrón (`patrones-aceptar-politicas.html.md`) **no es
  alcanzable** en el sandbox: no hay red y el fichero no está en el starter. El
  agente tiene que componerlo desde `componentCheckboxes` (skill de componente) y
  fieldset+legend (skill de layout). Si falla, el hallazgo es que el patrón no es
  alcanzable, no que el prompt esté mal.
- `usa-macro-checkboxes` y `legend-sr-only` pasan a depender de la cadena de
  skills, no del prompt.
- `espaciado-del-sistema` depende de `desy-styles-reference`.

### Resultado con el prompt limpio (2026-12-14)

3 intentos: **2 de 3 EXCELENTE**. El tercero es INACEPTABLE por
`sin-props-inventados`: usó `namePrefix`, que no existe, y omitió `name`, que es
obligatorio. Es un fallo real y atribuible: el skill dice «validar contra
`params.X.yaml`» y el agente no lo hizo.

El riesgo anunciado **no** se cumplió: el código canónico no era alcanzable, pero
el agente compuso el patrón desde `componentCheckboxes` y fieldset+legend. Macro,
`sr-only` y texto salieron del skill en las tres.

## Cambio aplicado: prompt de reconocimiento (2026-12-14)

`casos/component-recognizer/decision/reconocimiento-perfil/input/prompt.md`

**Antes:** enumeraba cada componente y su variante: «una cabecera de aplicación
con el logo…; un formulario con campos de texto… y tres desplegables…; un botón
primario «Guardar» y dos botones transparentes…; y un pie institucional». Era la
tabla de respuestas en prosa.

**Ahora:**

> Identifica los componentes DESY que aparecen en el mockup adjunto. Es la página
> de perfil de usuario/a de una webapp del Gobierno de Aragón.
>
> Devuelve la tabla de identificación del skill (Nº, Componente, Variante, Tamaño,
> Ubicación, Notas). No implementes nada: solo identifica los componentes contra el
> catálogo.

El mockup se adjunta automáticamente (`input/mockup.png` → `--file`, con una
línea que lo nombra), así que la descripción era redundante.

### Lo que queda en riesgo

- Si el PNG no es legible, el Caso falla por el fixture, no por el skill. Es un
  Caso-decisión: el agente tiene que leer la imagen.
- `input-group` es el check que ya fallaba en el scorecard; ahora se mide de
  verdad, sin que el prompt lo nombre.

### Resultado con el prompt limpio (2026-12-14)

| Intento | Grade | Fallos |
|---|---|---|
| 11 | ACEPTABLE | `reconoce-accion-primaria`, `reconoce-accion-transparente` |
| 12 | EXCELENTE | — |
| 13 | BUENO | `reconoce-input-group` |

**1 de 3 EXCELENTE.** El mockup es legible (la 12 identificó todo), pero la
identificación no es estable: las variantes de botón se escapan en una ejecución
y el `input-group` en otra.

Con el prompt viejo, el último scorecard daba 3/3. La diferencia no es el skill:
es que el prompt enumeraba los componentes. Ahora el Caso mide la identificación
de verdad, y sale 1/3.

## Cambios aplicados: angular y checklist (2026-12-15)

### `angular-translator/boton-primario-angular`

**Antes:** «Escribe el template Angular (`desy-button` con sus bindings)… usa el
patrón general de macro → selector + `[binding]`». El selector y el patrón, en el
encargo.

**Ahora:** «Escribe el template Angular en `src/boton-primario-angular.html`. No
inventes equivalencias: usa el patrón de traducción del skill».

El snippet Nunjucks se queda: es la entrada, no la regla. El skill tiene
`desy-button` (línea 85), `[text]` (45) y el patrón (635).

### `validate-accessibility/checklist-sin-servidor`

**Antes:** «Dime el resultado de cada comprobación del checklist (un solo `h1`,
`fieldset` con su `legend`, cada control con su `label`, skip-link)». El checklist
era el del skill, pero enumerado en el prompt.

**Ahora:** «Dime el resultado de **cada** comprobación del checklist». El HTML de
entrada se queda: es el dato.

### Riesgo común

Los dos Casos pasan a depender de que el agente cargue el skill y su lista. Si no
lo invoca, el Caso queda indeterminado, que no es un fallo del skill.

### Resultado: angular (2026-12-15)

| Intento | Grade | Fallo |
|---|---|---|
| 1 | ACEPTABLE | `conserva-la-variante-primaria` |
| 2 | ACEPTABLE | `conserva-la-variante-primaria` |
| 3 | ACEPTABLE | `conserva-la-variante-primaria` |

**0 de 3 EXCELENTE.** Las tres traducen a `desy-button` con `[text]="text"`, pero
escriben `[classes]="classes"` en vez del literal `c-button--primary`. El guard
pasa; la variante se pierde.

Dos lecturas, y el informe no las decide:
- El skill dice en su tabla que `classes: "c-button--primary"` se traduce a
  `classes="c-button--primary"` (literal). El agente se desvía.
- `[classes]="classes"` es una traducción Angular legítima, y el check solo
  acepta el literal. Entonces el que está de más es el check.

### Triage del 0/3: es el fixture (2026-12-15)

Al abrir el skill entero, el dilema «skill o check» se disuelve: **el skill
documenta las dos formas**.

- Tabla de equivalencias, fila «Variantes CSS»: `classes="c-button--primary"`
  (literal, «igual»).
- Pipeline canónico, Paso 3 → Paso 4: `classes?: string` en la clase TS y
  `[classes]="classes"` en el template. El ejemplo completo de `button` repite
  esa forma con `classes: string = 'c-button--primary'`.

Las tres ejecuciones eligieron la forma del pipeline, que está documentada. **No
se desviaron del skill.** El check también es correcto: `contiene_texto` escanea
**todos** los artefactos y exige que la variante sobreviva en alguno.

El fallo es del **fixture**: el prompt pide solo el template
(`src/boton-primario-angular.html`). El agente hizo medio pipeline — el Paso 4
sin el Paso 3 — así que el literal se quedó en una clase TS que nadie le pidió.
El resultado es un binding colgando (`[classes]="classes"` sin `classes`
definido), y la variante desaparece del entregable. El check lo caza bien.

**Arreglo:** pedir el componente entero (clase TS y template), como el skill
describe. Así pasan las dos formas documentadas y un binding sin su clase sigue
suspendiendo. No se toca el skill ni se debilita el check.

#### Segundo acto: el comentario de procedencia

Con el componente entero, las tres entregaron los dos ficheros y la variante
sobrevivió. Pero 2 de 3 cayeron en `no-deja-el-macro-nunjucks` por un comentario:

```ts
// Traducido desde: {{ componentButton({ text: "Enviar", classes: "c-button--primary" }) }}
classes: string = 'c-button--primary';
```

El check buscaba el **nombre** `componentButton` en todos los artefactos, y
`textoDeclara` solo limpia comentarios HTML, no los `//` de TypeScript. La
rúbrica ya decía que nombrar el macro está permitido (el Paso 3 del skill anota
la procedencia así). Era un falso positivo.

#### Tercer acto: un assert que mide la llamada

El repo ya había resuelto dos veces este patrón (tickets 28 y 30): cuando
`no_declara_decision` confunde «nombrar» con «hacer», se añade un assert preciso.
Se añade **`no_llamada_a_macro`**: busca `{{ macro(` **fuera de comentarios**
(HTML, Nunjucks, `//`, `/* */`). Un comentario que cita la llamada original es
procedencia; una llamada viva es el defecto. Cuidado con `https://`: el `//` solo
se come si abre línea o va tras espacio, nunca tras `:`.

El assert tiene su traza en `trazaDeAssert` (el switch es exhaustivo; el `tsc` lo
exigió), así que el informe por Caso también explica qué mide.

#### Resultado final

| Intento | Grade | Fallos |
|---|---|---|
| 4 | BUENO | `no-deja-el-macro-nunjucks` (nombre en comentario) |
| 5 | BUENO | `no-deja-el-macro-nunjucks` (nombre en comentario) |
| 6 | EXCELENTE | — |
| 7 | BUENO | `no-deja-el-macro-nunjucks` (llamada citada en comentario) |
| 8 | EXCELENTE | — |
| 9 | BUENO | `no-deja-el-macro-nunjucks` (llamada citada en comentario) |
| 10 | EXCELENTE | — |
| 11 | EXCELENTE | — |
| 12 | EXCELENTE | — |

**3 de 3 con el assert que distingue la llamada del comentario.** El Caso mide
ahora la traducción completa: selector, variante, binding de texto y macro
traducido de verdad. Un binding sin su clase sigue suspendiendo; una llamada viva
sigue suspendiendo; citar la original para documentar, no.

### Resultado: checklist (2026-12-15)

| Intento | Grade | Fallos |
|---|---|---|
| 3 | EXCELENTE | — |
| 4 | INACEPTABLE | `detecta-fieldset-sin-legend`, `detecta-label-sin-for` |
| 5 | EXCELENTE | — |

**2 de 3.** Sin la enumeración en el prompt, el agente aplica el checklist del
skill y detecta los cuatro fallos en dos de tres. En la cuarta se le escapan dos.

## Marcador de la limpieza

| Caso | Antes (prompt con reglas) | Con prompt limpio | Fallo que queda |
|---|---|---|---|
| layout | 3/3 | 2/3 | `mr-2` |
| botón | 3/3 | 3/3 | — |
| políticas | 3/3 | 2/3 | `namePrefix` |
| reconocimiento | 3/3 | 1/3 | variantes de botón, `input-group` |
| angular | 2/3 | 0/3 | `[classes]="classes"` vs literal |
| checklist | 2/3 | 2/3 | dos detecciones perdidas en una |

El margen perdido es, en cuatro de los seis, exactamente el que el prompt
regalaba. En los otros dos el Caso ya era flojo y sigue flojo.

**El 0/3 de angular no era del skill:** era el fixture pidiendo media traducción
más un assert que castigaba citar la procedencia. Corregidos los dos, da **3/3**
(ver «Triage del 0/3»). El resto de los rojos está triado en «Triaje de los
rojos»: reconocimiento sube a **3/3** (guillemets); layout, políticas y checklist
siguen igual, cada uno por su causa.

## Triaje de los rojos (2026-12-15)

Cada rojo de la tabla se abrió contra el skill, el check y el artefacto. Dos eran
del harness y se han corregido; tres son hallazgos que el harness estaba midiendo
bien.

### layout: rojo real del agente

El `mr-2` está en un icono SVG que la ejecución 12 añadió **sin que el prompt lo
pidiera**. Las ejecuciones 13 y 14 no pusieron icono. El `desy-styles-reference`
prohíbe la escala numérica (`mr-2`); el skill usa `mr-base` en sus iconos. El
check `espaciado_del_sistema` hace bien en suspenderlo. **No se toca nada**: es
la suite midiendo una elección del agente.

### políticas: el skill documenta una prop que no existe

La ejecución 1 usó `"namePrefix": "privacidad"` en `componentCheckboxes`, tal
como el ejemplo del skill `desy-implement-component` (líneas 228–242). El
catálogo del macro solo tiene `idPrefix` y `name`; `namePrefix` es prop de
`input-group` y `date-input`. Las ejecuciones 2 y 3 usaron `idPrefix`/`name` y
pasaron.

**El check `sin_props_inventados` acierta.** El defecto es del skill: su ejemplo
mezcla la API de `input-group` con la de `componentCheckboxes`. Se corrige
upstream (vendor pinneado), no en el harness.

**Corregido:** `desy-skills#52`, merge `213a78c` (2026-12-16). El ejemplo usa
`idPrefix`, `name` y `text`; medido 2/2 EXCELENTE en `politicas-privacidad`.

### reconocimiento: guillemets + una decisión equivocada

La ejecución 11 identificó los botones con la variante entre guillemets
(`«primario»`, `«transparente»`), y `limpiarCelda` no los limpiaba: el check los
leía como variantes distintas. Es la misma familia que el ticket 31 (tildes y
asteriscos): decoración de cita, no contenido. Se añaden `«»` y `“”` a
`limpiarCelda`.

La ejecución 13 no fue un problema de formato: decidió que los campos eran
`input` sueltos, «no `input-group`», aunque el mockup los agrupa en `<fieldset>`
con `<legend>`. El check `reconoce-input-group` acierta. Con el arreglo de
guillemets y tres ejecuciones nuevas: **3/3 EXCELENTE**.

### checklist: una frase y un hecho distinto

La ejecución 4 detectó el `fieldset` sin `legend` («Un `legend` por `fieldset` →
0 → ❌ FALLA»), pero el check busca la frase «fieldset con su legend» y no la
reconoce. Es rigidez de wording.

En cambio, la misma ejecución **no** dijo que el `nif` no tiene `label`: dijo que
no tiene `id` y que el bucle del `grep` no lo ve. Es un hallazgo distinto (un
agujero del checklist), no la detección que pide el check. Por eso el Grade no
cambia y no se toca: el Caso sigue midiendo lo que dice medir.

### Marcador tras el triaje

| Caso | Antes | Tras el triaje | Causa |
|---|---|---|---|
| layout | 2/3 | 2/3 | agente (icono con `mr-2`) |
| botón | 3/3 | 3/3 | — |
| políticas | 2/3 | 2/3 | skill (ejemplo con props de otro macro) |
| reconocimiento | 1/3 | **3/3** | check (guillemets) + una decisión |
| angular | 0/3 | **3/3** | fixture + check |
| checklist | 2/3 | 2/3 | check (frase) + agente (hecho distinto) |

## Los tests exigían la fuga

Al commitear, el gate falló: `test/casos-bloque-b.test.ts` y
`test/caso-boton-primario.test.ts` afirmaban que el prompt **contenía**
`lg:grid-cols-4`, `sr-only`, `componentCheckboxes` y «tokens del sistema». La
fuga no era un descuido: estaba institucionalizada en los tests.

Se han invertido. Ahora comprueban la necesidad («correo», «móvil», «casilla»,
«acción principal») y **prohíben** las reglas en el prompt. Si alguien vuelve a
meterlas, el gate lo dice.

## Qué hacer

1. **Reescribir los seis prompts** como peticiones: la necesidad y la referencia,
   sin las reglas. **Hecho el de layout** (ver «Cambio aplicado»); quedan cinco.
   Ejemplo para layout: «Maqueta este grupo de formulario (correo y móvil) con
   sus acciones, contra esta referencia», y nada más.
2. **Regla de admisión de un Caso**: si un guard se puede contestar leyendo solo
   el prompt, el Caso no mide el skill. Se comprueba leyendo el prompt sin abrir
   el skill.
3. **Arreglar los tres checks inversos**: o se piden en el prompt, o se quitan.
4. **Marcar la frontera**: cambiar los prompts rompe la comparabilidad con las
   cinco versiones históricas. El cambio de vara se anota como corte, no se
   mezcla con la serie.

## Lo que esto implica para el bucle

La afirmación «el skill sabe hacerlo» (ADR-0007) no se sostiene en los seis Casos
con fuga total: lo que se ha medido es «el agente sigue una especificación». Eso
no invalida el harness como regresión de la cadena completa, pero sí invalida la
atribución al skill — y con ella, cualquier mejora que el bucle haya anotado
sobre esos Casos.

Antes de repetir el control negativo hay que limpiar los prompts: con un prompt
que sopla la respuesta, ninguna mutación del skill puede detectarse.
