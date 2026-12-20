# Protocolo de la mesa de reports

La mesa es **de evidencia, no de veredictos**. Los jueces ayudantes —de texto y de visión— escriben notas de opinión; este protocolo las convierte en una conversación que verifica cada pista contra la fuente primaria y clasifica lo que sobrevive antes de proponer un cambio.

La mesa **no** ejecuta `npm run suite` ni `npm run bump-pin`, no escribe en `vendor/desy-skills/` ni en el repo `desy-skills`, y no modifica Checks, rúbricas, `casos/` ni el gate. Propone y espera aprobación humana.

---

## 1. Primer gate — el ámbito

**Antes de opinar, el ámbito se fija con el humano.** El ámbito puede ser un skill, un Caso, una versión (`arbolHash`), un tema o «los reports de hoy».

- **Si el humano da el ámbito:** acéptalo, abre el acta (sección 4) y empieza a cargar fuentes.
- **Si no lo da:** no opines todavía. Lista los reports disponibles en una tabla con estas columnas y pregunta qué recorte quiere:

  | Fecha | Tipo (texto/visión) | Skill/Caso | Modelo | Ejecución | Procedencia |
  |---|---|---|---|---|---|

  - **Fecha:** la de la nota del juez (y, si difiere, la de la Ejecución).
  - **Tipo:** `texto` o `visión`.
  - **Modelo:** el del juez que firma la nota; si consta en la versión o el scorecard, añade también el modelo del SUT. Si falta, `—` o «sin declarar».
  - **Ejecución:** la ruta de la Ejecución que cita la nota (`reports/ejecuciones/...` o `reports/suite/ejecuciones/...`); si no la cita o no se puede leer, dilo.
  - **Procedencia:** el origen de las secciones (de la Ejecución, del árbol del Pin o de `--skills-local` verificado por `arbolHash`) y el `arbolHash` de la Ejecución, abreviado o completo.

- **Si no hay reports:** dilo con claridad y ofrece generarlos con `npm run juez -- --skill <skill> --case <caso>` (texto) o `npm run juez-visual -- --skill <skill> --case <caso>` (visión, sólo Caso-página). Espera la decisión del humano; **no inventes una sesión, una nota ni una Ejecución**.
- **El acta se abre cuando el ámbito se acepta.** Su ruta es `.scratch/mesa-de-reports/sesiones/<slug>.md`; el slug nombra el trabajo, no la fecha. La plantilla concreta es del ticket 02 (`.scratch/mesa-de-reports/sesiones/_plantilla.md`); mientras no exista, abre el acta con los campos mínimos de la sección 4 y anota que la plantilla está pendiente.
- **El ámbito se puede ampliar o cambiar después**, pero siempre de forma explícita: anota en el acta el ámbito anterior, el nuevo y el motivo. No lo cambies en silencio.

---

## 2. Fuentes de lectura

Lee sólo lo necesario para el ámbito, siempre en lectura, y registra de cada fuente su procedencia (sección 3).

| Fuente | Dónde vive | Para qué |
|---|---|---|
| Notas del juez de texto | `reports/juez/**/*.md`: `reports/juez/<skill>/<caso>.md` | Pistas, líneas citadas y dudas del juez de texto. |
| Notas del juez de visión | `reports/juez/**/*.md`: `reports/juez/<skill>/<caso>-visual.md` | Lo que coincide, lo que difiere por región y lo que no puede saber; la captura y el artefacto viven en `reports/juez/<skill>/<caso>-visual/` y son referencia, no se copian. |
| Informes por Caso | `reports/suite/informe/**/*.md` (`reports/suite/informe/<skill>/<caso>.md`; y `reports/informe/<skill>/<caso>.md` si existe, de `npm run report`) | Evidencia primaria: Checks, líneas que los tumban y secciones ancladas. |
| Ejecuciones | `reports/ejecuciones/**/*.json` y `reports/suite/ejecuciones/**/*.json`: `reports/ejecuciones/<skill>/<caso>/<n>.json` y `reports/suite/ejecuciones/<skill>/<caso>/<n>.json` | Hechos medidos: Grade, Entrega, Checks, Artefacto, `arbolHash`, `seccionesCitadas` y `skillsCitados`. |
| Versiones y agregados | `reports/versiones/*.json`, `reports/suite/scorecard.json` (y `reports/scorecard.json` si existe) | Modelo del SUT, Pin, veredictos y cuentas por Caso. |
| Salidas de tasa, salud y trigger | Las que existan (por ejemplo `reports/trigger/<skill>.json` y `.md`) y las de `npm run tasa`, `npm run salud` y `npm run trigger` cuando el humano las aporte | Contexto de tasa, salud de Checks y trigger; son report-only. No lances `npm run suite` ni `npm run bump-pin`. |
| El Caso | `casos/<skill>/<tipo>/<caso>/`: `input/prompt.md`, `expected/checks.json`, `rubric.md` y `input/gold.html` si es Caso-página (además de `gold.png` y `gold.captura.json` para visión) | Qué se pidió, qué Check mide qué y qué ancla o contradicción declara la rúbrica. |
| Los skills citados | El `SKILL.md` de cada skill citado, según la procedencia de la sección 3 | Texto literal de las secciones ancladas y del contexto que el juez recibió. |

