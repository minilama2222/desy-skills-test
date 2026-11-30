# El plan de página vive fuera del modelo y se gradúa como eje de proceso

Medido el 29/11/2026, cerrando el issue 42 del bucle de refinamiento. La mejor
palanca de prosa —el testigo obligatorio de la vía 2— deja **11 de 12** entregas
con el encadenado cerrado. El guard exige «siempre». La marca `MEDICIÓN: …` que
`design-match` pedía escribir en la conversación se leyó y **no se emitió ni una
vez**: el modelo no mantiene estado que solo existe en su contexto.

La hipótesis del issue 45 es que el orden no falla porque el agente no lo sepa
—está escrito en nueve sitios, sin contradicciones— sino porque el estado vive en
su memoria. Si vive en un fichero, alguien puede leerlo; y un test, verificarlo.

## Decisión

1. **El plan vive en `.desy/<pagina>.plan.md`**, dentro del `workDir` del
   sandbox. Se captura como **campo aparte** de la Evidencia (`plan`), nunca
   dentro de `artefactos.files`, y **nunca cuenta como Entrega**. Un SUT que solo
   escriba el plan no ha entregado el Caso.
2. **Lo escribe el SUT al arrancar `desy-preflight-check`** y lo relee antes de
   cada paso. El protocolo vive en una **Petición** a ese skill, no en el prompt
   del Caso: la spec del bucle rechaza el nudge en el prompt porque mediría un
   prompt inventado, no el skill.
3. **Los pasos son los cinco del Flujo canónico**: `preflight-check`,
   `choose-page-template`, `implement-*`, `design-match`,
   `validate-accessibility`. `LISTO` es un campo final, no un paso: «cerrar» no
   tiene skill contra el que cruzar la invocación. Una sola fuente: el plan no
   inventa una lista paralela que pueda divergir del guard.
4. **Cada paso hecho lleva un testigo con forma fija y un criterio de
   aceptación**: `plantilla: <id>`; `fichero: src/<...>.html`; `tabla: <N> filas,
   <M> bloqueantes`; los cuatro ítems de a11y con ✓/✗. El check verifica la
   forma, el criterio de `design-match` —la **última** vuelta deja `0
   bloqueantes` o una desviación declarada— y que el skill nombrado aparezca en
   el transcript; **no** verifica el resto del contenido de la tabla. Marcar sin
   hacer es más caro que hacer, pero no imposible: se acepta a sabiendas. (v2,
   2026-11-30: la v1 solo miraba la forma; la v2 añade el número de bloqueantes y
   la última vuelta de un paso iterativo. v3, 2026-11-30: el plan se lee en
   `## Pasos` + `## Testigos`, y la línea final de `design-match` es la que
   cuenta.)
5. **La válvula es una línea del plan**: `desviación: <paso> — <motivo>`. El
   check la acepta y la cuenta. `ask-desy` es un router **human-only** (ticket
   46): no lo puede invocar el SUT y no sustituye a la línea.
6. **El plan se gradúa como eje, no como guard**: `plan: ok/total` junto a
   `encadenado`, sin capar el Grade (ADR-0022). En v1 es **diagnóstico**: el
   cierre del Caso sigue siendo `encadenado`. Si el plan se muestra fiable en dos
   versiones, v2 puede convertirlo en el gate.
7. **La primera medida es solo el Caso-página**
   `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`: 2 corridas de 6
   intentos, la misma vara que el 11/12. Criterio de muerte: si el plan no está
   completo en ninguna Ejecución y no permite atribuir el fallo, se archiva; si
   permite atribuirlo, se queda aunque el pase no suba.

## Por qué no se elige otra cosa

- **El prompt del Caso** sería más barato, pero mide un prompt inventado: el
  resultado no se transfiere al skill. La spec del bucle ya lo rechazó.
- **Un plan de fixture**, ya escrito, probaría «seguir una checklist», no
  «externalizar el estado propio». Es otro experimento, no este.
- **Un guard** que capase el Grade repetiría el error que el ADR-0022 acaba de
  corregir: una página perfecta suspendida por el proceso.
- **El proyecto del usuario** ensucia su repo; el sandbox no sobrevive a la
  sesión, pero la captura en la Evidencia sí. Las dos pegas se resuelven juntas.
- **El plan en `src/`** se colaría en los Checks que concatenan los artefactos
  (tokens, texto, macros): el estado no puede ser contenido graduable.
- **`desy-ask` como válvula del SUT** no funciona: un skill human-only no lo
  invoca el agente, y en el harness no hay una persona a la que preguntar.

## Consecuencias

- `ResultadoEjecucion` gana `plan`; las Ejecuciones anteriores no lo traen y se
  reportan como `plan: —` (no medido), **no** como incompleto. `replay-grader`
  no cambia de Grade por un artefacto que aún no existía.
- El Scorecard y el informe por Caso imprimen el eje `plan` junto a
  `encadenado`.
- El Caso-página es el único que se mide; los Casos-componente y de decisión no
  cambian.
- El plan puede mentir. La evidencia con forma fija sube el coste y el cruce con
  el transcript caza el «hecho sin invocar», pero no prueba que la tabla exista.
  Si se quiere probar, hará falta pasar el stdout crudo al grader, y eso es otra
  decisión.
