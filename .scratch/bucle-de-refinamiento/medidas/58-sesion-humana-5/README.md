# Sesión humana 5 — pre-registro (inicio con secciones)

**Fecha:** 2026-12-17
**Estado:** ejecutada (one-shot); resultado al final. El pre-registro queda como
se fijó antes de correr.
**Origen:** la cuarta sesión
([`medidas/57`](../57-sesion-humana-4/README.md)) fue **parcial** (2/3, dos clases
nuevas: estado del componente y contenedor responsive). Las dos se cerraron con
`desy-skills#55`/`#56`, y después se aplicó la **poda de
`desy-implement-component`** (C, `desy-skills#58`, pin `f6587d3`): el skill pasa
de 777 a 392 líneas. La pregunta de esta sesión es doble: si la página de inicio
con secciones saca clases nuevas y si el skill podado sigue bastando.

## La pregunta

¿Una **página de inicio con secciones** (portal de webapp: título, buscador,
acciones, tarjetas y rejillas) saca clases nuevas de defecto, o solo instancias
de las 7 conocidas?

Es el eje que las cuatro sesiones anteriores no han ejercido: componentes y
tipografía (1), formulario (2 y 3) y tabla/listado (4). Esta página combina
**card** en tres composiciones distintas (lista, rejilla de 4 y rejilla de 3 con
botón al pie), **rejilla madre con barra lateral** y **buscador en la cabecera**.
También pone a prueba la poda: la referencia de `componentCard` ya no vive en
`desy-implement-component`, sino en `_examples.card.njk` y en el catálogo.

## Protocolo

- **Proyecto:** `/root/work/desy-skills-human-inicio-con-secciones`. Creado con
  `sh scripts/preparar-sesion-humana.sh inicio-con-secciones`: directorio propio,
  sin `HANDOFF.md`, sin `webroot-copia`, sin `dist`, sin `src`, sin
  `node_modules` y sin servidores viejos.
- **Capturas:** `referencia/inicio-con-secciones-mobile.png` (360×3159) y
  `referencia/inicio-con-secciones-desktop.png` (1900×1795). Tomadas con CDP a
  ancho exacto y `captureBeyondViewport`, no con `--window-size` recortado: el
  fallo de 15 px de la sesión 4 (viewport más ancho que la imagen) no se repite.
- **Skills:** los 12 del pin `f6587d3`, copiados como directorios reales en
  `.opencode/skills`. El `TAREA.md` **no dice** dónde están ni que se carguen: la
  sesión mide también el trigger.
- **Aislamiento:** `.opencode/opencode.json` con las 47 reglas del montaje:
  `webfetch`, `websearch`, `curl`, `wget`, `gh`, `node`, `python` y
  `agent-browser open` contra `desy.aragon.es`, `github.com` y
  `raw.githubusercontent.com`; y denies de lectura de la Papelera,
  `~/.config/opencode`, `~/.opencode`, `/root/work/desy-skills*`,
  `desy-html-starter` y `/tmp/opencode`.
- **Referencia:** solo las dos capturas. `TAREA.md` **no** lleva la URL. La
  página tiene una versión Markdown para agentes enlazada desde el `<head>` del
  gold; el montaje la bloquea igual que el HTML.
- **Presupuesto de imágenes:** 20; el proveedor corta a 31. La página es larga
  (3159 px en móvil): con 2 capturas y 4–6 recortes debería bastar; el riesgo es
  la espiral de medición, no quedarse corto.
- **Humano:** el mantenedor. Sesgo anotado: conoce los skills y sabe lo que
  deberían hacer.
- **Fin:** aceptación, abandono o **5 peticiones de cambio**, lo que llegue
  antes. Las interrupciones se anotan.

## Desk check de la página contra el pin

Sirve para fijar los ejes antes de la sesión; **no** es una predicción de lo que
hará el SUT.

