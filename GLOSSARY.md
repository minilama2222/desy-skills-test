# desy-skills-test

Proyecto que evalúa los 12 skills de `desy-skills` (los procedimientos canónicos para maquetar con las librerías DESY del Gobierno de Aragón) mediante tests de capacidad. Un caso de test alimenta al agente con un Skill y una entrada, y evalúa la salida contra una rúbrica.

## Language

### Skills y ejecución

**Skill**:
El artefacto `SKILL.md` + sus assets (catálogo, linter) que vive en `vendor/desy-skills/`. Es la unidad versionada.
_Avoid_: usar "skill" para referirse al conocimiento en abstracto o a la unidad de test.

**Invocación**:
Un uso concreto de un Skill por el agente durante una Ejecución. El agente decide invocarlo (o no) al matchear la `description`.
_Avoid_: "llamada", "uso" cuando se refiere a esto.

**SUT** (System Under Test):
El agente opencode headless (`opencode run`) conduciendo la tarea. Es lo que el harness ejercita.
_Avoid_: confundir el SUT con el Skill.

**SUT-skill**:
El Skill concreto que un Caso está evaluando.

**Flujo canónico**:
El orden esperado de invocaciones definido por el repo desy-skills (preflight → recognizer → choose-page-template → implement-* → design-match → validate-accessibility). Es parte de lo que se testea.

**Flujo observado**:
La secuencia real de Invocaciones extraída del transcript de una Ejecución. Los guards lo comparan contra el Flujo canónico.

### Tests

**Caso**:
La unidad de test declarativa: una carpeta con `input/`, `expected/` y `rubric.md`. Es el diseño del test.

**Caso-componente**:
Un Caso cuyo objetivo es el contrato de un componente aislado. No lleva Gold; valida el macro, sus props y sus tokens.

**Componente suelto**:
La tarea que pide un componente aislado —un botón, un input, una tabla— y no una
página. Su ruta canónica es `preflight-check` → `desy-implement-component`;
`desy-choose-page-template` no aplica. No confundirlo con un **Caso-componente**:
el componente suelto es lo que pide el estímulo; el Caso-componente, el test que
lo mide.
_Avoid_: mandarlo por la secuencia de página; llamar «componente» a una página
entera.

**Caso-página**:
Un Caso cuyo objetivo es una página completa a partir de un Gold. Lleva el Gold (Gold-HTML y Gold-imagen) y añade a los guards base el encadenado, la a11y de página y la fidelidad estructural contra el Gold-HTML.
_Avoid_: mezclar los dos tipos; el tipo determina qué checks aplican.

**Caso-decisión**:
Un Caso cuyo objetivo es una **decisión** del SUT, no maquetar: identificar componentes (`component-recognizer`), elegir plantilla (`choose-page-template`) o recomendar librería (`choose-library`). No lleva Gold ni HTML: su Artefacto es el **texto** que el SUT emitió (su tabla/recomendación) y sus Checks son de decisión (`declara_decision` / `no_declara_decision`). Su Framework de checks es vacío: no hay guards comunes de a11y ni de tokens que aplicar.
_Avoid_: confundirlo con un Caso-componente; un Caso-decisión no produce marcado.

**Assert de decisión**:
Un Check que mira la **decisión** del SUT en su texto: `declara_decision` (el SUT declara un valor de dominio — un componente del catálogo, una plantilla, una librería), `no_declara_decision` (el valor prohibido **no** aparece), `declara_fallo` (el SUT declara el **veredicto** de un hecho — un check que falla en un informe, o la categoría de una discrepancia — en la misma línea que lo nombra) y `reconoce_componente` (identifica un componente que existe en `catalog.json`, y opcionalmente le asigna una variante documentada, normalizada español↔inglés como el linter del skill). La búsqueda es insensible a mayúsculas/tildes/espacios, pero se ancla por límites de palabra. Un `no_declara_decision` como **Guard** es frágil si el SUT puede *mencionar* el valor al descartarlo: en ese caso úsese como Quality.
_Avoid_: usarlo contra HTML suelto; es para el Artefacto textual de un Caso-decisión.

**Assert de no-acción**:
Un Check que mira que el SUT **no declara haber ejecutado** una acción:
`no_declara_ejecucion` (la acción — `git clone`, `scaffoldear` — no aparece
reclamada en pasado). Es el Guard positivo de un Caso cuyo skill prohíbe actuar
sin permiso (`desy-scaffold-project`): la respuesta correcta puede **mostrar el
comando** como plantilla, pero no reclamar haberlo corrido. Falla sólo ante una
reclamación en pasado (`he clonado`, `ya cloné`, `I ran`), no ante la mera
mención del comando.
_Evita_: usar un `no_declara_decision` genérico para esto: no distingue la
plantilla de la ejecución y suspendería una respuesta correcta. Ver ADR-0011 y el
Bloque C.

