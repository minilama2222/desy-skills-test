# Medida 60 — sesión humana 6 (`inicio-de-portal`)

**Fecha:** 2026-12-18
**Sesión:** `ses_d778f4a14ffeyq42iuyOyt5NC2`
**Proyecto:** `/root/work/desy-skills-test-human/`
**Pin:** `bf16b7c`
**Tipo:** one-shot; el humano no dio rondas, solo el `TAREA.md` y las dos
capturas.
**Presupuesto de imágenes:** 14 leídas de 20.
**Entrega:** `src/inicio-portal.html` (417 líneas), build en
`dist/inicio-portal.html`; 6 pasos del Flujo, `design-match` con 42 filas y 0
bloqueantes, `validate-accessibility` sin hallazgos.

## La pregunta

¿La página «Inicio de portal» sale con la prosa actual del pin, o quedan
discrepancias pequeñas que el `design-match` no caza?

## Lo que el SUT hizo bien

- Usó los macros de la librería: `componentCard`, `componentSearchbar`,
  `componentLinksList`, `componentButton`, `componentFooter`; no escribió las
  cards a mano.
- Respetó la condición de `c-link--full`: los títulos de card son `c-link`
  normal, sin `c-link--full` ni hover de card.
- **Corrigió el solape de móvil de las cards de Actualidad**: el gold usa
  `-m-lg mb-base` y la imagen se monta 28 px sobre el botón «Ver detalle»; el
  SUT usa `-mx-lg -mb-lg mt-base` y deja 16 px de aire. Es una corrección real.
- 1 solo `h1`, skip-link, labels, iconos decorativos con `aria-hidden`; 14/20
  imágenes; no leyó la URL del gold.

## El defecto del gold (y qué hizo el SUT)

En **escritorio**, la imagen derecha de las cards de Actualidad no llega al
borde de la card: hay un hueco de **56 px** a la derecha. El gold lo tiene y el
SUT **no lo corrigió**: usa `-my-lg mr-lg`, exactamente el mismo hueco.

Medido en el navegador a 1900 px:

| Versión | Clase de la imagen | Hueco derecho |
|---|---|---|
| Gold | `hidden lg:block w-72 -m-lg mr-lg …` | **56 px** |
| SUT | `hidden lg:block w-72 -my-lg mr-lg …` | **56 px** |
| Tu arreglo manual | `hidden lg:block w-72 -my-lg -mr-lg …` | **0 px** |

Es decir: el SUT corrigió el **solape de móvil**, pero no el **hueco de
escritorio**. El arreglo correcto es el tuyo, `-my-lg -mr-lg`: quita el margen
negativo izquierdo del gold (que estrecha el contenido) y cierra el hueco
derecho.

## Discrepancias de la ejecución

| # | Dónde | Qué | Evidencia | Gravedad |
|---|---|---|---|---|
| 1 | Actualidad, escritorio | La imagen no llega al borde: 56 px de hueco; el SUT copia el `mr-lg` del gold | Medido: gold 56, SUT 56, `-mr-lg` 0 | **Media** (defecto del gold, no del SUT) |
| 2 | Cards grandes, botones | «Primario»/«Default» están 12 px más arriba que en el gold | `btnTop` SUT 246 vs gold 258; el SUT usa `mt-lg` + `prose mb-base`, el gold `py-lg` + `prose my-lg` | **Media** (visual) |
| 3 | Buscador | La caja es 15,5 px más ancha en escritorio | SUT `max-w-xl` 576 px; gold `lg:w-1/2` 560,5 px | **Baja** (visual) |
| 4 | «Lo más consultado», móvil | El texto mide 20 px; el gold 18 px | SUT `text-xl`; gold `text-lg lg:text-2xl`; medido 20 vs 18 | **Baja** (visual) |
| 5 | Card lateral, botón «Más» | Falta contexto accesible: el texto «Más» se repite y no apunta al título | Gold: `aria-labelledby="boton-card-a titulo-card-a"`; SUT: sin atributo | **Media** (a11y; regla general, no capricho del gold) |
| 6 | «Cuida tu salud», «Ver más» (×4) | Falta contexto accesible: cuatro «Ver más» idénticos | Gold: `aria-describedby="titulo-card-boton-N"`; SUT: sin atributo | **Media** (a11y; regla general) |
| 7 | Cards grandes, acciones | «Primario»/«Default» son `<a href="#">`; el gold usa `<button>` | El SUT pasa `href` a `componentButton`; el gold no navega | **Media** (semántica) |
| 8 | Actualidad | Las dos cards no están en `<ul><li>`; el gold usa `ul.space-y-lg` | SUT: `<div class="mt-lg">` entre cards | **Media** (semántica: la lista da número y posición) |
| 9 | Card lateral | Título `h2.c-h3`; el gold usa `h3.c-h3` | SUT línea 104; gold `<h3>` | **Informativa** (defendible: la card es hermana de la sección; `h2` antes del `h1` del contenido está permitido en el header) |
| 10 | Cards grandes, imágenes | Alturas fijas `h-84`/`h-104` (336/416 px); el gold deja que la imagen estire | SUT líneas 132/178; gold sin altura | **Baja** (robustez: si el texto cambia, la imagen no acompaña) |
| 11 | «Cuida tu salud», rejilla | Añade `md:grid-cols-2`; el gold tiene 1 columna hasta `lg` | SUT línea 290; no se mide a 768–1023 | **Baja** (responsive no pedido) |
| 12 | Footer | Añade un `h2` sr-only «Avisos importantes a pie de página» que el gold no tiene | SUT `dist` línea 740; probablemente el slot de notificación del macro | **Informativa** (sin efecto visual) |

## Por qué el `design-match` no las cazó

El medidor compara **bandas de tinta** de las dos imágenes, no controles del
DOM. Una diferencia de 12 px en un botón o de 15,5 px en la caja del buscador
cae dentro de una banda y no mueve el `dy` máximo; el resumen «42 filas, 0
bloqueantes, dy max 2 px» es cierto para las bandas, no para cada control. Para
cazar esto hace falta medir elementos concretos (botón, input, título) o
comparar recortes por zona.

## Candidatos a Petición (sin decidir todavía)

- **Acciones repetidas con texto genérico**: `aria-labelledby` (con el `id` del
  botón + el del título) o `aria-describedby` (solo el título) para que «Más»,
  «Ver más» o «Leer más» no se oigan cinco veces sin contexto. El gold lo hace
  en «Más» y en los cuatro «Ver más»; el SUT no.
- **Elementos repetidos en lista**: las cards de una colección van en
  `<ul><li>`; el gold usa `ul.space-y-lg` en Actualidad y el SUT un `<div>`.
- **Jerarquía de encabezados**: `h1` de contenido, `h2` de sección, `h3` de
  card; el `h2` del header/navegación antes del `h1` está permitido. El `h2`
  del card lateral no es un fallo, es una desviación defendible.
- **Acción vs enlace**: si el botón no navega, no pases `href` a
  `componentButton`; el macro renderiza `<button>` y el gold lo hace así.
- **Espaciado de la card grande**: `py-lg` + `prose my-lg` del gold frente a
  `mt-lg` + `mb-base` del SUT; 12 px de diferencia.
- **`design-match` por control**: además de las bandas, medir botones, inputs y
  títulos clave; el 0 bloqueantes actual no ve estos 12/15,5 px.

El defecto del gold (hueco de 56 px) no es una Petición al SUT: es un aviso para
la referencia. La captura de escritorio conserva el hueco; la corrección es
`-my-lg -mr-lg`.