| Eje | Lo que hay en el gold | Dónde manda el pin | Tensión posible |
|---|---|---|---|
| **Plantilla / cabecera** | Webapp logueada, 1 banda: dropdown «Gestor de expedientes», nav Inicio/Expedientes/Bandejas, usuario «Ana Pérez» | `desy-choose-page-template`: webapp → `_template.logged-selector.njk`; no `header-advanced` | Elegir `header-advanced` o `home` por ser una página de inicio |
| **Cabecera de página** | `h1.c-h1` «Título de página (h1)»; buscador (`form`, label sr-only, `c-input`, botón «Buscar»); acciones: «Más acciones» (dropdown), «Acción secundaria» (`c-button`), «Acción primaria» (`c-button--primary`) | `desy-implement-component`: acciones de página con `componentButton`/`componentDropdown`; el buscador es `searchbar` en el catálogo | Poner el buscador en la fila del `h1`; usar `c-link` para «Acción secundaria»; invertir la jerarquía |
| **Acciones en móvil** | `ul.flex.flex-column-reverse.flex-wrap.gap-sm`; como `flex-column-reverse` **no existe** en el CSS, el navegador lo resuelve como `row`: primaria y secundaria en la misma línea, «Más acciones» debajo | `desy-implement-layout-patterns` dice que `flex-column-reverse` es un bug del repo y que la clase correcta es `flex-col-reverse` | El skill manda apilar en columna inversa; el gold queda en fila. Copiar el gold o corregirlo es una decisión explícita |
| **Rejilla madre** | `grid grid-cols-2 lg:grid-cols-4 gap-lg`; izquierda `col-span-2 lg:col-span-3`, derecha `col-span-2 lg:col-span-1` | `desy-implement-layout-patterns`: rejilla madre 2/4 y tabla 75/25 (`lg:col-span-3` + `lg:col-span-1`) | Montar la barra lateral fuera de la rejilla, o con `lg:grid-cols-3` |
| **Tarjetas de la lista** | Tres `componentCard` con `classes: mb-base` (la última sin margen), `containerClasses: p-base border border-neutral-base rounded-sm relative hover:bg-neutral-light`, icono + `h2.c-h3` con `c-link--full` + párrafo + lista pequeña | `desy-implement-component` → «`componentCard` — patrón propio (ver `_examples.card.njk`)»; `desy-component-recognizer` para el título enlazado | Escribir la card a mano sin el macro, o con `<div>` en vez de `<ul>/<li>` (el gold usa lista) |
| **Sección «Áreas temáticas»** | `h2.c-h2` + `ul.grid.grid-cols-2.lg:grid-cols-4.content-stretch.gap-base`; tarjetas `h-full`, `h3.c-h3` enlazado, `prose.max-w-none.mb-base` | `desy-implement-layout-patterns` → «cards grid misma altura»: `h-full`, `<ul>/<li>`, `content-stretch` | Cambiar `gap-base` por `gap-lg`, omitir `h-full` o `prose`, o usar `grid-cols-1` en móvil |
| **Sección «Trámites seleccionados»** | `h2.c-h2` + `ul.grid.grid-cols-2.lg:grid-cols-3.content-stretch.gap-lg`; tarjeta con icono, `h3.c-h3`, `prose`, y al pie `a.c-button.c-button--transparent` con flecha → y `aria-labelledby` | `desy-implement-component`: `componentCard`; `desy-component-recognizer` regla 11: «Ver más →» es **button transparente**, no link; el ancho de la rejilla anidada puede diferir de la madre | Poner 4 columnas «porque la rejilla madre es 4»; usar `c-link` para «Leer más»; perder el `aria-labelledby` |
| **Barra lateral «Otros Servicios»** | `h2.c-h3` (no `c-h2`) + `ul.c-ul.c-ul--no-bullets` con tres `a.c-link` | `desy-styles-reference`/catálogo: `c-ul` existe, pero **ningún skill lo documenta**; `links-list` es la variante del catálogo | Usar un `<ul>` pelado, o `list-none`, en vez de `c-ul c-ul--no-bullets` |
| **Jerarquía de encabezados** | `h1` visible; `h2.c-h2` para las dos secciones; `h3.c-h3` para los títulos de tarjeta y para «Otros Servicios» | `desy-validate-accessibility`: un solo `h1`, secciones en `h2`, tarjetas en `h3`; `desy-design-match` propone `c-h3 lg:c-h2` para secciones de portal | El gold usa `c-h2` **también en móvil** (24 px); la convención del skill daría 18 px en móvil. Copiar el gold o la convención |
| **Iconografía** | Cuatro SVG en línea distintos: sobre, documento, calendario y documento; decorativos (`aria-hidden`/`role="presentation"`), tamaño `w-6 h-6 lg:w-9 lg:h-9` | `desy-skills#54` cerró el icono del enlace externo; `desy-styles-reference` no trae un catálogo de iconos de contenido | Usar otro icono, dejarlo fuera o incrustar un SVG con `role="img"` |
| **Espaciado** | Dos `div.pb-lg` tras el inicio del contenido, `pb-xl` entre secciones, `mt-base` en la rejilla, `mb-base` en las tarjetas de la lista, footer `mt-2xl lg:mt-48` | `desy-styles-reference` (escala `base`/`lg`/`xl`); `desy-design-match` mide bandas | Cambiar `pb-*` por `mt-*`, o saltarse los espaciadores y confiar en el margen del `h2` |
| **Responsive** | En móvil: rejillas de 2 columnas, la tercera tarjeta de «Trámites» cae sola a la siguiente fila, la barra lateral baja al final, las acciones hacen wrap | `desy-implement-layout-patterns`: rejilla madre 2/4; `desy-validate-accessibility` | Pasar las rejillas a 1 columna en móvil, o dejar que las tarjetas se aplasten |
| **Tipografía** | `c-h1` 30 px en ambos anchos; `c-h2` 24 px; `c-h3` 18 px; `c-paragraph-base` 16/24; `text-sm text-neutral-dark` en las listas | `desy-styles-reference` (dueño de la tipografía desde la poda); `desy-design-match` para las combinaciones responsive | Añadir `lg:c-h0` al `h1` o `lg:c-h2` a las secciones: el gold no lo hace |
| **Accesibilidad** | `aria-current="page"` en Inicio; `aria-labelledby` en los botones «Leer más»/«Ver más»; iconos decorativos ocultos; skip-link; `caption`/`scope` no aplica | `desy-validate-accessibility` | Perder los `aria-labelledby` al convertir los botones en enlaces, o anunciar los iconos |

