# Spec: mesa de reports — conversar sobre la evidencia de los jueces

Status: ready-for-agent

## Problem Statement

Los jueces ayudantes de texto y de visión ya escriben notas de opinión en
`reports/juez/` (tickets 08 y 09 de H3), pero esas notas son hoy un final de
línea: se leen y se olvidan. No existe un flujo que permita **conversar** sobre
ellas para convertir lo que sugieren en mejoras concretas de harness, Checks,
Casos o skills.

El bucle de refinamiento existente (`.opencode/skills/refinar-skill/`) empieza
en el Scorecard y termina en una Petición de cambio de skill; no cubre las notas
cualitativas de los jueces ni las mejoras que no son de skill (harness, juez,
Check, rúbrica o Caso). Además, `reports/` está ignorado por git: una
conversación que no deje acta se pierde.

Hay un riesgo claro: tratar una nota de juez como veredicto. El juez es una
opinión y puede equivocarse incluso con el contexto delante; ya se observó una
nota que negaba un token que la sección citada sí listaba. La conversación debe
partir de la evidencia y verificar cada pista antes de convertirla en propuesta.

## Solution

Un **skill de OpenCode a demanda** (`mesa-de-reports`) que abre una conversación
guiada sobre un conjunto de reports y termina en un **acta** con decisiones y
propuestas clasificadas. No sustituye a `refinar-skill`: lo alimenta.

Flujo:

```
elegir ámbito (skill / Caso / versión / reports de hoy)
  → cargar reports y procedencia
  → resumir pistas sin decidir
  → conversar y verificar contra la evidencia
  → clasificar cada propuesta (skill / Check-Caso / harness / política / ruido)
  → gate humano
  → acta en .scratch/mesa-de-reports/sesiones/<slug>.md
  → Petición o ticket existente si el humano lo aprueba
```

La mesa es **de evidencia, no de veredictos**: cada afirmación del juez se cita
y se contrasta con el Artefacto, la Ejecución, el Check, la rúbrica o la sección
del `SKILL.md` antes de proponer un cambio.

## User Stories

1. Como mantenedor, quiero abrir una mesa sobre uno o varios reports para
   entender qué dicen sin tratarlos como un Grade.
2. Como mantenedor, quiero ver de cada nota su procedencia (modelo, Ejecución,
   `arbolHash`, origen de las secciones) para saber cuánto pesa.
3. Como mantenedor, quiero que cada pista del juez se verifique contra la
   evidencia primaria antes de convertirla en propuesta.
4. Como mantenedor, quiero clasificar cada propuesta según a quién pertenece
   (skill, Check/rúbrica/Caso, harness/juez, política/ADR o ruido) para no
   mezclar flujos.
5. Como mantenedor, quiero que la conversación deje un acta con decisiones,
   evidencia citada y dudas abiertas, porque `reports/` no se versiona.
6. Como mantenedor, quiero que una mejora de skill aprobada termine en una
   Petición del bucle existente y una de harness/Check en su ticket, sin que la
   mesa escriba en `vendor/` ni cambie el gate.
7. Como mantenedor, quiero que la mesa pregunte poco y por turnos, y que pare en
   cada gate en vez de decidir por mí.

## Implementation Decisions

### Skill y modo de uso

- Nuevo skill manual en `.opencode/skills/mesa-de-reports/` con `SKILL.md` y
  `PROTOCOLO.md`, siguiendo la forma de `refinar-skill` (`disable-model-invocation:
  true`, uso del mantenedor, no se autodispara).
- La mesa **no** ejecuta `suite`, `bump-pin`, no escribe en `vendor/` ni en
  `desy-skills`, y no modifica Checks, rúbricas, `casos/` ni el gate. Propone y
  espera aprobación humana.
- Las mejoras de skill aprobadas se escriben como Petición en
  `.scratch/bucle-de-refinamiento/peticiones/` con `_plantilla.md` y se enlazan
  desde el acta; el resto de propuestas se escriben como ticket/spec en el
  `.scratch/` que corresponda o se dejan como propuesta en el acta.

### Fuentes de lectura

- `reports/juez/**/*.md` (juez de texto y de visión).
- `reports/suite/informe/**/*.md`, `reports/ejecuciones/**/*.json` y
  `reports/suite/ejecuciones/**/*.json` como evidencia primaria.
- `reports/versiones/*.json` y las salidas de `npm run tasa`, `npm run salud` y
  `npm run trigger` cuando existan.