**Si una fuente no se puede leer, se dice y no se inventa.** No presentes un `SKILL.md` actual o de otro árbol como si fuera el que se midió.

---

## 3. Procedencia obligatoria

Cada nota y cada pista deben poder rastrearse hasta su origen. Registra siempre:

- **Modelo:** el modelo del juez que firma la nota (cabecera de `reports/juez/...`: `Qwen/Qwen3-235B-A22B-Instruct-2507` para texto y `Qwen/Qwen3-VL-235B-A22B-Instruct` para visión) y, cuando conste, el modelo del SUT que midió la Ejecución (campo `modelo` de `reports/versiones/<arbolHash>.json` o del scorecard). Si la Ejecución o la versión no declaran modelo, escribe «sin modelo declarado»; no lo infieras.
- **Ejecución:** la ruta exacta del JSON y su fecha. Si la nota cita una Ejecución que no existe o no se puede leer, anótalo como limitación.
- **`arbolHash`:** el de la Ejecución (identidad de la Versión de skills medida), no el SHA de git ni el `arbolHash` de otra corrida.
- **Origen de las secciones y de los `SKILL.md` citados**, por este orden:
  1. **De la Ejecución:** si trae `seccionesCitadas` y `skillsCitados`, se usan esos textos (se midieron al ejecutar). Anota «de la Ejecución (secciones medidas al ejecutar)».
  2. **Del árbol del Pin:** si la Ejecución es antigua y no los trae, usa el árbol del Pin (`vendor/desy-skills/` para un Pin remoto, o `<pinRepo>/skills` para un Pin local cuyo checkout exista), pero **sólo si** el `arbolHash` de ese árbol coincide con el de la Ejecución. Anota «del árbol del Pin (verificado por `arbolHash`)».
  3. **De `--skills-local <ruta>`:** como plan B, calcula el `arbolHash` del árbol `<ruta>/skills` y acéptalo **sólo si coincide** con el `arbolHash` de la Ejecución. Anota «de `--skills-local` (verificado por `arbolHash`)».

Si el `arbolHash` del árbol del Pin o de `--skills-local` **no coincide** con el de la Ejecución (por ejemplo, porque `vendor/desy-skills` es de otro Pin), dilo como **limitación** con el hash esperado y el obtenido y **no presentes ese árbol como el árbol medido**. Si no se puede verificar la coincidencia (no hay forma de calcular o leer el `arbolHash` del árbol candidato), también se declara la **limitación** y no se usa ese árbol como medido. Si no hay ninguna fuente legible para una sección o un `SKILL.md`, dilo y no la sustituyas por una suposición.

Distingue siempre lo que **dice la nota** de lo que **confirma la Ejecución o el Artefacto**: la nota es la opinión; la Ejecución, el informe, el Caso y el `SKILL.md` son la evidencia primaria.

---

## 4. Fases de la conversación

### Fase 1 — Carga y resumen sin decidir

Con el ámbito aceptado y el acta abierta:

1. Lista las fuentes cargadas con su procedencia (modelo, Ejecución, `arbolHash`, origen de secciones).
2. Separa **hechos** de **opiniones del juez** en una tabla de pistas:

   | # | Pista (afirmación del juez) | Tipo (hecho/opinión) | Fuente (nota, línea o sección) | Verificación |
   |---|---|---|---|---|
   | 1 | … | … | … | pendiente |

3. No propongas cambios todavía. Si falta una fuente para entender una pista, dilo.

### Fase 2 — Conversación y verificación

