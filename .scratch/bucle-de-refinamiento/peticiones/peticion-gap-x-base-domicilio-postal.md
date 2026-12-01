# Que `desy-implement-pattern` traduzca el `gap-x-4` del domicilio postal a `gap-x-base`

**Fichero destino:** `skills/desy-implement-pattern/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** ticket 51, auditoría de las 24 páginas de patrones de la doc oficial
y medida de dos intentos del SUT sobre el árbol local
`ba0aced9a9147b3e40862921e669841c83955b5a7b665af6fba1dcdadb032c51`
(worktree `improve/patron-domicilio-gap`, commit `54fd180`).

**Estado:** aplicada — PR #49 mergeado en `0bc61cf`; pin y vendor bumpeados.

---

## 1. El cambio, en una frase

Que al copiar el código del catálogo, `desy-implement-pattern` diga que la
escala numérica de Tailwind es **legado** y se traduce al token: el patrón de
domicilio postal trae `gap-x-4` en sus tres rejillas y se escribe
`gap-x-base` (1rem). La autoridad de tokens sigue siendo
`desy-styles-reference`.

## 2. Por qué (evidencia)

Auditoría de las 24 páginas de patrones de la doc oficial
(`https://desy.aragon.es/<pagina>.html.md`), extrayendo `class="..."` y
`"classes": "..."` y clasificando cada `gap-*` contra la escala de
`desy-styles-reference`. Solo una página tiene `gap` no-token:

| Página | Clase | Ocurrencias | Líneas |
|---|---|---:|---|
| `patrones-domicilio-postal` | `gap-x-4` | 8 | 49, 91, 92, 140, 224, 247, 248, 291 |

Son las dos versiones del ejemplo (Nunjucks y HTML) y los tres grids:
`grid lg:grid-cols-4 gap-x-4`, el anidado `grid grid-cols-4 gap-x-4` y
`grid lg:grid-cols-5 gap-x-4`.

`gap-x-4` y `gap-x-base` valen 1rem, así que visualmente no cambia nada; el
problema es que `gap-x-4` es la escala numérica de Tailwind y el check
`tokens-del-sistema` la suspende si no viene del Gold.

**Medida con el skill cambiado.** Prompt que pide el patrón de domicilio postal
y permite partir del código oficial; dos intentos reales del SUT:

| Intento | Grade | Entrega | `gap-x-4` en clases | `gap-x-base` en clases | Flujo |
|---|---|---|---|---|---|
| 1 | EXCELENTE | con-artefacto | 0 | 3 | preflight → implement-pattern → choose-page-template → implement-layout-patterns → implement-component → styles-reference → design-match → validate-accessibility |
| 2 | EXCELENTE | con-artefacto | 0 | 3 | preflight → implement-pattern → choose-page-template → styles-reference → implement-layout-patterns → implement-component → validate-accessibility |

Las dos entregas pasan `tokens-del-sistema` y el Quality `gap-de-la-rejilla`.
Las dos dejan además un comentario Nunjucks que dice que la escala numérica del
catálogo se ha traducido al token; ese comentario nombra `gap-x-4`, pero no se
renderiza y no es una clase. La medida de clases lo excluye con
`sinComentariosNunjucks`, la misma regla que usa el grader.

```
check:      tokens-del-sistema (guard del Framework) + gap-de-la-rejilla (Quality)
evidencia:  src/pagina-domicilio-postal.html
esperado:   0 `gap-x-4` en clases; `gap-x-base` en las rejillas
```

## 3. La sección que lo causa

En «Paso 3: Adapta el macro» el skill enumera qué se cambia al copiar el
patrón, pero no dice nada de los tokens del código copiado. La sección que lo
permite es la lista que empieza así:

> Cambia según necesidad:
>
> * `id`, `name`, `classes` — propios del contexto de tu página.
> * `label.text` — el texto específico del campo.
> * …
> * **Fieldset+legend sr-only** — SIEMPRE (patrón del skill `desy-implement-layout-patterns`).

Y en «Anti-patterns de tuneo» ya está el antecedente de otro legado del repo
oficial, `flex-column-reverse`, pero no el de la escala numérica.

El skill `desy-implement-layout-patterns` ya dice «nunca `gap-x-4`» y escribe
`gap-x-base` en su ejemplo de grid anidado; el que copia el patrón oficial es
`desy-implement-pattern`, y es el que no lo decía.

## 4. Restricciones

- No tocar `desy-styles-reference`: la autoridad de tokens sigue siendo suya.
- No tocar el check `tokens-del-sistema` ni el Gold de ningún Caso.
- No copiar `gap-x-4` «porque está en el patrón oficial».
- No cambiar el código del catálogo en este repo: el arreglo en origen
  (`gorilas/desy.aragon.es`) es lo limpio, pero la nota en el skill protege al
  SUT mientras tanto.
- No tocar `assets/catalog.json` ni los 55 patrones.
- No tocar el pin ni `vendor/` de `desy-skills-test`.

## 5. Cómo se valida

- [x] En `desy-skills-test`, sobre el worktree del cambio:
      `npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts /root/work/desy-skills-domicilio 1 2`
- [x] Dos intentos con entrega, `gap-x-4` en clases = 0 y `gap-x-base` presente
      en los dos.
- [x] Sobre el pin `0bc61cf`, sin `--skills-local`:
      `npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts --pin 2 1`
- [x] No hay Caso del catálogo que cubra este patrón: la validación es el grep
      del ticket 51, con la misma vara en la rama y en el pin.

## 6. Skills sugeridos para el agente

- `desy-implement-pattern`
- `desy-implement-layout-patterns`
- `desy-styles-reference`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada y mergeada.** Rama `improve/patron-domicilio-gap` de `desy-skills`,
commit `54fd180` sobre `aa2d389`; [PR #49](https://github.com/minilama2222/desy-skills/pull/49)
mergeado en `0bc61cf`. Dos líneas en `skills/desy-implement-pattern/SKILL.md`:
una regla en «Paso 3: Adapta el macro» y un anti-pattern en «Anti-patterns de
tuneo».

La medida de la rama da **2 de 2 entregas con `gap-x-4` en clases = 0 y
`gap-x-base` en las tres rejillas**, las dos EXCELENTE. La medida sobre el pin
`0bc61cf`, sin `--skills-local`, da **2 de 2 entregas EXCELENTE**, con
`gap-x-4` en clases = 0 y `gap-x-base` en 2 y 3 rejillas; en el pin ni siquiera
el texto nombra `gap-x-4`. `pin.json` y `vendor/desy-skills` están en ese
commit.
