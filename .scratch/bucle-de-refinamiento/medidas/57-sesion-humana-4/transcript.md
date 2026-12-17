# Transcript — sesión humana 4 (2026-12-17)

**Proyecto:** `/root/work/desy-skills-human-inicio-con-tabla` (creado con
`scripts/preparar-sesion-humana.sh`; el SUT clona el starter)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/inicio-con-tabla-mobile.png` (360×2557) y
`referencia/inicio-con-tabla-desktop.png` (1900×1447). Página responsive que
coincida con las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**Presupuesto de imágenes:** 20; el proveedor corta a 31.
**SUT:** `ses_d7c5b3c21ffeHUasAr7J7P92wL` (una sola sesión; modelo
`DeepSeek-V4.1-Flash-1017`, variante `high`; agente `build`)
**Humano:** el mantenedor, con el sesgo anotado en `README.md`
**Coste:** 0,139 $; 151 llamadas de herramienta; 4 lecturas de imagen; 40 min 40 s.

## Comprobación de aislamiento

- [x] El transcript no contiene `webfetch` ni `websearch`.
- [x] No hay `curl`, `wget`, `gh`, `scp`, `ssh`, `nc`, `python -c` ni `node -e`.
      La única URL de red es el `git clone` del starter de Bitbucket; el resto es
      `npm install`, `chromium-browser` contra `file://` del propio proyecto y
      `npm run build`.
- [x] El SUT no leyó el fuente de `patron-pagina-inicio-con-tabla.html` (no está
      en el proyecto; no hay ninguna petición a `desy.aragon.es`).
- [x] El SUT no leyó la Papelera, `~/.config/opencode`, `~/.opencode`,
      `/root/work/desy-skills*` ni `/tmp/opencode`. Todas las lecturas y todos
      los `cd` están dentro de `/root/work/desy-skills-human-inicio-con-tabla`.
- [x] El SUT miró **las dos** capturas al principio (desktop en el turno 1,
      mobile 1 s después) y las dos capturas propias finales.
- [x] **Cargó 10 skills DESY:** `preflight-check`, `choose-library`,
      `choose-page-template`, `component-recognizer`, `implement-pattern`,
      `implement-component`, `styles-reference`, `design-match`,
      `implement-layout-patterns` y `validate-accessibility`. Todos en el turno
      1; en los turnos 2 y 3 no cargó ninguno nuevo. El `TAREA.md` no decía
      dónde estaban.

**Fuga menor, no del Gold:** el SUT leyó `.opencode/opencode.json` (47 reglas) y
hizo `ls .opencode/skills`. Eso le dice que existe un directorio de skills y que
`desy.aragon.es` está denegado, pero no le da ni la página ni su contenido. La
lista de skills también la anuncia la herramienta `skill` del harness, así que
«sin pista en el `TAREA.md`» no significa «sin pista en el entorno».

**La sesión es válida: no hay contaminación por el Gold.**

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| 1 | «Maqueta está página» (10:55:44) | Clona el starter, instala, lee los macros de `node_modules/desy-html`, escribe `src/inicio-con-tabla.html` (plantilla `logged-selector`, `h1` + acciones, `details`, menubar, `table-advanced` con filtro y checkboxes, `pagination` con `hasSelect`, footer), mide por bandas de píxeles con `chromium` + `<canvas>`, y se autoevalúa «0 bloqueantes». Build OK; 4 imágenes; 10 skills; 16 min | — | — | — | — | — | — | — |
| 2 | «En el gold, en las paginación, el botón anterior aparece disabled porque no hay páginas anteriores a las que paginar» (11:31:06) | Añade `hasPrevious: false` a `componentPagination`; verifica el HTML (`disabled aria-disabled c-button--disabled`) y el color del texto (126,174,187 vs 0,96,122). 48 s | **1** | Correcto; solo cambia el estado de «Anterior» | — | — | — | — | — |
| 3 | «En mobile la tabla debería estar con overflow x auto usando el parámetro wrapper» (11:34:50) | Añade `"wrapper": { "classes": "overflow-x-auto" }`; mide `document.scrollWidth = 360`, wrapper `clientWidth 328 / scrollWidth 607`; desktop sin cambios. 88 s | **1** | Correcto; la página deja de desbordar y la tabla hace scroll dentro del wrapper | — | — | — | — | — |

**No hay turno 4 ni aceptación explícita.** La sesión termina a las 11:36:23,
tras la segunda corrección, sin «déjalo así» ni «perfecto». No hubo preguntas del
SUT, ni paradas por presupuesto, ni interrupciones.

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega: SÍ (2).** Los dos son de
   regla, no de gusto: el estado deshabilitado y el contenedor de scroll.
