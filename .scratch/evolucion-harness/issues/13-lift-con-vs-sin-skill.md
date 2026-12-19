# 13: Lift — con skill vs sin skill en la tasa

**What to build:** Ver en `npm run tasa` (report-only) la tasa con skill, la del
control y el lift (la diferencia) por Caso; `—` si no hay control. Sin meter el
control en las cuentas de la tasa normal.

**Blocked by:** 12

**Status:** ready-for-agent

- [ ] `npm run tasa` muestra, por Caso con control, la tasa con skill, la tasa del control y el lift (diferencia), con la muestra de cada uno
- [ ] Sin control para un Caso, el lift se lee `—`, no como 0 ni como el 100%
- [ ] El control no se suma a `correctas`/`entregas` de la tasa con skill ni altera el nivel
- [ ] `--json` incluye los campos del lift de forma estable
- [ ] Tests con fixtures: con control, sin control, y control de otro modelo/versión que no se mezcla
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- «Lift» es la diferencia entre la tasa de acierto con skill y la de control; no
  es un veredicto ni mueve el gate en H2.
- El detalle de la spec está en «H2 — los ejes que faltan» (control sin skill).
