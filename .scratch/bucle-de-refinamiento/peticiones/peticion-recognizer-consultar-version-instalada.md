# component-recognizer: consultar la versión instalada en vez de fijar `v16.x`

**Fichero destino:** `skills/desy-component-recognizer/SKILL.md` (sección «Limitaciones conocidas»)

**Origen:** handoff de OpenClaw del 2026-12-20; comprobado en el pin `7d89a83`, en `catalog.json` y en `desy-html` 17.0.2. No viene de un Caso del harness.

**Estado:** aplicada — PR #66 mergeado en `59c47c4`; Pin `59c47c4`; suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que la limitación del catálogo deje de fijar `desy-html` v16.x y remita a la versión instalada en el proyecto, sin afirmar una versión concreta.

## 2. Por qué (evidencia)

El skill dice literalmente:

> - **El catálogo es de `desy-html` (v16.x).** Los componentes de `desy-angular` o `desy-ionic` no están catalogados.

El catálogo (`assets/catalog.json`) tiene 57 componentes y 653 ejemplos; incluye
`combobox` (13 ejemplos) y `treegrid`, y sus 57 componentes coinciden exactamente
con los 57 de `desy-html` 17.0.2. No falta Combobox: la premisa de regenerar el
catálogo por ese componente no se sostiene. El `catalog.json` no guarda
metadatos de versión, así que no se puede afirmar que sea de una versión concreta
sin regenerarlo o verificarlo.

El starter vigente usa `desy-html ^17.0.2`; el handoff verificó
`npm view desy-html version` → `17.0.2`.

## 3. La sección que lo causa

En «Limitaciones conocidas»:

> - **El catálogo es de `desy-html` (v16.x).** Los componentes de `desy-angular` o `desy-ionic` no están catalogados. Si el mockup usa Ionic (mobile-first, gesture-driven) o Angular Material, NO uses este skill.

### Texto propuesto

> - **El catálogo se generó a partir de `desy-html`; consulta la versión instalada en el proyecto (`node_modules/desy-html/package.json`) para saber si coincide.** Los componentes de `desy-angular` o `desy-ionic` no están catalogados. Si el mockup usa Ionic (mobile-first, gesture-driven) o Angular Material, NO uses este skill.

## 4. Restricciones

- No afirmar que el catálogo es de v17 si no se ha regenerado o verificado.
- No anclar una versión concreta en el skill: remitir a la versión instalada.
- No tocar `catalog.json` ni `catalog-summary.md`; esta Petición es solo de prosa.
- No tocar Casos ni checks.
- No incluir en el skill referencias a handoffs, fechas o proyectos externos.

## 5. Cómo se valida

- [ ] **Desk check:** la línea de «Limitaciones conocidas» ya no fija `v16.x` y menciona la versión instalada en el proyecto.
- [ ] **Regresión:** `component-recognizer/reconocimiento-perfil` sigue PASA con `--skills-local`; el cambio es de prosa.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-component-recognizer` (es el fichero que cambia)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No regenerar el catálogo en esta Petición.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en la rama `improve/handoff-apiario` (commit `fcb5289`) de
`desy-skills`: `desy-component-recognizer` ya no fija `v16.x` y remite a la
versión instalada en `node_modules/desy-html/package.json`.

Medido con `--skills-local /root/work/desy-skills`:
`component-recognizer/reconocimiento-perfil` **EXCELENTE**. Suite de regresión:
20/20 PASA (60/60 entregas). Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`.
