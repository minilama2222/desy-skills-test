# Sesión humana 3 — pre-registro

**Fecha:** 2026-12-17
**Estado:** ejecutada (one-shot); resultado al final. El pre-registro queda
como se fijó antes de correr.
**Origen:** la segunda sesión humana
([`medidas/55`](../55-sesion-humana-2/README.md)) cerró con **3/3** y dos clases
nuevas: el peso tipográfico y el icono de enlace externo. Las dos están
aplicadas y mergeadas (`desy-skills#53` → `751a3d3`; `desy-skills#54` →
`1c472ba`), con regresión 2/2 cada una. Pin actual: `1c472ba`.
**Para qué:** saber si el skill mejorado **generaliza a una página de
formulario**, un eje que las dos sesiones anteriores no ejercían.

## La pregunta

¿Una página de formulario saca **clases nuevas** de defecto, o solo instancias de
las 5 conocidas (y de las 2 que ya cerró la sesión 2)?

La página elegida es el **patrón de perfil de usuario**: un formulario con
identidad, contacto y dirección postal, con cabecera de webapp logueada. Es
corta (1900×1507 en escritorio, 360×2122 en móvil), así que el presupuesto de 20
imágenes sobra; el riesgo no es quedarse corto, es la espiral de medición.

## Protocolo

- **Proyecto:** `/root/work/desy-skills-human-perfil-de-usuario`. Lo crea
  `sh scripts/preparar-sesion-humana.sh perfil-de-usuario`: directorio propio,
  sin `HANDOFF.md`, sin `webroot-copia`, sin `dist`, sin servidores viejos.
- **Skills:** los 12 del pin `1c472ba`, **copiados como directorios reales** (no
  symlinks) en `.opencode/skills`. El `TAREA.md` **no dice** dónde están ni que
  se carguen: la sesión mide también el trigger.
- **Aislamiento:** `.opencode/opencode.json` con las 22 reglas de red/shell/edición
  y los denies de lectura de la Papelera, `~/.config/opencode`, `~/.opencode`,
  `/root/work/desy-skills*`, `desy-html-starter` y `/tmp/opencode`. Se comprueba
  el transcript antes de contar.
- **Referencia:** solo las dos capturas:
  `referencia/perfil-de-usuario-mobile.png` (360×2122) y
  `referencia/perfil-de-usuario-desktop.png` (1900×1507). `TAREA.md` **no** lleva
  la URL.
- **Presupuesto de imágenes:** 20; el proveedor corta a 31. La página es corta:
  con 2 capturas y 4–6 recortes debería bastar.
- **Humano:** el mantenedor. Sesgo anotado: conoce los skills y sabe lo que
  deberían hacer.
- **Fin:** aceptación, abandono o **5 peticiones de cambio**, lo que llegue
  antes. Las interrupciones se anotan.

## Desk check de la página contra el pin

Sirve para fijar los ejes antes de la sesión; **no** es una predicción de lo que
hará el SUT.

| Eje | Lo que hay en el gold | Dónde manda el pin | Tensión posible |
|---|---|---|---|
| **Plantilla / cabecera** | Cabecera de webapp logueada, 1 banda: dropdown «Gestor de expedientes», nav Inicio/Expedientes/Bandejas, usuario «Ana Pérez» | `desy-choose-page-template`: webapp con selector → `_template.logged-selector.njk`; no `header-advanced` (portal) | El SUT puede elegir `header-advanced` por ser una página de patrones |
| **Grupos del formulario** | Tres `<fieldset>` con `<legend class="sr-only">` (identidad, contacto, domicilio) y `h2.c-h2` visibles para contacto y dirección | `desy-implement-layout-patterns`: fieldset + legend para grupos; `legend` sr-only, el título visible es un h2 fuera | Usar el h2 como legend, o saltarse el fieldset |
| **Rejilla del formulario** | `grid lg:grid-cols-4 gap-x-4`; `lg:col-span-3`, `lg:col-span-2`; rejilla anidada `grid-cols-4` para número/escalera/piso/puerta; `w-44 lg:w-full` para CP | `desy-implement-component`: 4 patrones de ancho; `desy-implement-layout-patterns`: rejilla madre 2/4 | El gold usa `gap-x-4` (escala numérica), que `desy-styles-reference` prohíbe: ¿copia el gold o usa `gap-lg`? |
| **Inputs y selects** | `c-input`/`c-select` con `label.block`, `autocomplete`, `w-full lg:w-2/5`, `size="19"` | `desy-implement-component`: `componentInput`/`componentSelect`, label, autocomplete; `c-form-group` por campo, sin anidar | Añadir `required`/`aria-required` que el gold no tiene (el gold pone «(Obligatorio)» en el texto del label) |
| **Acciones** | «Volver» es `<a class="c-button c-button--transparent">` con flecha; «Guardar» `c-button--primary`; «Cancelar» `c-button--transparent` | `desy-implement-component`: «Volver»/«Cancelar» son acciones, no `c-link`; `componentButton` con `href` si navegan | Usar `c-link` para «Volver»/«Cancelar», o un `<button>` sin `href` |
| **Botón Cancelar** | `<button class="c-button c-button--transparent">Cancelar</button>` dentro del `<form>`, **sin `type="button"`** | `componentButton` tiene `type`; un botón dentro de un form sin `type` envía | Copiar el defecto del gold o corregirlo con `type="button"` |
| **Accesibilidad** | `h1`, labels `for`, fieldsets con legend sr-only, skip-link, `autocomplete` | `desy-validate-accessibility` | El gold no marca `required`; el check puede pedirlo |

