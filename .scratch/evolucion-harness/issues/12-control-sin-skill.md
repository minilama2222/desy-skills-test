# 12: Control sin skill — correr un Caso con el sandbox vacío

**What to build:** Poder ejecutar un Caso sin copiar skills al sandbox (modo
control), graduarlo con los mismos Checks y persistir la Ejecución marcada como
control, sin que se mezcle con las cuentas normales de `tasa`/versiones.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] Existe un modo de ejecución sin skills (flag o subcomando) que corre el mismo Caso y prompt con el sandbox sin skills
- [ ] La Ejecución se gradúa con los mismos Checks del Caso y se persiste marcada como control (campo explícito, no inferido por el nombre)
- [ ] Las Ejecuciones de control no entran en las cuentas de la suite ni en `tasa` normal ni en los veredictos de versión; se pueden listar por separado
- [ ] El flujo observado en control no se confunde con alcanzar el skill
- [ ] Tests sin red con doble del SUT: control no copia skills, se marca y no contamina el scorecard normal
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- Es el grupo de control del experimento: sin skill no se espera invocación; el
  Grade mide si el modelo resuelve el Caso igual.
- No tocar `vendor/` ni el Pin.