- El Caso en `casos/<skill>/<tipo>/<caso>/` (`input/prompt.md`,
  `expected/checks.json`, `rubric.md`, `input/gold.html` si es página) y el
  `SKILL.md` de los skills citados.
- La procedencia manda: si la Ejecución trae `seccionesCitadas` / `skillsCitados`
  se usan esos; si no, el árbol del Pin o `--skills-local` verificado por
  `arbolHash`. Si no se puede leer una fuente, se dice y no se inventa.

### Protocolo de conversación

1. **Ámbito (primer gate)**: el humano elige skill, Caso, versión, tema o «los
   reports de hoy». Si no lo da, el agente **no opina todavía**: inventaría las
   fuentes disponibles en una tabla (fecha, tipo, skill/Caso, modelo, Ejecución
   y procedencia) y pide elegir el recorte. Si no hay reports, lo dice y ofrece
   generarlos con `npm run juez` / `npm run juez-visual`; no inventa una sesión.
   El acta se abre cuando el ámbito se acepta, y el ámbito puede ampliarse o
   cambiarse después de forma explícita, dejándolo anotado.
2. **Carga y resumen**: listar fuentes con modelo, Ejecución, `arbolHash` y
   origen de secciones; separar hechos de opiniones del juez en una tabla de
   pistas.
3. **Preguntas**: 1–3 preguntas por turno, centradas en lo que el humano quiere
   investigar; no volcar un plan entero.
4. **Verificación**: cada pista se contrasta con la evidencia primaria
   (fichero, línea, Check, sección). Si el juez se contradice con la fuente, se
   anota como ruido/limitación y no se convierte en propuesta.
5. **Clasificación** de cada propuesta:
   - `skill` → Petición (flujo `refinar-skill`).
   - `check` / `rubrica` / `caso` → cambio en `casos/` y ticket/spec.
   - `harness` / `juez` → ticket/spec en `.scratch/`.
   - `politica` / `gate` → ADR; la mesa no lo decide.
   - `ruido` / `limitacion` → se anota y se cierra sin cambio.
6. **Gate humano**: antes de escribir una Petición o un ticket, mostrar el
   borrador y esperar aprobación.
7. **Cierre**: acta con decisiones, evidencia citada, dudas abiertas y siguiente
   paso; la sesión queda `cerrada` cuando no hay acciones pendientes sin dueño.

### Acta de sesión

- Vive en `.scratch/mesa-de-reports/sesiones/<slug>.md`; el slug nombra el
  trabajo, no la fecha. La carpeta se crea al abrir la primera sesión.
- Guarda estado (`abierta` / `cerrada`), ámbito, fuentes con procedencia, tabla
  de pistas verificadas, decisiones por clasificación, evidencia citada y dudas
  abiertas. No copia reports enteros ni secretos.
- La plantilla vive en `.scratch/mesa-de-reports/sesiones/_plantilla.md`.

### Relación con el bucle existente

- La mesa es la fase de exploración; `refinar-skill` sigue siendo el dueño de la
  Petición, la medición y el cierre.
- No se duplican ficheros de estado del bucle: una sesión de mesa que produzca
  una Petición enlaza ambos documentos.

## Testing Decisions

- El skill es documentación operativa: no añade código ejecutable ni tests
  nuevos. Se valida con `npm run precommit` (guardarraíles de prosa, tracker y
  tests existentes).
- Una prueba de flujo real se hará con los reports ya generados en
  `reports/juez/` sin tocar `reports/suite` ni `reports/ejecuciones`, y el acta
  resultante se revisará a mano.

## Out of Scope

- Interfaz web o chat fuera de OpenCode.
- Guardar los reports en git o duplicar `reports/` dentro de `.scratch/`.
- Que la mesa edite skills, `vendor/`, `casos/` o el gate sin gate humano.
- Convertir al juez en grader o usar sus notas como veredicto.
- Ejecutar `suite`, `bump-pin` o `run` automáticamente durante la conversación.
- Multi-sesión concurrente sobre el mismo skill sin coordinación.

## Further Notes

- Reports de partida: `reports/juez/implement-layout-patterns/fieldset-grid-acciones.md`
  (texto) y `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md`
  (visión), ambos del 20/12/2026.
- El caso del `gap-lg` que el juez negó pese a estar en la sección citada es el
  ejemplo canónico de por qué la mesa verifica antes de proponer.
