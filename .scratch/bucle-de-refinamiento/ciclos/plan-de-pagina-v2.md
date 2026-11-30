# Ciclo: plan-de-pagina-v2

**Estado:** cerrado
**Fase:** 5
**Base:** 518ab46f0592faaa1a8ba987f85b0d59b5515bc3474c8a9edbe7055fa3bf146b (la versión de la v1)
**Skills en foco:** `preflight-check` (la petición); `implement-pattern` (el skill del Caso que se mide)
**Casos:** `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`

## Agenda

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `implement-pattern/patron-pagina-paso-1-nombre-nif` | En la v1 el plan se escribió 12/12, pero el criterio de `design-match` era la forma, no el número: un resumen o 3 bloqueantes contaban igual; el plan podía cerrar sin que la página estuviera medida. | v2: criterio por paso, `design-match` iterativo (la **última** vuelta, con 0 bloqueantes o desviación), `LISTO` separado de la página y cruce con el transcript. | [peticion-plan-de-pagina.md](../peticiones/peticion-plan-de-pagina.md) (v2, `22a9213`) |

**Fase 2 cerrada (2026-11-30).** La v2 está en la misma rama
`skill/plan-de-pagina`, commit `22a9213`. El parser de `desy-skills-test` lee la
última vuelta de `design-match` y exige 0 bloqueantes o una desviación declarada.

## Medida (fase 4, hecha)

```bash
npm run suite -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif \
  --n 6 --tope 6 --skills-local /root/work/desy-skills-plan-de-pagina
```

- **Dos corridas de 6 intentos.**
- Mira el eje `plan`: la última vuelta de `design-match` con 0 bloqueantes o
  desviación, y los demás pasos con su testigo.
- `encadenado` no debe bajar de 11/12.
- **Criterio de muerte:** si el plan no está completo en ninguna Ejecución y no
  permite atribuir el fallo, se archiva; si permite atribuirlo, se queda.
- No se toca el repo mientras corre (ticket 17).

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto | Encadenado | Plan |
|---|---|---|---|---|---|---|
| 2026-11-30 | `22a9213`, árbol `702dae42…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 3 entregas | PASA (2/3) | 3/3 | 1/3; 2/3 aceptable (1 desviación) |
| 2026-11-30 | `22a9213`, árbol `702dae42…` | `patron-pagina-paso-1-nombre-nif` | 6 intentos, 2 entregas | PASA (2/2) | 2/2 | 1/2 |

## Cierre (2026-11-30)

La v2 mejora la página: **2/3** y **2/2** correctas, frente a 1/3 y 1/3 de la
v1; el encadenado queda **3/3** y **2/2**. El plan se escribió en **todas** las
Ejecuciones, pero el SUT lo escribió en dos secciones (`## Pasos` + `## Testigos`)
y el parser solo leía la forma de una línea: de ahí el 1/3 y 1/2. La Ejecución 4
de la corrida 1 usó bien la desviación («sin navegador»); la 2 dejó
`tabla: 8 filas, 3 bloqueantes, 0 tras correcciones` y no marcó el paso.

La v3 alinea plantilla y parser con `## Testigos` y deja la línea final de
`design-match` en `tabla: N filas, 0 bloqueantes`; se mide en
[plan-de-pagina-v3](plan-de-pagina-v3.md). Este ciclo queda cerrado con la
medida de la v2.
