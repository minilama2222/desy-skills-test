# El Grade mide la página; el encadenado se reporta como eje propio

Medido el 29/11/2026, cerrando el issue 42 del bucle de refinamiento. Cuatro
palancas de conducta probadas sobre el mismo Caso, todas de prosa:

| Palanca | `encadenado-canonico` |
|---|---|
| prosa genérica del grid | 4/6 |
| `design-match` en bucle (PR #42) | 4/6 |
| testigo obligatorio (vía 2) | **11/12** |
| skill de cierre, paso 6 | 5/7 |

La mejor versión deja **1 de cada 12** sin cerrar. El guard exige «siempre».

## El hecho

`grado()` hacía:

```ts
const guardFalla = detalle.some((d) => d.severity === "guard" && !d.passed);
if (guardFalla) return { grade: "INACEPTABLE", detalle };
```

`encadenado-canonico` es un guard (`weight: 0`), así que **una página perfecta
que no se midió al final sale `INACEPTABLE`**, igual que una que no compila. El
Grade deja de responder «¿qué tal la página?» y responde «¿cerró el sistema
entero?».

El fallo no es del skill que se mide: es del **encadenado**, una propiedad del
repo entero bajo un modelo estocástico. Mezclarlos hace que el Scorecard —que
dispara el bucle de refinamiento— diga «este skill es malo» cuando lo que falló
fue el proceso.

## Decisión

1. **El Grade mide la página.** Los guards de la página (`un-solo-h1`, `tokens`,
   `fidelidad-*`) siguen capando a `INACEPTABLE`. El guard de flujo
   (`assert.kind === "flujo_canonico"`) **no capa**.
2. **El encadenado se reporta aparte.** El Scorecard lleva
   `encadenado: { ok, total }`, contado sobre las Ejecuciones **con artefacto**
   (una que no entregó no es un fallo de cierre: es un fallo de entrega, y ya se
   cuenta en `sinArtefacto`). El informe por Caso lo imprime y avisa cuando no
   está completo.
3. **El check no cambia.** Sigue midiendo lo mismo y sigue en rojo cuando toca.
   Lo que cambia es **dónde se apunta el rojo**.
4. **El Caso no se declara cerrado con el encadenado roto.** El eje se ve en la
   cabecera; quien lea el Scorecard no puede confundir «página bien» con «trabajo
   cerrado».

## Por qué no se elige otra cosa

- **Seguir escribiendo prosa** ya está medido: cuatro intentos, techo 11/12. El
  quinto sería el mismo experimento con otro nombre.
- **Separar el Caso en dos** (página / encadenado) consigue lo mismo con más
  coste: un Caso nuevo con su Gold y su mantenimiento, y el Caso-página pierde la
  razón por la que se creó (el Slice 2 era probar el encadenado de punta a punta).
- **Solo documentarlo** no arregla el dato: el Scorecard seguiría diciendo
  `INACEPTABLE` para un skill que entregó una página perfecta.

## Consecuencias

- `replay-grader` mostrará **DERIVA** en las Ejecuciones guardadas cuyo Grade
  cambia (las que fallaban solo por el encadenado). Es un cambio de vara
  deliberado, no una regresión: se re-graduan con la vara nueva.
- El guard sigue siendo el criterio del **cierre del Caso**: el eje `encadenado`
  tiene que estar completo para declarar el trabajo terminado.
- Si en el futuro se quiere atacar la causa y no el síntoma, el camino es el
  issue 43: el estado fuera del modelo (plan de página graduable).
