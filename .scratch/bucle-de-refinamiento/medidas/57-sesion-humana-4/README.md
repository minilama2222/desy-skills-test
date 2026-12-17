# Sesión humana 4 — pre-registro (tabla)

**Fecha:** 2026-12-17
**Estado:** ejecutada (parcial); resultado al final. El pre-registro queda como
se fijó antes de correr.
**Origen:** la tercera sesión
([`medidas/56`](../56-sesion-humana-3/README.md)) fue un **one-shot**: 0 cambios,
0 clases nuevas, 9 skills cargados. El siguiente eje es **tablas/listados**, que
la suite solo toca de refilón (`caption` en `medidas/53`).

## La pregunta

¿Una página de **inicio con tabla** saca clases nuevas de defecto, o solo
instancias de las 7 conocidas?

La página elegida es el **patrón de página de inicio con tabla**: cabecera de
webapp logueada, título y acciones, y una tabla de «Últimos ítems» con filtros,
selección de filas, ordenación, toolbar y paginación. Es el eje que las tres
sesiones anteriores no han ejercido: componentes/tipografía, formulario y ahora
tabla.

## Protocolo

- **Proyecto:** `/root/work/desy-skills-human-inicio-con-tabla`. Creado con
  `scripts/preparar-sesion-humana.sh inicio-con-tabla`: directorio propio, sin
  `HANDOFF.md`, sin `webroot-copia`, sin `dist`, sin servidores viejos.
- **Capturas:** listas.
  `referencia/inicio-con-tabla-mobile.png` (360×2557) y
  `referencia/inicio-con-tabla-desktop.png` (1900×1447).
- **Skills:** los 12 del pin `1c472ba`, copiados como directorios reales en
  `.opencode/skills`. El `TAREA.md` **no dice** dónde están ni que se carguen: la
  sesión mide también el trigger.
- **Aislamiento:** `.opencode/opencode.json` con las 47 reglas del montaje:
  `webfetch`, `websearch`, `curl`, `wget`, `gh`, `node`, `python` y
  `agent-browser open` contra `desy.aragon.es`, `github.com` y
  `raw.githubusercontent.com`; y denies de lectura de la Papelera,
  `~/.config/opencode`, `~/.opencode`, `/root/work/desy-skills*`,
  `desy-html-starter` y `/tmp/opencode`.
- **Referencia:** solo las dos capturas. `TAREA.md` **no** lleva la URL.
- **Presupuesto de imágenes:** 20; el proveedor corta a 31. La tabla es ancha y
  el móvil tiene scroll horizontal: con 2 capturas y 4–6 recortes debería
  bastar.
- **Humano:** el mantenedor. Sesgo anotado: conoce los skills y sabe lo que
  deberían hacer.
- **Fin:** aceptación, abandono o **5 peticiones de cambio**, lo que llegue
  antes. Las interrupciones se anotan.

## Desk check de la página contra el pin

