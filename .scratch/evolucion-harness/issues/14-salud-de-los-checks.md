# 14: Salud de los checks

**What to build:** Un comando report-only que agrega las Ejecuciones guardadas y,
por Check, cuenta cuántas veces pasó/falló y marca los que siempre pasan o
siempre fallan, con el tamaño de muestra a la vista. Fuera del gate; tests con
fixtures.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] Existe un comando report-only que lee las Ejecuciones guardadas de un árbol de reportes y agrupa por skill/Caso/Check
- [ ] Por Check muestra evaluaciones, pasadas, falladas y marca «siempre pasa» / «siempre falla» con la muestra mínima visible (no declara con 1 sola evaluación)
- [ ] Los Checks del Framework y los del Caso se distinguen o se agrupan sin mezclar Casos distintos
- [ ] No entra en `suite` ni en `precommit`; sale con 0 salvo error de uso
- [ ] Tests con fixtures: siempre-pasa, siempre-falla, mezcla y muestra insuficiente
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- Sirve para cazar Checks que no vigilan nada o imposibles; no cambia ningún
  Grade.
- `reports/` está ignorado: en un clon limpio el comando dice que no hay
  Evidencia.
