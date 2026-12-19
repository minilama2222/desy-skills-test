# card-con-boton: abrir la librería sin glob y no copiar el andamiaje del starter

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** Caso `implement-component/card-con-boton`, checks `usa-macro-card` y `boton-transparente`, Ejecución 1 del pin `638f61a` (árbol `2b4423bc…`)

**Estado:** aplicada — merge #64 en `f30c1a5`; pin `f30c1a5`; suite 19/19 PASA. Queda `card-con-boton` 2/3 por el check `boton-transparente` (a revisar).

---

## 1. El cambio, en una frase

Que el SUT abra la carpeta de la librería con `read` o `cat` cuando el `glob`
no ve `node_modules`, no copie los `test-component*` del starter y, si el botón
de la card tiene texto genérico, lo ate al título con `aria-labelledby` o
`aria-describedby`.

## 2. Por qué (evidencia)

La Ejecución 1 de `card-con-boton` falló `usa-macro-card` y
`boton-transparente`. El transcript muestra que el SUT **no encontró**
`componentCard`:

```
glob:      node_modules/desy-html/src/templates/components/card/*
salida:    No files found
glob:      node_modules/desy-html/src/templates/components/*card*/
salida:    No files found
glob:      node_modules/desy-html/src/templates/**/*card*
salida:    No files found
glob:      node_modules/desy-html/src/templates/components/*
salida:    No files found
glob:      node_modules/desy-html/*
salida:    No files found
glob:      node_modules/*
salida:    No files found
read:      node_modules/... → nunca
```

El `glob` del agente ignora `node_modules` (está en `.gitignore`). El SUT leyó
los únicos componentes que veía en `src/templates/components/`
(`test-component` y `test-component-caller`), copió ese andamiaje y escribió su
propio `_macro.card-tramite.njk` con un `<article>` y `componentButton` con
`c-button--primary`.

Las Ejecuciones 2 y 3 hicieron lo contrario: `read` sobre
`node_modules/desy-html/src/templates/components/card/`, leyeron
`_examples.card.njk` y `_template.card.njk`, envolvieron `componentCard` con
`caller` y usaron `c-button--transparent`. Las dos salieron **EXCELENTE**. La
diferencia es el camino de descubrimiento, no el diseño de la card.

## 3. La sección que lo causa

En «Paso 1: Encuentra el macro y su carpeta»:

> La fuente es `node_modules/desy-html/src/templates/components/<X>/` (o el
> equivalente de la librería). La doc oficial sigue el patrón
> `https://desy.aragon.es/componente-<nombre>-codigo.html.md` para HTML y
> `https://desy.aragon.es/angular-md/demo-<nombre>.md` para Angular; el catálogo
> completo está en `https://desy.aragon.es/componentes.html.md`.

Y en «Paso 2: Lee el yaml y los ejemplos», el bloque `bash` con `ls` y `cat`.

En la línea de `componentCard`:

> Si el botón tiene texto genérico («Ver más», «Más»), apunta al título con
> `aria-labelledby` o `aria-describedby` (ver
> `desy-validate-accessibility` → «Botones»).

## 4. Restricciones

- No cambiar el check `boton-transparente` ni `expected/checks.json`: esta
  Petición no prescribe la clase del botón. El botón puede ser transparente o no.
- No cambiar el ejemplo de «Cards grid» ni el Caso `card-con-boton`.
- La fuente de tokens sigue siendo `desy-styles-reference`; no se duplican aquí.
- No tocar `vendor/desy-skills/` ni re-pinear `desy-skills-test`.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-component --case card-con-boton --n 3 --skills-local <ruta de desy-skills>`
- [ ] **PASA sostenido**: dos corridas de 3 entregas, contadas por separado; 3/3
      en cada una, sin `usa-macro-card`.
- [ ] Si `boton-transparente` sigue fallando, se presenta como check a revisar;
      no se cambia el skill para forzarlo.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-validate-accessibility` (solo para el nombre accesible del botón)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertir la nota de descubrimiento en una regla de estilo: `node_modules`
  se abre con `read`/`cat`, pero la clase del botón no se prescribe.

## 8. Declaración de cierre (la rellena el agente que aplica)

Medida en el worktree `improve/card-con-boton` (PR #64, commit `ad2db56`) con
`card-con-boton --n 3 --skills-local`, dos corridas consecutivas:

| Corrida | Ejecuciones | Grade | `componentCard` | `c-button--transparent` | Fallos |
|---|---|---|---|---|---|
| 1 | 7, 8, 9 | 3/3 EXCELENTE | sí | sí | — |
| 2 | 10, 11, 12 | 3/3 EXCELENTE | sí | sí | — |

**6/6 entregas EXCELENTE**, sin `usa-macro-card` ni `boton-transparente`. Las
seis leen `node_modules/desy-html/.../card/` con `read` (5–9 lecturas por
entrega). La Ejecución 11 hizo 8 globs vacíos sobre `node_modules` y aun así
siguió con `read` (13 lecturas): la nota de «Cómo abrirla» funciona incluso
cuando el SUT insiste con el glob.

El check `boton-transparente` sigue sin prescribirse en la prosa; las seis
entregas del worktree lo cumplen porque leen `_examples.card.njk`
(`withButton`), no porque el skill imponga la clase.

**Suite completa con el pin `f30c1a5`:** **19/19 PASA** (59/59 entregas).
`card-con-boton` queda **2/3**: una entrega usa `componentCard` y
`componentButton` con `c-button--base`; el check `boton-transparente` exige
`c-button--transparent`. Es un **check a revisar**, no una vuelta al skill: el
botón puede ser transparente o no. La Petición no prescribe la clase, así que
el cambio de skill está validado; el 3/3 depende de ese check.

**Check corregido (2026-12-19):** `boton-transparente` → `boton-componente`
(`componentButton`); la rúbrica acepta transparente, base o primaria. No se ha
vuelto a medir el Caso por instrucción del humano; la Evidencia guardada de la
Ejecución 1 se re-graduó con el check nuevo (`BUENO` → `EXCELENTE`) y
`replay-grader` queda en 59/59 sin derivas.