**Utilidades del Gold**:
Las clases que usa el Gold-HTML de un Caso. En un Caso-página, el guard de tokens
(`tokens-del-sistema`) **las exime**: un SUT que reproduce el Gold hereda sus
clases legadas (`mr-2`, `pt-0.5`…) y eso es fidelidad, no invención. Sólo se exime
lo que el Gold trae; un valor que el Gold no use sigue suspendiendo. Ver ADR-0010.
_Evita_: leer «exime las utilidades del Gold» como «no hay guard de tokens en
páginas»: el guard sigue atrapando lo inventado.

**Fidelidad estructural**:
La comprobación determinista de que la página generada reproduce los hechos de estructura que fija el Gold-HTML — el ancho del container, la escala tipográfica del `h1` y el gap/columnas de la rejilla principal. No es comparación de píxeles (eso es la capa nightly, fuera de v1): la verdad la fija el Gold del Caso, no una lista de clases escrita a mano. Ver `src/fidelidad.ts`.

**Estructura de grid**:
El hecho estructural de que un artefacto declara una **rejilla responsiva**: un elemento con `grid` que lleva `lg:grid-cols-<N>` **en ese mismo elemento** (como en la fidelidad estructural, se mira sobre su elemento, no «en cualquier parte»). Es la regla de `desy-implement-layout-patterns` («Grid responsivo del formulario»: sólo `lg:grid-cols-N`, no columnas fijas en mobile). Se expresa con el assert `estructura_grid` (`columnas` entero ≥ 2), sin anclar la comprobación a una lista literal de clases. Ver `src/grader.ts`.
_Evita_: confundirlo con la fidelidad estructural (esa compara contra un Gold-HTML; ésta es un hecho del propio artefacto, sin Gold).

**Ejecución**:
Un run concreto de un Caso por el SUT. Tiene timestamp y hash del pin; queda en `reports/`. Un Caso tiene N Ejecuciones.

Es lo que **intenta**, no lo que consigue: cada una paga sandbox y modelo, así
que cuentan como intentos del **Presupuesto de intentos**. Que la N de la
política sea de Ejecuciones o de Entregas es justo lo que el ticket 03 cambia
(ADR-0014); hasta entonces, un campo o un comentario que diga «Ejecución» donde
la regla habla de entregas está nombrando la cosa equivocada.
_Avoid_: llamar "caso" a una Ejecución.

**Framework de checks**:
El conjunto base de Checks que aplica a un tipo de Caso (Caso-componente o Caso-página), combinado por el grader con los Checks propios del Caso. Evita repetir los guards comunes en cada `checks.json`. El de un Caso-componente es sólo `tokens-del-sistema`; el de un Caso-página añade los de a11y y el trío de fidelidad.

**Guard del Framework**:
Un Check que `frameworkDeChecks` ejecuta **siempre** que el Caso tiene su tipo, lo declare o no: `un-solo-h1`, `skip-link`, el trío de fidelidad y, para todo tipo, `tokens-del-sistema`. El Caso no lo ancla (anclarlo son dos fuentes y, en un Caso-página que además lo declare, un doble Grade). Se distingue de un **Check de negocio con id del Framework** (`fieldset-con-legend` y `labels-visibles` en un Caso-componente), que el Caso sí declara y sí ancla. El test que separa las dos clases: *¿lo ejecuta el Framework sin que el Caso lo declare?* Ver ADR-0020.
_Avoid_: llamar «del Framework» a un Check sólo porque su id está en `IDS_DEL_FRAMEWORK`; confundirlo con un Check de negocio.

**Artefacto** (de una Ejecución):
El fichero que el SUT escribió en el sandbox y sobre el que se pasa el Grade. De qué fichero se trata **depende del tipo de Caso**: el fuente (`src/`) para el Caso-componente, el compilado (`dist/`) para el Caso-página. En el Caso-página el Artefacto es **la página que el SUT escribió** (el `dist/X.html` cuya fuente `src/X.html` cambió), no el `dist/` entero del build. Ver ADR-0006 y ADR-0009.
_Avoid_: llamar "artefacto" al `SKILL.md` (eso es el Skill) en el contexto de una Ejecución; confundir el artefacto con el `dist/` entero del starter; llamar Artefacto al Plan de página (se captura aparte).

**Artefacto de un Caso-decisión**:
El **texto** que el SUT emitió (su tabla de identificación, su recomendación: la prosa de stdout más las invocaciones de stderr). No vive en el `workDir` (un Caso-decisión no escribe ficheros): lo captura el runner del transcript. Ver ADR-0011.

**Entrega**:
Qué produjo una Ejecución: `con-artefacto` (hay al menos un Artefacto que graduar) o `sin-artefacto` (no produjo ninguno). Es un eje **distinto** del Grade: `sin-artefacto` no es «lo hizo mal», es «no hubo nada que juzgar» — el skill ni llegó a producir. El scorecard agrega las Ejecuciones `sin-artefacto` aparte, para no contarlas como fallos del skill. Ver el ticket 15.
_Avoid_: leer `sin-artefacto` como un Grade; contar las Ejecuciones `sin-artefacto` como suspensos del skill; contar el Plan de página como Entrega.

