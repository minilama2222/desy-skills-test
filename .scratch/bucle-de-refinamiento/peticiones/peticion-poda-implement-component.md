# Podar `desy-implement-component` a un procedimiento y dejar la referencia en sus dueños

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (dentro de
`desy-skills`). La poda obliga a tocar los punteros de
`skills/desy-styles-reference/SKILL.md`, `skills/desy-implement-pattern/SKILL.md`
y `skills/desy-component-recognizer/SKILL.md`; y, en este repo, la afirmación de
`src/tier-rapido.ts` que hoy se ancla a «Ejemplo 1».

**Origen:** análisis de tamaño del pin `d8b8c8a` y sesión humana 4
([`medidas/57`](../medidas/57-sesion-humana-4/README.md)). Los PRs #55 y #57
corrigieron dos parámetros inventados en el ejemplo de tabla (`pagination` e
`id`): la misma clase de deriva que producen las otras cachés de referencia.

**Estado:** aplicada — PR #58 mergeado en `f6587d3`; pin `f6587d3`.

**PR:** https://github.com/minilama2222/desy-skills/pull/58

---

## 1. El cambio, en una frase

Que `desy-implement-component` sea el **procedimiento** de implementar un
componente (elegir macro, leer `params.<X>.yaml`, adaptar, barrer, validar,
entregar) y que la **referencia** que hoy copia —tipografía, plantillas,
checklist WCAG, mapeo de 57 componentes y tres ejemplos largos— viva solo en el
skill que la posee, con un puntero desde aquí.

## 2. Por qué (evidencia)

El fichero del pin `d8b8c8a` mide **777 líneas, 5.888 palabras, 45,8 KB**: es el
skill más grande del repo. **391 líneas (el 50,3 %)** son bloques que ya tienen
dueño en otro skill:

| Bloque | Líneas | Dueño actual | Qué pasa hoy |
|---|---:|---|---|
| Clases tipográficas (catálogo, combinaciones, reglas, «por qué importa») | 78–110 (33) | `desy-styles-reference` | La tabla está duplicada; el skill de estilos dice «Documentado en detalle en `desy-implement-component`»: el puntero va al revés |
| Plantillas oficiales (10 base + 6 spinners + extender + anti-patterns + catálogo visual) | 111–161 (51) | `desy-choose-page-template` | La tabla de selección de 10 plantillas está duplicada; los spinners y el «cómo extender» solo viven aquí, en un skill de componentes |
| Checklist de accesibilidad WCAG 2.2 AA | 536–595 (60) | `desy-validate-accessibility` | Es un **subconjunto**: al de `validate-accessibility` le sobran categorías que aquí faltan (navegación, migas, `aria-label` de paginación, menú móvil) |
| Mapeo de componentes (57, con URLs) | 448–535 (88) | catálogo oficial + `catalog.json` (57 componentes, 653 ejemplos) | Es una caché de la documentación: 57 filas de URLs que hay que mantener a mano y que el catálogo ya resuelve |
| Examples 1–3 (Angular, tabla con acciones, modal Ionic) | 596–754 (159) | `desy-angular-translator` + `desy-implement-pattern` + docs oficiales | `implement-pattern` y `component-recognizer` citan el «Ejemplo 2» como fuente del patrón de acciones de tabla |

