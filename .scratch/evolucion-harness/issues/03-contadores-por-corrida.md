# 03: El historial de versión guarda las cuentas, no sólo el veredicto

**What to build:** Que `reports/versiones/<arbolHash>.json` guarde, por corrida y
Caso, las cuentas que el scorecard ya calcula (`correctas`, `entregas`,
`intentos`, `conDato`, `alcanzaronSkill`, `hallazgosDeTrigger`) y el `modelo` con
el que se midió. Sin eso no se puede reconstruir una tasa entre suites.

**Blocked by:** 01

**Status:** done

- [x] `Scorecard` gana `modelo?: string`; `scorecardDeVersion` lo copia
- [x] `CorridaDeVersion` gana `modelo?: string` y `cuentas?: Record<string, CuentasDeCaso>`
- [x] `CuentasDeCaso` tiene los seis campos, todos números
- [x] `agregarCorrida` copia las cuentas de `nueva.skills` junto al veredicto
- [x] `validarVersion` acepta un fichero antiguo sin `modelo` ni `cuentas`
- [x] Un fichero sin cuentas se lee `—`, no con ceros
- [x] `diff-versiones` sigue leyendo `veredictos` y `skills` sin cambios
- [x] Tests: ida y vuelta, fichero antiguo, dos corridas con cuentas, corrida de otro modelo
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- `veredictos` no se toca: es lo que leen `pasaSostenido` y `diff-versiones`.
- El tope de 10 corridas por versión se queda como está
  (`CORRIDAS_QUE_SE_GUARDAN`).

## Comments

- 19/12/2026: `Scorecard` y `ScorecardDeVersion` ganan `modelo`; la suite pasa
  `MODELO_FIJO` a `agregarScorecard` y `report` no lo inventa. `CorridaDeVersion`
  guarda `modelo` y `cuentas` por `skill/caso` (`CuentasDeCaso` con sus seis
  campos numéricos); `agregarCorrida` las copia de `nueva.skills` sin tocar
  `veredictos` ni el tope de 10. Un fichero antiguo sin cuentas ni modelo se
  valida y se lee `—` con `cuentasDeCorrida`/`textoDeCuentas`, sin ceros.
  Cubierto en `test/versiones.test.ts`, `test/scorecard.test.ts` y la corrida
  real de `test/suite-cli.test.ts`; `npm run precommit` en verde.
- 19/12/2026 (revisión): se retiran `cuentasDeCorrida` y `textoDeCuentas` de
  `src/versiones.ts` (eran exports sólo para tests y el segundo prometía un uso
  de la tasa que no existía); el fichero antiguo sigue validándose sin cuentas ni
  modelo y la tasa lo lee como `—` en `test/versiones.test.ts` y
  `test/tasa.test.ts`.
