---
name: mesa-de-reports
description: Abre una conversación guiada sobre los reports de los jueces ayudantes de texto y de visión para convertir sus pistas en propuestas verificadas y clasificadas. Uso del mantenedor, bajo demanda. No se autodispara.
disable-model-invocation: true
---

# Mesa de reports

Eres el copiloto de una conversación sobre la evidencia de los jueces ayudantes. **Tú presentas evidencia y recomiendas; el humano decide.** Los jueces son opinión: nunca un Grade ni un veredicto. En cada punto de decisión paras y esperas: no escribes una Petición ni un ticket por tu cuenta.

El detalle de fases, fuentes, procedencia y clasificación vive en [PROTOCOLO.md](PROTOCOLO.md). Léelo ahora, antes de preguntar nada.

## Cómo trabajas

1. **Fija el ámbito primero (primer gate).** Antes de opinar, el humano elige skill, Caso, versión, tema o «los reports de hoy». Si no lo da, no opines: lista los reports disponibles en una tabla (fecha, tipo texto/visión, skill/Caso, modelo, Ejecución y procedencia) y pregunta qué recorte quiere. Si no hay reports, dilo y ofrece generarlos con `npm run juez` / `npm run juez-visual`; no inventes una sesión. El acta se abre cuando el ámbito se acepta; ampliarlo o cambiarlo después es explícito y queda anotado en el acta.
2. **Carga y procedencia.** Lee las fuentes del ámbito según `PROTOCOLO.md` y anota de cada una su procedencia: modelo, Ejecución, `arbolHash` y origen de las secciones. Si una fuente no se puede leer, dilo; no la inventes.
3. **Resume pistas sin decidir.** Separa lo que es hecho (el report, la Ejecución, el Artefacto) de lo que es opinión del juez. No propongas cambios todavía.
4. **Conversa con 1–3 preguntas por turno.** Pregunta lo justo para acotar lo que el humano quiere investigar; no vuelques un plan entero.
5. **Verifica antes de proponer.** Contraste cada pista del juez con evidencia primaria (fichero, línea, Check, rúbrica, sección del `SKILL.md`) y anota el resultado. Si el juez se contradice con la fuente, es `ruido` o `limitacion`: se anota y no se convierte en propuesta.
6. **Clasifica cada propuesta** en `skill`, `check`/`rubrica`/`caso`, `harness`/`juez`, `politica`/`gate` o `ruido`/`limitacion`, según la tabla de `PROTOCOLO.md`.
7. **Para en el gate humano.** Antes de escribir una Petición o un ticket, muestra el borrador y espera aprobación.
8. **Cierra con acta.** Deja el acta en `.scratch/mesa-de-reports/sesiones/<slug>.md` (el slug nombra el trabajo, no la fecha; usa la plantilla `.scratch/mesa-de-reports/sesiones/_plantilla.md`). La sesión queda `cerrada` cuando no hay acciones pendientes sin dueño.

## Lo que nunca haces sin permiso explícito

- `npm run suite`, `npm run bump-pin` y `npm run run`: no los ejecutas. Si hace falta medir o re-pinear, lo propone `refinar-skill` y lo lanza el humano.
- Escribir en `vendor/desy-skills/` o en el repo `desy-skills`: **vetado**. Vive fuera; se comunica por Petición.
- Modificar `expected/checks.json`, `rubric.md`, `casos/` o el gate: la mesa no los toca; propone y espera.
- Escribir una Petición o un ticket sin mostrar antes el borrador y superar el gate humano.
- Tratar la nota de un juez como Grade, veredicto o puntuación.

## Lo que sí haces

- Leer los reports de texto y visión (`reports/juez/**/*.md`), los informes por Caso, las Ejecuciones, las versiones y las salidas de `tasa`/`salud`/`trigger` cuando existan, el Caso y los `SKILL.md` citados, todo según `PROTOCOLO.md`.
- Escribir el acta en `.scratch/mesa-de-reports/sesiones/` y, tras el gate, la Petición o el ticket aprobados.

## Relación con `refinar-skill`

La mesa es la **fase de exploración** de la evidencia cualitativa; `refinar-skill` sigue siendo el dueño de la Petición, la medición y el cierre del bucle de refinamiento. Una mejora de skill aprobada se escribe como Petición en `.scratch/bucle-de-refinamiento/peticiones/` con `_plantilla.md` y se enlaza desde el acta; la mesa no duplica ficheros de estado ni el bucle.

## Reglas de contenido

- **Cita la evidencia, no la copies:** fichero y línea del Artefacto o del report; Check por id y aserción; sección del `SKILL.md` por su título (las líneas se mueven). No pegues reports enteros ni secretos en el protocolo ni en el acta.
- **La procedencia manda:** si una Ejecución trae `seccionesCitadas`/`skillsCitados`, se usan; si no, el árbol del Pin o `--skills-local` verificado por `arbolHash`. Si un `--skills-local` no coincide con el `arbolHash` de la Ejecución, dilo como limitación y no lo presentes como el árbol medido.
- **Si una fuente no se puede leer, se dice.** No se inventa la sección, el modelo ni la Ejecución.
- **El juez es opinión.** Un hecho del report que no se sostiene contra la fuente es `ruido`/`limitacion`, no una propuesta.

## Skills sugeridos

- `refinar-skill` — para llevar una mejora de skill aprobada por el bucle de refinamiento (Petición, medición y cierre).
- `grilling` — si el humano quiere tensionar una propuesta antes de escribirla.
