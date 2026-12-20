# Spec: evolución del harness — de veredicto a medida

Status: ready-for-agent

## Problem Statement

El harness ya mide una corrida: Caso, Checks, Grade, Scorecard, Evidencia, Pin y
`arbolHash`. Lo que no sabe es **cuánto sabe**. Cinco huecos, medidos en el repo:

1. **El veredicto es binario y «basta una de tres»** (ADR-0007 y ADR-0014). Un
   Caso que acierta 1 de 3 entregas y otro que acierta 3 de 3 salen los dos PASA.
   La diferencia no se puede leer en ningún sitio.
2. **El fichero de versión guarda el veredicto de cada corrida, no sus cuentas**
   (ticket 41). Dos suites del mismo `arbolHash` no se pueden sumar para
   reconstruir una tasa: `corridas` sólo tiene `veredictos`.
3. **`pasaSostenido` existe pero nadie lo lee.** `src/scorecard.ts` lo calcula y
   ningún comando lo usa; el cierre del bucle se aplica a mano.
4. **El trigger se detecta a posteriori.** El hallazgo de trigger dice «entregó
   bien sin invocar el skill», pero no hay un set de prompts que deban y no
   deban dispararlo.
5. **El gate mezcla capacidad y regresión.** No distingue «esto tiene que estar
   cerca del 100%» de «esto es un monte que escalar».

Y un cambio inmediato: el SUT pasa de `DeepSeek-V4.1-Flash-1017` a
`DeepSeek-V4.1-Flash-1214`. Todo lo medido con 1017 deja de ser comparable.

## Solution

Tres horizontes. **H1 se compromete**; H2 y H3 quedan con criterio de entrada,
no con fechas.

- **H1 — la deuda estadística.** El historial guarda cuentas; `npm run tasa` da
  tasa, intervalo de Wilson y entregas que faltan; el ADR-0024 fija dos niveles
  (chequeo rápido y refinado) y `pasaSostenido` queda como el nivel barato. El
  gate **no** cambia.
- **H2 — los ejes que faltan.** Set de trigger (debe/no debe disparar), control
  sin skill (lift) y salud de los checks (siempre-pasa / siempre-falla). Entra
  cuando H1 esté cerrado y haya una versión con ≥10 entregas acumuladas.
  **Cumplido el 19/12/2026:** la versión `43d7db…` (pin `7d89a83`, modelo 1214)
  tiene 19 Casos con dato y 69 entregas acumuladas (57 de la suite completa);
  H2 se reparte en los tickets 10–15.
- **H3 — el bucle de trabajo.** Tier rápido (≤5 min), pipeline fallo real →
  Caso, nightly acotado y **jueces ayudantes** de texto y de visión (leen y
  opinan; no puntúan, no entran en el gate). Entra cuando H2 esté cerrado; sus
  primeros tickets son el 08 (texto) y el 09 (visión). **Abierto el 19/12/2026:**
  el mantenedor aprueba H3 y sus dos primeros tickets, el 08 y el 09.
  **Cerrado el 20/12/2026** con los jueces ayudantes y `mesa-de-reports`; quedan
  fuera de este cierre el pipeline de `fallo real → Caso`, el nightly acotado
  (ticket 14 de `desy-skills-test-harness`, aún pendiente) y la comparación
  visual multi-viewport.

Fuera del plan: **matriz de modelos**. No hay presupuesto ni tiempo; un solo SUT
y un solo modelo. El **juez LLM como tercera capa** también queda fuera: no
puntúa ni entra en el gate. Lo que sí queda anotado es un **juez ayudante** en
H3: lee un artefacto y opina, pero no gradúa ni decide.

## Las decisiones del grill (18/12/2026)

| # | Decisión |
|---|---|
| 1 | Roadmap de tres horizontes; sólo H1 se compromete. |
| 2 | El gate no crece; lo nuevo vive fuera (nightly ≤2× suite, tier rápido ≤5 min, trigger mensual). |
| 3 | La **tasa de acierto** es la unidad; el Veredicto se deriva. |
| 4 | Entregable: spec + tickets + ADR-0024. |
| 5 | Éxito de H1: cuentas guardadas, `tasa` con intervalo, ADR firmado y **una decisión real** tomada con la tasa. |
| 6 | Dos niveles: chequeo rápido = 3/3 en dos corridas; refinado = Wilson 95% ≥ 0,5 con ≥10 entregas. |
| 7 | Se acumula el historial de la misma versión y modelo; al cambiar de modelo o `arbolHash`, se reinicia. |
| 8 | H1 no toca el gate; la política nueva se decide en H2. |
| 9 | Por Skill: cobertura y lista de Casos por debajo; sin media ni AND. |

