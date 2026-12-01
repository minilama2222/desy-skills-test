# 51: el patrón de domicilio postal usa `gap-x-4` en la doc oficial

**What to build:** que al copiar `_pattern.formularios-direccion-postal.njk` no
se arrastren sus 8 `gap-x-4`: el gap del patrón es `gap-x-base`. La skill de
pattern debe decir que el código del catálogo es legado en ese punto; si se
corrige en origen (repo `desy-html`), mejor, pero aquí se protege al SUT.

**Blocked by:** —

**Status:** needs-triage

- [ ] Diagnosticar si el `gap-x-4` del patrón llega al artefacto cuando el SUT
      copia el patrón
- [ ] Decidir si el arreglo va en `desy-implement-pattern` (nota de traducción)
      o en la doc oficial de `desy-html` (corregir el patrón en origen)
- [ ] Medir: no hay Caso que use el patrón de domicilio; decidir si se añade uno
      o se mide con un grep del fuente que escribe el SUT
- [ ] Cerrar con 0 `gap-x-4` y `gap-x-base` en el artefacto

## La evidencia

Auditoría de las 24 páginas de patrones de la doc oficial
(`https://desy.aragon.es/<pagina>.html.md`), extrayendo `class="..."` y
`"classes": "..."` y clasificando cada `gap-*` contra la escala de
`desy-styles-reference`. Solo una página tiene `gap` no-token:

| Página | Clase | Ocurrencias | Líneas |
|---|---|---:|---|
| `patrones-domicilio-postal` | `gap-x-4` | 8 | 49, 91, 92, 140, 224, 247, 248, 291 |

Son las dos versiones del ejemplo (Nunjucks y HTML) y los tres grids:
`grid lg:grid-cols-4 gap-x-4`, el anidado `grid grid-cols-4 gap-x-4` y
`grid lg:grid-cols-5 gap-x-4`. El resto de patrones usan `gap-sm`, `gap-base`,
`gap-lg`, `gap-xl`, `gap-y-0`… sin números.

`gap-x-4` y `gap-x-base` valen 1rem, así que visualmente no cambia nada; el
problema es que `gap-x-4` es la escala numérica de Tailwind y no el token, y el
check `tokens-del-sistema` la suspende si no viene del Gold.

## Diagnóstico

- `desy-styles-reference` ya lista `gap-x-4` → `gap-x-base` como prohibida.
- `desy-implement-layout-patterns` ya dice «nunca `gap-x-4`» y escribe
  `gap-x-base` en su ejemplo de grid anidado.
- El riesgo es que el SUT copie el patrón oficial verbatim y arrastre
  `gap-x-4`. El grep de salida de `desy-preflight-check` exime lo «copiado tal
  cual de un patrón oficial»; la autoridad de tokens dice que el reference
  manda, así que esa excepción no debería cubrir `gap-x-4`.
- La doc oficial vive fuera de este repo (`gorilas/desy-html`). Corregir el
  patrón en origen es lo limpio; la nota en `desy-implement-pattern` protege al
  SUT mientras tanto.

## Lo que no debe hacer

- No tocar el check `tokens-del-sistema`.
- No tocar el Gold ni el prompt del Caso.
- No tocar el pin ni `vendor/`.
- No copiar `gap-x-4` «porque está en el patrón oficial».

## Medida propuesta

No hay Caso que use el patrón de domicilio (`implement-pattern` solo tiene
`politicas-privacidad` y el formulario de identidad). La medida puede ser:

- un Caso nuevo de `implement-pattern` para domicilio postal, o
- un grep del fuente que el SUT escribe al copiar el patrón, con 0
  `gap-x-4` y `gap-x-base` presente.

La decisión del Caso es parte del ticket; no se toca el prompt de los Casos
existentes.

## Fuera de este ticket

Los ejemplos internos de `docs/ds` del repo `desy-html` usan `gap-5` en 10
sitios (`_ds.example.border.njk`, `_ds.example.colores-*.njk`,
`_ds.section.color.njk`). Son las rejillas de las páginas de colores, no el
código de los patrones que copia el SUT; se quedan fuera.
