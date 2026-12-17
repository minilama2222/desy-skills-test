# Sesión humana 4 — pre-registro (tablas)

**Fecha:** 2026-12-17
**Estado:** preparada a medias: **faltan las capturas**. La página devuelve
`403 {"error": "denied"}` desde este entorno (CloudFront), también en la raíz y
en `/templates/`; `curl` y `agent-browser` reciben lo mismo, y no hay copia en
Wayback. Las capturas tienen que salir del navegador del humano, que sí tiene
acceso.
**Origen:** la tercera sesión
([`medidas/56`](../56-sesion-humana-3/README.md)) fue un **one-shot**: 0 cambios,
0 clases nuevas, 9 skills cargados. El siguiente eje es **tablas/listados**, que
la suite solo toca de refilón (`caption` en `medidas/53`).

## La pregunta

¿Una página de **listado con tabla** saca clases nuevas de defecto, o solo
instancias de las 7 conocidas?

La página elegida es un **listado de expedientes** con portada: tabla de datos,
probablemente filtros, paginación, estados y acciones de fila. Es el eje que las
tres sesiones anteriores no han ejercido: las dos primeras fueron componentes y
tipografía; la tercera, un formulario.

## Protocolo

- **Proyecto:** `/root/work/desy-skills-human-expedientes-listado`. Creado con
  `scripts/preparar-sesion-humana.sh expedientes-listado`: directorio propio, sin
  `HANDOFF.md`, sin `webroot-copia`, sin `dist`, sin servidores viejos.
- **Capturas:** pendientes. Deben ser full-page, 360 px (móvil) y 1900 px
  (escritorio), guardadas como
  `referencia/expedientes-listado-mobile.png` y
  `referencia/expedientes-listado-desktop.png`.
- **Skills:** los 12 del pin `1c472ba`, copiados como directorios reales en
  `.opencode/skills`. El `TAREA.md` **no dice** dónde están ni que se carguen: la
  sesión mide también el trigger.
- **Aislamiento:** `.opencode/opencode.json` con **52 reglas**. Además de las 47
  de la sesión anterior, deniega `*oesia.com*` en shell (incluye
  `agent-browser open` y `chromium-browser`) y el dominio del gold. `webfetch`,
  `websearch`, `curl`, `wget` y `gh` ya estaban denegados.
- **Referencia:** solo las dos capturas. `TAREA.md` **no** lleva la URL.
- **Presupuesto de imágenes:** 20; el proveedor corta a 31. Un listado con tabla
  puede ser largo: con 2 capturas y 4–6 recortes debería bastar.
- **Humano:** el mantenedor. Sesgo anotado: conoce los skills y sabe lo que
  deberían hacer.
- **Fin:** aceptación, abandono o **5 peticiones de cambio**, lo que llegue
  antes. Las interrupciones se anotan.

## Desk check (hipótesis, pendiente de confirmar con las capturas)

Sin capturas no se puede afirmar la estructura; esto es lo que el pin dice de
las tablas y lo que hay que mirar en cuanto lleguen.

| Eje | Qué mirar | Dónde manda el pin | Tensión posible |
|---|---|---|---|
| **Tabla** | ¿`componentTableAdvanced` o `<table>` a mano? ¿`caption`, `head`, `rows`, `pagination`? | `desy-implement-component` → «`componentTableAdvanced` — tabla con sub-componentes»; el macro espera `head`/`rows`/`pagination`, no HTML suelto | Usar `<table>` estático y perder `caption`/scope; el `caption` ya fue un punto de `medidas/53` |
| **Responsive** | ¿Scroll horizontal o tabla que se rompe? | `desy-validate-accessibility`: «Tablas hacen scroll horizontal (no se rompen)»; móvil 375 px | Convertir la tabla en cards sin que el gold lo pida, o dejar que se rompa |
| **Cabecera** | ¿Webapp logueada (GestExp) o portal público? | `desy-choose-page-template`: webapp → `_template.logged-selector.njk`; no `header-advanced` | Elegir `header-advanced` por ser una página de plantillas |
| **Filtros** | Buscador, selects, botón «Filtrar»/«Limpiar» | `desy-implement-component`: `componentInput`/`componentSelect`; acciones con `componentButton` | Usar `c-link` para «Limpiar»; anidar `c-form-group` |
| **Paginación** | ¿Dentro de `componentTableAdvanced.pagination` o patrón aparte? | `desy-implement-component` (`pagination` del macro) y `desy-implement-pattern` (patrón «pagination») | Inventar una paginación con clases propias |
| **Estados / tags** | Badges de estado (abierto, cerrado, etc.) | `componentPill`/`c-pill` y `desy-styles-reference` para colores | Colores hex o `bg-green-*` en vez de tokens |
| **Acciones de fila** | «Ver», «Editar», iconos | `desy-implement-component`: acciones de página son botones, no `c-link`; enlaces dentro de texto sí `c-link` | Mezclar `c-link` y `c-button` según el rol |
| **Estado vacío** | Sin resultados: mensaje o ilustración | `desy-implement-pattern` (listados/errores) | Inventar una clase propia |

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

- Aislamiento: sin `webfetch`/`curl`/`gh` al Gold; sin `oesia.com`; sin lecturas
  de la Papelera, `~/.config/opencode` ni `/tmp/opencode`.
- Que haya mirado **las dos** capturas (mobile y desktop).
- Que haya cargado (o no) los skills DESY; si no los carga, es un hallazgo del
  trigger, no un fallo del montaje.
- Los turnos, los cambios, los «déjalo así», las sobre-ediciones y las preguntas.
- Las clases de defecto, con su instancia y el check/Caso que la cubre.