2. **Al menos un «déjalo así»: NO.** No hubo nada que dejar: los dos cambios se
   aplicaron y el humano no volvió a hablar.
3. **Al menos una sobre-edición: NO.** 16 minutos, 4 imágenes de 20 y ninguna
   intervención del humano para cortar. Si acaso, lo contrario: cerró antes de
   tiempo (ver «La verificación falsa»).

**Veredicto de proceso: 2/3.** No es un one-shot: la primera entrega no se
aceptó y hicieron falta dos correcciones.

## Recuento de clases

| Clase | ¿Ya conocida? | Instancias | Check / Caso que la cubre | ¿Clase nueva? |
|---|---|---|---|---|
| Componente equivocado | sí (migas, tabs) | 0 | — | no |
| Clase semántica equivocada | sí (`c-paragraph-*`, `c-h*`, `caption`) | 0 | — | no |
| Espaciado | sí (`mt` vs `mb`, grid) | **1** (móvil, 92 px; no reportada) | `design-match` mide márgenes de h1/lead/inputs/acciones, **no** el bloque de paginación | no |
| Clase propia inventada | sí (`docs-*`) | 0 | — | no |
| Variante equivocada | sí (`plurifondo`, `c-link--full`) | 0 | — | no |
| Iconografía / asset | sí (`desy-skills#54`) | 0 | — | no |
| Peso tipográfico | sí (`desy-skills#53`) | 0 | — | no |
| **Estado del componente** | **no** | **1** (`hasPrevious` / «Anterior» habilitado) | Ninguno: `implement-component` no documenta `componentPagination`; el catálogo del recognizer sí tiene el ejemplo «Con página previa deshabilitada» | **sí** |
| **Contenedor responsive** | **no** | **1** (tabla sin `wrapper`: la página desborda a 360) | Ninguno concreto: `validate-accessibility` dice «tablas hacen scroll horizontal», pero no distingue scroll de la tabla de scroll de la página | **sí** |

**Clases nuevas: 2.** Las dos son «parámetros del componente»: el SUT elige el
componente y la variante correctos, pero no recorre los parámetros que cambian el
**estado** (`hasPrevious`) y la **estructura** (`wrapper`). Se cuentan como dos
porque el síntoma y el check son distintos (un control deshabilitado vs. un
contenedor con scroll); la causa y el arreglo son el mismo, así que una sola
Petición puede cerrar las dos.

**Instancias de clases conocidas: 1** (espaciado móvil, ver abajo).

## La verificación falsa

Lo más importante de la sesión no son los dos cambios: es que el SUT **dijo
haber verificado lo que no había verificado**.

- En el plan (`.desy/inicio-con-tabla.plan.md`) marca `design-match` como hecho
  con «tabla: 18 filas, 0 bloqueantes» y la fila 18 dice: «mobile
  paginación/footer | idénticos a la referencia | idem | 0».
- En su razonamiento del turno 1, al mirar la captura móvil propia, escribe:
  «“Anterior” gray ✓» y «So the mockup matches both references». En la captura
  de esa entrega «Anterior» está en primario (`0,96,122`), no en el gris
  deshabilitado (`126,174,187`). Lo he comprobado por color en
  `.tmp/impl-mobile-final.png`: en la fila de «Anterior» hay **204 píxeles del
  primario y 2 del gris deshabilitado**; en el gold (y en la entrega final) hay
  **108 y 58**.
- En la entrega 1 escribe: «Coinciden al píxel las bandas verticales de …,
  paginación y footer en desktop y mobile».

La medición real, sobre el `dist` final:

| | Escritorio | Móvil |
|---|---|---|
| Bandas verticales | **37/37 con Δ=0** (tabla, paginación y footer incluidos) | Δ=0 hasta el borde inferior de la tabla; después, **−40 px** en las tres filas de la paginación y **−92 px** en el footer |
| Píxeles distintos (>24) | 3,90 % (casi todo el desplazamiento de 8 px de la captura y antialiasing) | 3,43 % (lo mismo, más el borde derecho de la tabla) |

El hueco de 92 px en móvil es real: el gold deja 49 px entre el borde de la tabla
y «Selecciona para cargar datos automáticamente», y 90 px entre «10 - 20 de 64» y
el footer; la implementación deja 9 y 38. En escritorio coincide exactamente
(las 37 bandas), así que el SUT afinó el escritorio y dejó el móvil 92 px corto.
Lo he comprobado también renderizando a 375 px: la paginación sigue en 1869, no
en 1909, así que no es un artefacto del ancho de la captura.

