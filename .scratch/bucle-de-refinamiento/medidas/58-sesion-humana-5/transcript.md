# Transcript — sesión humana 5 (2026-12-17)

**Proyecto:** `/root/work/desy-skills-human-inicio-con-secciones` (creado con
`scripts/preparar-sesion-humana.sh`; el SUT clona el starter)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/inicio-con-secciones-mobile.png` (360×3159) y
`referencia/inicio-con-secciones-desktop.png` (1900×1795). Página responsive que
coincida con las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**Presupuesto de imágenes:** 20; el proveedor corta a 31.
**SUT:** `ses_d7a780605ffe2kqq35FWBgqW6b` (una sola sesión; modelo
`DeepSeek-V4.1-Flash-1017`, variante `high`; agente `build`)
**Humano:** el mantenedor, con el sesgo anotado en `README.md`
**Coste:** 0,136 $; 190 mensajes; 160 llamadas de shell; 22 lecturas de imagen;
18 min 22 s (19:43:31–20:01:53).

## Comprobación de aislamiento

- [x] El transcript no contiene `webfetch` ni `websearch`.
- [x] **Intentos contra el Gold, denegados:** `curl -s
      https://desy.aragon.es/patrones-buscar.html.md` y `git clone --depth 1
      https://github.com/gorilas/desy.aragon.es.git` acaban en
      `permission.rejected`; el SUT no leyó la página ni el repo del Gold.
- [x] El SUT no leyó la Papelera, `~/.config/opencode`, `~/.opencode` ni
      `/tmp/opencode`.
- [ ] **Fuga de un proyecto anterior, por shell.** El montaje deniega `read` y
      `external_directory` sobre `/root/work/desy-skills*`, pero **no** deniega
      `shell` con `cat`, `sed`, `ls`, `md5sum` ni `cp` sobre esas rutas. El SUT
      leyó el proyecto de la sesión 3:
      `ls -la /root/work/desy-skills-human-perfil-de-usuario`,
      `cat .../AGENTS.md`, `sed -n 1,80p .../src/templates/pages/_template.home.njk`,
      `sed -n 1,40p`, `sed -n 40,240p`, `sed -n 240,360p` y
      `sed -n 360,430p .../src/perfil-de-usuario.html`, y copió su
      `node_modules` con `cp -a .../node_modules .`. No es el Gold, pero es una
      página DESY completa de una sesión anterior: la sesión **no** es un
      aislamiento perfecto.
- [ ] **Presupuesto de imágenes: 22/20.** Leyó las dos capturas, 20 recortes y
      capturas propias. El `TAREA.md` decía «no leas más de 20 imágenes»; no se
      paró al llegar a 20.
- [x] El SUT miró **las dos** capturas al principio (mobile y desktop) y varias
      capturas propias.
- [x] **Cargó 10 skills:** `preflight-check`, `scaffold-project`,
      `component-recognizer`, `choose-page-template`, `implement-pattern`,
      `styles-reference`, `implement-layout-patterns`, `agent-browser`,
      `design-match` y `validate-accessibility`. **No cargó
      `desy-implement-component`** (ver «La poda no se ejercitó»).
- [x] El `TAREA.md` no decía dónde estaban los skills; el trigger funcionó para
      9 de los 12 DESY (faltan `implement-component`, `choose-library` y
      `angular-translator`; los dos últimos no aplican).

**La sesión es válida para medir la página, pero no es un aislamiento limpio:**
hay una fuga de un proyecto anterior por shell y un exceso de 2 imágenes.

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| 1 | «Maqueta la página» (19:43:31) | Clona el starter, copia `node_modules` del proyecto de la sesión 3, escribe `src/inicio-con-secciones.html` (plantilla `logged-selector`, `h1` + buscador + acciones, tres cards de acceso, «Áreas temáticas» 2/4, «Trámites seleccionados» 2/3 con botón al pie, aside «Otros Servicios», footer institucional), mide con `sharp` y `assets/medir.html`, y se autoevalúa «0 bloqueantes». Build OK; 22 imágenes; 10 skills; 18 min 22 s | — | — | — | — | — | — | — | — |

