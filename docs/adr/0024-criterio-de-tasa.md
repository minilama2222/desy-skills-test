# El criterio de «refinado» es una tasa con intervalo, no dos verdes

Cerrado el 18/12/2026, a partir del ticket 41 del bucle de refinamiento. Dos
suites consecutivas sobre el pin `44c27a7`, árbol `a0b29172`, dieron **14 PASA**
las dos. Pero `patron-pagina` acertó 2/3 en la primera y 1/3 en la segunda, y
`validate-accessibility` osciló de 1/3 a 3/3 sin que su skill cambiara.
`pasaSostenido` habría declarado **refinados los 14 Casos** —y el mismo Caso que
lo satisfizo acertó una entrega de tres.

El problema no es que la regla esté mal; es que no dice lo que parece. «Dos
verdes» es un guardarraíl contra la suerte, no una definición de calidad. Un 3/3
tiene un intervalo de Wilson al 95% de **43,8% a 100%**: con tres entregas no se
puede afirmar ni que el skill acierte la mitad.

## Decisión

1. **La unidad es la tasa de acierto** = `correctas / entregas`. No es
   `correctas / intentos`: los intentos que no entregaron Artefacto no juzgan el
   skill (ADR-0007 y ADR-0014). La **tasa de entrega** = `entregas / intentos`
   se reporta al lado, porque dice el coste y el trigger, no la calidad.
2. **Hay dos niveles, no uno.**
   - **Chequeo rápido**: dos corridas consecutivas PASA. Es la regla que lee
     `pasaSostenido` y la que presenta `npm run tasa`; el gate no cambia en H1
     y sigue bloqueando con ADR-0012 y ADR-0014. Barato, protege contra
     retrocesos, no demuestra calidad.
   - **Refinado**: cota inferior del intervalo de Wilson al 95% ≥ 0,5 con ≥10
     entregas acumuladas. Es la afirmación que el ticket 41 pedía.
3. **Las entregas se acumulan por versión y modelo.** Se suman las corridas del
   mismo `arbolHash` y el mismo `modelo`, hasta el tope de 10 que ya guarda
   `versiones.ts` (ADR-0016). Al cambiar de modelo o de `arbolHash`, la cuenta
   empieza de cero: 1017 y 1214 no son la misma población.
4. **`pasaSostenido` se queda; no se sustituye.** Pasa a ser la regla del
   chequeo rápido. La regla nueva vive en `estaRefinado`, que lee las cuentas
   acumuladas. Ninguna de las dos se inventa: las dos se calculan de datos que el
   scorecard ya tiene.
5. **El gate no cambia en H1.** La suite sigue bloqueando con la política de
   siempre (ADR-0012 y ADR-0014). La política de CI basada en la tasa se decide
   en H2, con los intervalos reales delante.
6. **Por Skill no hay media ni AND.** `npm run tasa` da, por Caso, la tasa y el
   intervalo; por Skill, la **cobertura** (Casos con dato / Casos) y la lista de
   Casos por debajo del listón. Una media esconde que un Caso esté fatal; el AND
   es una definición de «skill bueno» que merece su propia decisión, no un efecto
   colateral del comando.

## Por qué no se elige otra cosa

- **Subir N a 10 en cada suite.** Es la forma directa de tener intervalos
  estrechos, pero multiplica por 3 o 4 el coste del gate (hoy ~38 minutos). Se
  prefiere acumular historial de la misma versión: el coste por suite no cambia.
- **Un porcentaje sin intervalo.** «80%» suena a dato y no lo es: 8/10 tiene un
  intervalo de 49,0% a 94,3%. Sin intervalo, «va bien» es una impresión.
- **Cota inferior ≥ 0,5 con N=3.** Imposible: el máximo de 3/3 es 43,8%. Una
  regla que ningún pleno puede cumplir no es exigente, es imposible.
- **Mantener sólo «dos verdes».** Es lo que el ticket 41 quiere dejar atrás: no
  distingue un skill bueno de uno que tuvo suerte.
- **Cambiar el gate ya.** Cambiar el examen el mismo día que se empieza a
  corregir es apostar a ciegas. Primero se ven las distribuciones; luego se
  decide qué bloquea.
- **Una media por Skill.** Un Caso al 0% y otro al 100% dan 50%, y parece que
  todo va bien. La cobertura y la lista de suspensos dicen más.

## Consecuencias

- `CorridaDeVersion` gana `cuentas` y `modelo`; `Scorecard` gana `modelo`. Un
  fichero antiguo sin esos campos se lee `—`, no con ceros: «no lo guardé» y
  «cero» no son lo mismo.
- `npm run tasa` es report-only en H1: sale con `0` y no bloquea nada.
- La primera declaración de «refinado» necesita ≥10 entregas. Con 10, **9/10**
  (cota 59,6%) sí; **8/10** (cota 49,0%) no. Es duro a propósito: el umbral se
  fija antes de mirar el número.
- El historial de 1017 no se borra, pero no se mezcla con 1214. `tasa` muestra
  aparte las corridas sin modelo declarado.
- El glosario gana «tasa de acierto», «tasa de entrega», «cobertura» y «chequeo
  rápido»; «refinado» y «PASA sostenido» se reescriben para no confundirse.
- El ADR-0014 sigue vigente en lo que no contradice: N=3, «basta una» entre las
  entregas y el INDETERMINADO como tercer estado.

## Firma

Aprobado por el mantenedor el 19/12/2026. El umbral de H1 queda como está: cota
inferior de Wilson al 95% ≥ 0,5 con ≥10 entregas acumuladas.
