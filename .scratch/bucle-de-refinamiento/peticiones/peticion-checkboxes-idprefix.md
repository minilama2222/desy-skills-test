# Que el ejemplo de `componentCheckboxes` use `idPrefix`/`name` y `text`, no `namePrefix`/`label.text`

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** Caso `implement-pattern/componente/politicas-privacidad`, check
`sin-props-inventados`, ejecución 1 del árbol `a0b29172…`; auditoría de prompts
en [`medidas/54-auditoria-prompts`](../medidas/54-auditoria-prompts/README.md),
sección «políticas: el skill documenta una prop que no existe».

**Estado:** aplicada — PR #52 mergeado en `213a78c`; medida 2/2 EXCELENTE; `bump-pin` hecho.

**PR:** https://github.com/minilama2222/desy-skills/pull/52 (mergeado en `213a78c`)

---

## 1. El cambio, en una frase

Que el ejemplo de `componentCheckboxes` del skill use las props reales del
macro —`idPrefix`, `name` y `text`— y no `namePrefix`, `id` ni `label.text`, que
son de `input-group` o no existen.

## 2. Por qué (evidencia)

El ejemplo del skill usa `namePrefix` y `id` en el nivel superior, y
`label.text` en el ítem:

```njk
{{ componentCheckboxes({
  "id": "privacidad",
  "namePrefix": "privacidad",
  ...
  "items": [{ "label": { "text": "Acepto la" }, "required": true }]
}) }}
```

El `params.checkboxes.yaml` del macro solo admite `idPrefix` y `name` en el
nivel superior, y el ítem usa `text` (no `label.text`; `label` es para clases y
atributos). La ejecución 1 del Caso copió el ejemplo y falló:

```
check:      sin-props-inventados (guard)
evidencia:  "namePrefix": "privacidad"
esperado:   solo props del macro: idPrefix, name, items…
```

Las ejecuciones 2 y 3 usaron `idPrefix`/`name` y pasaron. El defecto es del
skill, no del Caso: el check `sin-props-inventados` acierta.

## 3. La sección que lo causa

En «`componentCheckboxes` / `componentRadios` — similar a input-group»:

> ```njk
> {{ componentCheckboxes({
>   "id": "privacidad",
>   "namePrefix": "privacidad",
>   "fieldset": {
>     "legend": { "text": "Acepto la", "attributes": { "class": "sr-only" } }
>   },
>   "items": [
>     {
>       "name": "acepta-privacidad",
>       "value": "si",
>       "label": { "text": "Acepto la" },
>       "required": true
>     }
>   ]
> }) }}
> ```

## 4. Restricciones

- No cambiar el macro ni el `params.checkboxes.yaml`: la fuente de las props es
  la librería.
- No tocar el Caso ni su Gold: el check `sin-props-inventados` ya acierta.
- No añadir props nuevas ni “arreglar” el ejemplo con una prop inventada.
- La autoridad del patrón legal sigue siendo
  `desy-implement-layout-patterns` («Patrón de un único checkbox»).

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre el worktree del cambio:
      `npm run run -- --skill implement-pattern --case politicas-privacidad --skills-local <ruta de desy-skills>`
- [ ] **Dos corridas consecutivas** con entrega; el guard `sin-props-inventados`
      pasa en las dos, y `texto-politica`/`legend-sr-only` siguen verdes.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-implement-layout-patterns`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada y mergeada.** PR #52, merge `213a78c`. Medida: ejecuciones 4 y 5 del Caso `politicas-privacidad` con `--skills-local`, **EXCELENTE** las dos, flujo con `implement-component`, `sin-props-inventados` verde en las dos. `bump-pin` a `213a78c` hecho. Pendiente la suite de regresión.