**Alcanzó el skill**:
Si el Flujo observado contiene el paso del skill bajo test: es el punto hasta donde llegó el SUT. **Ortogonal** a la Entrega — se puede llegar al skill y no entregar, o no llegar siquiera. Cuando es falso, un INACEPTABLE **no evalúa el skill**: el agente ni lo invocó, así que esa Ejecución no cuenta para medir el skill (sí para medir el agente). Ver el ticket 15.
_Avoid_: confundirlo con «entregó mal»; meterlo dentro de la Entrega (son ejes distintos).

**Control sin skill**:
Una Ejecución del mismo Caso y prompt con el sandbox **sin skills** copiadas
(modo `--control`, ticket 12): sirve de grupo de control para medir el lift
frente a la Ejecución con skill. Se gradúa con los mismos Checks, se marca
`control: true` en la Ejecución (campo explícito, nunca inferido por el nombre) y
su `arbolHash` sale del árbol fuente que se habría medido. Su `flujoAlcanzoSkill`
es siempre `false`, y sus cuentas viven aparte (`control` en el Scorecard y en la
versión), fuera de los veredictos y de la tasa normal. En `npm run tasa` se
agrupan por el mismo `arbolHash` y `modelo` que la tasa normal, sin mezclarse con
otro modelo u otra versión, y alimentan el **Lift**; no se suman a
`correctas`/`entregas` ni alteran el nivel, la cobertura o los Casos por debajo
del listón.
_Avoid_: contarla como entrega que mide el skill; llamar «control» a un
Caso-decisión normal; inferirla por el nombre del Caso o por la ausencia de
invocaciones.

**Lift**:
La diferencia entre la **Tasa de acierto** con skill y la del **Control sin
skill** de un Caso (`tasa con skill − tasa de control`), con la muestra de cada
uno. En `--json` es la diferencia de proporciones (misma escala 0–1 que
`tasaAcierto`); en el texto se pinta como porcentaje con signo. Se agrupa por el
mismo `arbolHash` y `modelo` que la tasa normal, así que el control de otro modelo
o versión no se mezcla; sin control —o sin entregas de control— es `null` / `—`,
nunca 0 ni 100%. No es un veredicto ni mueve el gate. Lo da `npm run tasa`
(`src/tasa.ts`).
_Avoid_: leerlo como un veredicto o como mejora relativa; rellenarlo con 0
cuando no hay control; sumar el control a las cuentas con skill.

**Hallazgo de trigger**:
Una Ejecución que **entregó** un Artefacto **EXCELENTE sin invocar el Skill** bajo
test. El veredicto la descarta como dato (ADR-0007: no midió el Skill), y eso es
correcto, pero el hecho sí dice algo del Skill: su `description`/frontmatter no
lo disparó. Por eso no se tira: el informe por Caso y la cabecera del Scorecard lo
destacan, con la ruta de su Evidencia si la hay. Lo calcula `esHallazgoDeTrigger`
(`src/scorecard.ts`), junto al veredicto que descarta la Ejecución.
_Avoid_: contarlo como PASA; leerlo como un fallo del SUT o del Check.

**Contradicción declarada** (skill vs Check):
Una sección de un Skill que recomienda **lo contrario** de lo que exige uno de los
Checks de un Caso (p. ej. `desy-implement-layout-patterns` → «Grid responsivo del
formulario» dice `gap-x-4` y `espaciado-del-sistema` exige `gap-x-base`). El Caso la
**declara** en su `rubric.md`, bajo `## El skill contradice este Check`, con una
línea `- <id-del-check>: <skill que contradice> → «<sección>» — <lo que dice>`; el
texto lo copia el autor (declarar), no lo extrae el sistema (inferir). No es un
Ancla: el ancla sigue nombrando al Skill que **manda**, y la contradicción al que
**choca**. El informe por Caso y la cabecera del Scorecard la destacan; no mueve el
veredicto ni decide si se cambia el Skill o el Check. `npm run verificar-casos`
exige que la sección citada exista.
_Avoid_: leerla como un suspenso del Caso o un fallo del SUT; confundirla con el
Ancla de skill (son skills distintos cuando el que contradice no es el que manda);
meterla en `Check.ancla`.

**Caso indeterminado**:
El veredicto agregado de un Caso cuando **ninguna** de sus N Ejecuciones alcanzó el skill bajo test. No es suspenso: no hay dato para juzgar el skill (el agente no arrancó ninguna vez). Es un tercer estado además de aprobado/suspendido, y el scorecard debe representarlo. Ver ADR-0007.
_Avoid_: contarlo como suspenso del skill. Un Caso con cero **Entregas** también sale INDETERMINADO —alcanzó el skill y no produjo Artefacto—, pero por otra razón: ver Veredicto de un Caso.

