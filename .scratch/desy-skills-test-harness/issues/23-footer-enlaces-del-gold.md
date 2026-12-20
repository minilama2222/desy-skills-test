# 23: Decidir si el Caso mide los enlaces del pie del Gold

**What to build:** Decidir si el Caso-página
`implement-pattern/patron-pagina-paso-1-nombre-nif` debe medir con un Check los
enlaces del pie que están en el Gold (`Por qué desy`, `Alcance`, `Novedades` y
`Soporte`) o declararlos fuera de alcance en `rubric.md`/prompt. Si el gate
humano aprueba medirlos, añadir el Check con su ancla y actualizar el Caso.

**Blocked by:** —

**Status:** needs-triage

- [ ] Decidir en el gate humano: medir los cuatro enlaces con un Check o declararlos fuera de alcance
- [ ] Si se mide: anclar el Check a una sección del skill que diga lo que mide; si no existe, declarar el hallazgo de skill y abrir Petición antes de tocar el Caso
- [ ] Si se mide: añadir el Check a `expected/checks.json`, actualizar `rubric.md` y sus tests
- [ ] Si se declara fuera de alcance: documentarlo en `rubric.md` y en `input/prompt.md`
- [ ] No implementar hasta superar el gate humano
- [ ] Pasar `npm run precommit`

## Origen

Acta de la sesión de prueba de `mesa-de-reports`:
[`revision-jueces-h3.md`](../../mesa-de-reports/sesiones/revision-jueces-h3.md),
pista 4, clasificada como `caso`/`rubrica`. El gate humano de la prueba solo
aprobó dejar este borrador en `needs-triage`; no autorizó tocar `casos/`, Checks,
rúbricas, `vendor/`, `desy-skills`, `reports/suite` ni `reports/ejecuciones`.

## La evidencia

- La nota del juez de visión
  `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual.md:16`
  dice que la página generada omite en el pie los enlaces `Por qué desy`,
  `Alcance`, `Novedades` y `Soporte` que sí aparecen en el Gold.
- En `reports/juez/implement-pattern/patron-pagina-paso-1-nombre-nif-visual/artefacto.html`
  (pie, líneas 498–515) y en `artefactos["dist/formulario-identidad.html"]` de la
  Ejecución 107 (líneas 504–515) el `<ul>` del footer solo tiene `Accesibilidad`
  y `Mapa web`.
- `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/input/gold.html`
  tiene además los cuatro enlaces citados (líneas 464, 469, 474 y 479), junto a
  `Accesibilidad` y `Mapa web` (líneas 484 y 489).
- La Ejecución
  `reports/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/107.json`
  (fecha `2026-12-16`, `arbolHash` `e438c867…`) es `EXCELENTE`; los Checks
  `footer-feder` y `footer-sin-plurifondo` pasan. Ningún Check mide esos cuatro
  enlaces. La
  `casos/implement-pattern/pagina/patron-pagina-paso-1-nombre-nif/rubric.md`
  tiene guards del Framework (a11y, fidelidad y tokens), el guard propio
  `encadenado-canonico` (proceso) y los guards propios `footer-feder` y
  `footer-sin-plurifondo`, y qualities de campos, casilla y acciones; su «Fuera
  de alcance de este Caso» excluye la comparación pixel a pixel y añadir el
  scorecard (ticket 12).
- **Limitación de procedencia:** la Ejecución 107 no trae
  `seccionesCitadas`/`skillsCitados`, y el `vendor/desy-skills` actual tiene
  `arbolHash`
  `43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385` (pin
  `7d89a83`), distinto de `e438c867…`. No se puede verificar contra el árbol
  medido; el contraste con los skills es contra el árbol actual y se marca como
  limitación.
- Como contexto, `desy-choose-page-template` → «Bloques disponibles en las
  plantillas» y «Anti-patrones (errores frecuentes)» desaconseja hacer override de
  `footerBlock`, y `_page.footer.njk` del starter fija `Accesibilidad` y
  `Mapa web`. En el árbol actual no se localiza una sección que prescriba los
  cuatro enlaces del Gold; si se decide medirlos, hay que comprobarlo contra el
  árbol que se mida.

## La pregunta a decidir

1. **Medir los enlaces con un Check.** Un Check nuevo haría visible la
   diferencia que vio el juez visual y evitaría que un `EXCELENTE` oculte que el
   pie no reproduce el Gold. Exige anclarlo a una sección que diga lo que mide;
   si no existe, es hallazgo de skill/Petición (ver abajo).
2. **Declararlo fuera de alcance en `rubric.md`/prompt.** Dejar escrito que los
   cuatro enlaces del Gold no se miden y por qué (por ejemplo, porque el footer
   por defecto del starter trae solo dos y `desy-choose-page-template` desaconseja
   override de `footerBlock`), para que la ausencia no parezca un hueco olvidado.
   No cambia Checks ni la medida del Caso.

La decisión es del mantenedor en el gate humano; la mesa no decide por él.

## Implicación de anclaje

Si se añade un Check, `CODING_STANDARDS.md` («An anchoring a Check adds a line,
it does not replace the prose») exige anclarlo a una sección del `SKILL.md` que
**diga lo que el Check mide**. Si no existe una sección que prescriba esos cuatro
enlaces del pie, no se inventa el ancla: es un hallazgo de skill y debe pasar
antes por una Petición del bucle `refinar-skill` (o decidirse que el Gold no
manda en ese punto y declararlo fuera de alcance en la rúbrica/prompt).

## Por qué es un ticket de harness

La pista sobrevive a la verificación y afecta a lo que el Caso mide (o declara
no medir), no a un cambio directo de skill. Por eso se clasifica como
`caso`/`rubrica` y vive en `.scratch/desy-skills-test-harness/issues/`; si el
gate concluye que hace falta una sección de skill, el cambio de skill se canaliza
aparte como Petición.

## Notas

- No se implementa nada hasta el gate humano.
- Este ticket no modifica `casos/`, Checks ni rúbricas.
- No se creó ninguna Petición en la sesión de origen.