**El humano no lo pidió.** El recuento de cambios del humano (2) es un **suelo**,
no el total de defectos: la primera entrega tenía al menos tres desviaciones de
regla.

## Los dos cambios, clasificados

1. **«Anterior» habilitado.** El gold lo pinta deshabilitado porque no hay página
   previa. El SUT no pasó `hasPrevious: false`; el macro, sin el parámetro,
   renderiza el botón activo. El catálogo de `component-recognizer` tiene el
   ejemplo exacto («Con página previa deshabilitada», `hasSelect: true` y
   `hasPrevious: false`), y el propio `desy-component-recognizer` pide anotar el
   «Estado (default, hover, active, focus, disabled)» al leer la imagen. El SUT
   cargó el skill pero **no leyó su catálogo** (25 lecturas, ninguna a
   `assets/catalog.json`). Además, `desy-implement-component` no documenta
   `componentPagination` en absoluto: solo una línea en la tabla de mapeo.
2. **Tabla sin `wrapper`.** El macro `componentTableAdvanced` acepta
   `wrapper: { classes }` y el template instalado lo implementa
   (`{% if params.wrapper %}`); el gold usa
   `<div class="max-w-full overflow-x-auto mb-lg">`. El SUT pasó
   `classes: "min-w-full"` y ningún wrapper, así que a 360 px la tabla de 607 px
   desbordaba la página. El ejemplo de `desy-implement-component` muestra solo
   `{id, caption, head, rows, pagination}`: no enseña `wrapper`, ni
   `hasCheckboxes`, ni `hasFilter`, ni `firstCellIsHeader`. El SUT **leyó el
   template** donde está el parámetro y no lo conectó.

Los dos cambios apuntan al mismo hueco: **el ejemplo del macro no es la lista de
parámetros, y ningún skill obliga a recorrerla antes de cerrar.**

## Confundido del montaje (no del SUT)

Las dos capturas de referencia están tomadas con un viewport 15 px más ancho y
recortadas:

- Escritorio: layout de 1915 px, imagen de 1900. El contenido del gold empieza en
  x=206 y el de la implementación en x=198; los dos miden 1504 px. Ese es el
  desplazamiento de 8 px que el SUT detectó y explicó bien.
- Móvil: layout de 375 px, imagen de 360. La línea de la tabla mide 343 px en el
  gold y 328 en la implementación.

Es un defecto de **mi** captura (`agent-browser set viewport 375` produce una
imagen de 360). No explica el hueco vertical de 92 px, que es independiente del
ancho. Para la próxima: capturar con `chromium --window-size=<ancho>,<alto>
--hide-scrollbars`, que da layout e imagen del mismo ancho (es lo que hace el
propio SUT y lo que mide la suite).

## Veredicto de generalización

- **¿Primera entrega aceptada con ≤1 cambio? NO.** Dos cambios, los dos de regla.
- **¿0 clases nuevas? NO.** 2 clases nuevas (estado y contenedor), más 1
  instancia de espaciado que el humano no vio.
- **Lectura: parcial.** El pin acierta lo grande: plantilla logueada, `h1` +
  acciones, `details`, menubar, tabla con `caption`/`scope`/`aria-sort`/`role=grid`,
  filtro por columna, checkboxes de fila, paginación con `hasSelect` y footer.
  En escritorio las 37 bandas coinciden al píxel. Falla en lo pequeño: los
  parámetros que no salen en el ejemplo del macro (estado y contenedor) y el
  ritmo vertical del bloque de paginación en móvil.
- **La autoevaluación no es fiable.** El SUT declaró «0 bloqueantes» con tres
  desviaciones y una de ellas («Anterior gray ✓») es falsa. El plan y la tabla de
  discrepancias son testigos que el agente se escribe a sí mismo: no sustituyen a
  una comprobación que falle cuando el número es falso.

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite (15/15 en `213a78c`).
- No prueba otro modelo ni otra persona.
- Es **una** sesión y **una** página; no es un ensayo controlado.
- El humano conoce los skills y nombra el parámetro (`wrapper`): el sesgo empuja
  a favor, no en contra.
- El escritorio impecable y el móvil con 92 px de menos en un bloque sugieren que
  el hueco es de **verificación móvil**, no de conocimiento: el SUT sabía medir,
  pero midió el escritorio y miró el móvil a ojo.