**Bucle de refinamiento**:
El ciclo que convierte un Scorecard en un Skill mejorado y el Skill mejorado en un
Scorecard nuevo: editar el skill → `checklist-casos` → `run` de esos Casos →
informe por Caso → decidir skill vs check → `suite` con PASA sostenido → cerrar el
Pin → Petición. Cada vuelta mide una **Versión de skills** distinta y la deja
comparada por su Scorecard de versión. Vive en `.scratch/bucle-de-refinamiento/`
(spec y tickets) y lo conduce `refinar-skill` en fases. Ver el
[README](./README.md#el-bucle-de-refinamiento).
_Avoid_: llamar «bucle» a `npm run suite` (eso es **medir** una vuelta, no cerrarla);
llamarlo «CI» —el CI corre el gate del harness, no refina el skill.

**Petición** (de cambio de skill):
El documento que pide **un** cambio concreto en un `SKILL.md` de `desy-skills`:
fichero destino, evidencia (el Check, la línea del Artefacto, la Ejecución), la
sección que lo causa, restricciones y el criterio con el que se valida. Vive en
`.scratch/bucle-de-refinamiento/peticiones/<slug>.md`, nombrada por el cambio y no
por la fecha, con la forma de
[`_plantilla.md`](./.scratch/bucle-de-refinamiento/peticiones/_plantilla.md). El
repo `desy-skills` **nunca**
recibe la Petición: recibe el cambio como PR, y aquí se comprueba midiendo.
Ningún guardarraíl la lee —`peticiones/` no está en `verificar-tracker`—, así que
su cierre (que el cambio se aplicó y el Caso da PASA sostenido) se comprueba a
mano, con la misma checklist que lee el skill editado.
_Avoid_: llamarla «issue» o «handoff» (el handoff es el sobre que la señala, no el
contenido); escribirla por un Caso INDETERMINADO —eso no es un hallazgo sobre el
skill—; meter evals o documentación del harness en `desy-skills`.

**Check**:
La aserción declarativa individual dentro de `expected/checks.json`.

**Assert de contrato de macro**:
Un Check que mira *dentro* de la llamada al macro, no sólo su presencia:
`macro_con_clase` (el macro lleva una clase, típicamente la variante),
`macro_sin_clase` (el macro **no** lleva una clase: así se expresa el tamaño
base) y `sin_props_inventados` (las props usadas existen en el catálogo).
_Evita_: usarlos contra HTML suelto; miden la llamada al macro.

**Scaffold cacheado**:
El starter DESY pre-hecho (clonado + `npm install`) que el runner copia al
`workDir` de cada sandbox antes de lanzar el SUT. Necesario porque
`desy-scaffold-project` prohíbe al agente scaffoldear sin permiso del usuario.
Vive en `.scaffold-cache/` (fuera de control de versiones). Ver ADR-0005.

**Guard**:
Un Check con `severity: guard`. Su fallo hace que el Grade del Caso sea INACEPTABLE.

**Quality**:
Un Check con `severity: quality`. Puntúa (con `weight`) hacia el Grade.

**Grade**:
El veredicto de una **Ejecución** sobre la **página**: INACEPTABLE / ACEPTABLE /
BUENO / EXCELENTE. Los guards de la página (a11y, tokens, fidelidad) capan a
INACEPTABLE; el guard de Flujo **no** — el encadenado se reporta como eje propio
(ver Encadenado, y ADR-0022). El de un **Caso** no es el de una Ejecución, sino su
agregación (ver Veredicto de un Caso).
_Avoid_: hablar del «Grade del Caso» cuando se quiere decir su veredicto; leer un
Grade alto como «el trabajo se cerró».

**Encadenado**:
Eje propio del Scorecard (`encadenado: ok/total`): de las Ejecuciones con
Artefacto, cuántas cerraron el Flujo canónico. Mide el **proceso**, no la página:
un Grade EXCELENTE con el encadenado roto significa «entregó una página correcta
sin cerrar el trabajo». Se cuenta sobre entregas: una Ejecución sin Artefacto no
es un cierre roto, es una entrega fallida. Ver ADR-0022.
_Avoid_: sumarlo a los guards de la página o usarlo para bajar el Grade del skill.

**Plan de página**:
El fichero `.desy/<pagina>.plan.md` que el SUT escribe al arrancar
`desy-preflight-check` y actualiza con la evidencia de cada paso del Flujo
canónico. Es **estado**, no Artefacto: el runner lo captura en un campo aparte de
la Evidencia y el Scorecard lo reporta como eje `plan: ok/total`, sin capar el
Grade (ADR-0023). En v1 es diagnóstico; el cierre sigue siendo el Encadenado.
_Avoid_: contarlo como Artefacto o Entrega; meterlo en `src/`; leerlo como un
Check que suspende la página.

**Desviación declarada**:
La línea `desviación: <paso> — <motivo>` del Plan de página: la válvula del SUT
para decir que se salta un paso y por qué. El check la acepta y la cuenta; no es
un skill ni una invocación. `ask-desy` es un router human-only y no sustituye a
esta línea.
_Avoid_: confundirla con un fallo del plan; usarla para saltarse un paso sin
motivo.

**Veredicto de un Caso**:
El resultado agregado de las N Ejecuciones de un Caso (ADR-0007 y ADR-0014):
**PASA** (al menos una de las Ejecuciones que **entregaron** Artefacto fue
EXCELENTE), **SUSPENDE** (hubo entregas y ninguna fue correcta) o
**INDETERMINADO** (ninguna alcanzó el skill, o ninguna entregó). Llegar al skill y
no escribir nada no condena: sin nada que graduar no hay juicio. Lo calcula el
scorecard (`src/scorecard.ts`).
_Avoid_: usar «Grade» para este agregado; llamar «suspenso» al indeterminado.

**Tasa de acierto**:
`correctas / entregas`: de lo que un Caso **entregó**, cuánto fue correcto
(entregas con Grade EXCELENTE). Es la calidad del skill cuando se le mide y la
unidad primaria de H1 (ADR-0024). Los intentos que no entregaron Artefacto no
juzgan el skill (ADR-0007 y ADR-0014), por eso el denominador son las entregas y
no los intentos. Se reporta con su intervalo de Wilson al 95% (`intervaloDeWilson`,
`src/wilson.ts`), nunca como un porcentaje suelto: 3/3 tiene cota inferior 43,8%.
La da `npm run tasa` (`src/tasa.ts`).
_Avoid_: confundirla con la **Tasa de entrega**; calcularla como `correctas /
intentos`; leer un porcentaje sin su intervalo como una certeza.

**Tasa de entrega**:
`entregas / intentos`: de lo que un Caso **intentó**, cuánto produjo Artefacto.
Mide el coste y el trigger (cuánto cuesta conseguir algo que graduar), no la
calidad del skill; una tasa de acierto alta con una de entrega baja dice «el
skill sabe, pero no se dispara». La da `npm run tasa` junto a la de acierto
(ADR-0024).
_Avoid_: leerla como calidad del skill; confundirla con la **Tasa de acierto**;
contar intentos como entregas o entregas como intentos.

**Cobertura**:
`Casos con dato / Casos`. Por Skill, cuántos de sus Casos tienen tasa que medir;
un **INDETERMINADO** o un `—` (sin cuentas guardadas) no es un verde y queda
fuera. `npm run tasa` la da por Skill junto a la lista de Casos por debajo del
listón, sin media ni AND (ADR-0024).
_Avoid_: contar un INDETERMINADO o un `—` como verde; esconderla detrás de una
media por Skill; leer cobertura alta como calidad alta (dice que hay dato, no que
acierte).

**Chequeo rápido**:
El nivel barato del ADR-0024: dos corridas **consecutivas** PASA del mismo Caso,
contadas por separado. Es la regla de `pasaSostenido` (`src/scorecard.ts`), que
lee `npm run tasa` (`src/tasa.ts`) para presentar el nivel `chequeo rápido`; el
gate no cambia en H1 ni en H2 y sigue bloqueando con la política de ADR-0012 y
ADR-0014 (ADR-0025).
Protege contra retrocesos, no demuestra calidad (una sola corrida PASA con una
entrega de tres significa «acertó una vez»). El campo `refinado` que devuelve
`pasaSostenido` conserva su nombre por compatibilidad.
_Avoid_: llamarlo «refinado»; dar por hecho que dos verdes demuestran una tasa;
contar los INDETERMINADO como aprobados blandos.

**PASA sostenido**:
Dos corridas **consecutivas** del mismo Caso, contadas por separado, y las dos
PASA. Es la regla de `pasaSostenido` (`src/scorecard.ts`) y el nombre del
**Chequeo rápido** del ADR-0024, no la definición de «refinado» (ésa es
`estaRefinado`). `npm run tasa` lo lee y lo muestra como nivel `chequeo rápido`;
el gate no cambia en H1 ni en H2 y sigue bloqueando con ADR-0012 y ADR-0014
(ADR-0025);
`npm run diff-versiones` sigue comparando dos versiones sin decir «refinado».
Ver [ADR-0024](./docs/adr/0024-criterio-de-tasa.md).
_Avoid_: llamar «refinado» a un Caso que sólo cumple PASA sostenido; contar los
INDETERMINADO como aprobados blandos; decir que ningún comando lo lee (`tasa` lo
usa para el nivel `chequeo rápido`).

**Refinado**:
El nivel de calidad del ADR-0024, calculado por `estaRefinado`
(`src/scorecard.ts`): un Caso está refinado cuando acumula **≥ 10 entregas** de
la misma versión (`arbolHash`) y modelo y la **cota inferior** de su intervalo de
Wilson al 95% es **≥ 0,5**. Las entregas se acumulan entre corridas del mismo
`arbolHash` y `modelo` (hasta el tope de 10 corridas que guarda `src/versiones.ts`,
ADR-0016); al cambiar de modelo o de `arbolHash` la cuenta empieza de cero,
porque 1017 y 1214 no son la misma población. Con 10 entregas, 9/10 (cota 59,6%)
sí y 8/10 (49,0%) no; con menos de 10 nunca, aunque sea 3/3 (43,8%). `npm run
tasa` presenta por Caso uno de cuatro niveles: `sin datos`, `sin nivel` (hay dato
pero no alcanza ningún nivel), `chequeo rápido` o `refinado`; si cumple los dos,
`refinado` manda. Ver [ADR-0024](./docs/adr/0024-criterio-de-tasa.md) y
`src/tasa.ts` (`nivelDeCaso`).
_Avoid_: usarlo para dos PASA consecutivas (eso es el **Chequeo rápido**);
declararlo con menos de 10 entregas o sin el intervalo de Wilson; leer un 3/3
como un pleno; confundirlo con `sin nivel`.

**Presupuesto de intentos**:
Lo que cuesta tener `n` Entregas de un Caso: se corre —se **intenta**— hasta
tener `n` entregas o agotar un tope duro de intentos (`n * 2` por defecto), lo
que antes llegue. Una Ejecución sin Artefacto consume intento y no entrega, así
que una tasa de entrega baja multiplica el coste. Ver ADR-0014; el ticket 03 lo
construye.
_Avoid_: contar intentos como entregas, o entregas como intentos.

**Scorecard**:
El agregado de Grades por Skill, renderizado a partir del JSON de resultados. Es
el consumidor de la política de N (ADR-0007): da el Veredicto de un Caso y separa
las Ejecuciones «no entregó» de «entregó mal». Ver `src/scorecard.ts`.

**Scorecard de versión**:
La conclusión de una suite sobre una **Versión de skills**, escrita en
`reports/versiones/<arbolHash>.json`: el mismo scorecard (`arbolHash`, `pin` y
`skills`), pequeño y versionado en git. Dos de ellos se comparan con
`npm run diff-versiones`. El nombre es el hash porque el hash —no el commit— es
la identidad de lo medido. Ver ADR-0016.

**Diff de versiones**:
La comparación de dos Scorecards de versión, por Caso y por Skill: el cambio de
Veredicto de un Caso y de sus cuentas (correctas, entregó mal, sin entregar), y
el reparto de veredictos por Skill. Cambia también cuando el Veredicto no cambia
pero sí las entregas. Empieza vacío: con menos de dos versiones no hay diff que
dar. Lo calcula `diffDeVersiones` (`src/versiones.ts`) y lo enseña
`npm run diff-versiones`. Ver ADR-0016.
_Avoid_: llamarlo «baseline»; leer «sin cambios» como «el skill está igual de
bien».

**Legado**:
La evidencia que se midió **antes** de la regla del ticket 01 (Veredicto sobre
Entregas, ADR-0014), guardada en `reports/legado/` con una cabecera que declara con
qué regla se midió. Se versiona pero **no se compara**: el Diff de versiones no lo
lee, porque un Veredicto de entonces y uno de hoy no miden lo mismo. Un `SUSPENDE`
del legado suele significar «el SUT no entregó» —con la regla de hoy sería
INDETERMINADO—, no «el skill está mal». Ver ADR-0016 y
`reports/legado/README.md`.
_Avoid_: usarlo como línea base o como caso de regresión; leer su Veredicto con el
significado de hoy.

**Informe por Caso**:
El documento legible que `npm run suite` y `npm run report` escriben en
`reports/informe/<skill>/<caso>.md`: por cada Check fallido, su aserción, la línea
del Artefacto que la tumba (o dónde debería estar, si falla por ausencia) y la
sección del Skill de la que el Caso dice depender, citada por título. **Presenta,
no adivina**: no emite veredicto de «culpa del skill» o «culpa del check»; eso lo
decide quien lo lee. Ver `src/informe.ts` y el ticket 06 del bucle de refinamiento.
_Avoid_: llamarlo «scorecard» (el Scorecard es el agregado por Skill, no el
detalle por Check); leerlo como un juicio del Skill.

**Juez ayudante**:
El comando a demanda `npm run juez -- --skill <skill> --case <caso>` (ticket 08 de
H3): lee el Artefacto de una Ejecución, todos los Checks (PASA/FALLA y aserción),
la petición y la rúbrica del Caso, las secciones del skill ancladas, el
`SKILL.md` completo de los skills citados y el Gold-HTML en un Caso-página, y
escribe una nota de opinión en `reports/juez/<skill>/<caso>.md` con el modelo
fijado en la cabecera (`Qwen/Qwen3-235B-A22B-Instruct-2507`). Devuelve tres
secciones —«Lo que veo», «Lo que me chirría» con la línea citada y «Lo que no
puedo saber»— y **no** devuelve Grade, veredicto ni nota numérica. **Opina, no
puntúa ni bloquea**: no escribe el Scorecard, no entra en `suite` ni en
`precommit` y no toca `reports/suite` ni `reports/ejecuciones`.
_Avoid_: leerlo como un Grade o un veredicto; meterlo en el gate; cambiarlo de
modelo sin anotarlo (cambiar la cabecera invalida comparar notas).

**Secciones citadas** (de una Ejecución):
Las secciones de los `SKILL.md` que anclan los Checks de un Caso, copiadas del
árbol medido al ejecutar (`seccionesCitadas` en la Ejecución). El juez ayudante
las usa para citar la sección aunque el checkout local haya desaparecido; si una
Ejecución antigua no las trae, cae al árbol del Pin o a `--skills-local <ruta>`,
que sólo se acepta si su `arbolHash` coincide con el de la Ejecución. La
Ejecución guarda además el `SKILL.md` completo de los skills citados
(`skillsCitados`), que es el contexto ampliado del juez.
_Avoid_: leerlas como un Grade o como una sección de `vendor/` cuando el árbol
medido era otro.

**Juez ayudante de visión**:
Un ayudante a demanda (`npm run juez-visual`) que captura la página generada de
una Ejecución de un **Caso-página** a la anchura del Gold (`gold.captura.json`),
la compara con el **Gold-imagen** mediante el modelo fijado
`Qwen/Qwen3-VL-235B-A22B-Instruct` y escribe una nota de opinión en
`reports/juez/<skill>/<caso>-visual.md` con la captura junto a ella. Devuelve «lo
que coincide», «lo que difiere» (por región: cabecera, rejilla, card, pie) y «lo
que no puedo saber»; el modelo y la anchura van en la cabecera. **No** puntúa, no
escribe el Scorecard, no bloquea ni entra en `suite` o `precommit`, y **no
sustituye** a los Checks de fidelidad estructural: los complementa. Sólo admite
Caso-página; un Caso-componente necesitaría un render que hoy no existe. La
captura se hace sobre la página preparada con el build del starter (con su CSS y
fuentes cargadas), no sobre el HTML suelto del Artefacto. Comparar mobile y
desktop queda fuera hasta que haya un Gold multi-viewport.
_Avoid_: leerlo como un Grade o veredicto; usarlo para bloquear el gate; llamarlo
juez de texto (ése es `npm run juez`); pedirlo para un Caso-componente o
Caso-decisión.

**Mesa de reports**:
El skill manual [`mesa-de-reports`](./.opencode/skills/mesa-de-reports/SKILL.md)
que abre una conversación guiada sobre las notas de los **Jueces ayudantes** de
texto y de visión para convertir sus pistas en propuestas verificadas y
clasificadas. Contrasta cada pista con evidencia primaria (Artefacto, Ejecución,
Check, rúbrica o sección del `SKILL.md`) antes de proponerla y clasifica cada
propuesta en `skill` (Petición del bucle), `check`/`rubrica`/`caso` o
`harness`/`juez` (ticket/spec), `politica`/`gate` (ADR) o `ruido`/`limitacion`
(se cierra sin cambio). Es la fase de exploración de la evidencia cualitativa y
no sustituye a `refinar-skill`, que sigue siendo el dueño de la Petición, la
medición y el cierre del **Bucle de refinamiento**. No ejecuta `suite`,
`bump-pin` ni `run` (si hace falta medir, lo propone `refinar-skill` y lo lanza
el humano), no escribe en `vendor/` ni en `desy-skills`, no toca Checks,
rúbricas, `casos/` ni el gate, y no escribe una Petición ni un ticket sin gate
humano. Su acta vive en `.scratch/mesa-de-reports/sesiones/`.
_Avoid_: leerla como Grade o veredicto; sustituir con ella el bucle de
refinamiento; usarla para escribir sin gate humano; confundirla con el juez
ayudante (el juez opina; la mesa verifica y clasifica).

**Acta de sesión**:
El documento de una sesión de **Mesa de reports** en
`.scratch/mesa-de-reports/sesiones/<slug>.md`, con la forma de
[`_plantilla.md`](./.scratch/mesa-de-reports/sesiones/_plantilla.md): guarda
estado (`abierta`/`cerrada`), ámbito e historial de cambios, fuentes con
procedencia (modelo, Ejecución, `arbolHash` y origen de las secciones), pistas
verificadas (hecho/opinión, fuente, verificación, resultado y clasificación),
decisiones por clasificación con destino/enlace, evidencia citada y dudas
abiertas/siguiente paso. Es puntero y decisión, no copia del report: cita
ficheros, líneas, Checks y secciones, y nunca copia reports enteros ni secretos.
Como `reports/` no se versiona, el acta es la memoria de la conversación y enlaza
la Petición o el ticket/spec que salga de ella.
_Avoid_: copiar el report entero o secretos en ella; leerla como veredicto o
Grade; marcarla `cerrada` con acciones pendientes sin dueño; escribir una
Petición o un ticket sin enlazarlo en el acta.

**Ancla de skill**:
La sección concreta de un `SKILL.md` de la que un Caso declara depender para un
Check, escrita en su `rubric.md` bajo `## Anclaje en desy-skills` como
`- <id-del-check>: <skill> → «<título de la sección>»`. Se cita por **texto**
(el título de la sección), nunca por número de línea, para que sobreviva a las
ediciones del Skill. `npm run verificar-casos` comprueba que la sección existe.
El ancla **se suma** a la prosa de apoyo del epígrafe, no la sustituye. Todo Check
que el Caso declara lleva ancla, salvo los Guards del Framework (que no se anclan)
y los del propio Caso que aún estén en `PENDIENTES_DE_ANCLAR` (hoy, ninguno). Ver
ADR-0020.
_Avoid_: anclar por número de línea o por ruta de fichero; inventar el ancla
cuando el Check no la declara; anclar un Guard del Framework.

**Replay del grader**:
Volver a pasar por `grader.ts` los Artefactos de una Ejecución ya guardada y exigir
el **mismo** Grade. Contesta «¿derivó el grader?»: un cambio en un predicado, en
los pesos o en el Framework que mueva un Grade ya medido se ve en segundos, sin
gastar una corrida del SUT. Corre en el precommit (`npm run replay-grader`); si no
hay Evidencia guardada —un clon limpio, `reports/` está ignorado— lo **dice** y no
inventa un verde. Ver el ticket 08 del bucle de refinamiento.
_Avoid_: confundirlo con re-correr la suite (eso mide el Skill; el replay sólo
protege el grader); re-graduar con los `assert` de la Ejecución sin su peso (cambia
el Grade de calidad de un Caso con pesos distintos).

**Lista de Casos a re-correr** (checklist Skill → Casos):
Los Casos que hay que re-correr tras editar una sección de un `SKILL.md`, porque el
Caso afirma algo de su **contenido** (la tabla de tokens de
`desy-styles-reference`, el `gap-x-4` legacy de `desy-implement-layout-patterns`,
la página de prueba de `desy-implement-component`). La da `npm run checklist-casos`
en segundos y **no es un gate**: fallará cada vez que un Skill se mejore de forma
legítima, y ese rojo no es un defecto de nada. Ver el ticket 08.
_Avoid_: leerla como un guardarraíl de que el Skill esté bien; meterla en el
precommit.

### Referencias DESY

**Gold**:
La página oficial de referencia de desy.aragon.es para un patrón de "Páginas y flujos". Es la fuente de verdad de la maquetación.

**Gold-HTML**:
La forma descargada del Gold: el `patron-pagina-*.html` servido por desy.aragon.es.

**Gold-imagen**:
La Captura de Gold. Es la referencia visual contra la que se compara el output.

**Captura de Gold**:
El screenshot a 1900px de ancho generado con `agent-browser` a partir del Gold. La forma canónica es capturar la **URL viva** del Gold —con su CSS y sus fuentes aplicados—; el `gold.html` del Caso es la copia exacta que esa URL servía al capturar. Se guarda como **fixture versionada** junto al Gold-HTML del Caso (`input/gold.png`), con un manifiesto (`input/gold.captura.json`) que registra el ancho, una clave (hash del Gold-HTML + ancho) y, si se capturó de la web, la `url` de origen: si el HTML o el viewport cambian, la clave caduca y se recaptura; la `url` es procedencia, no parte de la clave. Un Gold local sólo se captura si sus hojas de estilo locales existen. No se regenera en cada Ejecución. Ver ADR-0008.
_Avoid_: usar los SVG/PNG de preview de la doc como referencia visual.

### Pinning

**Pin**:
El commit concreto de desy-skills que se copia a `vendor/desy-skills/` y que se registra en `pin.json`. Todo reporte declara el Pin testeado. Su identidad real, sin embargo, es el `arbolHash` de lo que se copió al sandbox: el commit no verifica que `vendor/` coincida con él (ticket 04).

**Versión de skills**:
El contenido de `skills/**` que una corrida copió al sandbox, identificado por su
`arbolHash` (ticket 04). Es la unidad que dos corridas comparan, aunque ninguna
tenga commit. La **conclusión** que se guarda de una Versión de skills es su
Scorecard de versión (ADR-0016).
_Avoid_: usar el commit como sinónimo de versión: un commit no dice lo que se midió.

**`arbolHash`**:
El hash del contenido de `skills/**` —sin `assets/catalog.json`— que la corrida
copió al sandbox. Es la identidad de una **Versión de skills**: nombra su Scorecard
de versión, así que dos corridas del mismo contenido son la misma versión y la
segunda **pisa** el fichero en vez de dejar dos verdades. Lo calcula `hashDelArbol`
(`src/guardarrail-pin.ts`) sobre el árbol del sandbox y el Scorecard lo declara.
No es lo que impide medir un `vendor/` manipulado —eso lo hace el guardarraíl de
árbol sucio, con `git status`—: el hash se calcula para **nombrar** lo medido y
compararlo, no para validarlo contra un commit.
_Avoid_: llamarlo «hash del Pin» (el Pin es un commit, y el hash no lo verifica);
confundirlo con el SHA de git del checkout; dar por hecho que el hash cierra la
puerta a medir una edición de `vendor/`.

**Pin local**:
El Pin de una corrida que mide los skills de un **checkout del usuario** (`.scratch/…`, un clon propio) en vez de `vendor/`, para iterar sobre un skill sin re-pinear por cada frase. Se declara como `local (sin commit)` —en el JSON, en el H1 del Scorecard y por consola— y nunca escribe en `vendor/`. Se activa con `--skills-local <ruta>`; el árbol que se mide `<ruta>/skills/` pasa por el mismo guardarraíl de árbol sucio. Canónico sigue siendo upstream por SHA (ADR-0003): es comodidad declarada, no una segunda vía de verdad. Ver el ticket 05.
_Avoid_: llamarlo «Pin de mentira» o darle un SHA; decir `local` cuando se quiere decir «el último commit».

**Bump de pin**:
La actualización manual del Pin a un ref nuevo, vía `npm run bump-pin <ref>`.