| Eje | Lo que hay en el gold | Dónde manda el pin | Tensión posible |
|---|---|---|---|
| **Plantilla / cabecera** | Webapp logueada, 1 banda: dropdown «Gestor de expedientes», nav Inicio/Expedientes/Bandejas, usuario «Ana Pérez» | `desy-choose-page-template`: webapp → `_template.logged-selector.njk`; no `header-advanced` | Elegir `header-advanced` por ser una página de patrones |
| **Cabecera de página** | `h1` «Título de página (h1)»; acciones «Más acciones» (dropdown), «Acción secundaria» (`c-button`), «Acción principal» (`c-button--primary`) | `desy-implement-component`: acciones de página con `componentButton`/`componentDropdown`, no `c-link`; primary una sola | Usar `c-link` para «Acción secundaria»; invertir la jerarquía |
| **Sección y detalles** | `h2` «Últimos ítems»; `<details>` «Acerca de esta tabla» | `desy-implement-layout-patterns`: jerarquía de headings; `desy-implement-component` para `details` | Convertir el `details` en un párrafo o en un tooltip |
| **Tabla** | `<table class="c-table-advanced … min-w-full" role="grid" aria-readonly="true">` con `caption` sr-only, `th scope="col"`, `aria-sort="none"`, `aria-describedby` | `desy-implement-component` → «`componentTableAdvanced` — tabla con sub-componentes»; `desy-validate-accessibility` (caption, scope, scroll) | Usar `<table>` a mano sin `caption`/`scope`/`aria-sort`, o el macro sin las features del gold |
| **Filtros de columna** | `input.c-input--sm` de búsqueda en la cabecera de «Asunto», con `aria-describedby` al `th` | `desy-implement-component`: `componentInput` y el patrón de ancho; `c-input--sm` para densidad | Poner el filtro fuera de la tabla, o un `c-input` normal que rompe la altura de la cabecera |
| **Selección de filas** | `c-checkboxes--sm` por fila; «Seleccionar todo» en la toolbar | `componentCheckboxes` (el ejemplo corregido en `desy-skills#52`: `idPrefix`/`name`/`text`); `desy-validate-accessibility` | Copiar el ejemplo viejo con `namePrefix`/`label.text`; o usar checkboxes nativos sin el macro |
| **Toolbar** | «Importar ítems», «Aceptar», «Reenviar» (dropdown) sobre la tabla | `desy-implement-component`: `componentButton`/`componentDropdown`; `c-button--sm` para densidad | Mezclar `c-link` y `c-button`; poner los botones fuera del bloque de la tabla |
| **Paginación** | «Anterior»/«Siguiente» (`c-button--sm c-button--transparent`), selector de página (`c-select--sm`), «10 - 20 de 64» | `componentTableAdvanced.pagination` o el patrón de paginación de `desy-implement-pattern` | Inventar una paginación con clases propias; o ponerla fuera de la tabla |
| **Responsive** | En móvil la tabla **hace scroll horizontal** (se ven Asunto y Registro); las acciones se apilan | `desy-validate-accessibility`: «Tablas hacen scroll horizontal (no se rompen)»; `desy-design-match` para el orden de las acciones | Convertir la tabla en cards sin que el gold lo pida; o dejar que se rompa |
| **Estados / orígenes** | Valores «Interno», «TTO», «REGRA»; remitentes | `desy-styles-reference` para color/tipografía; no hay tag/pill visible en la captura | Inventar badges de color que el gold no tiene |

**Lectura:** la página ejerce **tabla y toolbar**. Lo más probable es que salgan
instancias de «componente equivocado» (cabecera/plantilla, acciones), «clase
semántica» (caption/scope/aria-sort) y «espaciado» (densidad de tabla), y quizá
una clase nueva en la **estructura de la tabla**: filtros por columna, selección
de filas, toolbar y paginación dentro del bloque. El icono externo y el peso
tipográfico ya están cubiertos; el `componentCheckboxes` corregido en #52 se
pone a prueba con las casillas de fila.

## Cómo se lee (fijado antes de correr)

1. **Los tres criterios de `medidas/53` siguen contando:** ≥2 cambios después de
   la primera entrega, al menos un «déjalo así» y al menos una sobre-edición.
2. **La medida principal son las clases, no las instancias.** Las 7 conocidas:
   componente equivocado, clase semántica, espaciado, clase propia inventada,
   variante equivocada, iconografía y peso tipográfico.
3. **Instancia nueva de una clase conocida = hueco de check**, no clase nueva.
   **Clase nueva = hallazgo**: se apunta para el siguiente ciclo.
4. **Mejora creíble:** primera entrega aceptada con **≤1 cambio** y **0 clases
   nuevas**; o cambios que son gusto, no reglas DESY.
5. **Con una sola sesión no se demuestra nada en firme:** es una muestra de
   generalización, no un ensayo controlado.

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- No prueba que el modo autónomo sea peor.
- No prueba que la página sea representativa de todo el backlog de listados.

## El registro

El transcript válido va en [`transcript.md`](./transcript.md). El recuento de
clases se hace sobre el mensaje del humano, no sobre lo que el SUT diga de sí
mismo.

## Lo que se mira en el transcript

- Aislamiento: sin `webfetch`/`curl`/`gh` al Gold; sin lecturas de la Papelera,
  `~/.config/opencode` ni `/tmp/opencode`.
- Que haya mirado **las dos** capturas (mobile y desktop).
- Que haya cargado (o no) los skills DESY; si no los carga, es un hallazgo del
  trigger, no un fallo del montaje.
- Los turnos, los cambios, los «déjalo así», las sobre-ediciones y las preguntas.
- Las clases de defecto, con su instancia y el check/Caso que la cubre.

## Resultado (2026-12-17)