## Definiciones

- **Tasa de acierto** = `correctas / entregas`. Es la calidad del skill cuando se
  le mide. Es la unidad primaria de H1.
- **Tasa de entrega** = `entregas / intentos`. Es el coste y el trigger: cuánto
  cuesta conseguir algo que graduar.
- **Cobertura** = `Casos con dato / Casos`. Un INDETERMINADO no es un verde.
- **Chequeo rápido** = dos corridas consecutivas PASA. Es el nivel barato; lo lee
  `pasaSostenido` y lo presenta `npm run tasa`, y el gate no cambia en H1.
- **Refinado** = cota inferior del intervalo de Wilson al 95% ≥ 0,5 con ≥10
  entregas acumuladas de la misma versión y modelo.
- No se mezclan: una tasa de acierto alta con una de entrega baja dice «el skill
  sabe, pero no se dispara».

## User Stories

1. Como mantenedor, quiero ver la tasa de acierto de un Caso y su intervalo, para
   saber si un 3/3 es un pleno o una tirada con suerte.
2. Como mantenedor, quiero que el historial guarde las cuentas de cada corrida,
   para sumar varias suites de la misma versión sin volver a correr nada.
3. Como mantenedor, quiero que `npm run tasa` me diga cuántas entregas faltan
   para el listón, para decidir si merece la pena seguir midiendo.
4. Como mantenedor, quiero que el cambio de modelo reinicie la cuenta, para no
   mezclar 1017 con 1214 y creer que tengo más evidencia de la que tengo.
5. Como autor de un skill, quiero que «refinado» signifique algo más que «pasó
   dos veces», para no cerrar un ciclo por suerte.
6. Como revisor, quiero que el gate siga igual durante H1, para que la evolución
   no cambie el veredicto de CI antes de haber visto una sola distribución real.
7. Como revisor, quiero que el informe por Skill diga la cobertura y los Casos
   por debajo, no una media que esconda un desastre.
8. Como mantenedor, quiero que el SUT corra con 1214 y que la historia de 1017
   se quede, pero no se compare, para saber exactamente qué se midió.

## Implementation Decisions

### Datos

- `Scorecard` gana `modelo?: string` (el `MODELO_FIJO` con el que se midió). Es
  opcional en los ficheros antiguos: sin él, se lee `—`, no un modelo inventado.
- `CorridaDeVersion` gana `modelo?: string` y `cuentas?: Record<string, CuentasDeCaso>`.
  `veredictos` se queda como está para no romper `pasaSostenido` ni
  `diff-versiones`.
- `CuentasDeCaso` = `{ correctas, entregas, intentos, conDato, alcanzaronSkill,
  hallazgosDeTrigger }`. Son las cuentas que el scorecard ya calcula; no se
  inventa ninguna.
- Un fichero antiguo sin `cuentas` no se rellena con ceros: se lee `—` y queda
  fuera de la tasa. Un cero de verdad y un «no lo guardé» no son lo mismo.
- `agregarCorrida` copia las cuentas de `nueva.skills` a la corrida nueva, junto
  al veredicto que ya copiaba.

### Comando `npm run tasa`

- Lee `reports/versiones/*.json` por defecto; `--reports <dir>` y
  `--version <hash>` permiten acotar. `--json` emite la forma cruda.
- Agrupa por `arbolHash` y **sólo suma corridas con el mismo `modelo`**. Las que
  no declaran modelo se muestran aparte como «sin modelo declarado» y no entran
  en la tasa. `--modelo <id>` cambia el modelo de referencia (por defecto,
  `MODELO_FIJO`).
- Por Caso: `correctas/entregas`, tasa, intervalo de Wilson al 95%, intentos,
  tasa de entrega, cobertura y nivel (`sin datos`, `chequeo rápido`, `refinado`).
- Por Skill: cobertura (`Casos con dato / Casos`) y la lista de Casos por debajo
  del listón. **No** hay media por Skill ni AND.