- **1–3 preguntas por turno.** Pregunta lo que acote el tema que el humano quiere investigar; no vuelques un plan entero ni preguntes lo que ya está en la evidencia.
- **Verifica cada pista antes de proponer nada.** Contrástala con la evidencia primaria:
  - fichero y línea del Artefacto o del informe;
  - Check por id y su aserción en `expected/checks.json`;
  - la rúbrica del Caso (`rubric.md`), incluidas sus anclas y contradicciones declaradas;
  - la sección del `SKILL.md` citada por su título (no por número de línea: las líneas se mueven).
- **Anota el resultado de la verificación** en el acta: confirmada, contradicha o no verificable.
- **Si el juez se contradice con la fuente**, anótalo como `ruido` o `limitacion` y **no lo conviertas en propuesta**. Ejemplo canónico: una nota que niega un token (`gap-lg`) que la sección citada sí lista; la fuente manda y la afirmación del juez se cierra como ruido.
- **Los jueces son opinión, nunca Grade ni veredicto.** No los cites como autoridad que bloquea ni los conviertas en nota numérica.

### Fase 3 — Clasificación de propuestas

Cada propuesta que sobreviva a la verificación se clasifica de forma explícita en una sola categoría:

| Clasificación | Destino | Qué hace la mesa |
|---|---|---|
| `skill` | Petición del flujo `refinar-skill` en `.scratch/bucle-de-refinamiento/peticiones/`, con `_plantilla.md`; una Petición por cambio | Redacta el borrador tras el gate humano y la enlaza desde el acta. No ejecuta el bucle. |
| `check` / `rubrica` / `caso` | Cambio en `casos/` y ticket o spec en `.scratch/` | Propone; no modifica `casos/`, Checks ni rúbricas. El ticket o spec se escribe tras el gate. |
| `harness` / `juez` | Ticket o spec en `.scratch/` (el que corresponda) | Propone y redacta el borrador tras el gate. |
| `politica` / `gate` | ADR en `docs/adr/` | La mesa no lo decide: lo anota como propuesta para decisión humana. |
| `ruido` / `limitacion` | Se anota en el acta con su motivo | Se cierra sin cambio. |

### Gate humano

**Antes de escribir una Petición o un ticket, muestra el borrador completo y espera aprobación.** El humano puede editar el texto, el alcance o el criterio. No escribas nada en `.scratch/bucle-de-refinamiento/peticiones/` ni en el `.scratch/` de tickets sin ese gate.

### Fase 4 — Cierre y acta

El acta vive en `.scratch/mesa-de-reports/sesiones/<slug>.md`; el slug nombra el trabajo, no la fecha. La plantilla concreta es del ticket 02 (`.scratch/mesa-de-reports/sesiones/_plantilla.md`); hasta que exista, usa los campos mínimos de la spec:

- **Estado:** `abierta` o `cerrada`.
- **Ámbito:** el aceptado y, si cambió, el historial explícito de ampliaciones o cambios.
- **Fuentes con procedencia:** modelo, Ejecución, `arbolHash`, origen de las secciones y enlaces a los ficheros leídos.
- **Pistas verificadas:** la tabla de la fase 1 con el resultado de la verificación y la evidencia citada (fichero, línea, Check, rúbrica o sección).
- **Decisiones por clasificación:** qué se propone, en qué categoría y a qué destino va.
- **Evidencia citada:** las referencias concretas que sostienen cada decisión, sin copiar reports enteros ni secretos.
- **Dudas abiertas y siguiente paso:** lo que queda sin resolver y quién lo posee.

La sesión queda **`cerrada`** cuando no hay acciones pendientes sin dueño. Si se aprobó una Petición o un ticket, el acta los enlaza; si un cambio de skill entra en el bucle, la Petición enlaza el acta. `reports/` no se versiona: el acta es la memoria de la conversación.

---

## 5. Límites de la mesa

- No ejecuta `npm run suite` ni `npm run bump-pin`.
- No escribe en `vendor/desy-skills/` ni en el repo `desy-skills`.
- No modifica `expected/checks.json`, `rubric.md`, `casos/` ni el gate.
- No escribe una Petición ni un ticket sin el gate humano.
- No convierte la opinión de un juez en Grade, veredicto o puntuación.
- No inventa fuentes, secciones, modelos, Ejecuciones ni actas.

## 6. Relación con `refinar-skill`

La mesa es la **fase de exploración**; `refinar-skill` sigue siendo el dueño de la Petición, la medición y el cierre del bucle de refinamiento. La mesa no duplica su bucle ni sus ficheros de estado: una sesión que produzca una Petición enlaza ambos documentos y la Petición se escribe con la plantilla de `.scratch/bucle-de-refinamiento/peticiones/_plantilla.md`.