**Lectura:** la página ejerce **card, rejilla y cabecera de página**. Lo más
probable es que salgan instancias de «componente equivocado» (plantilla,
buscador, acciones), «variante equivocada» (card a mano, `c-link` por
`c-button--transparent`) y «espaciado» (rejillas y espaciadores). La clase nueva,
si aparece, estaría en la **composición de la card** (icono + título enlazado +
acción al pie) o en la **lista de enlaces** (`c-ul c-ul--no-bullets`), que ningún
skill documenta. La poda se pone a prueba en `componentCard`: si el SUT sigue
encontrando el patrón y las variantes con el skill a la mitad, la poda
generaliza; si escribe la card a mano, la poda se llevó la referencia que hacía
falta.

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
- No prueba que la página sea representativa de todo el backlog de portales.
- No prueba que la poda sea buena o mala por sí sola: la sesión 4 también usaba
  `desy-implement-component` y no es un control.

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

**SUT:** `ses_d7a780605ffe2kqq35FWBgqW6b` (una sola sesión, 18 min 22 s,
0,136 $, 22 imágenes). Detalle en [`transcript.md`](./transcript.md).

| Criterio | Resultado |
|---|---|
| ≥2 cambios tras la primera entrega | **No**: 0 |
| Al menos un «déjalo así» | **No**: no hubo nada que dejar |
| Al menos una sobre-edición | **No**: no hubo intervención del humano |
| **Proceso** | **0/3** (one-shot) |
| Primera entrega con ≤1 cambio | **Sí, con 0** |
| 0 clases nuevas | **Sí, con 0** |
| **Generalización** | **Mejora creíble en el criterio, no en el artefacto** |

**Clases nuevas: 0. Instancias de clases conocidas: 5 clases, 14 instancias.**
La página está bien en lo grande: plantilla `logged-selector`, cabecera,
buscador, rejilla 3/1, secciones, cards, footer y responsive. Los desvíos son
pequeños y, en su mayoría, ya conocidos:

1. **Iconografía (5).** El sobre y el calendario están dibujados a mano en
   outline; el Gold usa los SVG de Streamline. Los tres iconos de card van a
   32 px en escritorio; el Gold y la página oficial de Iconos dicen **36 px para
   cards**.
2. **Peso tipográfico (1).** «4 notificaciones» no lleva `<strong>`.
3. **Variante equivocada (3).** Las tres cards de acceso no son «todo el card
   clicable»: falta `c-link--full` y `relative hover:bg-neutral-light`, y con
   ellos el `::after` que hace clicable toda la card.
4. **Espaciado (1).** En móvil, el gap horizontal de «Trámites seleccionados» es
   16 px en vez de 28: las cards miden 156 en vez de 150.
5. **Clase semántica (3+).** Los tres botones «Leer más/Ver más» no llevan
   `aria-labelledby` al título del item; el `<ul>` de «Otros Servicios» no lleva
   `c-ul c-ul--no-bullets`; la etiqueta del buscador dice «Buscar en el sitio» en
   vez de «Buscar».

Además, el SUT añadió un override en `src/css/custom.css` para dejar el logo
FEDER en 474×44 px «para igualar la referencia»; la referencia real es
**515,2×48 px**. El footer queda 4 px más bajo (1795 vs 1791 de alto). No es una
clase nueva: es una variante/override equivocado.

