# 03: El historial de versión guarda las cuentas, no sólo el veredicto

**What to build:** Que `reports/versiones/<arbolHash>.json` guarde, por corrida y
Caso, las cuentas que el scorecard ya calcula (`correctas`, `entregas`,
`intentos`, `conDato`, `alcanzaronSkill`, `hallazgosDeTrigger`) y el `modelo` con
el que se midió. Sin eso no se puede reconstruir una tasa entre suites.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] `Scorecard` gana `modelo?: string`; `scorecardDeVersion` lo copia
- [ ] `CorridaDeVersion` gana `modelo?: string` y `cuentas?: Record<string, CuentasDeCaso>`
- [ ] `CuentasDeCaso` tiene los seis campos, todos números
- [ ] `agregarCorrida` copia las cuentas de `nueva.skills` junto al veredicto
- [ ] `validarVersion` acepta un fichero antiguo sin `modelo` ni `cuentas`
- [ ] Un fichero sin cuentas se lee `—`, no con ceros
- [ ] `diff-versiones` sigue leyendo `veredictos` y `skills` sin cambios
- [ ] Tests: ida y vuelta, fichero antiguo, dos corridas con cuentas, corrida de otro modelo
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- `veredictos` no se toca: es lo que leen `pasaSostenido` y `diff-versiones`.
- El tope de 10 corridas por versión se queda como está
  (`CORRIDAS_QUE_SE_GUARDAN`).
