# 47: El trigger de `implement-pattern` no se dispara en la página de referencia

**What to build:** que `desy-implement-pattern` se invoque cuando la tarea es una
página con patrón. Es el espejo del
[issue 43](43-el-trigger-de-implement-component-sigue-sin-dispararse.md): allí
era `implement-component` en un componente suelto; aquí es `implement-pattern`
en una página.

**Blocked by:** —

**Status:** needs-triage

- [ ] Diagnosticar la ruta: leer la `description`, el prompt del Caso y los
      Flujos de las Ejecuciones que no lo llamaron
- [ ] Decidir si el arreglo va en `desy-preflight-check` (ruta de página con
      patrón) o en el frontmatter de `implement-pattern`
- [ ] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [ ] Cerrar con el criterio que salga del diagnóstico (propuesta: 3 entregas en
      3 intentos con el skill invocado y 0 hallazgos de trigger)

## La evidencia

Tres suites completas del pin `5590aa7` (árbol `fc5e1f4f…`, 2026-11-30/12-01).
El Caso tiene 6 intentos por corrida; solo algunos alcanzan el skill:

| Corrida | Intentos | Alcanzaron el skill | Veredicto |
|---|---|---|---|
| 1 | 6 | 0 | INDETERMINADO |
| 2 | 6 | 1 | PASA |
| 3 | 6 | 1 | SUSPENDE |

**2 de 18 intentos** invocaron `desy-implement-pattern`. Las otras Ejecuciones
entregaron un Artefacto EXCELENTE por otra ruta:

`preflight-check → component-recognizer → choose-page-template →
implement-layout-patterns → implement-component → styles-reference →
design-match → validate-accessibility`

El Caso pide «maqueta una página DESY a partir de la referencia visual» con un
formulario de identidad. El agente lo resuelve con layout + componentes y no
llega al patrón.

No es nuevo del plan: el historial de versiones ya muestra la caída (entregas
con dato 3 → 2 → 1 → 0/1 entre `44c27a7` y `5590aa7`). Puede que la ruta del
componente suelto del issue 43 la haya agravado; hay que diagnosticarlo, no
suponerlo.

## Lo que no debe hacer

- No tocar los Checks ni el guard `encadenado-canonico` para que pase.
- No convertir el plan de página en el disparador: el plan es estado, no gate.

## Comments

### Medida que abre el ticket (2026-12-01)

Sale de la validación del pin `5590aa7` con tres corridas completas. El único
caso que cambia de veredicto es este; el resto de la suite se sostiene, incluido
`implement-component/boton-primario` (3/3 en las tres). El detalle por corrida
está en `reports/versiones/fc5e1f4f…json` y en los Scorecards locales
`reports/pin-5590aa7-2` y `reports/pin-5590aa7-3`.
