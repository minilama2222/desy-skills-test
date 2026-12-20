# 02: Acta de sesión y puente con Petición y tickets

**What to build:** El formato de acta de una sesión de `mesa-de-reports` y el
puente explícito con los flujos existentes: Petición del bucle de refinamiento
para cambios de skill, ticket/spec para harness, Checks o Casos, y ADR para
política o gate.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Existe la plantilla `.scratch/mesa-de-reports/sesiones/_plantilla.md` con estado, ámbito, fuentes y procedencia, pistas verificadas, decisiones, evidencia y dudas abiertas
- [ ] Una sesión de prueba con los reports reales del 20/12/2026 produce un acta en `.scratch/mesa-de-reports/sesiones/` que cita la evidencia y no copia reports enteros ni secretos
- [ ] El acta enlaza la Petición creada en `.scratch/bucle-de-refinamiento/peticiones/` o el ticket/spec correspondiente, y deja `ruido`/`limitacion` sin convertir en cambio
- [ ] README y GLOSARIO mencionan `mesa-de-reports` y su relación con el bucle de refinamiento
- [ ] La prueba de flujo no toca `reports/suite`, `reports/ejecuciones`, `vendor/` ni `desy-skills`
- [ ] `npm run precommit` en verde

## Notas

- Spec: [`.scratch/mesa-de-reports/spec.md`](../spec.md), «Acta de sesión» y
  «Relación con el bucle existente».
- El acta es un puntero y una decisión, no una copia del report.