La deriva no es teórica: en el ejemplo de `componentTableAdvanced` había un
`"pagination"` que el yaml no tiene (corregido en #55) y un `"id"` que el macro no
lee (corregido en #57). Las otras cachés del mismo fichero no tienen un Caso que
las mida.

El propio repo lo pide en `CONTRIBUTING.md`:

> - [ ] El SKILL.md es lean (no copy-paste de toda la doc de DESY)

Y el README ya no acierta con el tamaño: declara **37,3 KB** para un fichero de
**45,8 KB**, y lo describe con «tipografía semántica» y «catálogo de las 16
plantillas oficiales del starter», que es justo lo que esta Petición retira.

La poda tiene tres consecuencias que no se pueden dejar colgando:

```
check:      desy-styles-reference → «Tipografía» dice «Documentado en detalle en desy-implement-component»
esperado:   la fuente de la tipografía es desy-styles-reference (AGENTS.md: token authority)

check:      desy-implement-pattern → «Acciones de tabla» cita «desy-implement-component → Ejemplo 2»
esperado:   el patrón oficial `https://desy.aragon.es/patrones-acciones-tabla.html.md`

check:      desy-component-recognizer → «tabla-advanced» cita «desy-implement-component → Ejemplo 2»
esperado:   el mismo patrón oficial, no un ejemplo de otro skill

check:      checklist-casos afirma que el skill no dice «página de prueba» en «Ejemplo 1»
esperado:   la afirmación se ancla a una sección que sobrevive (Workflow o Gotchas)
```

## 3. La sección que lo causa

> ## Clases tipográficas de DESY (usar SIEMPRE, nunca utility classes Tailwind)
>
> **Regla fundamental:** para tipografía en un proyecto DESY, usa las **clases
> semánticas de la librería**, NUNCA utility classes Tailwind como `text-3xl
> font-semibold`…

> ## Plantillas oficiales del starter (cuándo usar cada una)
>
> El proyecto `desy-html-starter` incluye **16 plantillas oficiales** (10 base + 6
> spinners) en `src/`. Son el **punto de partida correcto** para cualquier página
> nueva…

> ## Checklist de accesibilidad WCAG 2.2 AA
>
> Aplica a cada componente que generes:
>
> ### General
> - [ ] **Landmarks presentes:** `<header>`, `<nav>`, `<main>`, `<footer>` en la página
> …

> ## Mapeo de componentes (subset crítico)
>
> Las URLs siguen el patrón: `https://desy.aragon.es/componente-<nombre>-codigo.html.md`…

> ## Examples
>
> ### Ejemplo 1: Botón "Enviar" en desy-angular
> ### Ejemplo 2: Tabla con acciones en lote en desy-html (patrón `acciones-de-tabla`)
> ### Ejemplo 3: Modal de confirmación destructiva en desy-ionic

## 4. Restricciones

- **No perder la información, moverla a su dueño.** La tipografía (las 3
  combinaciones y las 4 reglas prácticas) se mueve a
  `desy-styles-reference` → «Tipografía»; la tabla de 10 plantillas ya está en
  `desy-choose-page-template`; los 6 spinners y el «cómo extender una plantilla»
  se añaden allí como nota breve. El checklist WCAG no se mueve: ya es un
  superconjunto en `desy-validate-accessibility`.
- **Lo que sí se queda aquí, porque no lo posee nadie más:** la regla de los
  macros compuestos (`items: []`), el ejemplo mínimo correcto de
  `componentInputGroup`, el ejemplo de `componentTableAdvanced` con `wrapper` y
  `hasPrevious` (el testigo del barrido), los patrones de ancho `w-full` /
  `lg:w-full` / `w-44 lg:w-full` / `attributes.size`, la tabla de tamaños
  `--sm/base/--lg`, la flecha diagonal del enlace externo, las notas de decisión
  de migas / tabs / footer FEDER y el barrido de parámetros.
- **No convertir el skill en un índice de enlaces.** El procedimiento (Pasos
  1–5) se queda entero; lo que se va es la referencia copiada.
- **Los tres ejemplos largos se sustituyen por un esqueleto mínimo** de import +
  llamada (≤12 líneas). Los punteros de `implement-pattern` y
  `component-recognizer` al «Ejemplo 2» se cambian al patrón oficial.
- **La afirmación de `src/tier-rapido.ts`** que hoy mira «Ejemplo 1» se re-ancla
  a una sección que sobrevive; el hecho («la petición de copiar la página de
  prueba está sin aplicar») no cambia.
- **El README de `desy-skills`:** se actualiza la fila de
  `desy-implement-component` (descripción y tamaño). Las demás filas están
  desactualizadas y se dejan para otra Petición.
- **No tocar** `node_modules/desy-html`, `assets/catalog.json`, `pin.json` ni
  `vendor/desy-skills/`. No se re-pinea desde aquí.

## 5. Cómo se valida

- [ ] `npm run checklist-casos -- --skills-local /root/work/desy-skills-poda`:
      ninguna afirmación en `sin-seccion`; la de «página de prueba» sigue vigente
      en su nueva sección.
- [ ] En `desy-skills-test`, sobre la rama del cambio y con los skills locales,
      los **cuatro** Casos de `implement-component`, dos corridas cada uno:
      ```bash
      for caso in boton-primario tabla-advanced-parametros paginacion-estado eleccion-de-componente; do
        npm run run -- --skill implement-component --case "$caso" \
          --skills-local /root/work/desy-skills-poda --n 2
      done
      ```
- [ ] **PASA sostenido**: 2/2 por Caso, entregas contadas por separado. Los
      Casos no se tocan para que pasen.
- [ ] `npm run suite` completa antes del `bump-pin` (gate humano). La suite es
      la regresión de los otros skills: la poda no debe mover sus Grades.
- [ ] Si un Caso cae, el skill perdió algo que el Caso mide: se restaura **el
      mínimo** que lo explica, no el bloque entero.
- [ ] Si no supera esto, el cambio no se mergea.

**Objetivo de tamaño:** ~300 líneas / ~20 KB. No es un número contractual; es el
orden de magnitud de «mitad procedimiento, mitad referencia imprescindible». Si
la poda deja 500 líneas, no ha podado: ha maquillado.

## 6. Skills sugeridos para el agente

- `desy-implement-component` (el que se poda)
- `desy-styles-reference` (recibe la tipografía y cambia el puntero del mapeo)
- `desy-choose-page-template` (recibe los spinners y el «cómo extender»)
- `desy-implement-pattern` y `desy-component-recognizer` (cambian el puntero al
  «Ejemplo 2»)
- `desy-validate-accessibility` (es el dueño del checklist; no se toca)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar los Casos, sus Checks ni sus pesos para que la poda pase.
- No dejar el skill como un sumario de enlaces sin el procedimiento.
- No mover la referencia a un `references/` nuevo: los dueños ya existen y
  duplicarla otra vez es el problema que se está arreglando.
- No llevar al skill la historia («benchmark 2026-06-07», «por qué este gap
  existía»): la historia va en la Petición, no en el `SKILL.md`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `improve/poda-implement-component` (PR #58, mergeado en `f6587d3`;
pin `f6587d3`). El `SKILL.md` pasa de 777 a **392 líneas / 23,1 KB** (-49,6 %):
se quedan el procedimiento, los macros compuestos, los cuatro patrones de ancho,
la tabla de tamaños, la flecha del enlace externo y las notas de decisión; se
van la tipografía, las plantillas, el checklist WCAG, el mapeo de 57 componentes
y los tres ejemplos largos.

Quedó en 392, no en 300: los ~90 de más son la referencia propia que no tiene
otro dueño (los ejemplos de los macros compuestos, los anchos, los tamaños y la
flecha). No queda ningún bloque duplicado.

Los punteros se actualizaron:

- `desy-styles-reference`: la tipografía es suya; se le mueven las 3
  combinaciones y las 4 reglas; el «Mapeo de componentes» pasa al catálogo
  oficial y a `node_modules`.
- `desy-choose-page-template`: recibe los 6 spinners y el «cómo extender».
- `desy-implement-pattern` y `desy-component-recognizer`: el «Ejemplo 2» pasa al
  patrón oficial `https://desy.aragon.es/patrones-acciones-tabla.html.md`.
- `desy-skills-test`: la afirmación de «página de prueba» se re-ancla de
  «Ejemplo 1» a «Workflow» (`src/tier-rapido.ts`).

Medido con `--skills-local /root/work/desy-skills-poda --n 2`:

| Caso | Resultado |
|---|---|
| `implement-component/boton-primario` | 2/2 EXCELENTE |
| `implement-component/eleccion-de-componente` | 2/2 EXCELENTE |
| `implement-component/tabla-advanced-parametros` | 2/2 EXCELENTE |
| `implement-component/paginacion-estado` | 2/2 EXCELENTE |

`npm run checklist-casos -- --skills-local /root/work/desy-skills-poda`: las
cuatro afirmaciones vigentes, ninguna en `sin-seccion`.

Suite completa con `--skills-local /root/work/desy-skills-poda` (17 Casos × 3
entregas, 51m 30s): **17/17 PASA, 0 SUSPENDE, 0 INDETERMINADO**. El árbol medido
es `9e3c7358…`, el mismo que se mergeó y se pinneó.
