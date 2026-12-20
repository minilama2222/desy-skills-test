# Acta de sesión: revisión-jueces-h3

**Estado:** cerrada
**Fecha de apertura:** 2026-12-20
**Fecha de cierre:** 2026-12-20
**Ámbito:** los reports de los jueces de texto y de visión del 20/12/2026:
`reports/juez/implement-layout-patterns/fieldset-grid-acciones.md` (texto) y
`reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md`
(visión). Sesión de prueba real del flujo `mesa-de-reports`.

## Ámbito

- **Dentro:** la nota de texto de `implement-layout-patterns/fieldset-grid-acciones`
  (Ejecución 12) y la nota de visión de
  `implement-pattern/patron-pagina-paso-1-nombre-nif` (Ejecución 107), ambas del
  20/12/2026.
- **Fuera:** el resto de reports de `reports/juez/` y cualquier cambio en
  `casos/`, Checks, rúbricas, `vendor/`, `desy-skills`, `reports/suite` o
  `reports/ejecuciones`.

### Historial de cambios de ámbito

| Fecha | Ámbito anterior | Ámbito nuevo | Motivo |
|---|---|---|---|
| — | — | — | Sin cambios: el ámbito se aceptó así al abrir la sesión |

## Fuentes y procedencia

| Fecha | Tipo (texto/visión) | Fuente | Modelo | Ejecución | `arbolHash` | Origen de las secciones |
|---|---|---|---|---|---|---|
| 2026-12-20 (nota); 2026-12-01 (Ejecución) | texto | `reports/juez/implement-layout-patterns/fieldset-grid-acciones.md` | `Qwen/Qwen3-235B-A22B-Instruct-2507` | `reports/ejecuciones/implement-layout-patterns/fieldset-grid-acciones/12.json` | `b3427548f8fbe2135a3e72c231de248bb4815a074db7f9e032e8540b1ba556f5` | La nota dice «del árbol del Pin» (línea 7); la Ejecución no trae `seccionesCitadas`/`skillsCitados`; no verificable contra el árbol medido |
| 2026-12-20 (nota); 2026-12-16 (Ejecución) | visión | `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md` | `Qwen/Qwen3-VL-235B-A22B-Instruct` | `reports/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/107.json` | `e438c86765f6051031733999666ba0f1dbc19a0f4f9e45829f28f704eedf2a06` | La nota no declara origen de secciones; la Ejecución no trae `seccionesCitadas`/`skillsCitados`; no verificable contra el árbol medido |

**Limitación de procedencia:** ninguna de las dos Ejecuciones trae
`seccionesCitadas`/`skillsCitados`. La nota de texto dice «del árbol del Pin»
(`reports/juez/implement-layout-patterns/fieldset-grid-acciones.md:7`); la nota
de visión no declara origen de secciones. El `vendor/desy-skills` actual tiene
`arbolHash`
`43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385` (pin `7d89a83`),
distinto del de las dos Ejecuciones (`b3427548…` y `e438c867…`), así que **no se
puede verificar contra el árbol medido**. El contraste de las pistas con las
secciones de los `SKILL.md` se hace contra el árbol actual y el Caso/rúbrica, y
se marca como limitación: no se afirma que el árbol actual sea el medido.

La nota de visión no declara fecha de nota en su cabecera; se registra la fecha
del ámbito (20/12/2026). Las Ejecuciones tampoco declaran `modelo`; el modelo
anotado es el del juez que firma cada nota.

## Pistas verificadas