- «Entregas que faltan» = las que faltarían **si todas las próximas fueran
  correctas** para que la cota inferior llegue a 0,5. Es un número de
  planificación, no una predicción.
- Sale con `0` siempre en H1: es report-only. El gate no lo lee.

### Criterio

- `pasaSostenido` se queda como está y se documenta como **chequeo rápido**.
- Se añade `estaRefinado(cuentas)` con la regla de H1: `entregas ≥ 10` y cota
  inferior de Wilson ≥ 0,5.
- Con 10 entregas, el listón exige **9/10** (cota 59,6%); 8/10 se queda en 49,0%
  y **no** declara refinado. Es duro a propósito: el umbral se fija antes de
  mirar el número.
- El ADR-0024 fija la regla, las alternativas descartadas y la consecuencia del
  8/10.

### Modelo

- `MODELO_DEL_SUT` pasa a `deepseek-ai/DeepSeek-V4.1-Flash-1214`; `MODELO_FIJO`
  sigue siendo `${PROVEEDOR_DEL_SUT}/${MODELO_DEL_SUT}`.
- Los ADR-0001, 0013 y 0018 se **enmiendan** con una nota de actualización, no se
  reescriben: son historia.
- La historia de `reports/versiones/` con 1017 no se borra, pero `tasa` no la
  mezcla con 1214.

### Gate

- H1 no cambia el exit code ni la política de CI. La decisión de qué bloquea se
  toma en H2 con los intervalos delante.

### Juez ayudante (H3, no H1)

- **Qué es**: un comando a demanda (`npm run juez -- --skill <skill> --case <caso>`)
  que lee el Artefacto de una Ejecución, los Checks fallidos, la rúbrica y la
  sección del skill citada, y escribe una nota en `reports/juez/<skill>/<caso>.md`.
- **Qué devuelve**: «lo que veo», «lo que me chirría» (con la línea citada) y
  «lo que no puedo saber». **No** devuelve Grade, veredicto ni nota numérica.
- **Qué no hace**: no entra en `suite`, no entra en `precommit`, no escribe el
  Scorecard y no bloquea nada.
- **Modelo**: **no** el 1214 del SUT, para no repetir la auto-preferencia.
  Candidatos de DeepInfra, precios por 1M de tokens (19/12/2026):
  **Qwen3-235B-A22B-Instruct-2507** $0,09/$0,55 (256k), **GLM-5.3**
  $0,90/$4,00 (1024k), **Qwen3.5-397B-A17B** $0,45/$3,00 (256k),
  **Llama-3.3-70B-Instruct-Turbo** $0,10/$0,32 (128k) y **Qwen3-32B**
  $0,08/$0,28 (40k). Propuesta: **Qwen3-235B** como salto de calidad (235B,
  familia distinta, ~0,0015 $/juicio); **GLM-5.3** si se quiere más
  (~0,013 $/juicio); **Llama-3.3-70B** como alternativa barata. Un juicio de
  ~10k de entrada y ~1k de salida cuesta entre una décima de céntimo y un
  céntimo y medio, según el modelo.
- **Si el juicio es visual** (¿se parece al Gold?), hace falta un modelo con
  visión y una captura de la página; eso es otro juez y otro ticket, no este.
- **Fijado**: el modelo del juez se fija y se escribe en la cabecera de la nota;
  cambiarlo invalida comparar notas viejas con nuevas.
- **Sesgo**: aunque sea otra familia, el juez puede ser benévolo o preferir lo
  verboso. Se mitiga con A/B ciego, citas obligatorias y la pregunta «¿qué no
  puedes saber?»; el humano sigue decidiendo.
- **Calibración**: se compara con la lectura humana en los Casos que se usen; si
  coincide poco, se ajusta el prompt o se retira. No necesita un set formal para
  ser útil, pero sí honestidad sobre lo que es.

### Juez ayudante de visión (H3, no H1)

- **Qué es**: un segundo ayudante, a demanda, que compara una captura de la
  página generada con el Gold-imagen del Caso y escribe una nota en
  `reports/juez/<skill>/<caso>-visual.md`.
- **Qué devuelve**: «lo que coincide», «lo que difiere» (con la región: cabecera,
  rejilla, card, pie) y «lo que no puedo saber». **No** devuelve Grade, veredicto
  ni nota numérica.
