# Acta de sesión: <slug>

<!--
  Plantilla de acta de una sesión de mesa-de-reports.
  Vive en .scratch/mesa-de-reports/sesiones/<slug>.md; el slug nombra el trabajo,
  no la fecha. Es un puntero y una decisión, no una copia del report.
  No pegues reports enteros ni secretos: cita ficheros, líneas, Checks y secciones.
-->

**Estado:** abierta | cerrada
**Fecha de apertura:** <AAAA-MM-DD>
**Fecha de cierre:** <AAAA-MM-DD> | —
**Ámbito:** <skill / Caso / versión / tema / reports de hoy>

## Ámbito

<El recorte aceptado en el primer gate: qué reports, skills, Casos o versión
entran y qué queda fuera.>

### Historial de cambios de ámbito

| Fecha | Ámbito anterior | Ámbito nuevo | Motivo |
|---|---|---|---|
| — | — | — | Sin cambios |

## Fuentes y procedencia

| Fecha | Tipo (texto/visión) | Fuente | Modelo | Ejecución | `arbolHash` | Origen de las secciones |
|---|---|---|---|---|---|---|
| <AAAA-MM-DD> | <texto/visión> | `reports/juez/…` | `<modelo>` | `reports/ejecuciones/…` | `<hash>` | <De la Ejecución / del árbol del Pin verificado por `arbolHash` / de `--skills-local` verificado por `arbolHash` / no declarado> |

<Limitaciones de procedencia: si el `arbolHash` del árbol disponible no coincide
con el de la Ejecución, dilo aquí y no presentes ese árbol como el medido. Si
falta una fuente, dilo; no la inventes.>

## Pistas verificadas

| # | Pista (afirmación del juez) | Tipo (hecho/opinión) | Fuente (nota, línea o sección) | Verificación | Resultado | Clasificación |
|---|---|---|---|---|---|---|
| 1 | … | <hecho/opinión> | … | pendiente | <confirmada/contradicha/no verificable> | <skill/check/rubrica/caso/harness/juez/politica/gate/ruido/limitacion> |

<La verificación cita fichero y línea del Artefacto o del informe, Check por id
y aserción, rúbrica o sección del `SKILL.md` por su título.>

## Decisiones por clasificación

| # | Clasificación | Decisión | Destino / enlace |
|---|---|---|---|
| 1 | … | … | <Petición / ticket / ADR / se cierra sin cambio> |

<Puente con los flujos existentes:
- `skill` → borrador de Petición con
  `.scratch/bucle-de-refinamiento/peticiones/_plantilla.md` tras el gate humano;
  `refinar-skill` sigue siendo dueño de la Petición, la medición y el cierre.
- `check` / `rubrica` / `caso` → ticket/spec en `.scratch/` (el que corresponda).
- `harness` / `juez` → ticket/spec en `.scratch/`.
- `politica` / `gate` → ADR en `docs/adr/`; la mesa no lo decide.
- `ruido` / `limitacion` → se anota y se cierra sin cambio.
Ninguna Petición ni ticket se escribe sin gate humano; no marques una Petición o
un ticket como creado si no existe.>

## Evidencia citada

- `<fichero>:<línea>` — <qué sostiene, sin copiar el report entero>.
- Check `<id>` (`guard`/`quality`): <PASA/FALLA y aserción>.
- `<SKILL.md>` → «<sección>» — <qué dice>.
- …

## Dudas abiertas y siguiente paso

- **Dudas abiertas:** <lo que queda sin resolver y quién lo posee>.
- **Siguiente paso:** <acción concreta y dueño>.
- **Cierre:** `abierta` mientras haya acciones pendientes sin dueño; `cerrada`
  cuando todas tienen dueño y no queda nada por decidir en la mesa.

> **Aviso:** esta acta cita evidencia; no copia reports enteros ni secretos. La
> nota del juez es opinión, no un Grade ni un veredicto.
