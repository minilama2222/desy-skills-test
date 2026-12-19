# Qué bloquea el gate: el gate no cambia en H2

Cerrado el 19/12/2026, a partir del ticket 15 de
[`.scratch/evolucion-harness/spec.md`](../../.scratch/evolucion-harness/spec.md).
La evidencia que lo sostiene está en
[`evidencia-h2.md`](../../.scratch/evolucion-harness/evidencia-h2.md).

## Contexto

El ADR-0012 fijó el exit code de la suite: bloquea un Caso **SUSPENDE** y no
bloquea un **INDETERMINADO** ni un Grade por Ejecución distinto de EXCELENTE. El
ADR-0014 cambió el denominador del veredicto a las entregas y dejó el
INDETERMINADO como «no hay dato». El ADR-0024 introdujo la tasa de acierto con
intervalo de Wilson, los niveles **chequeo rápido** y **refinado**, y mantuvo el
gate intacto en H1.

H2 añadió tres ejes report-only, fuera del gate: set de trigger (ticket 10–11),
control sin skill y lift en `tasa` (tickets 12–13) y salud de los checks
(ticket 14). La evidencia del 19/12/2026 sobre Pin `7d89a83`, árbol `43d7db…` y
modelo 1214 dio:

- **Trigger:** 23/24 aciertos en los 12 skills; falla
  `angular-translator/traducir-boton-angular` (fallo de trigger, no Hallazgo de
  trigger del glosario).
- **Lift:** dos Casos medidos con `--n 3`: `boton-primario` 3/3 con skill y 3/3
  en control (lift 0); `eleccion-de-componente` 14/15 con skill y 0/3 en control
  (lift +93,3 pp). El resto de Casos no tiene control todavía (`—`).
- **Salud:** sobre `reports/suite`, 111 checks «siempre pasa», 8 «mezcla» y 1
  «siempre falla» (`encadenado-canonico` en
  `implement-pattern/patron-pagina-paso-1-nombre-nif`, 0/3); en el histórico,
  76 «siempre pasa», 38 «mezcla» y 2 «muestra insuficiente».
- **Tasa:** cobertura 100% (19/19 Casos con dato); sólo
  `eleccion-de-componente` es **refinado** (14/15, Wilson 70,2–98,8%); los demás
  están por debajo de 10 entregas; `validate-accessibility` está en 0/3 (cota
  0–56,2%) y `preflight-check/proyecto-no-existe` en 1/3 (6,1–79,2%).

## Decisión

**El gate no cambia en H2:** `npm run suite` sigue bloqueando sólo por veredicto
SUSPENDE (ADR-0012 y ADR-0014), y trigger, lift, salud de los checks y tasa
quedan report-only. No se añade un umbral de tasa al exit code hasta tener
control en todos los Casos y más muestra de salud; la única versión refinada y
el lift de dos Casos no justifican cambiar la política de CI todavía.

## Alternativas descartadas

- **Bloquear con la tasa refinada (Wilson 95% ≥0,5 con ≥10 entregas).** Sólo
  `eleccion-de-componente` cumple hoy; el resto de Casos quedaría fuera del gate
  o en rojo por falta de muestra, y no hay control para todos.
- **Bloquear por fallo de trigger.** La línea base tiene 23/24 y el fallo es de
  la `description` de un skill; convertirlo en gate mezcla un hallazgo de skill
  con la regresión del harness y no hay muestra temporal suficiente.
- **Bloquear por salud de los checks («siempre falla»).** `encadenado-canonico`
  en un Caso-página es una señal para revisar el Check o el Flujo, pero la
  muestra es de 3 evaluaciones y la regla de salud aún no está validada; además,
  un check que siempre falla puede ser un caso mal planteado, no un defecto del
  SUT.
- **Bloquear por lift.** Sólo dos Casos tienen control; en uno el lift es 0 y en
  otro +93,3 pp. No hay una regla ni una muestra para fijar un umbral.

## Consecuencias

- El gate y la política de CI siguen como en H1/H2; `tasa`, `trigger`, `salud` y
  `--control` son report-only y no cambian el exit code.
- La decisión de añadir un umbral de tasa se pospone hasta completar el control
  de los 19 Casos y acumular más evaluaciones de salud; si se decide, se abrirá
  el ticket de implementación correspondiente.
- README y GLOSARIO se actualizan sólo para enlazar esta decisión; la política y
  el vocabulario no cambian.

## Firma

Aprobado por el mantenedor el 19/12/2026: el gate se queda como está; sigue
bloqueando sólo por veredicto SUSPENDE (ADR-0012 y ADR-0014) y trigger, lift,
salud y tasa quedan report-only.
