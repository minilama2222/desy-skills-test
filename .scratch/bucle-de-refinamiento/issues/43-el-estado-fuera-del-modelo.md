# 43: El encadenado no se arregla con prosa: el estado tiene que estar fuera del modelo

**What to build:** un **plan de página** como artefacto (`.desy/<pagina>.plan.md`)
que las skills lean y actualicen, y un Check que lo gradúe. La hipótesis: el
orden no falla porque el agente no lo sepa, sino porque el estado vive en su
memoria; en cuanto vive en un fichero, alguien puede leerlo —y un test,
verificarlo.

**Blocked by:** — (va después de la decisión de la vía 1, issue 42)

**Status:** ready-for-human

---

## La evidencia que lo motiva (2026-11-29)

Cuatro palancas probadas sobre el mismo Caso, todas de prosa:

| Palanca | encadenado |
|---|---|
| prosa genérica del grid | 4/6 |
| `design-match` en bucle (PR #42) | 4/6 |
| testigo obligatorio (vía 2) | **11/12** |
| skill de cierre (paso 6) | 5/7 |

Y un intento de estado **dentro de la conversación**: la marca
`MEDICIÓN: …` de `design-match`. Se leyó y **no se emitió ni una vez**. La
conclusión: el modelo no mantiene estado que solo existe en su contexto.

## La idea

El repo ya usa este patrón para su propio desarrollo: issues en `.scratch/` con
`Status:` y `Blocked by:`, un *frontier* que se calcula leyendo ficheros, y
`npm run verificar-tracker` que **falla el commit** si un `done` tiene casillas
sin marcar. El estado no solo se lee: se verifica.

El equivalente para el trabajo del SUT sería un plan por página:

```
.desy/pagina-formulario-paso-1.plan.md

## Pasos
- [x] implementar — implement-layout-patterns
- [x] medir — design-match · tabla: 6 filas, 0 bloqueantes
- [x] validar — validate-accessibility · h1 ✓ fieldset ✓ labels ✓ skip-link ✓
- [ ] cerrar
```

Reglas:

- Cada skill, al arrancar, **lee** el plan y se niega si su paso anterior no está
  hecho.
- Al terminar, **marca** su paso **con la evidencia** (la tabla, el checklist).
- El cierre solo dice `LISTO` si todos los pasos están hechos.
- **El grader lee el plan**: si el modelo marca sin medir, la evidencia exigida
  no está y el Check lo ve. Ésa es la diferencia con la marca de la conversación:
  aquí el estado se gradúa.

## La válvula de escape

Un flujo estricto sin salida acaba en improvisación silenciosa. Hace falta un
`desy-ask` (o una «desviación declarada» en el plan) que permita decir «esto no
sigue el orden porque X» y que quede escrito. Flujo estricto por defecto, salida
explícita.

## Preguntas abiertas

- ¿Dónde vive el plan: en el proyecto del usuario (`.desy/`) o en el sandbox?
  En el proyecto ensucia; en el sandbox no sobrevive a la sesión.
- ¿Se puede escribir `hecho` sin hacer el paso? Sí, pero la evidencia pedida
  hace que mentir sea más caro que hacerlo, y el Check lo detecta.
- ¿Un plan por página o un plan por proyecto con cola de páginas? Para una
  página es un plan; para un portal, una cola con `Blocked by` como la del
  tracker.
- ¿Entra en el Caso como artefacto nuevo (y por tanto en `expected/`)? Si entra,
  el Caso cambia de forma y hay que re-basar.

## Lo que no debe hacer

- No sustituir los Checks actuales: el plan es un eje más, no un atajo.
- No tocar el guard `encadenado-canonico` para que pase.
- No pedir shell: el SUT no lo tiene; leer y editar ficheros sí.
