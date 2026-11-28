# Que la regla de la retícula acote el «no uses otra rejilla» a la rejilla madre

**Fichero destino:** `skills/desy-implement-layout-patterns/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** PR #41 de `desy-skills` (`baa7b32`), la regla de la retícula.

**Estado:** propuesta

---

## 1. El cambio, en una frase

Que la regla de la retícula diga que **la rejilla madre de la página** es siempre
`grid-cols-2 lg:grid-cols-4`, y que **las rejillas anidadas de campos siguen su
patrón del catálogo** —que puede ser de 5 columnas—, porque hoy el mismo fichero
prohíbe `lg:grid-cols-5` en una sección y lo usa en un ejemplo 170 líneas más
abajo.

## 2. Por qué (evidencia)

El PR #41 (regla de la retícula, `baa7b32`) escribe, en «La retícula DESY»:

> …no cambies `lg:grid-cols-4` por `lg:grid-cols-5`, `lg:grid-cols-12` ni
> ninguna otra rejilla.

Y el mismo fichero, en «Patrón: formulario de dirección postal», usa:

```html
<div class="grid lg:grid-cols-5 gap-x-base">
```

No es un ejemplo inventado: `desy-design-match` documenta (línea ~230) que el
patrón `_pattern.formularios-direccion-postal` del catálogo usa **`lg:grid-cols-5`**
con `input(1) + select(col-span-2) + select(col-span-2)`. La rejilla de 4 es la
**rejilla madre de la página**; el catálogo tiene rejillas anidadas de 5.

```
check:      fidelidad-gap / fidelidad-container (del Caso)
evidencia:  la entrega 17 escribió `lg:grid-cols-5` en la rejilla madre
esperado:   la rejilla madre es de 4; las anidadas siguen su patrón
```

La regla sin acotar pudo **causar** el fallo que venía a arreglar: una entrega
escribió `lg:grid-cols-5` y el ejemplo que lo legitimaba estaba en el mismo
fichero que la prohibición.

## 3. La sección que lo causa

> **La retícula DESY es de 4 columnas en escritorio (`lg`) y 2 en móvil.** La
> rejilla madre se escribe siempre `grid grid-cols-2 lg:grid-cols-4 gap-lg`; no se
> elige un número de columnas distinto por página. …
> No uses `grid-cols-1`, no omitas `grid-cols-2` y no cambies `lg:grid-cols-4` por
> `lg:grid-cols-5`, `lg:grid-cols-12` ni ninguna otra rejilla.

Y el ejemplo de la línea ~312 (`<div class="grid lg:grid-cols-5 gap-x-base">`),
que se queda como está.

## 4. Restricciones

- No se toca el ejemplo de `lg:grid-cols-5`: es correcto (patrón del catálogo).
- No se toca el ejemplo canónico de la rejilla madre (`grid grid-cols-2
  lg:grid-cols-4 gap-lg`).
- No se cambia la regla de negocio: la rejilla madre sigue siendo de 4.
- No se toca el Caso ni el Check: la medida no se mueve.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills> --n 3 --tope 4`
- [ ] Sin regresión en `implement-layout-patterns/fieldset-grid-acciones`.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-layout-patterns` (es el fichero que cambia)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

<Qué cambió, en qué rama/PR, y con qué comando lo validó.>
