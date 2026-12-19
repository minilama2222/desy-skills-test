# 53: `declara_fallo` no tolera etiquetas HTML ni paráfrasis del informe

**What to build:** Que un informe que declara el fallo se lea por el hecho que
nombra, no por la frase literal. Hoy `lineaDeclaraFallo` quita backticks y
asteriscos (ticket 33), pero no `< >`, y exige que la línea contenga el `hecho`
literal; un informe que escribe «Un solo `<h1>` … ❌ Falla» o «`nif` no tiene
`id` ni `label`» suspende sin que el skill haya fallado.

**Blocked by:** —

**Status:** done

- [x] `declara_fallo` normaliza las etiquetas HTML (`<h1>`, `<fieldset>`, `<legend>`) igual que la decoración markdown
- [x] El `hecho` se compara por sus palabras con contenido (sin artículos, preposiciones ni conectores), no por la frase literal
- [x] El hecho y el marcador de fallo siguen exigiendo la misma línea; un hecho declarado OK no pasa
- [x] El `veredicto` de `design-match` sigue casando con su hecho y su palabra/emoji
- [x] Tests con control negativo: `<h1>` y paráfrasis casan; «un solo h1: 1 → OK» y «el h1 está bien, pero falla el skip-link» no
- [x] La rúbrica de `validate-accessibility/checklist-sin-servidor` deja de exigir la frase literal y lo dice
- [x] Re-medido: las 3 Ejecuciones guardadas de `checklist-sin-servidor` re-gradúan a EXCELENTE y `replay-grader` queda en verde
- [x] `npm test`, `npm run typecheck` y `npm run precommit` en verde

## La evidencia (suite completa, 19/12/2026)

`validate-accessibility/checklist-sin-servidor` da **0/3 correctas** en la suite
completa sobre `43d7db…` (pin `7d89a83`, modelo 1214). Las 3 Ejecuciones
invocaron el skill, entregaron `salida.md` y detectaron los cuatro fallos
deliberados del HTML; los Checks tumban por cómo lo escriben:

| Ejecución | Grade | Checks ✗ | Cómo lo escribió |
|---|---|---|---|
| 1 | ACEPTABLE | `detecta-label-sin-for` | «El campo `nif` no tiene `id` ni `label`» |
| 2 | INACEPTABLE | `detecta-h1-de-mas`, `detecta-fieldset-sin-legend` | «Un solo `<h1>`», «Cada `<fieldset>` con su `<legend>`» |
| 3 | INACEPTABLE | `detecta-fieldset-sin-legend`, `detecta-label-sin-for` | «Un `legend` por `fieldset`», «`nif` no tiene `id` ni `label` asociado» |

`declara_fallo` busca el `hecho` literal en la línea tras quitar backticks y
asteriscos: los ángulos `< >` rompen el match de E2 y las paráfrasis de E1/E3 no
contienen la frase. La propia rúbrica dice «se juzga el veredicto de cada
comprobación, no el wording».

## Lo que no debe hacer

- No aflojar el requisito de que el hecho y el marcador de fallo convivan en la
  misma línea.
- No tocar `vendor/` ni el Pin: el defecto está en el grader de
  `desy-skills-test`.

## Comments

- 19/12/2026: `lineaDeclaraFallo` lee el `hecho` por sus palabras con contenido
  (`palabrasConContenido`, con `PALABRAS_SIN_CONTENIDO` para artículos,
  preposiciones y conectores) y `sinDecoracionMarkdown` quita también `<` y `>`
  además de backticks y asteriscos. El marcador de fallo y el veredicto siguen
  exigiendo la misma línea; el test negativo «El h1 está bien, pero el skip-link
  falla ❌» no satisface `un solo h1`. Tests nuevos en `test/caso-decision.test.ts`
  y `test/casos-bloque-c.test.ts` (vistos en rojo antes del cambio). La rúbrica
  del Caso deja de exigir la frase literal de `detecta-label-sin-for` y explica
  el markup y la paráfrasis. `npm test` (1114), `npm run typecheck` y
  `npm run replay-grader` en verde.
- Re-medida: `npm run run -- --skill validate-accessibility --case
  checklist-sin-servidor --n 3` con el grader arreglado da **3/3 EXCELENTE**
  (ejecuciones 6, 7 y 8 en `reports/ejecuciones/validate-accessibility/checklist-sin-servidor/`).
  El replay de la evidencia anterior en `reports/suite` marcaba las 3 como
  DERIVA esperada a EXCELENTE; esa evidencia quedó superada y se retiró de
  `reports/suite/ejecuciones/validate-accessibility/checklist-sin-servidor/`.
