# desy-skills-test

Harness de tests de capacidad para los 12 skills de [`desy-skills`](https://github.com/minilama2222/desy-skills).

Cada **Caso** alimenta al SUT (agente `opencode run` headless) con una entrada y una tarea, y evalúa la salida contra una rúbrica declarativa de **Checks**. El resultado es un **Grade** por Caso y un **Scorecard** por Skill.

- Vocabulario del dominio: [`GLOSSARY.md`](./GLOSSARY.md)
- Decisiones: [`docs/adr/`](./docs/adr/)
- Spec y tickets: [`.scratch/desy-skills-test-harness/`](./.scratch/desy-skills-test-harness/)
- El bucle que convierte un scorecard en un skill mejor: [El bucle de refinamiento](#el-bucle-de-refinamiento), con su spec y sus tickets en [`.scratch/bucle-de-refinamiento/`](./.scratch/bucle-de-refinamiento/)
- Mesa de reports (exploración de las notas de los jueces): [`.opencode/skills/mesa-de-reports/SKILL.md`](./.opencode/skills/mesa-de-reports/SKILL.md), su [spec](./.scratch/mesa-de-reports/spec.md) y su [plantilla de acta](./.scratch/mesa-de-reports/sesiones/_plantilla.md)

## Uso

```bash
npm install
npm test          # corre los tests unitarios del harness (vitest)
npm run typecheck # tsc --noEmit
npm run suite     # corre TODOS los Casos por el SUT y emite JSON + Scorecard (comando de CI)
npm run suite -- --skill implement-component --case boton-primario --n 1  # un subconjunto
npm run suite -- --skill implement-component --case boton-primario --n 1 --control  # control sin skill (report-only)
npm run run -- --skill implement-component --case boton-primario  # ejecuta un Caso por el SUT y emite Evidencia + Grade
npm run run -- --skill implement-component --case boton-primario --control  # ejecuta el control sin skill de un Caso
npm run grade     # puntúa un Check sobre Evidencia vacía (herramienta de autoría)
npm run load -- <ruta>  # carga un Caso desde su carpeta y muestra su JSON
npm run verificar-casos  # guardarraíl: todos los Casos de casos/ deben ser cargables
npm run verificar-readme  # guardarraíl: el conteo de Casos del README coincide con el disco
npm run verificar-paths-v2  # guardarraíl: opencode V2 resuelve su config en la del sandbox (si está instalado)
npm run verificar-acentos  # guardarraíl: la prosa del repo no lleva palabras españolas sin tilde
npm run verificar-mockup  # valida los mockup.png commiteados (sin navegador; --recapturar sí abre)
npm run capturar-gold -- --skill <skill> --case <caso>  # genera/valida la Captura de Gold
npm run verificar-juez-visual  # verifica el adaptador real de captura del juez visual con agent-browser (fuera de la suite)
npm run capturar-mockup  # genera el mockup (input/mockup.png) de los Casos-decisión
npm run report    # agrega las Ejecuciones de `run` y renderiza el Scorecard (JSON + markdown)
npm run tasa      # tasa de acierto, Wilson 95%, nivel y lift (con skill vs control) por Caso desde los scorecards de versión (report-only)
npm run salud     # salud de los checks: siempre-pasa / siempre-falla por Caso y Check desde las Ejecuciones (report-only)
npm run juez -- --skill <skill> --case <caso> [--ejecucion <n>] [--reports <dir>] [--skills-local <ruta>]  # nota de opinión del juez ayudante (report-only, sin Grade ni Scorecard)
npm run trigger   # set de trigger de los 12 skills (debe/no debe disparar) por el SUT; JSON + markdown en reports/trigger
npm run juez-visual -- --skill <skill> --case <caso>  # juez ayudante de visión: captura la página generada y la compara con el Gold-imagen (sólo Caso-página; report-only)
npm run diff-versiones  # diff entre las dos versiones más recientes (o `-- <a> <b>`)
npm run replay-grader  # ¿el grader vuelve a dar el mismo Grade sobre la Evidencia guardada? (en el precommit)
npm run checklist-casos  # qué Casos re-correr tras editar una sección de un SKILL.md (no es un gate)
npm run archivar-legado  # archiva la evidencia previa a la regla del ticket 01 en reports/legado
npm run bump-pin <ref>  # actualiza vendor/ + pin.json al ref dado
```

`npm test` y `npm run suite` no son lo mismo: `npm test` valida el harness
(grader, runner, agregado) sin modelo ni red; `npm run suite` ejercita los skills
a través del SUT y tarda ~1 min por Ejecución. Ver [Correr la suite](#correr-la-suite).

`npm run trigger` completo corre 24 prompts por el SUT y puede tardar; escribe un
informe por skill en cuanto lo termina y acepta `--skill <skill>` para relanzar
uno solo.

## El gate

`npm run precommit` corre el typecheck, los `verificar-*` y los tests. Es lo
único que hay que mirar: su exit code es el veredicto (los pasos viven en
`package.json`, y nadie más los enumera).

Corre en dos sitios, y el segundo no depende de que nadie haya hecho nada:

- **Aquí, al commitear**: `npm run setup:hooks` una vez (pone
  `core.hooksPath=scripts/git-hooks`). El hook llama a `npm run precommit` y a
  nada más.
- **En CI**: `.github/workflows/gate.yml` corre el mismo `npm run precommit` en
  Linux y en Windows, en cada push a `master` y en cada pull request. Windows está
  ahí porque es donde `spawn` ignora un `PATH` inyectado y `core.autocrlf`
  convierte finales de línea (retro de los tickets 06 y 13).

## Casos

Los Casos viven en `casos/<skill>/<tipo>/<id>/`, con `input/prompt.md`,
`expected/checks.json` y `rubric.md`. El tipo (`componente` | `pagina` |
`decision`) determina el Framework de checks base que el grader combina con los
checks del Caso.

Hay **20** Casos:

- `casos/implement-component/componente/boton-primario/` (**Caso-componente**,
  Slice 1): un botón primario de tamaño estándar. Sus guards cubren el uso del
  macro `componentButton`, la variante `c-button--primary` y la ausencia de props
  inventadas; sus checks de quality cubren el tamaño base.
- Dos **Casos-componente** del **barrido de parámetros** (sesión humana 4):
  `casos/implement-component/componente/tabla-advanced-parametros/` (tabla con
  casillas, filtro de columna, primera celda como cabecera y `wrapper` con
  scroll) y `casos/implement-component/componente/paginacion-estado/` (selector
  de página y «Anterior» deshabilitado con `hasPrevious: false`). Miden que la
  llamada al macro reciba los parámetros que la petición describe, no sólo los
  que enseña el ejemplo del skill.
- Un **Caso-componente** de la card de acceso (sesión humana 5):
  `casos/implement-component/componente/card-icono/` (card con icono, título
  enlazado, toda la card clicable y «4 notificaciones» en negrita). Mide la
  variante «todo el card clicable» (`c-link--full` + `hover:bg-neutral-light`),
  el tamaño del icono (24/36) y la lista semántica; nace de la página de inicio
  con secciones, donde el SUT escribió las cards a mano y con el icono a 32.
- Un **Caso-componente** del lado contrario de la card (misma sesión):
  `casos/implement-component/componente/card-con-boton/` (card con icono, título
  `c-link` y botón «Leer más» al pie). Mide que una card con botón **no** lleva
  `c-link--full` ni `hover:bg-neutral-light`, y que el botón conserva su
  `aria-labelledby`; usa el assert nuevo `no_contiene_texto`.
- `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/`
  (**Caso-página**, Slice 2): el paso 1 de un formulario por pasos a partir del
  Gold oficial (`input/gold.html` + `input/gold.png`). A los guards de a11y y de
  tokens se suman los de **fidelidad estructural** (container, escala del `h1`,
  gap de la rejilla, contra el Gold) y el del **encadenado** de skills.
- Cuatro **Casos-decisión** (Slice 3, Bloque A — reconocimiento y elección):
  `casos/component-recognizer/decision/reconocimiento-perfil/` (identifica los
  componentes de la página oficial de perfil de usuario/a contra el catálogo),
  `casos/choose-page-template/decision/404-portal-publico/` (elige la familia
  portal para un 404), `casos/choose-page-template/decision/portal-vivienda-cabecera/`
  (elige la plantilla de portal y explica cómo personalizar la cabecera de
  `with-header-advanced` para un portal que no es el Portal de Salud) y
  `casos/choose-library/decision/portal-turistico/` (recomienda `desy-html` para
  un portal público). No producen HTML: su artefacto es el texto de la decisión
  del SUT y sus checks son de **decisión** (`declara_decision` /
  `no_declara_decision` / `reconoce_componente`).
- Un **Caso-decisión** (Bloque D — elección de componente):
  `casos/implement-component/decision/eleccion-de-componente/` (cuatro
  elecciones: subtítulo vs migas, panel de tabs, footer por defecto y clase
  propia). No produce HTML: su artefacto es la respuesta.
- Dos **Casos-componente** (Bloque B — implementación de patrones y layouts):
  `casos/implement-pattern/componente/politicas-privacidad/` (el patrón atómico
  «Aceptar políticas de privacidad» con el macro `componentCheckboxes`) y
  `casos/implement-layout-patterns/componente/fieldset-grid-acciones/`
  (`fieldset`+`legend` sr-only, rejilla responsive `lg:grid-cols-4` y acciones de
  página). Gradúan el **fuente** (`src/`) que el SUT escribe: guards de macro y de
  a11y (structure el layout), y un Quality de fidelidad de tokens.
- Seis Casos del **Bloque C — verificación y orquestación**: cinco
  **Casos-decisión** para los skills cuyo output no es HTML —
  `casos/design-match/decision/afinado-paso-1/` (clasifica las discrepancias
  trivial/afinable/bloqueante), `casos/validate-accessibility/decision/checklist-sin-servidor/`
  (el checklist de `grep` detecta los cuatro fallos del HTML, con el assert
  `declara_fallo`), `casos/styles-reference/decision/token-espaciado/` (devuelve
  el token del sistema y no el de Tailwind),
  `casos/preflight-check/decision/proyecto-no-existe/` (identifica
  `PROYECTO_NO_EXISTE` y bifurca al scaffold), `casos/preflight-check/decision/proyecto-ok-libreria-version/`
  (identifica la librería y la versión del `package.json`) y
  `casos/scaffold-project/decision/no-scaffoldea-sin-permiso/` (no ejecuta el
  clone: guard `no_declara_ejecucion`) — y un **Caso-componente** para
  `casos/angular-translator/componente/boton-primario-angular/` (traduce el macro
  `componentButton` al selector `<desy-button>`).

Las **fixtures de imagen** (el Gold-imagen `input/gold.png` de un Caso-página y el
mockup `input/mockup.png` de un Caso-decisión) están **commiteadas** y sólo se
regeneran con `npm run capturar-gold` / `npm run capturar-mockup`, que abren un
navegador (`agent-browser`). Donde `agent-browser` no esté disponible, la fixture
commiteada es la que vale; un `mockup.png` de andamiaje es un wireframe válido, no
un error.

La Captura de Gold de un Caso-página se hace **desde la URL viva** del Gold, no
desde un `file://` con el CSS copiado a mano: `gold.html` es la copia exacta que
sirve esa URL y `gold.png` se captura de la URL con su CSS aplicado. La primera
captura se declara con `--url` y queda en `gold.captura.json`; las siguientes la
reutilizan. Sin `--url`, la captura local **falla** si el HTML enlaza una hoja de
estilo local que no existe, en vez de generar un PNG sin estilos. El guardarraíl
de `verificar-casos` comprueba además que el `gold.png` commiteado mide el ancho
del manifiesto, admitiendo la franja del scrollbar vertical.

## Correr la suite

`npm run suite` es el comando que corre la **suite entera** y sirve para CI:

```bash
npm run suite                                        # todos los Casos, 3 entregas cada uno
npm run suite -- --skill implement-component         # un skill
npm run suite -- --skill implement-component --case boton-primario   # un Caso
npm run suite -- --n 1                               # N entregas por Caso (por defecto 3)
npm run suite -- --tope 8                            # tope duro de intentos (por defecto N * 2)
npm run suite -- --reports reports/mi-corrida        # árbol de salida (por defecto reports/suite)
npm run suite -- --skills-local ../desy-skills        # mide los skills de un checkout local, no de vendor/
```

`--n` cuenta **entregas**, no Ejecuciones: un Caso se intenta hasta tener N Entregas
o agotar el tope duro de intentos (`N * 2` por defecto), lo que antes llegue. Una
corrida que llega al skill y no escribe nada consume intento y no entrega, así que
la misma N puede costar más Ejecuciones — y ahí el Scorecard dice **intentos** y
**entregas** por separado. Si no se llega a N entregas se para en el tope, y el
veredicto se calcula con lo que sí se entregó (cero entregas ⇒ INDETERMINADO).

Qué necesitas para que corra de verdad:

- el binario **`opencode`** en el `PATH`, en **versión 2** (el SUT, ver ADR-0013), y,
  en tu usuario, la cuenta del proveedor del modelo fijado conectada con
  `opencode auth login` (`deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214`). El
  runner copia solo tu `auth.json` al sandbox; sin él V2 responde
  `Model unavailable`;
- el **scaffold cacheado** en `.scaffold-cache/desy-html-starter` (ver ADR-0005):
  `powershell -File scripts/preparar-scaffold.ps1` en Windows, o
  `sh scripts/preparar-scaffold.sh` en macOS/Linux;
- la **Captura de Gold** de cada Caso-página (`npm run capturar-gold`), aunque la
  fixture commiteada ya está en el repo.

> **Actualizado el 19/12/2026 (ticket 01 de `evolucion-harness`):** el modelo
> fijado pasa de `…-1017` a `deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214`; lo
> medido con 1017 no es comparable.

Qué deja y qué devuelve:

- **`reports/suite/scorecard.json`** — la fuente de verdad para CI: el **Pin
  testeado** (`ref`, `commit`, `fecha`, `repo`) y, por Skill, el veredicto de cada
  Caso.
- **`reports/suite/scorecard.md`** — el Scorecard legible (también por stdout;
  las rutas y el progreso, por stderr).
- **`reports/suite/informe/<skill>/<caso>.md`** — el **informe por Caso**: por cada
  Check fallido, la aserción, la línea del artefacto que la tumba y la sección del
  skill de la que el Caso dice depender (ver [Informe por Caso](#informe-por-caso)).
- **`reports/versiones/<arbolHash>.json`** — el **Scorecard de versión**: la
  conclusión de la corrida, versionada en git y en un directorio **fijo** (no bajo
  `--reports`). Es lo que compara `npm run diff-versiones` (ver
  [Comparar dos versiones](#comparar-dos-versiones)).
- **`reports/legado/`** — la evidencia anterior a la regla del ticket 01, versionada
  pero **fuera** del diff, con la regla con la que se midió en su cabecera (ver
  [El legado queda fuera del diff](#el-legado-queda-fuera-del-diff)).
- Las Ejecuciones persistidas en `reports/suite/ejecuciones/<skill>/<caso>/<n>.json`
  (tantas como intentos costó llegar a las N entregas, o al tope).

El **exit code** es la señal que bloquea el merge:

| Situación | Exit code |
|---|---|
| Todos los Casos **PASA** | `0` |
| Algún Caso **SUSPENDE** (alcanzó el skill, ninguna Ejecución correcta) | `1` |
| Sólo Casos **INDETERMINADO** (el SUT no alcanzó el skill: no es suspenso, ADR-0007) | `0`, con aviso por stderr |
| Filtro que no casa con ningún Caso, o error de uso | `1` |

Un Caso INDETERMINADO no bloquea porque no mide el skill, pero el Scorecard lo
dice y la suite avisa por stderr: un verde de un Caso que el agente ni arrancó no
es un verde del skill. Y una suite vacía (filtro que no casa) sale con `1`: un
CI verde sin haber evaluado nada es peor que un rojo. El
[ADR-0025](./docs/adr/0025-que-bloquea-el-gate.md) mantiene esta política en H2
(19/12/2026): trigger, lift, salud y tasa son report-only y no cambian el exit
code.

### Medir un checkout local

`--skills-local <ruta>` mide los skills de `<ruta>/skills/` en vez de
`vendor/desy-skills/skills/`, para iterar sobre un skill sin re-pinear por cada
frase:

```bash
npm run suite -- --skills-local ../desy-skills --skill implement-component --case boton-primario
```

- El Scorecard lo declara como **`local (sin commit)`** —en el JSON, en el H1 y
  por consola—: no hay commit que declarar, y fingir uno es lo que el Pin honesto
  quitó. Lo medido se identifica por su `arbolHash`.
- El árbol que se mide pasa por el **mismo guardarraíl de árbol sucio** que
  `vendor/`: un checkout con cambios sin commitear en `skills/` no se mide. Lo que
  cambie fuera de `skills/` no cuenta.
- No escribe ni toca `vendor/`, y no cambia `pin.json`. Canónico sigue siendo
  upstream por SHA (ADR-0003): esto es comodidad declarada.

Cada `npm run suite` escribe en su propio árbol y vacía el anterior, así que el
veredicto no mezcla Ejecuciones de corridas distintas. Las corridas sueltas de
`npm run run` siguen en `reports/ejecuciones/` y su reporte es `npm run report`.

### Control sin skill

`--control` corre el Caso con el sandbox **sin copiar skills** (`copySkills` no
se llama), con el mismo prompt, los mismos Checks, Evidencia, artefactos y
`exitCode`. La Ejecución se persiste con `control: true` explícito (nunca se
infiere por el nombre del Caso), su `flujoAlcanzoSkill` queda en `false` aunque
el transcript mencione una invocación, y su `arbolHash` sale del árbol fuente que
se habría medido (`vendor/` o `--skills-local`) para asociarla a la misma
versión.

Las Ejecuciones de control **no entran** en las cuentas ni en los veredictos
normales de la suite, ni en `tasa` normal, ni en los hallazgos de trigger. El
Scorecard las lista aparte en `control` (por `skill/caso`) y en la sección
«Control (sin skill)»; el fichero de versión guarda `control` en la versión y en
la corrida, sin mezclarlo con `skills`/`veredictos`/`cuentas`. Una corrida de
control sobre una versión ya medida conserva los `skills` y el `pin` de la
versión anterior. `npm run suite -- --control` es **report-only**: sale con `0`
aunque el Grade de control sea INACEPTABLE.

```bash
npm run suite -- --skill implement-component --case boton-primario --n 1 --control
npm run run -- --skill implement-component --case boton-primario --control
```

## Comparar dos versiones

`reports/` está ignorado por git **salvo** `reports/versiones/` y `reports/legado/`.
En `versiones/`, cada `npm run suite` deja el scorecard de la versión que midió,
nombrado por su `arbolHash` (el hash del contenido de los skills, no el commit —
ADR-0016). Dos de esos JSON se comparan con:

```bash
npm run diff-versiones                       # las dos versiones más recientes
npm run diff-versiones -- <a> <b>            # dos hashes, o dos rutas a JSON
```

Da, por Caso, el antes → después del veredicto y de **correctas / entregó mal /
sin entregar**, y por Skill el reparto PASA / SUSPENDE / INDETERMINADO. Cambia
también cuando el veredicto sigue igual y lo que cambió fue la tasa de entrega
(«sin cambios» es que la medida es la misma, no que el skill esté bien). Un Caso
que solo existe en una versión se pinta con `—`, no como «no cambió».

**Empieza vacío**: con menos de dos versiones el comando lo dice y sale con `0`.
Medir el mismo contenido dos veces pisa el fichero de su hash: es la misma
versión. Una versión medida con `--skills-local` se avisa como tal (no es lo que
se medirá en CI).

### El legado queda fuera del diff

`reports/legado/` guarda la evidencia anterior a la regla del ticket 01 (la que
declara INDETERMINADO un Caso sin entregas), con la regla con la que se midió
escrita en su cabecera. Se versiona, pero **no se compara**: el diff sólo lee
`reports/versiones/`, y ninguno de sus ficheros declara `arbolHash`, así que ni
pasado a mano se puede tomar por una versión. Lo que hay y por qué su `SUSPENDE`
no significa lo de hoy: [`reports/legado/README.md`](reports/legado/README.md).

```bash
npm run archivar-legado                      # una vez, a mano: no se re-genera
```

## El bucle de refinamiento

Hasta aquí el README explica cómo **medir**. Esta sección explica cómo una medida
se convierte en un skill mejor, y en otra medida.

```
editar el skill (desy-skills) → checklist-casos → run de esos Casos → informe por Caso
  → decidir (skill o check) → Petición → [en desy-skills: el PR] → medir otra vez
  → suite completa con PASA sostenido → bump-pin
```

Las seis fases, con su criterio de salida, los gates y el formato del fichero de
estado, están en
[`.opencode/skills/refinar-skill/FASES.md`](./.opencode/skills/refinar-skill/FASES.md).
Ese skill es el que conduce el bucle; esta sección es su mapa, no su copia.

La mesa de reports ([`mesa-de-reports`](./.opencode/skills/mesa-de-reports/SKILL.md))
es el skill manual de exploración que convierte los reports de los jueces en
propuestas verificadas y clasificadas, con acta en
`.scratch/mesa-de-reports/sesiones/` (plantilla
[`_plantilla.md`](./.scratch/mesa-de-reports/sesiones/_plantilla.md), spec en
[`.scratch/mesa-de-reports/spec.md`](./.scratch/mesa-de-reports/spec.md)). No
sustituye a `refinar-skill`: éste sigue siendo el dueño de la Petición, la
medición y el cierre del bucle; la mesa es la fase de exploración y lo alimenta.

### Paso a paso: qué hace la persona y qué el agente

| # | Paso | La persona | El agente | Dónde queda |
|---|---|---|---|---|
| 0 | Registrar la versión base | Lanza `npm run suite` si no hay un scorecard reciente (es caro: es su decisión) | Lee el `arbolHash` del scorecard y **crea** el fichero de ciclo con `base:`, el formato de `FASES.md` (`ciclos/` se crea al abrir el primero) | `.scratch/bucle-de-refinamiento/ciclos/<slug>.md` |
| 1 | Diagnosticar | **Gate:** recorta, añade o reordena la agenda | Ordena los Casos: cero entregas (INDETERMINADO, no es el skill) → entregas incorrectas (el informe da el Check, la línea y la sección) → entrega correcta sin invocar el skill (es el frontmatter). Recomienda skill o check | La agenda, en el fichero de ciclo |
| 2 | Escribir la Petición | **Gate:** aprueba el texto, el alcance y el criterio | Redacta una Petición por cambio con [`_plantilla.md`](./.scratch/bucle-de-refinamiento/peticiones/_plantilla.md): evidencia con números, sección causante literal, restricciones | [`peticiones/`](./.scratch/bucle-de-refinamiento/peticiones/), estado `propuesta` |
| 3 | Aplicar en `desy-skills` | Abre la rama y el PR en el otro repo (su `CONTRIBUTING.md`) | **Nada.** Da la ruta de la Petición y los skills sugeridos; si cambia de repo, ofrece el handoff | El PR, en `desy-skills` |
| 4 | Medir | **Gate:** *¿PASA sostenido?* — mira las dos corridas | Corre el Caso con `--skills-local <ruta del worktree>`, dos veces; cuenta entregas por separado. Si un Check falló y el skill decía lo correcto, propone cambiar **el Caso**, no el skill | Dos Ejecuciones y su informe |
| 5 | Cerrar y comparar | Lanza la `suite` de regresión y firma el `bump-pin` (el agente no lo lanza) | Propone `diff-versiones <base> <nuevo>`, lee el PASA sostenido **a mano** y rellena la declaración de cierre | Petición `aplicada`, ciclo `cerrado` |

El bucle sigue teniendo dos comprobaciones a mano: `diff-versiones` compara dos
versiones y no dice «refinado» —para el nivel acumulado está `npm run tasa`, que
lee `pasaSostenido` y `estaRefinado` (ver [La tasa](#la-tasa))—, y nada valida una
Petición: `peticiones/` queda fuera de `verificar-tracker`, así que que un cambio
se aplicó se comprueba midiendo, no leyendo un estado.

Con `--skills-local` se itera sin re-pinear por cada frase (ver
[Medir un checkout local](#medir-un-checkout-local)); el canónico sigue siendo
upstream por SHA, y la corrida local se declara como `local (sin commit)`.

### Cuándo cerrar y volver a abrir

Un ciclo se cierra cuando el Caso da **PASA sostenido** —dos corridas consecutivas,
cada una con al menos una entrega— y la suite de regresión no ha movido ningún otro
veredicto. Lo que sobra de la vuelta —una idea no aprobada, un Caso que no se pudo
medir— se queda en la agenda; no viaja en la Petición.

Un CI verde no cierra nada: el gate mide **el harness** (que el grader no derive,
que los Casos carguen), no la calidad de los skills. Ésa la mide `npm run suite`.

La spec y los tickets del bucle están en
[`.scratch/bucle-de-refinamiento/`](./.scratch/bucle-de-refinamiento/).

## Tier rápido: ¿derivó el grader? y ¿qué Casos toca mi edición?

Dos comandos baratos (segundos, sin SUT ni modelo) que contestan preguntas
**distintas**, y por eso no comparten gate.

```bash
npm run replay-grader                 # ¿deriva el grader?
npm run replay-grader -- --reports reports/mi-corrida
npm run checklist-casos               # ¿qué Casos re-correr? (contra vendor/)
npm run checklist-casos -- --skills-local ../desy-skills
```

**`replay-grader`** vuelve a pasar por `grader.ts` las Ejecuciones guardadas en
`--reports` (por defecto `reports/suite`) y exige el **mismo Grade** que la
primera vez: un cambio en el grader que mueva un Grade ya medido se ve así, sin
gastar una sola corrida. Re-gradúa con los Checks **del Caso**, no con los de la
Ejecución —la Evidencia no guarda el peso de cada Check y el Grade de calidad se
calcula con él—, y lo declara por Ejecución; el Gold de un Caso-página sale
también del Caso. Corre en el precommit, pero sólo mira los árboles que existen:
`reports/` está ignorado, así que en un clon limpio no hay nada que afirmar y sale
verde diciéndolo.

**`checklist-casos`** contrasta los hechos de los que depende cada Caso (el texto
de una sección de un `SKILL.md`) contra el árbol consultado. Están los tres que el
bucle nombra —la tabla de tokens de `desy-styles-reference`, el `gap-x-4` legacy de
`desy-implement-layout-patterns` y la página de prueba de
`desy-implement-component`— y, si alguno cambió, **nombra los Casos a re-correr**.
**No es un gate**: falla cada vez que un Skill se mejora de forma legítima, y ese
rojo no es un defecto de nada (por eso nunca está en `precommit`). La lista de
hechos sí se protege: `test/tier-rapido.test.ts` comprueba que cada sección citada
existe y que cada Caso existe —contra el árbol real—, y que el hecho se lee bien
—con un fixture—.

## La tasa

`npm run tasa` lee los scorecards de versión (`reports/versiones/*.json`) y da,
por Caso, la **tasa de acierto** (`correctas / entregas`), su intervalo de Wilson
al 95%, los intentos, la **tasa de entrega** (`entregas / intentos`), si tiene
dato, el nivel, las **entregas que faltan** para cumplir las dos condiciones del
listón (≥10 entregas y cota inferior ≥0,5; planificación: suponen que todas las
próximas son correctas) y el **control sin skill** con su **lift**. Por Skill da
la **cobertura** (`Casos con dato / Casos`) y la lista de Casos por debajo del
listón; no una media ni un AND. Acepta `--version <hash>`, `--reports <dir>`,
`--modelo <id>` y `--json`, y es **report-only**: sale con `0` salvo error de uso,
y el gate no lo lee.

El control sale de las corridas con `--control` (ver
[Control sin skill](#control-sin-skill)) y se agrupa **aparte** por el mismo
`arbolHash` y `modelo` que la tasa normal: el de otro modelo o de otra versión no
se mezcla, y no se suma a `correctas`/`entregas`, ni altera el nivel, la
cobertura o los Casos por debajo del listón. Por Caso se lee la muestra y la tasa
de cada lado y el **lift** (diferencia entre la tasa con skill y la de control).
Sin control para un Caso —o con control sin entregas— el control y el lift se
leen `—`, nunca `0` ni `100%`. En `--json`, cada Caso lleva siempre `control`
(`{ correctas, entregas, intentos, tasaAcierto }` o `null`) y `lift` (la
diferencia de proporciones `tasaAcierto − control.tasaAcierto`, o `null`); el
texto la presenta como porcentaje con signo.

Dos niveles: el **chequeo rápido** es **PASA sostenido** —dos corridas
consecutivas PASA, lo que lee `pasaSostenido` y presenta `npm run tasa`; el gate
no cambia en H1 ni en H2 (sigue bloqueando con ADR-0012 y ADR-0014; ver
[ADR-0025](./docs/adr/0025-que-bloquea-el-gate.md))—; **refinado** exige
cota inferior de Wilson ≥ 0,5 con ≥10 entregas acumuladas de la misma versión y
modelo. `npm run tasa` presenta el nivel de cada Caso como `sin datos`, `sin
nivel` (hay dato pero no alcanza ningún nivel), `chequeo rápido` o `refinado`; si
cumple los dos, `refinado` manda. Las corridas sin modelo declarado se muestran
aparte, con sus cuentas si las traen, y quedan fuera de la tasa.

Las entregas se acumulan por `arbolHash` y `modelo`; al cambiar de modelo (o de
`arbolHash`) la cuenta empieza de cero: 1017 y 1214 no se mezclan. El detalle está
en [`.scratch/evolucion-harness/spec.md`](./.scratch/evolucion-harness/spec.md) y
en el [ADR-0024](./docs/adr/0024-criterio-de-tasa.md).

Una corrida puede declarar `invalidaciones` por Caso (`motivo` y `fecha`) cuando
su medida quedó superada por un defecto conocido del grader —como el falso
positivo de `declara_fallo` del ticket 53 en
`validate-accessibility/checklist-sin-servidor`—. `tasa` ignora las cuentas, el
veredicto y el control de ese Caso en esa corrida, pero el dato original se
conserva en el fichero de versión para trazabilidad.

**Cierre de H1 (19/12/2026):** la primera versión real medida con
`deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214` que guarda cuentas es `43d7db…`
(pin `7d89a83`): `implement-component/eleccion-de-componente` da **11/12
(91,7%)**, Wilson 95% **64,6–98,5%**, 0 entregas que faltan y nivel **refinado**
en cuatro suites de `--n 3` (12 entregas); no procede cambio de skill ni de
check. La decisión, acotada al Caso medido, está en el ciclo
[`cierre-h1-eleccion-de-componente.md`](./.scratch/bucle-de-refinamiento/ciclos/cierre-h1-eleccion-de-componente.md).

## Reporte

Cada `npm run run` persiste la Ejecución en `reports/ejecuciones/<skill>/<caso>/<n>.json`
(N Ejecuciones del mismo Caso quedan numeradas). `npm run report` las agrega por
Skill y Caso y escribe:

- `reports/scorecard.json` — la **fuente de verdad** (lo que consume CI): el Pin
  testeado y, por Skill, el veredicto de cada Caso.
- `reports/scorecard.md` — el Scorecard legible: una tabla por Skill con casos,
  veredicto, Grades y qué Check falló.
- `reports/informe/<skill>/<caso>.md` — el informe por Caso (ver abajo).

El veredicto de un Caso aplica el **ADR-0007** y el **ADR-0014**: se descartan las
Ejecuciones que no alcanzaron el skill (`flujoAlcanzoSkill: false`) y también las
que alcanzaron y no entregaron Artefacto (`entrega: "sin-artefacto"`); basta con
que una de las que entregaron sea correcta. Si ninguna entregó, el Caso queda
**INDETERMINADO** (no es un suspenso): no hay nada que graduar. Son las mismas
Ejecuciones las que llenan el presupuesto de entregas: un Artefacto EXCELENTE
entregado **sin invocar el skill** es un hallazgo de trigger, no una entrega del
Caso, así que no cierra el presupuesto ni aprueba. El Scorecard separa además «no
entregó» de «entregó mal», cuenta intentos junto a entregas y declara el
`arbolHash` de los skills medidos. El Pin que declara sale de las **Ejecuciones**
(nunca de `pin.json` del momento); si el árbol mezcla corridas con Pins distintos,
declara **`mixto`** y lo avisa, en vez de re-etiquetar con el de la primera.

## Informe por Caso

Junto al Scorecard, `npm run suite` y `npm run report` escriben
`informe/<skill>/<caso>.md`: el documento con el que se decide **si el rojo es del
skill o del check**. Por cada Ejecución y cada Check, pone lado a lado:

- la **aserción** del Check (`Exige:` / `Tumba:`), sacada de su propio `assert`;
- la **línea del artefacto** que la tumba, con su número, o —si el Check falla por
  **ausencia**— la línea donde debería estar lo que exige. Es una **pista**, no un
  veredicto: se busca el valor que la aserción nombra, así que en un Check de
  tokens (`p-4`, un color no-token) señala las líneas que lo contienen, y puede
  señalar una que no sea la que rompe la regla; y
- la **sección del skill** de la que el Caso dice depender, citada **por su
  título** (nunca por número de línea) y con su texto.

El texto de la sección se lee **al escribir el informe**, del árbol de skills que
el Pin de las Ejecuciones identifica: el `vendor/` versionado en un Pin remoto, y
el `<checkout>/skills` de un Pin local. No es una foto del sandbox de la corrida:
si `vendor/` ha avanzado desde entonces, la sección citada es la de ahora, no la
que el SUT leyó. Para situarlo, el informe **no** repite el Pin ni el `arbolHash`:
siguen en el Scorecard de la misma corrida.

El informe **presenta, no adivina**: no emite veredicto de culpa del skill ni del
check. El Caso declara de qué sección depende cada Check en su `rubric.md`, bajo
el epígrafe `## Anclaje en desy-skills`:

```markdown
- variante-primaria: desy-styles-reference → «Componentes con `c-*` (bloques UI completos)»
```

Cuando el título no basta —la regla vive en un aviso sin epígrafe— el ancla
lleva un **motivo** tras un apartado, y el informe lo cita tal cual:

```markdown
- pide-permiso: desy-scaffold-project → «desy-scaffold-project» — el aviso anterior al primer epígrafe
```

`npm run verificar-casos` comprueba, contra `vendor/desy-skills/`, que ese título
existe en el `SKILL.md` del skill citado y —cuando el Caso carga— que el id existe
en el Caso. Es el árbol canónico a propósito: el ancla es una claim del repo y debe
valer contra lo versionado, no contra el checkout de turno. Un Check sin ancla (un
Guard que aporta el tipo de Caso, por ejemplo) se presenta diciendo que no declara
sección; una
Ejecución que no invocó ningún skill **no cita la sección** aunque el skill exista
en el árbol, y lo dice; un Check del Flujo dice por qué no hay línea que citar.

El guardarraíl exige que **cada** Check del Caso tenga su ancla; un Caso nuevo sin
anclar rompe el build. `PENDIENTES_DE_ANCLAR` (`src/guardarrail-casos.ts`) es la
lista de excepciones temporales y **hoy está vacía**: los trece Casos anteriores al
anclaje por Check se anclaron en el ticket 12. Se conserva porque `verificar-casos`
sigue enumerando lo que hubiera en ella y falla si nombra un Caso que no existe o
que ya está anclado: si alguien la usa, no puede quedarse desactualizada en silencio.


## Juez ayudante

`npm run juez -- --skill <skill> --case <caso>` es un comando **a demanda** que
lee la última Ejecución del Caso (o la que se pida con `--ejecucion <n>`), su
Artefacto, los Checks fallidos, la rúbrica y las secciones del skill que anclan
esos Checks, y pide a un modelo una nota de opinión. Por defecto lee
`reports/ejecuciones/<skill>/<caso>/` y escribe
`reports/juez/<skill>/<caso>.md`; `--reports <dir>` cambia la raíz de reportes.

La nota lleva en la cabecera el modelo fijado
(`Qwen/Qwen3-235B-A22B-Instruct-2507`), el skill/Caso, la ruta de la Ejecución y
la fecha, y un aviso de que es una opinión: **no** es un Grade, un veredicto ni
una puntuación numérica. Tiene exactamente tres secciones —«Lo que veo», «Lo que
me chirría» (con la línea citada) y «Lo que no puedo saber»— y siempre las
conserva, aunque el modelo no devuelva el JSON pedido.

El contexto que recibe el juez es amplio: la **petición** del Caso, la rúbrica,
**todos los Checks** (con su estado PASA/FALLA y su aserción), el Artefacto, las
secciones ancladas por los Checks relevantes, el **`SKILL.md` completo** de los
skills citados y, en un Caso-página, el **Gold-HTML**. El prompt le exige usar
ese contexto y no afirmar que le falta una definición que sí está en él.

Las secciones del skill ancladas por los Checks y el `SKILL.md` completo de los
skills citados se guardan en la propia Ejecución (`seccionesCitadas` y
`skillsCitados`) al medir, así que el juez los usa aunque el checkout local haya
desaparecido. Si la Ejecución es antigua y no los trae, lee el árbol del Pin
(`vendor/` o `<checkout>/skills`); para un Pin local cuyo checkout ya no está,
`--skills-local <ruta>` aporta el checkout y se exige que su `arbolHash` coincida
con el de la Ejecución (si no, error: otro árbol falsearía el juicio).

No escribe el Scorecard ni toca `reports/suite` ni `reports/ejecuciones`, no entra
en `suite` ni en `precommit` y no bloquea nada; sale con `0` salvo error de uso
(falta `--skill`/`--case`, opción sin valor, Ejecución inexistente…). Necesita una
clave de DeepInfra: la variable de entorno `DEEPINFRA_API_KEY` o la cuenta
conectada con `opencode auth login`.

Las notas de los jueces no son cambios por sí mismas: el skill manual
[`mesa-de-reports`](./.opencode/skills/mesa-de-reports/SKILL.md) las convierte en
una conversación de evidencia con acta en `.scratch/mesa-de-reports/sesiones/`
(ver [El bucle de refinamiento](#el-bucle-de-refinamiento)).

## Juez ayudante de visión

`npm run juez-visual` es un ayudante **a demanda** para un Caso-página: captura
la página generada de una Ejecución a la misma anchura que el Gold
(`gold.captura.json`), la compara con el Gold-imagen mediante el modelo fijado
`Qwen/Qwen3-VL-235B-A22B-Instruct` y escribe una nota de opinión en
`reports/juez/<skill>/<caso>-visual.md`, con la captura guardada junto a ella en
`reports/juez/<skill>/<caso>-visual/`.

```bash
npm run juez-visual -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif
npm run juez-visual -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --ejecucion 2
npm run juez-visual -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --reports reports/suite
```

- Lee la última Ejecución de `<reports>/ejecuciones/<skill>/<caso>/` (por índice
  numérico) o la que diga `--ejecucion <n>`; por defecto usa la raíz de reportes
  del repo (`reports`), como `juez`, y `--reports <dir>` la sobrescribe.
- La nota lleva cabecera con el modelo, la anchura de captura, las rutas de la
  captura, el Gold-imagen y la Ejecución, y un aviso de que no sustituye a los
  Checks de fidelidad estructural ni entra en el gate. Tiene tres secciones: «Lo
  que coincide», «Lo que difiere» (por región: cabecera, rejilla, card, pie) y
  «Lo que no puedo saber».
- **Sólo Caso-página**: un Caso-componente necesitaría un render que hoy no
  existe, y un Caso-decisión no produce página. Se rechazan antes de abrir el
  navegador o llamar al modelo.
- No puntúa, no escribe el Scorecard, no toca `reports/suite` ni
  `reports/ejecuciones`, y no entra en `suite` ni en `precommit`. Complementa a
  los Checks de fidelidad estructural; no los sustituye. El humano sigue
  decidiendo.
- Necesita la clave de DeepInfra (`DEEPINFRA_API_KEY` o la cuenta conectada con
  `opencode auth login`), `agent-browser` y el scaffold cacheado
  (`scripts/preparar-scaffold.*`) para la captura. Antes de capturar prepara una
  página renderizable: copia el starter (sin `node_modules`, `dist` ni `.git`),
  enlaza su `node_modules`, escribe el HTML del Artefacto en
  `src/juez-visual-pagina.html` y lo compila con el build del starter, de modo que
  la captura usa el CSS y las fuentes cargadas. El HTML original del Artefacto se
  conserva en `reports/juez/<skill>/<caso>-visual/artefacto.html` para
  trazabilidad. `npm run verificar-juez-visual` prueba el adaptador real de
  captura fuera de la suite.
- En H3 sólo se compara la anchura única del manifiesto del Gold; mobile y
  desktop (varias anchuras por Caso) queda fuera hasta que exista un Gold
  multi-viewport.

H3 se cerró el 20/12/2026 con los dos jueces y la mesa de reports; lo que queda
fuera de ese cierre (`fallo real → Caso`, nightly y comparación multi-viewport)
está en el [ticket de cierre de
H3](./.scratch/evolucion-harness/issues/16-cierre-h3.md).

## Pin

El commit de `desy-skills` bajo test se registra en [`pin.json`](./pin.json) y se copia a `vendor/desy-skills/`. Cada reporte declara el Pin testeado, pero su identidad real es el `arbolHash` de lo que se copió al sandbox: el commit no verifica que `vendor/` coincida con él.

`npm run suite` se niega a medir un `vendor/desy-skills/` con cambios sin commitear. Para iterar sobre un skill sin tocar el vendor, `--skills-local <ruta>` mide un checkout propio y lo declara como `local (sin commit)` (ver «Medir un checkout local» y el ADR-0015).