| # | Pista (afirmación del juez) | Tipo (hecho/opinión) | Fuente (nota, línea o sección) | Verificación | Resultado | Clasificación |
|---|---|---|---|---|---|---|
| 1 | `src/pagina-datos-contacto.html:17` usa `gap-lg` donde debería usar `gap-x-base`, citando `desy-styles-reference` → «Espaciado (escala de tokens del proyecto)» | opinión | `reports/juez/implement-layout-patterns/fieldset-grid-acciones.md:19` | El Artefacto de la Ejecución 12 (`artefactos["src/pagina-datos-contacto.html"]`, línea 17) tiene `grid grid-cols-2 lg:grid-cols-4 gap-lg`; `desy-styles-reference` → «Espaciado (escala de tokens del proyecto)» lista `gap-lg` como utility válida; `desy-implement-layout-patterns` → «Grid responsivo del formulario» prescribe `grid grid-cols-2 lg:grid-cols-4 gap-lg` para la rejilla madre (contraste con árbol actual; ver limitación) | no verificable contra el árbol medido; contradicha por el árbol actual | `ruido` |
| 2 | `src/pagina-datos-contacto.html:55` usa `mt-base mb-base` en vez de `my-base` | opinión | `reports/juez/implement-layout-patterns/fieldset-grid-acciones.md:19` | El Artefacto de la Ejecución 12 (línea 55) tiene `mt-base mb-base lg:mt-0 lg:mb-0` en la sección de acciones; `desy-implement-layout-patterns` → «Acciones de página al final del form» y «Spacing responsive entre bloques del form» prescriben `mt-base mb-base lg:mt-0 lg:mb-0` para la sección de acciones; `my-base` es para el form raíz (contraste con árbol actual; ver limitación) | no verificable contra el árbol medido; contradicha por el árbol actual y la rúbrica del Caso | `ruido` |
| 3 | La nota no menciona los Checks que fallan en la Ejecución 12: `tokens-del-sistema` (guard) y `espaciado-del-sistema` (quality) | hecho | Ejecución 12 (`detalle`); Artefacto línea 67 | `tokens-del-sistema` (guard) y `espaciado-del-sistema` (quality) tienen `passed: false` en la Ejecución 12. El Artefacto tiene `mr-2` en el SVG inline de la línea 67 (`class="self-center mr-2"`); `mr-2` es una utility de espaciado de Tailwind por defecto (`src/tokens.ts`: `esUtilitySpacing`, `esUtilityTailwindPorDefecto`, `esUtilityTokenValido`), y por eso fallan ambos Checks. El juez, aun recibiendo los Checks en su contexto, no citó el fallo real y acusó dos tokens válidos | confirmada la omisión; fallo real detectado por los Checks | `limitacion` (del juez; sin cambio) |
| 4 | El juez de visión dice que la página generada omite en el pie los enlaces `Por qué desy`, `Alcance`, `Novedades` y `Soporte` que sí están en el Gold | opinión | `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md:16` | En `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual/artefacto.html` (pie, líneas 498–515) y en `artefactos["dist/formulario-identidad.html"]` de la Ejecución 107 (líneas 504–515) el `<ul>` del footer solo tiene `Accesibilidad` y `Mapa web`; `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/input/gold.html` tiene además los cuatro enlaces citados (líneas 464, 469, 474 y 479). La Ejecución 107 es `EXCELENTE`; los Checks `footer-feder` y `footer-sin-plurifondo` pasan; ningún Check mide esos enlaces. La `rubric.md` tiene guards del Framework (a11y, fidelidad y tokens), el guard propio `encadenado-canonico` (proceso) y los guards propios `footer-feder` y `footer-sin-plurifondo`, y qualities de campos, casilla y acciones | confirmada | `caso`/`rubrica` |

**Nota de la pista 4:** la decisión es humana. Puede medirse con un Check (y
entonces hay que anclarlo a una sección que diga lo que mide; si no existe, es
hallazgo de skill/Petición) o declararse fuera de alcance en la
rúbrica/prompt. Como contexto, `desy-choose-page-template` → «Bloques
disponibles en las plantillas» y «Anti-patrones (errores frecuentes)» desaconseja
hacer override de `footerBlock`, y `_page.footer.njk` del starter trae fijos los
dos enlaces (`Accesibilidad` y `Mapa web`); la mesa no decide por el humano.

## Decisiones por clasificación

| # | Clasificación | Decisión | Destino / enlace |
|---|---|---|---|
| 1 | `ruido` | No verificable contra el árbol medido (no disponible); contradicha por el árbol actual: `gap-lg` es válido y es el gap prescrito para la rejilla madre. La afirmación del juez no se sostiene con la evidencia disponible; se cierra sin cambio. | Se anota en esta acta; sin Petición ni ticket |
| 2 | `ruido` | No verificable contra el árbol medido (no disponible); contradicha por el árbol actual y la rúbrica del Caso: `mt-base mb-base lg:mt-0 lg:mb-0` es el patrón prescrito para la sección de acciones. La afirmación del juez no se sostiene con la evidencia disponible; se cierra sin cambio. | Se anota en esta acta; sin Petición ni ticket |
| 3 | `limitacion` | Limitación del juez: los Checks deterministas sí detectaron el fallo real (`mr-2` en la línea 67). No se propone cambio. | Se anota en esta acta; sin Petición ni ticket |
| 4 | `caso`/`rubrica` | Propuesta: decidir si el Caso mide los enlaces del Gold con un Check o los declara fuera de alcance. Borrador de ticket/spec en `needs-triage`; no se implementa hasta el gate humano. | [`23-footer-enlaces-del-gold.md`](../../desy-skills-test-harness/issues/23-footer-enlaces-del-gold.md) |

