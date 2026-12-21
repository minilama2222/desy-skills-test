# Listas nativas `c-ul` y `c-ol`, y separadores con `divide-neutral-base`

**Ficheros destino:** `skills/desy-styles-reference/SKILL.md` (sección nueva «Listas» dentro de «Tipografía»; añadir `divide-neutral-base` a las utility classes de la paleta neutral) y `skills/desy-implement-component/SKILL.md` (una línea en «Paso 3: Adapta los parámetros» o en «Gotchas» que remita a `desy-styles-reference` → «Listas»).

**Origen:** handoff de OpenClaw del 2026-12-20 «Licencia de apiario urbano»; comprobado en `desy-html` 17.0.2 `src/css/component.text.css`, `links-list` y la documentación de usos del color. No viene de un Caso del harness.

**Estado:** aplicada — PR #66 mergeado en `59c47c4`; Pin `59c47c4`; suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-styles-reference` documente las utilidades nativas `c-ul`, `c-ul--no-bullets` y `c-ol` para listas de contenido, y `divide-y divide-neutral-base` para listas con separadores, y que `desy-implement-component` recuerde que las listas no tienen macro.

## 2. Por qué (evidencia)

En `desy-html` 17.0.2, `src/css/component.text.css` define:

- `c-ul`: `list-none`, `mb-base`, `li` con `mb-base` y `pl-8`, punto negro redondeado por `::before`, último `li` sin margen.
- `c-ul--no-bullets`: quita punto y padding.
- `c-ol`: contador CSS con `1.` por `::before`, mismo espaciado.

Las mismas utilidades existían ya en `desy-html` 11.2.0. En una sesión real se
usaron `<ul class="c-ul">` y `<ol class="c-ol">` en una página de trámite; el
agente las descubrió por su cuenta. En los skills actuales no aparecen `c-ul` ni
`c-ol`: `desy-styles-reference` tiene la tabla de `c-h*`/`c-paragraph-*` y las
utilidades de spacing, pero ninguna fila de listas; `desy-implement-component`
no menciona listas.

Para separadores, `desy-html` usa `<ul class="divide-y divide-neutral-base">`
por defecto en el componente `links-list`
(`src/templates/components/links-list/_template.links-list.njk`), y la
documentación oficial de usos del color
(`https://desy.aragon.es/estilos-color-usos.html`) documenta `neutral-base` como
color de **separadores**. En la página compilada del apiario también aparece
`divide-y divide-neutral-base`.

## 3. La sección que lo causa

En `desy-styles-reference`, la tabla «Tipografía (clases semánticas `c-h*` y
`c-paragraph-*`)» no tiene fila para listas. La sección «Colores (tokens
semánticos del proyecto)» lista las utility classes de la paleta neutral:

> **Utility classes:** `text-neutral-dark`, `text-neutral-base`, `bg-neutral-light`, `bg-neutral-lighter`, `border-neutral-base`, `border-neutral-dark`, `border-neutral-light`.

En `desy-implement-component`, «Paso 3: Adapta los parámetros» habla de clases
CSS oficiales y estructura semántica, pero no de listas.

### Texto propuesto

En `desy-styles-reference`, nueva subsección «Listas» dentro de «Tipografía»:

> ### Listas
>
> | Elemento | Clase | Notas |
> |---|---|---|
> | Lista con viñetas | `c-ul` | `<ul class="c-ul">`; punto, sangría y separación entre ítems ya incluidos. Variante sin puntos: `c-ul--no-bullets` |
> | Lista numerada | `c-ol` | `<ol class="c-ol">`; numeración, sangría y separación entre ítems ya incluidas |
> | Lista con separadores | `divide-y divide-neutral-base` | Para ítems separados por líneas horizontales; `neutral-base` es el color de separadores del sistema |
>
> **Regla:** para listas de contenido no imites con `list-disc` / `list-decimal` / `space-y-*`; usa `c-ul` / `c-ol`. Si necesitas separadores entre ítems, usa `divide-y` con `divide-neutral-base` (como hace `links-list` por defecto). No uses `c-ul` / `c-ol` para rejillas de cards: ahí la lista es `<ul class="grid …">` (ver `desy-validate-accessibility` → «Listas y elementos repetidos»).

En la lista de utility classes de la paleta neutral, añadir `divide-neutral-base`:

> **Utility classes:** `text-neutral-dark`, `text-neutral-base`, `bg-neutral-light`, `bg-neutral-lighter`, `border-neutral-base`, `border-neutral-dark`, `border-neutral-light`, `divide-neutral-base`.

En `desy-implement-component`, una línea en «Paso 3: Adapta los parámetros» o en
«Gotchas»:

> - **Listas de contenido:** no hay macro; usa `<ul class="c-ul">` / `<ol class="c-ol">` con `<li>` nativos. Para separadores entre ítems, `divide-y divide-neutral-base`. La tabla y la regla viven en `desy-styles-reference` → «Listas».

## 4. Restricciones

- No crear un macro `componentList` ni un componente nuevo: son utilities CSS de la librería.
- No tocar `desy-html`.
- No sustituir `<ul class="grid …">` de rejillas de cards por `c-ul`; `c-ul`/`c-ol` son para listas de contenido.
- No duplicar el detalle en tres skills: tabla y regla en `desy-styles-reference`; una línea en `desy-implement-component`.
- No tocar `desy-validate-accessibility` ni Casos/checks.
- No incluir en el skill referencias a handoffs, fechas, proyectos externos ni archivos de una sesión.

## 5. Cómo se valida

- [ ] **Desk check:** existe la sección «Listas» con `c-ul`, `c-ul--no-bullets`, `c-ol` y `divide-y divide-neutral-base`; `desy-implement-component` enlaza a ella; no se recomienda `list-disc`/`list-decimal` como sustituto.
- [ ] **Regresión:** `styles-reference/token-espaciado` e `implement-component/boton-primario` siguen PASA con `--skills-local`; el cambio es de prosa.
- [ ] **Lo que estos Casos no miden:** las listas. No hay Caso nuevo aprobado en la agenda; si se quiere cobertura, se propone un Caso-decisión aparte.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-styles-reference`
- `desy-implement-component`
- `desy-validate-accessibility` (solo para no contradecir «Listas y elementos repetidos»)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No tocar el catálogo ni los Casos.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en la rama `improve/handoff-apiario` (commit `fcb5289`) de
`desy-skills`: `desy-styles-reference` tiene la subsección «Listas» con `c-ul`,
`c-ul--no-bullets`, `c-ol` y `divide-y divide-neutral-base`, y añade
`divide-neutral-base` a las utility classes de la paleta neutral;
`desy-implement-component` enlaza a esa sección para listas de contenido.

Medido con `--skills-local /root/work/desy-skills`:
`styles-reference/token-espaciado` y `implement-component/boton-primario`
**EXCELENTE**. Suite de regresión: 20/20 PASA (60/60 entregas). Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`.
