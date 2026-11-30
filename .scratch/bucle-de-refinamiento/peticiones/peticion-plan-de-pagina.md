# Añadir el plan de página a `desy-preflight-check`

**Fichero destino:** `skills/desy-preflight-check/SKILL.md` (ruta dentro de
`desy-skills`)

**Origen:** issue 45 y ADR-0023; Caso
`implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`, check
`encadenado-canonico`; evidencia del issue 42 (11/12 con el testigo obligatorio,
y la marca `MEDICIÓN:` que no se emitió ni una vez).

**Estado:** aplicada (PR #45 abierto; pendiente merge y `bump-pin`).

---

## 1. El cambio, en una frase

Que `desy-preflight-check`, al empezar una **página**, cree
`.desy/<pagina>.plan.md` con los cinco pasos del Flujo canónico, mande releerlo
antes de cada invocación y lo actualice con el **testigo** y el **criterio de
aceptación** de cada paso; `LISTO` solo al final, si están todos hechos o
declarados como desviación.

## 2. Por qué (evidencia)

El orden está escrito en nueve sitios y aun así falla **1 de cada 12** entregas
en la mejor versión medida. La marca de estado que vivía en la conversación no se
emitió ni una vez. El plan mueve ese estado a un fichero que el agente relee y
que el harness puede capturar y graduar como eje `plan`.

El plan no sustituye al Flujo canónico: lo **espeja**. Los pasos son los mismos
cinco de la tabla de «Posición en el workflow DESY».

```
check:      encadenado-canonico (11/12 en la vía 2, ADR-0022)
evidencia:  la marca MEDICIÓN: de design-match, leída y no emitida
esperado:   un plan releído antes de cada paso, con evidencia por paso
```

## 3. La sección que lo causa

La tabla de la secuencia obligatoria dice qué invocar y en qué orden, pero no
deja un estado que se relea al volver de cada skill:

> **Secuencia obligatoria para maquetar una página DESY:**
>
> | # | Invoca | Cuándo | Por qué |
> |---|---|---|---|
> | 1 | `desy-component-recognizer` | Si hay imagen de referencia | … |
> | 2 | `desy-choose-page-template` | Siempre | … |
> | 3 | `desy-implement-pattern`, … | Según la tabla del recognizer | … |
> | 4 | `desy-design-match` | Si hay imagen, **en bucle** | … |
> | 5 | `desy-validate-accessibility` | Siempre, al final | … |
>
> **Regla:** la página **no está terminada** hasta haber invocado
> `desy-design-match` **sobre la página ya implementada** (su última vuelta) y
> `desy-validate-accessibility`, y haber pasado el checklist de salida (Paso 5).

El paso 4 no dice «vuelve a leer el plan»; el paso 5 es un checklist de shell,
no un estado que sobreviva entre invocaciones. El agente tiene que recordar el
orden, y no lo recuerda.

La v2 del plan hace explícito el bucle del paso 4: `design-match` puede llamarse
varias veces; la **última** vuelta, sobre el HTML final, es la que cierra, con
`0 bloqueantes` o una desviación declarada.

## 4. Restricciones

- Solo para **maquetar una página**. Un componente suelto o una decisión no
  crean plan: el Caso que se mide es el de página.
- El plan vive en `.desy/<pagina>.plan.md`, **nunca** en `src/` ni en `dist/`:
  se colaría en los Checks de tokens y texto.
- No duplicar el contenido de los skills; el plan es una checklist con
  evidencia, no una segunda copia de las reglas.
- No cambiar `desy-design-match` ni `desy-validate-accessibility` en esta
  petición: en v1 el protocolo vive solo en `desy-preflight-check`.
- No pedir shell: el SUT no lo tiene. Escribir y leer el plan es con las
  herramientas de ficheros.
- No añadir un skill nuevo ni un `desy-ask`: la válvula es la línea
  `desviación: <paso> — <motivo>` del plan.
- El criterio de `design-match` es la **última** vuelta con `0 bloqueantes` o una
  desviación declarada; el harness comprueba el número, no solo la forma de la
  tabla.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills>`
- [ ] **Dos corridas de 6 intentos.** El Caso ya es PASA; lo que se mide es el
      eje `plan`: cuántas entregas cierran los cinco pasos con su testigo y su
      criterio. En `design-match`, la última vuelta con 0 bloqueantes o una
      desviación declarada.
- [ ] `encadenado` no baja de 11/12. Si el plan está completo pero el pase no
      sube, la observabilidad sigue siendo el resultado: el fallo se puede
      atribuir a un paso concreto.
- [ ] Criterio de muerte: si el plan no está completo en ninguna Ejecución y no
      permite atribuir el fallo, el cambio se archiva.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-preflight-check`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No tocar el guard `encadenado-canonico` ni el Caso para que pase.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicado en `desy-skills`, rama `skill/plan-de-pagina`, commit `6bbd219`, desde
el pin `77a8c7d`. La sección «Plan de página» está en
`skills/desy-preflight-check/SKILL.md` y el Paso 4 relee el plan antes de cada
invocación.

Medido en `desy-skills-test` con `--skills-local` sobre esa rama: dos corridas de
6 intentos (árbol `518ab46f…`). El Caso sigue PASA (1/3 correctas en cada
corrida). El plan se escribió en **12/12** Ejecuciones; completo en **5/6** y
**4/6** (2/3 y 1/3 de las entregas que cuentan). El encadenado quedó **3/3** y
**2/3**, sin mejora frente al 11/12: el plan se queda como eje **diagnóstico**,
no como gate.

Punto débil para v2: la evidencia de `design-match` a veces es un resumen y no
`tabla: N filas, M bloqueantes`.

**v2 (2026-11-30).** La sección pasa a una tabla Paso / Testigo / Está hecho
cuando; `design-match` se declara **iterativo** (la última vuelta, sobre el HTML
final, con 0 bloqueantes o una desviación declarada); el plan se cruza con el
transcript y `LISTO` se separa de la página. Commit `22a9213` en la misma rama.

La v2 se midió en dos corridas de 6 intentos: **2/3** y **2/2** entregas
correctas; el encadenado **3/3** y **2/2**; el plan **1/3** y **1/2**. La página
mejora, pero el SUT escribió el plan en `## Pasos` + `## Testigos` y el parser
solo leía la forma de una línea.

**v3 (2026-11-30).** La plantilla refleja las dos secciones y el parser las lee,
fusionando el testigo con su paso; `design-match` deja la línea final
`tabla: N filas, 0 bloqueantes` y la historia en `## Notas`. Commit `8c569db`.
La v3 se midió: plan **1/1** y **0/1**; el trigger cae a **1/6** en las dos
corridas (issue 43). El plan se queda como eje diagnóstico. PR #45 abierto;
queda el merge y el `bump-pin`.

Pendiente: PR de la rama y `bump-pin`.
