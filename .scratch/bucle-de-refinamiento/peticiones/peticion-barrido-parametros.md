# Añadir el barrido de parámetros y arreglar los ejemplos de tabla y paginación

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana 4
([`medidas/57`](../medidas/57-sesion-humana-4/transcript.md)), las dos clases
nuevas: «estado del componente» (`hasPrevious: false` para deshabilitar
«Anterior») y «contenedor responsive» (`wrapper` para que la tabla haga scroll a
360 px sin desbordar la página). Artefacto:
`src/inicio-con-tabla.html`, `dist/inicio-con-tabla.html`.

**Estado:** aplicada — PR #55 mergeado en `e70b251`; `bump-pin` a `061a41a`.

**PR:** https://github.com/minilama2222/desy-skills/pull/55

---

## 1. El cambio, en una frase

Que `desy-implement-component` mande abrir el `params.<X>.yaml` de cada macro
—la lista completa de parámetros— y recorrerla antes de cerrar, y que los
ejemplos de `componentTableAdvanced` y `componentPagination` dejen de ser un
subconjunto que oculta el estado y el contenedor.

## 2. Por qué (evidencia)

El SUT siguió el skill al pie de la letra: leyó
`_examples.table-advanced.njk` (la sección «Cómo encontrar la estructura
correcta» manda eso). Los 9 ejemplos de `table-advanced` **no usan `wrapper`**.
El parámetro está en `params.table-advanced.yaml` (7 KB) y en el template:

```
check:      la tabla hace scroll dentro de su contenedor; la página no desborda a 360
evidencia:  .tmp/rectsm.html → table 16,541 607x1352 con viewport 360 (sin wrapper)
esperado:   "wrapper": { "classes": "overflow-x-auto" }  (gold: max-w-full overflow-x-auto mb-lg)
```

Y el estado de la paginación:

```
check:      el control deshabilitado del gold se reproduce
evidencia:  la primera entrega renderiza <button> sin disabled; 204 px de primario y 2 del gris deshabilitado
esperado:   hasPrevious: false → disabled aria-disabled c-button--disabled; 108 px de primario y 58 del gris
```

El catálogo del recognizer ya tiene el ejemplo «Con página previa
deshabilitada» (`hasSelect: true`, `hasPrevious: false`), pero el SUT **no abrió
el catálogo** (25 lecturas, ninguna a `assets/catalog.json`). El yaml es la
fuente más pequeña y más cercana al macro.

Además, el ejemplo actual de `componentTableAdvanced` enseña un parámetro que
**no existe**:

```njk
"pagination": { "current": 1, "total": 10 }
```

`params.table-advanced.yaml` no tiene `pagination` y el template no lo lee: la
paginación es un componente aparte (`componentPagination`). El ejemplo no solo
omite parámetros; también inventa uno.

## 3. La sección que lo causa

> ### `componentTableAdvanced` — tabla con sub-componentes
>
> ```njk
> {{ componentTableAdvanced({
>   "id": "expedientes",
>   "caption": "Lista de expedientes",
>   "head": [...],  // array de headers
>   "rows": [...],  // array de filas
>   "pagination": { "current": 1, "total": 10 }
> }) }}
> ```

> ### Cómo encontrar la estructura correcta
>
> Para cualquier macro del que no estés seguro, **lee el `_examples.X.njk`
> correspondiente** en `node_modules/desy-html/src/templates/components/<X>/`.
> Esos ejemplos SIEMPRE muestran la estructura correcta de `data` para cada
> variante documentada.

> ### Paso 3: Adapta los parámetros
>
> Copia el ejemplo y sustituye los parámetros con los del equipo.

## 4. Restricciones

- **No copiar la lista de parámetros** de los 57 componentes dentro del skill:
  es una caché que deriva. El yaml de la librería es la fuente única de verdad;
  el skill da la ruta y el criterio de finalización.
- **No documentar parámetros de otros componentes** en esta Petición: el cambio
  es el paso general. Los ejemplos de tabla y paginación son los testigos.
- **No tocar la librería** (`node_modules/desy-html`) ni el catálogo del
  recognizer (`assets/catalog.json`): el yaml y el template ya están.
- **No engordar el skill**: el paso son ~6 líneas y el ejemplo de tabla no debe
  crecer más de lo necesario. La poda va en su propia Petición.
- La tabla de tokens y clases la manda `desy-styles-reference`; aquí no se
  redefine.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio, con los skills locales:
      `npm run run -- --skill implement-component --case boton-primario --skills-local /root/work/desy-skills-parametros/skills`
      y lo mismo con `--case eleccion-de-componente`.
- [ ] **PASA sostenido**: dos corridas consecutivas PASA por Caso, entregas
      contadas por separado. Son Casos de regresión: el cambio es de
      documentación y no debe mover el botón ni la elección de componente.
- [ ] **Lo que estos Casos no miden:** el barrido en sí. Para medirlo hace falta
      un Caso nuevo (`implement-component/componente/tabla-paginacion-estado`)
      cuyo artefacto tenga un estado deshabilitado y una tabla que quepa a 360.
      Se propone como paso siguiente; sin él, la Petición se valida solo por
      regresión.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-component-recognizer` (para el catálogo de variantes)
- `desy-validate-accessibility` (para el scroll de tablas)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertir el paso en una lista de «comprueba disabled, comprueba wrapper»
  por componente: el barrido es sobre el yaml, no sobre un catálogo de casos.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `improve/barrido-parametros` (PR #55, mergeado en `e70b251`; pin
`061a41a`). Cambios: el ejemplo de `componentTableAdvanced` (sin el `pagination`
inventado, con `wrapper`, `hasCheckboxes`, `firstCellIsHeader`, `idPrefix` y
`hasFilter`), el bloque de `componentPagination` (`hasSelect`, `hasPrevious:
false`, `has*` vs `show*`) y el paso «Barrido de parámetros» con
`params.<X>.yaml` como lista completa.

Validado con `--skills-local /root/work/desy-skills-parametros`, `--n 2`:
`implement-component/boton-primario` y `implement-component/eleccion-de-componente`,
**2/2 EXCELENTE** cada uno (regresión; el barrido en sí queda pendiente de los
dos Casos nuevos).