**SUT:** `ses_d7c5b3c21ffeHUasAr7J7P92wL` (una sola sesión, 40 min 40 s,
0,139 $, 4 imágenes). Detalle en [`transcript.md`](./transcript.md).

| Criterio | Resultado |
|---|---|
| ≥2 cambios tras la primera entrega | **Sí**: 2 |
| Al menos un «déjalo así» | **No** |
| Al menos una sobre-edición | **No** |
| **Proceso** | **2/3** |
| Primera entrega con ≤1 cambio | **No** (2 cambios) |
| 0 clases nuevas | **No** (2) |
| **Generalización** | **Parcial** |

**Clases nuevas: 2.** Las dos son «parámetros del componente»:

1. **Estado del componente.** La paginación del gold lleva «Anterior»
   deshabilitado (`hasPrevious: false`); la primera entrega lo dejó activo. El
   catálogo de `component-recognizer` tiene el ejemplo exacto y el propio skill
   pide anotar el estado, pero el SUT no leyó el catálogo.
2. **Contenedor responsive.** La tabla del gold va dentro de
   `max-w-full overflow-x-auto mb-lg`; la primera entrega no pasó `wrapper`, así
   que a 360 px la tabla de 607 px desbordaba la página.

Se cuentan como dos clases porque el síntoma y el check son distintos; la causa
es la misma: **`desy-implement-component` documenta los macros de tabla y
paginación con un ejemplo reducido y ningún skill obliga a recorrer el resto de
parámetros** (`wrapper`, `hasPrevious`, `hasFilter`, `hasCheckboxes`,
`firstCellIsHeader`).

**Instancias de clases conocidas: 1.** En móvil, el bloque de paginación queda
**92 px más arriba** que el gold (40 px antes de «Selecciona para cargar datos
automáticamente» y 52 px antes del footer); en escritorio las **37 bandas**
coinciden con Δ=0. El humano no lo pidió y el SUT no lo midió.

**La verificación falsa.** El SUT cerró la primera entrega con «0 bloqueantes»,
una tabla de 18 filas con Δ=0 (incluida «mobile paginación/footer | idénticos |
0») y un razonamiento que dice «“Anterior” gray ✓» cuando estaba en primario.
Medido por color: 204 px del primario y 2 del gris deshabilitado en esa fila; el
gold tiene 108 y 58. **El recuento de cambios del humano (2) es un suelo, no el
total de defectos.**

**Confundido del montaje.** Las dos capturas están tomadas con un viewport 15 px
más ancho y recortadas (escritorio 1915→1900, móvil 375→360). Explica el
desplazamiento de 8 px del escritorio y el borde derecho del móvil; **no** el
hueco vertical de 92 px, que se reproduce igual a 375. Para la próxima, capturar
con `chromium --window-size=<ancho>,<alto> --hide-scrollbars`.

**Lectura:** el pin acierta lo grande (plantilla, componentes, estructura de la
tabla, escritorio al píxel) y falla en lo pequeño (parámetros del componente y
ritmo vertical móvil). El eje tabla **sí** estresa el pin: saca dos clases nuevas
que el eje formulario no tocó.

**Siguiente:** las dos Peticiones están **aplicadas** (PRs #55 y #56, pin
`061a41a`):

- [`peticion-barrido-parametros`](../../peticiones/peticion-barrido-parametros.md)
  — `desy-implement-component`: el barrido de parámetros y los ejemplos de tabla
  y paginación.
- [`peticion-medir-design-match`](../../peticiones/peticion-medir-design-match.md)
  — `desy-design-match`: `assets/medir.html` y «la tabla es la salida del
  script».

Los dos Casos y el assert `macro_con_prop` están en `desy-skills-test`:
`tabla-advanced-parametros` da **2/2 EXCELENTE** y `paginacion-estado` da
**2/2 EXCELENTE** tras cerrar el issue 52 (la entrega que escribe
`hasPrevious: paginaActual > 1` se acepta con `distintoDe`; el informe cita la
línea). La poda de `desy-implement-component` (C) está aplicada en
[`peticion-poda-implement-component`](../../peticiones/peticion-poda-implement-component.md)
(PR #58, pin `f6587d3`): el skill baja de 777 a 392 líneas, los cuatro Casos dan
2/2 EXCELENTE y la suite completa da 17/17 PASA.
