# Que `design-match` no deduzca la rejilla madre del bitmap

**Fichero destino:** `skills/desy-design-match/SKILL.md` y el testigo de
`skills/desy-preflight-check/SKILL.md` (rutas dentro de `desy-skills`)

**Origen:** Caso `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`,
guard `fidelidad-gap`, Ejecuciones 82 y 84 del árbol `3ee2e402…` (medida del
ticket 49), más el diagnóstico del ticket 50.

**Estado:** aplicada y mergeada ([PR #50](https://github.com/minilama2222/desy-skills/pull/50),
`e8f7d05`; pin bumpeado); medida 6/6 en dos corridas de 3 entregas.

---

## 1. El cambio, en una frase

Que la fila de la **rejilla madre** deje de cerrarse con «la referencia es de una
columna»: en un bitmap la rejilla no se ve, así que la tabla de discrepancias
lleva siempre esa fila en una página con reparto (formulario, ficha, listado,
home) y se exige la canónica de `desy-implement-layout-patterns`
(`grid grid-cols-2 lg:grid-cols-4 gap-lg`) aunque el contenido se apile; su
ausencia es bloqueante y no se anota como excepción en el plan. El testigo de
`desy-preflight-check` deja de aceptar una excepción declarada que tape un
bloqueante.

## 2. Por qué (evidencia)

En la medida del ticket 49, 2 de 6 entregas no escriben la rejilla madre y
`fidelidad-gap` las suspende:

```
check:      fidelidad-gap (fidelidad estructural → hecho "gap")
ejecución:  82
evidencia:  sin rejilla; design-match dice «el gold es de una columna (sin
            reparto), no hay rejilla que exigir»
gold:       <div class="grid grid-cols-2 lg:grid-cols-4 gap-lg">
```

```
check:      fidelidad-gap
ejecución:  84
evidencia:  <div class="lg:w-3/4"> sin rejilla; design-match lo da por bueno
gold:       <div class="grid grid-cols-2 lg:grid-cols-4 gap-lg">
```

Las otras cuatro entregas (83, 85, 86, 87) escriben la canónica y pasan el
check. El patrón del fallo es el mismo en las dos: el SUT sólo tiene `gold.png`,
aplica «inferir las clases a partir del rendering visual» a la rejilla madre y
concluye que no hay reparto que exigir.

En la primera medida de la rama aparecieron dos formas más de no escribirla: la
Ejecución 90 la vio y la declaró excepción no bloqueante («el formulario va a
ancho completo»), y la 98 no incluyó la fila en la tabla («14 filas, 0
bloqueantes»). Por eso el cambio también fija que la tabla lleve siempre la fila
y que la excepción no sustituya a un bloqueante.

## 3. La sección que lo causa

`## Tipos de referencia` → `### Imagen bitmap …`:

> **Limitación:** no hay DOM que inspeccionar. Tienes que analizar píxeles y
> **inferir las clases del sistema de diseño a partir del rendering visual**.

Y `### Paso 3 — Mide y reporta discrepancias`, fila 1:

> Una página de una sola columna, sin rejilla en la referencia, no tiene rejilla
> madre que exigir.

Esa frase es la puerta por la que se cuela «el gold es de una columna». La
rejilla es estructural: unos campos apilados dentro de un `col-span-3` se ven
igual que sin rejilla.

Y en `desy-preflight-check`, el testigo de `design-match`:

> la **última** vuelta, sobre el HTML final, deja `0 bloqueantes` o una
> desviación declarada

Esa «o» dejaba cerrar con un bloqueante anotado como excepción.

## 4. Restricciones

- La canónica es la de `desy-implement-layout-patterns`; `design-match` la cita,
  no la redefine.
- Una sola columna en móvil es `col-span-2` en el hijo, nunca `grid-cols-1` en la
  madre.
- Las rejillas anidadas no son la madre: siguen el patrón del catálogo (p. ej.
  `grid lg:grid-cols-5 gap-x-base`) y no se aplanan.
- El testigo de `desy-preflight-check` deja de aceptar una excepción declarada
  que tape un bloqueante; la excepción sigue valiendo para un paso que no se pudo
  hacer.
- No se toca el check `fidelidad-gap`, ni el Gold, ni el prompt del Caso.
- No se pide al SUT que lea el `gold.html`: no está en su sandbox y sería leer la
  respuesta.

## 5. Cómo se valida

- [x] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills> --n 3 --tope 3`
- [x] Dos corridas consecutivas: `fidelidad-gap` verde en las 6 entregas y la
      madre `grid grid-cols-2 lg:grid-cols-4 gap-lg` escrita en cada una, con las
      rejillas anidadas del patrón intactas.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-design-match`
- `desy-implement-layout-patterns` (la canónica que se cita)
- `desy-preflight-check` (el testigo que cierra el paso)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertir una rejilla anidada en la madre ni borrar sus `col-span-*`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicado en `desy-skills`, rama `improve/design-match-rejilla-bitmap`, commit
`093e2f5` sobre `0bc61cf`; [PR #50](https://github.com/minilama2222/desy-skills/pull/50)
mergeado en `e8f7d05` y pin bumpeado.

Medido en `desy-skills-test` con `--skills-local` sobre la rama, árbol
`b3427548…`, dos corridas de 3 entregas: **6 de 6** con
`grid grid-cols-2 lg:grid-cols-4 gap-lg` y `fidelidad-gap` verde. Las seis
invocan `design-match`; la 102 suspende `labels-visibles` (a11y, otro eje) pero
la rejilla está.

La medida de la rama pasó por dos formas más de no escribirla: la 90 la vio y la
declaró excepción no bloqueante; la 98 no incluyó la fila en la tabla. Por eso el
texto fija que la tabla lleve siempre la fila y que la excepción no sustituya a
un bloqueante; el testigo de `desy-preflight-check` lo refleja.