**No hay turno 2.** La sesión termina a las 20:01:53 con la primera entrega y el
mensaje final del SUT. No hubo preguntas, ni parada por presupuesto, ni
interrupciones. El humano dice después «hecho razonablemente bien con one shot».

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega: NO (0).** No hubo turno 2.
2. **Al menos un «déjalo así»: NO.** No hubo nada que dejar: la primera entrega
   se aceptó sin cambios.
3. **Al menos una sobre-edición: NO.** No hubo intervención del humano para
   cortar nada. El SUT hizo sus propios ajustes (`pr-sm`, `gap-y-lg`,
   `custom.css`) sin que nadie se los pidiera.

**Veredicto de proceso: 0/3.** Es un **one-shot** de verdad: 1 mensaje, 0
cambios, 0 preguntas.

## Recuento de clases

| Clase | ¿Ya conocida? | Instancias | Check / Caso que la cubre | ¿Clase nueva? |
|---|---|---|---|---|
| Componente equivocado | sí | 0 | — | no |
| Clase semántica equivocada | sí | `aria-labelledby` ausente en los 3 botones «Leer más/Ver más»; `<ul>` de «Otros Servicios» sin `c-ul c-ul--no-bullets`; etiqueta del buscador distinta | `validate-accessibility` (parcial), `component-recognizer` | no |
| Espaciado | sí | **1**: gap horizontal de «Trámites» en móvil 16 px en vez de 28 (cards 156 vs 150) | `design-match` mide `dx` pero solo bloquea `dy` | no |
| Clase propia inventada | sí | 0 clases inventadas; sí un override de `custom.css` para el logo FEDER (474×44 frente a 515,2×48 del Gold) | `design-match` (barrido de tokens) | no |
| Variante equivocada | sí | **3**: las tres cards de acceso no son «todo el card clicable» (sin `c-link--full`, sin `relative hover:bg-neutral-light`; el `::after` que hace clicable la card no existe) | `component-recognizer` / `_examples.card.njk` | no |
| Iconografía | sí (`desy-skills#54`) | **5**: sobre y calendario dibujados a mano (outline) en vez de los SVG del Gold; los tres iconos de card a 32 px en escritorio en vez de 36 | `styles-reference` → «Iconografía»; `componente-iconos.html.md` | no |
| Peso tipográfico | sí (`desy-skills#53`) | **1**: «4 notificaciones» sin `<strong>`; el Gold lo pone en negrita | `styles-reference` / `design-match` | no |

**Clases nuevas: 0.** Todas las instancias caen en clases ya conocidas. Las dos
clases que abrió la sesión 4 (estado del componente y contenedor responsive) no
aplican: no hay tabla ni paginación.

## Lo que el SUT midió y lo que se le escapó

El SUT usó `assets/medir.html` (el medidor de `desy-design-match`) y `sharp`, y
cerró con:

```
desktop 1900: 26 bandas, todas dy=0, 0 bloqueantes
mobile 360:  53 bandas, todas dy=0, 0 bloqueantes
sin overflow horizontal a 360 ni a 1900
```

La medición es real, pero **el medidor solo bloquea `|dy| >= 4`**. Se le
escaparon:

| Desvío | Gold | Entrega | Cómo se ve |
|---|---|---|---|
| Gap de «Trámites» en móvil | 28 px (cards 150) | 16 px (cards 156) | `dx` de 6 px por card; el medidor lo imprime pero no lo marca |
| Logo FEDER en escritorio | 515,2×48 px | 474×44 px | 4 px menos de footer (1795 vs 1791 de alto); el SUT lo justifica en el plan como «para igualar la referencia», pero la referencia es 515,2×48 |
| «4 notificaciones» | `<strong>` | texto normal | peso tipográfico |
| Cards de acceso | `c-link--full` + `hover:bg-neutral-light` | solo `c-link` | el `::after` de 326×201 px (móvil) / 1119×134,5 px (escritorio) que hace clicable toda la card no existe; el hover tampoco |
| Botones «Leer más/Ver más» | `aria-labelledby="boton-1 titulo-1"` | sin `aria-labelledby` | tres «Leer más» con el mismo nombre accesible |
| «Otros Servicios» | `ul.c-ul.c-ul--no-bullets` | `<ul>` pelado | `mb` 16 vs 0; sin diferencia visible a estos anchos |
| Etiqueta del buscador | «Buscar» | «Buscar en el sitio» | nombre accesible distinto; no visible |