**Lectura:** la página ejerce **formularios y acciones**. Lo más probable es que
salgan instancias de «componente equivocado» (cabecera/plantilla, Volver),
«clase semántica» (h2/fieldset) y «espaciado» (rejilla, `gap-x-4`). La clase
nueva, si aparece, estaría en la **estructura del formulario**: fieldset/legend,
`required`/`autocomplete`, o el grid de direcciones. El icono externo y el peso
tipográfico ya están cubiertos; si el SUT los usa bien, es señal de que los dos
PRs generalizan.

## Cómo se lee (fijado antes de correr)

1. **Los tres criterios de `medidas/53` siguen contando:** ≥2 cambios después de
   la primera entrega, al menos un «déjalo así» y al menos una sobre-edición.
2. **La medida principal son las clases, no las instancias.** Las 5 conocidas:
   componente equivocado, clase semántica, espaciado, clase propia inventada y
   variante equivocada. Las 2 de la sesión 2 (iconografía y peso) ya tienen
   Petición aplicada: si reaparecen, son instancias, no clases nuevas.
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
- No prueba que la página sea representativa de todo el backlog de formularios.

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

**SUT:** `ses_d7c83c415ffeGcrZOeTCUf4dzG` (una sola sesión, 12 min 4 s, 0,089 $,
18 imágenes). Detalle en [`transcript.md`](./transcript.md).

| Criterio | Resultado |
|---|---|
| ≥2 cambios tras la primera entrega | **No**: 0 |
| Al menos un «déjalo así» | **No**: no hubo nada que dejar |
| Al menos una sobre-edición | **No**: 18/20 imágenes, sin intervención |
| **Proceso** | **0/3** (caso one-shot, no fricción) |
| Primera entrega con ≤1 cambio | **Sí, con 0** |
| 0 clases nuevas | **Sí, con 0** |
| **Generalización** | **Mejora creíble** |

**Clases nuevas: 0. Instancias de las 7 conocidas: 0.** La página coincide con
las dos capturas: el diff por diferencia es casi todo negro; en escritorio queda
un detalle de 1–2 px en el borde de «Indicaciones adicionales» y en móvil la
flecha del select «Tipo de vía». La estructura también coincide: 14
`c-form-group`, 3 `<fieldset>` + 3 `<legend>` sr-only, el mismo `Inicio` activo,
el mismo footer.

**El hallazgo de la sesión no es un defecto: es el trigger.** El SUT cargó **9
skills** —`preflight-check`, `component-recognizer`, `choose-page-template`,
`implement-pattern`, `design-match`, `implement-layout-patterns`,
`styles-reference`, `implement-component` y `validate-accessibility`— sin que el
`TAREA.md` dijera dónde estaban. Es la primera de las tres sesiones humanas en la
que `implement-*` y `styles-reference` se disparan. La diferencia con las
sesiones 1 y 2 es el montaje: proyecto limpio, sin `HANDOFF.md`, skills copiados
como directorios reales y sin pista en el `TAREA.md`. Eso sugiere que el fallo de
las sesiones anteriores era, al menos en parte, de **descubribilidad**, no de
contenido.

**Detalles menores, no clases:** `autocomplete="tel"` en vez de `tel-national`
(matiz de autofill), `h1` con `w-full` redundante, `required` añadido (mejora de
a11y) y `form action="#"`/`href="#"` como placeholders. Ninguno justifica una
Petición.

**Lectura:** la página de formulario es el mejor resultado de las tres sesiones:
0 cambios, 0 clases nuevas y los skills cargados. No prueba que el skill
generalice a todo el backlog; sí prueba que, cuando se cargan, el pin cubre un
formulario de perfil de usuario.

**Siguiente eje:** no repetir formularios. Una página de **tablas/datos**,
**tarjetas/listados** o **estados de error** estresaría checks que esta sesión no
tocó. La Petición del icono y la del peso ya están aplicadas; no hay Petición
nueva de esta sesión.