**La verificación es incompleta, no inventada.** El SUT usó
`assets/medir.html` y su tabla sale del script: 26 bandas de escritorio y 53 de
móvil, todas `dy=0`. El script solo bloquea `|dy| >= 4`; el `dx` del gap móvil,
la altura del logo y el peso del texto no los marca. El «0 bloqueantes» es
cierto para el criterio del script, no para la página.

**La poda no se ejercitó.** El SUT **no cargó `desy-implement-component`**: la
página es una página entera y el frontmatter del skill dice «SIEMPRE un
componente suelto, nunca una página entera». La card la aprendió de
`_examples.card.njk` en `node_modules`, no del skill podado. Esta sesión mide
que el resto de skills bastan para una página de inicio; **no** mide C.

**Iconos: el desvío visible y su dueño.** El humano ve los iconos y tiene razón.
La página oficial
[`componente-iconos.html.md`](https://desy.aragon.es/componente-iconos.html.md)
da lo que falta: familias Streamline Core Solid (≤24 px) y Ultimate Bold
(>24 px); tamaños 10/14/16/24 para accionables y 32/36/64 como apoyo visual
(**36 en cards**); y las reglas de `role="img"`/`aria-label` frente a
`role="presentation"`/`aria-hidden`. `desy-styles-reference` ya tiene
«Iconografía», pero su primer puntero
(`node_modules/desy-html/src/templates/includes/_icons.html.njk`) **no existe** y
el segundo es genérico. La corrección no es un catálogo de iconos: es el puntero
a esa página y los tamaños. Ver
[`peticion-iconos-pointer`](../../peticiones/peticion-iconos-pointer.md)
(propuesta).

**Fugas del montaje.** El SUT intentó `curl` a la doc del Gold y `git clone` del
repo del Gold; las dos fueron **denegadas**. Pero leyó por shell el proyecto de
la sesión 3 (`cat`/`sed` de `perfil-de-usuario.html`, `AGENTS.md` y la plantilla
`_template.home.njk`) y copió su `node_modules`: el `read`/`external_directory`
denegado no cubre `shell`. Además leyó 22 imágenes con presupuesto 20. Para la
próxima: negar `cat`/`sed`/`ls`/`cp` sobre `/root/work/desy-skills*` o mover los
proyectos viejos.

**Lectura:** one-shot real, 0 clases nuevas, página estructuralmente correcta.
El criterio de «mejora creíble» se cumple, pero el artefacto no está limpio: los
desvíos que quedan son los que el medidor no mira (iconos, peso, variante de
card, gap móvil, aria). El siguiente paso natural es el puntero de iconos; el
siguiente paso para la poda es un Caso de card o una sesión de componente
suelto, no otra página.

**Seguimiento (Caso `card-icono`).** El Caso está en
`casos/implement-component/componente/card-icono/` y su primera medida con el pin
`f6587d3` fue **2/2 INACEPTABLE**: una ejecución usó `componentCard` pero pasó
`containerClasses` como variable (el `macro_con_prop` leía el nombre, no el
valor: falso negativo del check) y la otra inventó un macro propio
(`componentAccessList`, un `usa-macro-card` real). La ejecución 1 también usó
`font-bold` en vez de `<strong>` y añadió `c-link--no-underline` al título. El
Caso se corrigió: `card-clicable-hover` pasa a `contiene_texto`, se añade
`sin-props-inventados` (el `card` sí tiene `params` en el `catalog.json`), el
detalle busca `<strong>4 notificaciones</strong>` y se añade `link-con-underline`.
La segunda medida, con los checks corregidos, da **1 EXCELENTE y 1
INACEPTABLE**: la buena envuelve `componentCard` en un `access-card` y cumple
todos los checks; la mala escribe la card a mano en un patrón propio que no usa
`componentCard` (`usa-macro-card`) y además usa `font-bold` en vez de `<strong>`.
Las dos Peticiones están **aplicadas** en `desy-skills#59` (mergeado en
`bf16b7c`; pin `bf16b7c`): [`peticion-iconos-pointer`](../../peticiones/peticion-iconos-pointer.md)
y [`peticion-card-un-solo-enlace`](../../peticiones/peticion-card-un-solo-enlace.md)
(la condición de `c-link--full`: solo con un único enlace y sin botón; la card
con «Leer más» es el patrón contrario). La suite completa con `--skills-local`
da **16/18 PASA**: `card-icono` 0/3 por `font-bold`/`c-h2` (quality, no icono) y
`tabla-advanced-parametros` 0/3 por varianza del SUT (era 2/2 en la sesión 4).
El Caso `card-con-boton` y el assert `no_contiene_texto` quedan pendientes.