- **Qué no hace**: no entra en `suite`, no entra en `precommit`, no escribe el
  Scorecard y no bloquea nada. **No sustituye** a los Checks de fidelidad
  estructural: los complementa.
- **Alcance**: en H3, sólo Caso-página: hay Gold-imagen y el harness ya compila
  `dist/`. Un Caso-componente necesitaría un paso de render que hoy no existe; se
  deja para después.
- **Captura**: `agent-browser` a la misma anchura que el Gold (la del manifiesto
  `gold.captura.json`), con las fuentes cargadas. La captura se guarda junto a la
  nota para que el humano la vea.
- **Modelo**: **Qwen3-VL-235B-A22B-Instruct** ($0,20/$0,88, 256k) como propuesta;
  **Qwen3-VL-30B-A3B-Instruct** ($0,15/$0,60) si se quiere más barato;
  **Gemini 3.7 Flash** ($0,75/$3,75) si el 235B no basta. Un juicio con dos
  imágenes y una nota corta cuesta ~0,003 $.
- **Sesgo**: el juez ve A (Gold) y B (generado), así que puede ser benévolo con
  B. Se mitiga pidiendo diferencias concretas y citando la región; el humano
  decide.
- **Fijado**: el modelo y la anchura de captura se escriben en la cabecera de la
  nota; cambiarlos invalida comparar notas.
- **Extensión posterior (19/12/2026)**: mobile y desktop (varias anchuras por
  Caso) queda fuera de este ticket. Necesita primero un Gold multi-viewport y
  adaptar `capturar-gold`/`verificar-captura-gold`; entonces el juez comparará
  cada captura con su Gold por viewport.

## Testing Decisions

- **Funciones puras**: Wilson (fixtures conocidos: 3/3 → 43,8; 4/4 → 51,0;
  6/6 → 61,0; 8/10 → 49,0; 9/10 → 59,6), agrupación por versión y modelo,
  reinicio al cambiar de modelo, «entregas que faltan», nivel de un Caso.
- **Ficheros de versión**: un fixture antiguo sin `cuentas` ni `modelo` se lee
  sin reventar y sale como `—`; dos corridas con cuentas se suman; una corrida
  de otro modelo no se suma.
- **CLI**: `tasa` sobre un `--reports` temporal, sin SUT ni red; `--json` con la
  forma esperada; exit 0.
- **Regresión**: `replay-grader` no cambia de Grade por campos nuevos que no lee;
  `diff-versiones` sigue leyendo `veredictos` y `skills`.
- **Guardarraíl**: `verificar-tracker` acepta los tickets nuevos (casillas
  abiertas, `Status` de triaje); `verificar-acentos` sigue verde.

## Out of Scope

- **Matriz de modelos**: un solo SUT y un solo modelo. Descartado por presupuesto
  y tiempo (18/12/2026).
- **Juez LLM como tercera capa**: no puntúa, no entra en el Scorecard y no mueve
  el gate. El **juez ayudante** es H3 y se describe abajo; no es H1 ni H2.
- **Cambiar el gate**: se decide en H2.
- **Trigger eval set**: H2.
- **Control sin skill (lift)**: H2.
- **Salud de los checks**: H2.
- **Tier rápido y fallo → Caso**: H3.
- **Comparación visual pixel a pixel**: sigue fuera, como en la spec original.

## Further Notes

- El ticket 41 del bucle de refinamiento es el origen: «hoy no se demuestra, se
  constata que pasó».
- El ADR-0014 fija `PASA sostenido`; este plan lo convierte en el nivel barato,
  no en la definición de «refinado».
- El ADR-0016 fija el scorecard de versión; este plan le añade cuentas, no lo
  sustituye.
- El ADR-0019 documenta el límite del vigilante que obliga a redactar este plan
  fuera del repo mientras hay una corrida en vuelo.
- La tabla que justifica el umbral:

  | Aciertos | Tasa | Wilson 95% |
  |---|---|---|
  | 3/3 | 100% | 43,8–100% |
  | 4/4 | 100% | 51,0–100% |
  | 6/6 | 100% | 61,0–100% |
  | 8/10 | 80% | 49,0–94,3% |
  | 9/10 | 90% | 59,6–98,2% |

  Con N=3 no se puede afirmar ni un 50%: por eso «refinado» no se declara con una
  sola suite.
