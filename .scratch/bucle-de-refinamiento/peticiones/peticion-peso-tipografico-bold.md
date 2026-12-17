# Que `font-bold` deje de estar prohibido y se explique cuándo es bold de verdad

**Fichero destino:** `skills/desy-styles-reference/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana 2
([`medidas/55`](../medidas/55-sesion-humana-2/transcript.md)), punto C: «La
palabra encabezado de “Esto simula un Encabezado.” debería verse con font bold y
se ve con semibold». Artefacto: `src/pagina-tipografia.html`, `<strong>` donde el
gold usa `<span class="font-bold">`.

**Estado:** aplicada — PR #53 mergeado en `751a3d3`; medida 2/2 y regresión 2/2; `bump-pin` hecho.

**PR:** https://github.com/minilama2222/desy-skills/pull/53 (mergeado en `751a3d3`)

---

## 1. El cambio, en una frase

Que el skill diga que `strong` es **semibold** y que `font-bold` es el bold de
verdad, reservado para **encabezados o apariencia de encabezado**; y que deje de
prohibir `font-bold` en bloque, porque hoy prohíbe justo lo que el gold usa.

## 2. Por qué (evidencia)

El SUT puso `<strong>` para el texto que simula un encabezado. La librería
define `strong` como semibold:

```css
/* node_modules/desy-html/src/css/base.css */
strong {
  @apply font-semibold;
}
```

El gold de la página de tipografía usa bold de verdad:

```html
<p class="text-base">Esto simula un <span class="font-bold">Encabezado</span>.</p>
```

Y el humano lo confirma: `font-bold` es para **apariencia bold**, solo para
encabezados o apariencia de encabezados, porque `strong` es semibold.

El problema no es solo que falte la nota: el skill **prohíbe** `font-bold` en
bloque, así que un agente que lo leyera habría hecho lo contrario del gold:

```
check:      (no hay check de suite; es una sesión humana)
evidencia:  «❌ Usar `text-3xl`, `text-4xl`, `font-bold` para tipografía
             (debería ser `c-h*`)»
esperado:   `font-bold` sí para un tramo bold dentro de un párrafo que simula
            un encabezado; `c-h*` para un encabezado real
```

## 3. La sección que lo causa

En «Tipografía»:

> **Regla:** para tipografía, `c-h*` o `c-paragraph-*`, con prefijo `lg:` si la
> referencia cambia de tamaño en desktop. La excepción es el título del patrón
> `cabecera-item` (`sm:flex-1 font-bold text-2xl leading-tight mb-xs`), que el
> patrón oficial escribe con utilidades: cópialo tal cual.

Y en «Anti-patterns»:

> - ❌ Usar `text-3xl`, `text-4xl`, `font-bold` para tipografía (debería ser
>   `c-h*`)

## 4. Restricciones

- No cambiar la librería ni `base.css`: la fuente de `strong = semibold` es
  `desy-html`.
- No convertir esto en «usa `font-bold` siempre»: en un encabezado real
  (`<h1>`–`<h4>`) manda `c-h*`; `font-bold` es solo para un encabezado o un
  tramo dentro de un texto que **simula** un encabezado. No es la negrita
  genérica: para énfasis semibold, `strong`.
- No tocar la tabla de medidas canónicas ni las clases `c-h*`/`c-paragraph-*`:
  el tamaño y el line-height no cambian.
- La autoridad de las clases semánticas sigue siendo este skill; la de los
  tokens, la misma tabla.

## 5. Cómo se valida

- [x] **Desk check:** el texto nuevo dice (a) `strong` = semibold, (b)
      `font-bold` = bold, (c) `font-bold` solo para encabezado o apariencia de
      encabezado, (d) `c-h*` para un encabezado real, y el anti-pattern ya no
      prohíbe `font-bold` en bloque.
- [x] En `desy-skills-test`, sobre el worktree del cambio:
      `npm run run -- --skill design-match --case afinado-paso-1 --skills-local <ruta de desy-skills> --n 2`
- [x] **PASA sostenido**: ejecuciones 1 y 2 con `--skills-local` y 3 y 4
      contra el pin `751a3d3`: **EXCELENTE** las cuatro, flujo `design-match`,
      sin fallos. No mueve el veredicto.
- [ ] Si se quiere una medida directa del punto C, hace falta un Caso nuevo
      (una página con un tramo bold que simula un encabezado). No entra en esta
      Petición: sería otro cambio.

## 6. Skills sugeridos para el agente

- `desy-styles-reference`
- `desy-implement-component` (para el enlace cruzado, si se decide)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar el ejemplo de `componentCheckboxes` ni nada del PR #52.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada y mergeada.** PR #53, merge `751a3d3`. Medida con `--skills-local`:
ejecuciones 1 y 2, **EXCELENTE** las dos, flujo `design-match`, sin fallos.
Regresión contra el pin `751a3d3`: ejecuciones 3 y 4, **EXCELENTE** las dos,
flujo `design-match`, sin fallos. `bump-pin` a `751a3d3` hecho.