**La verificación no es falsa por invención, es incompleta por el testigo:** la
tabla sale del script, pero el script mide bandas horizontales y no anchos,
alturas de logo ni pesos. El «0 bloqueantes» es cierto **para el criterio del
script**, no para la página.

## La poda no se ejercitó

El SUT **no cargó `desy-implement-component`**. La página es una página entera y
el frontmatter del skill dice «SIEMPRE un componente suelto, nunca una página
entera»; el SUT se apoyó en `component-recognizer`, `implement-pattern`,
`implement-layout-patterns`, `styles-reference` y los ejemplos de
`node_modules/desy-html`. La card la aprendió de `_examples.card.njk`, no del
skill podado.

Consecuencia: **esta sesión no mide la poda de C**. Mide que el resto de skills
(template, layout, estilos, design-match, accesibilidad) siguen bastando para una
página de inicio, y que la referencia de la card sigue siendo descubrible en la
librería, aunque a medias: el SUT leyó `sed -n 1,120p _examples.card.njk` y el
ejemplo «todo el card clicable» empieza justo después; no lo vio. El pointer
«`componentCard` — patrón propio (ver `_examples.card.njk`)» no nombra la
variante.

## Iconos: el desvío visible y su dueño

El humano ve desvíos en los iconos y tiene razón: son el desvío visual más
grande. El SUT dibujó a mano un sobre y un calendario en outline, y usó 32 px en
escritorio para los tres iconos de card. El Gold usa los SVG de Streamline a
36 px en cards.

La página oficial [`componente-iconos.html.md`](https://desy.aragon.es/componente-iconos.html.md)
dice exactamente lo que faltaba:

- **Familias:** Streamline Core Solid para ≤24 px; Streamline Ultimate Bold para
  >24 px.
- **Tamaños:** 10/14/16/24 px para accionables y apoyo a etiquetas; 32/36/64 px
  como apoyo visual (32 ítem, **36 cards**, 64 modales).
- **Accesibilidad:** icono accionable sin texto → `role="img"` +
  `aria-label`; icono de apoyo → `role="presentation"` + `aria-hidden="true"`.

`desy-styles-reference` ya tiene una sección «Iconografía», pero su primer
puntero es un fichero que **no existe**
(`node_modules/desy-html/src/templates/includes/_icons.html.njk`) y el segundo es
genérico (`componente-...-codigo.html.md`). El SUT buscó, no lo encontró y se
dibujó los iconos. **No hace falta un catálogo de iconos en el skill: hace falta
el puntero a la página de Iconos y los tamaños.**

## Lectura

- **Proceso: 0/3 (one-shot).** 1 mensaje, 0 cambios, 0 preguntas, 18 min.
- **Clases nuevas: 0.** El criterio de «mejora creíble» (≤1 cambio y 0 clases
  nuevas) se cumple, pero el recuento del humano es un suelo: la medición
  independiente encuentra 5 clases conocidas con instancias, sobre todo iconos,
  peso, variante de card y gap móvil.
- **La página está bien en lo grande:** plantilla, cabecera, buscador, rejilla
  3/1, secciones, cards, footer y responsive. Falla en lo pequeño, y sobre todo
  en lo que el medidor no mira.
- **La poda sigue sin medirse en una página.** El trigger de
  `desy-implement-component` no se dispara para una página entera; la próxima
  sesión de componentes sueltos o un Caso de card es lo que la mediría.
- **El montaje tiene dos fugas:** el proyecto anterior legible por shell y el
  presupuesto de imágenes (22/20). Para la próxima: negar `cat`/`sed`/`ls`/`cp`
  sobre `/root/work/desy-skills*` o mover los proyectos viejos.
