# 15: Decidir qué bloquea el gate (ADR)

**What to build:** Con los intervalos y los datos de H2 delante (trigger, lift y
salud de los Checks), la decisión humana de qué bloquea CI: qué se queda como
report-only y qué pasa a gate. Se escribe en un ADR nuevo que extiende
ADR-0012, ADR-0014 y ADR-0024; si la política cambia, se abre el ticket de
implementación.

**Blocked by:** 11, 13, 14

**Status:** ready-for-human

- [ ] Presentar la evidencia de los tres ejes (trigger, lift, salud de los Checks) y los intervalos de `tasa`
- [ ] Decidir qué bloquea el gate y qué queda report-only, con el umbral escrito antes de mirar el número
- [ ] Escribir el ADR con contexto, decisión, alternativas descartadas y consecuencias
- [ ] Actualizar README y GLOSARIO si la política o el vocabulario cambian
- [ ] Si la política cambia, abrir el ticket de implementación; si no, decir por qué el gate sigue igual
- [ ] `npm run verificar-acentos` y `npm run verificar-readme` en verde

## Notas

- La decisión del grill (18/12/2026) dice que el gate no crece en H1; esta es la
  decisión que toca en H2.
- El estado es `ready-for-human`: la decisión es del mantenedor; el agente
  presenta evidencia y redacta el borrador.
