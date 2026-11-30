# Ciclo: plan-de-pagina

**Estado:** abierto
**Fase:** 3 (aplicar en `desy-skills`; fuera de este repo)
**Base:** a6570b7021fd52cb868950845808b8f7bb3cfe9154633019d2ea0fadf18f373b (pin `77a8c7d`, el del 11/12 del issue 42)
**Skills en foco:** `preflight-check` (la petición); `implement-pattern` (el skill del Caso que se mide)
**Casos:** `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`

## Agenda

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `implement-pattern/patron-pagina-paso-1-nombre-nif` | `encadenado-canonico` en 1 de cada 12 entregas con el testigo obligatorio (11/12); la marca de medición en la conversación no se emitió ni una vez | El estado sale del modelo: un plan de página en `.desy/` que el SUT escribe, relee y actualiza con evidencia; se gradúa como eje `plan` | [peticion-plan-de-pagina.md](../peticiones/peticion-plan-de-pagina.md) |

**Fase 2 cerrada (2026-11-30).** Petición escrita. El andamiaje del harness ya
está: `src/plan.ts`, captura aparte en el runner, eje `plan` en Scorecard e
informe, y tests. La medida no se puede hacer hasta que la petición esté en una
rama de `desy-skills`.

## Medida pendiente (fase 4)

```bash
npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif \
  --skills-local <ruta del checkout de desy-skills con la rama>
```

- **Dos corridas de 6 intentos.** La misma vara que el 11/12 del issue 42.
- Mira el eje `plan` en el Scorecard y en el informe por Caso, y que `encadenado`
  no baje de 11/12.
- **Criterio de muerte:** si el plan no está completo en ninguna Ejecución y no
  permite atribuir el fallo, se archiva; si permite atribuirlo, se queda aunque
  el pase no suba.
- No se toca el repo mientras corre (ticket 17). El runner captura
  `.desy/*plan.md` aparte y no lo cuenta como Artefacto ni como Entrega.

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto | Encadenado | Plan |
|---|---|---|---|---|---|---|
| 2026-11-29 | `77a8c7d` (issue 42) | `patron-pagina-paso-1-nombre-nif` | 12 intentos | PASA | 11/12 | — (no existía) |
| pendiente | rama `skill/plan-de-pagina` | `patron-pagina-paso-1-nombre-nif` | | | | |
