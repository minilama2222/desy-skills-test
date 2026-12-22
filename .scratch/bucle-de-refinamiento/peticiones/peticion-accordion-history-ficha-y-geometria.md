# `accordion-history`: ficha de implementación, bugs y geometría del timeline

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ficha nueva) y
`skills/desy-styles-reference/SKILL.md` (aclaración de alcance de las utilidades
del macro) (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PRs #68 y #71 mergeados en `b58b627` y `6e5fddd` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-implement-component` tenga una ficha de `accordion-history` con sus
parámetros, un ejemplo de historial/seguimiento de trámite, los dos bugs que
documenta el macro y la geometría del timeline; y que
`desy-styles-reference` aclare que las utilidades crudas que vienen dentro del
macro no son deuda del maquetador.

## 2. Por qué (evidencia)

`accordion-history` es el componente principal de la página maquetada (7 ítems
en `src/tramite-detalle-redis-seguimiento.html:422-463`, con
`allowMultiple: true` en la línea 424 y `open: true` en el séptimo en la 461),
pero no hay ninguna mención en los `SKILL.md` de `desy-*`. Sí hay 4 menciones
en los assets de `desy-component-recognizer`
(`assets/catalog.json:363,420,433` y `assets/catalog-summary.md:7`), que son
descripciones visuales del catálogo, no una ficha de implementación.

El macro y sus parámetros están en
`node_modules/desy-html/src/templates/components/accordion-history/`:
`_template.accordion-history.njk`, `params.accordion-history.yaml` y
`_examples.accordion-history.njk`. La plantilla documenta en sus líneas 12-17
dos bugs conocidos:

```
check:      ficha de accordion-history en los skills
evidencia:  grep -rn "accordion-history" skills/desy-*/SKILL.md → 0 resultados
            el macro está en node_modules/desy-html/src/templates/components/accordion-history/
esperado:   ficha con params, ejemplo de seguimiento, bugs y geometría
```

Los dos bugs documentados en el comentario de `_template.accordion-history.njk:12-17`:

1. con varios ítems `open: true` al inicio, solo abre el último;
2. con `allowToggle: true` y un ítem abierto al inicio, el texto
   «Mostrar/Ocultar» solo muestra «Ocultar» y no vuelve a «Mostrar» al cerrar.

La geometría del timeline depende de clases Tailwind crudas: en el macro hay 21
usos (`_template.accordion-history.njk:56,129-183`): `-my-px`, `-top-px`,
`-left-5`, `-left-6`, `h-6`, `top-6`, `top-5`, `w-3 h-3`, `border-2`, etc.; y en
la página el maquetador usó `mt-6` como espaciador 6 veces (líneas
44,76,96,116,136,150). `desy-styles-reference` prohíbe las utility Tailwind por
defecto («Errores típicos que evita» y «Anti-patterns»), pero también dice en
«Cuándo usarla» que no se use para implementar componentes con macro existente
porque «la macro ya aplica tokens — no tocar». El matiz que falta: las clases
crudas del macro son de la librería; las de la página (como `mt-6`) sí son del
maquetador y necesitan una explicación cuando la paridad al píxel las exige.

## 3. La sección que lo causa

No hay una sección que lo cause: es una ausencia. En `desy-implement-component`
→ «Macros compuestos», «Macros con `caller`» y «Macros atómicos» se listan otros
componentes, pero `accordion-history` no aparece. En `desy-styles-reference` →
«Cuándo usarla»:

> **NO usar para:** implementar componente con macro existente (la macro ya aplica tokens — no tocar) …

y en «Errores típicos que evita» / «Anti-patterns»:

> ❌ **Utility classes Tailwind por defecto** en lugar de tokens del proyecto: `text-blue-700`, `p-4`, `text-3xl font-semibold` rompen la coherencia cromática y tipográfica del sistema.

### Texto propuesto

Añadir en `desy-implement-component` una ficha `### componentAccordionHistory —
historial/seguimiento` con:

- **Cuándo usarlo:** timeline de fases de un trámite o historial de estados.
- **Macro y params:** `componentAccordionHistory`; `idPrefix`, `headingLevel`,
  `allowToggle`, `allowMultiple`, `showControl`, `classes`, `attributes`,
  `items[]` con `id`, `headerHtml`, `html`, `status`
  (`past`/`current`/`pending`/`muted`/`currentmuted`), `open`, `show`/`hide`.
  Puntero a `params.accordion-history.yaml` y `_examples.accordion-history.njk`
  de `node_modules/desy-html/src/templates/components/accordion-history/`.
- **Ejemplo mínimo:** un historial de trámite con 7 fases, `allowMultiple: true`
  y una fase `open: true`, con el contenido de cada fase en `html`.
- **Bugs conocidos:** los dos del comentario del macro; advertir que con varios
  `open` al inicio solo se abre el último y que `allowToggle` no restaura el
  texto «Mostrar» en el caso documentado. No prometer que la librería los haya
  corregido.
- **Geometría del timeline:** documentar las clases crudas que usa el macro
  (`-my-px`, `-top-px`, `-left-5`, `-left-6`, `h-6`, `top-6`, `top-5`,
  `w-3 h-3`, `border-2`…) y que el espaciador interno del contenido puede
  requerir una clase cruda como `mt-6` para paridad al píxel; si se usa, es una
  excepción justificada por el gold, no un token inventado.

Añadir en `desy-styles-reference` → «Cuándo usarla» o «Anti-patterns» una nota:

> Las utilidades Tailwind crudas que vienen dentro de la plantilla de un macro
> de `desy-html` (por ejemplo la geometría de `accordion-history`) son
> responsabilidad de la librería: no las reescribas ni las sustituyas por
> tokens desde la página. La prohibición de utilidades por defecto aplica al
> HTML y a los parámetros que escribe el maquetador; si una clase cruda es
> necesaria para reproducir el gold, documéntala como excepción en la ficha del
> componente.

## 4. Restricciones

- No tocar `node_modules/desy-html` ni `desy-html` (los bugs son de la librería; el skill solo los advierte).
- No tocar `assets/catalog.json` ni `assets/catalog-summary.md`.
- No afirmar que `accordion-history` no existe en ningún sitio: existe en `node_modules/desy-html` y en el catálogo visual de `desy-component-recognizer`; falta la ficha de implementación.
- No prometer que los bugs están corregidos.
- No convertir la excepción de `mt-6` en una invitación a usar cualquier utilidad Tailwind por defecto.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en los skills.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-implement-component` contiene la ficha de `accordion-history` con params, ejemplo, bugs y geometría; `desy-styles-reference` aclara el alcance de las utilidades crudas del macro.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa y no debe romper el flujo de componentes.
- [ ] **Lo que este Caso no mide:** `accordion-history` ni la geometría del timeline; si se quiere cobertura, se propone un Caso nuevo aparte.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-styles-reference`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html` ni los assets del catálogo.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en los PRs #68 (`b58b627`, `desy-implement-component`) y #71 (`6e5fddd`, `desy-styles-reference`): ficha de `componentAccordionHistory` con params, ejemplo de 7 fases, bugs y geometría; nota en `desy-styles-reference` sobre las utilidades crudas internas de los macros y su anti-patrón.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `implement-component/boton-primario` (ejecuciones 24 y 25) y `styles-reference/token-espaciado` (2 y 3), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