**Gate humano de la prueba:** esta sesión es una prueba del flujo
`mesa-de-reports`. El gate humano de la prueba solo aprueba dejar el borrador del
ticket 23 en `needs-triage`; no autoriza a tocar `casos/`, Checks, rúbricas,
`vendor/`, `desy-skills`, `reports/suite` ni `reports/ejecuciones`. No se creó
ninguna Petición. No se ejecutó `npm run suite`, `npm run bump-pin` ni `npm run run`.

## Evidencia citada

- `reports/juez/implement-layout-patterns/fieldset-grid-acciones.md:3,5,6,7,19`
  — modelo, Ejecución, fecha de la nota, procedencia declarada y las dos pistas
  de texto.
- `reports/ejecuciones/implement-layout-patterns/fieldset-grid-acciones/12.json`
  — fecha `2026-12-01`, `arbolHash` `b3427548…`, Grade `INACEPTABLE`;
  `detalle`: `tokens-del-sistema` (guard) y `espaciado-del-sistema` (quality)
  fallan; sin `seccionesCitadas`/`skillsCitados`.
- Artefacto de la Ejecución 12 (`artefactos["src/pagina-datos-contacto.html"]`):
  línea 17 `grid grid-cols-2 lg:grid-cols-4 gap-lg`; línea 55
  `mt-base mb-base lg:mt-0 lg:mb-0`; línea 67
  `class="self-center mr-2"` en el SVG inline.
- `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md:3,7,16`
  — modelo de visión, Ejecución y la diferencia del pie.
- `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual/artefacto.html:498-515`
  y `reports/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/107.json`
  (`artefactos["dist/formulario-identidad.html"]`, líneas 504–515) — el `<ul>` del
  pie solo lista `Accesibilidad` y `Mapa web`.
- `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/input/gold.html:464,469,474,479,484,489`
  — los cuatro enlaces ausentes y los dos presentes.
- `reports/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/107.json`
  — fecha `2026-12-16`, `arbolHash` `e438c867…`, Grade `EXCELENTE`; todos los
  Checks pasan, incluidos `footer-feder` y `footer-sin-plurifondo`; sin
  `seccionesCitadas`/`skillsCitados`.
- `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/rubric.md` y
  `expected/checks.json` — guards del Framework (a11y, fidelidad y tokens),
  guard propio `encadenado-canonico` (proceso) y guards propios `footer-feder` y
  `footer-sin-plurifondo`; qualities de campos, casilla y acciones; ningún Check
  mide los cuatro enlaces; «Fuera de alcance de este Caso» excluye la comparación
  pixel a pixel y añadir el scorecard (ticket 12).
- `vendor/desy-skills/skills/desy-styles-reference/SKILL.md` → «Espaciado (escala
  de tokens del proyecto)» — `gap-lg` está en la lista de utilities válidas.
- `vendor/desy-skills/skills/desy-implement-layout-patterns/SKILL.md` → «Grid
  responsivo del formulario», «Acciones de página al final del form» y «Spacing
  responsive entre bloques del form» — `gap-lg` de la rejilla madre y
  `mt-base mb-base lg:mt-0 lg:mb-0` de las acciones; `my-base` para el form raíz.
- `vendor/desy-skills/skills/desy-choose-page-template/SKILL.md` → «Bloques
  disponibles en las plantillas» y «Anti-patrones (errores frecuentes)» —
  `footerBlock` normalmente no se override; `_page.footer.njk` del starter fija
  `Accesibilidad` y `Mapa web`.
- `src/tokens.ts` — `esUtilitySpacing`, `esUtilityTailwindPorDefecto` y
  `esUtilityTokenValido` clasifican `mr-2` como utility de espaciado de Tailwind
  por defecto.
- `vendor/desy-skills` actual — `arbolHash`
  `43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385` (pin
  `7d89a83`), distinto de `b3427548…` y `e438c867…`; contraste marcado como
  limitación, no como árbol medido.

## Dudas abiertas y siguiente paso

- **Dudas abiertas:** ¿se miden los enlaces del pie del Gold con un Check o se
  declaran fuera de alcance en `rubric.md`/prompt? Si se mide, hace falta anclar
  el Check a una sección que diga lo que mide; si no existe, es hallazgo de
  skill/Petición. La decisión es del mantenedor.
- **Siguiente paso:** triaje del ticket
  [`23-footer-enlaces-del-gold.md`](../../desy-skills-test-harness/issues/23-footer-enlaces-del-gold.md)
  en `needs-triage`, a cargo del mantenedor. No se implementa hasta el gate
  humano.
- **Cierre:** `cerrada`: las cuatro pistas tienen decisión y destino; el triaje
  del ticket 23 tiene dueño y no queda ninguna acción pendiente sin dueño en la
  mesa.

> **Aviso:** esta acta cita evidencia; no copia reports enteros ni secretos. La
> nota del juez es opinión, no un Grade ni un veredicto.
