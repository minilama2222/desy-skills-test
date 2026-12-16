# Que `desy-styles-reference` ponga criterio a las clases propias en `custom.css`

**Fichero destino:** `skills/desy-styles-reference/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana `ses_d8143de55ffe0To4k0nGXZu5cu` y
`ses_d80f94cceffehjR2p7q8WyPd4y`; puntos L y N del mensaje A–N. Registro en
[`medidas/53-sesion-humana/transcript.md`](../medidas/53-sesion-humana/transcript.md).

**Estado:** aplicada — PR #51 mergeado en `2d937a0`; medida 2/2 + 2/2; confirmada por el humano (2026-12-16).

**PR:** https://github.com/minilama2222/desy-skills/pull/51 (draft)

---

## 1. El cambio, en una frase

Que `desy-styles-reference` diga que un override en `custom.css` es legítimo
**solo** si no hay utilidad ni token que lo resuelva, que debe ser mínimo y con
un comentario de por qué, y que antes de crear una clase propia se compruebe si
Tailwind o una clase oficial ya lo resuelven.

## 2. Por qué (evidencia)

En la sesión humana, el SUT creó `docs-step` para los círculos numerados y
`docs-header` para el contenedor de la cabecera. El humano los cazó:

> «Has creado unas clases nuevas "docs-steps" que podrías haberlas resuelto con
> tailwindcss así: `<span class="aspect-auto rounded-full w-6 h-6
> bg-neutral-base font-semibold text-white text-center text-base mb-base">1</span>`
> (y además en tu caso tienen un tamaño incorrecto).»

> «Te has inventado una clase "docs-header" que no es necesaria y que genera un
> padding lateral excesivo y no sé porqué lo has hecho. Revisa cada clase nueva
> que te hayas inventado y quítala…»

```
check:      (humano) las clases propias no eran necesarias
evidencia:  transcript S2-2, puntos L y N; src/css/custom.css con docs-step y docs-header
esperado:   utilidad/token primero; override mínimo y justificado
```

El skill hoy dice que el override es legítimo, sin criterio. El SUT lo leyó como
permiso para inventar.

## 3. La sección que lo causa

En «Cuándo este skill NO se necesita»:

> - Estás modificando `custom.css` del proyecto para overrides específicos del
>   proyecto → usa este skill como referencia pero el override es legítimo

No dice cuándo **no** lo es, ni pide justificarlo.

## 4. Restricciones

- No prohibir `custom.css`: hay overrides legítimos (los dos que quedaron en la
  página: `.docs-tabs` y `.docs-mobile-sidebar`).
- No convertir la regla en una lista de clases prohibidas: el criterio es
  «utilidad/token primero; override mínimo y comentado».
- La autoridad de componentes sigue siendo `desy-implement-component`.
- No tocar `assets/catalog.json`.

## 5. Cómo se valida

- No hay Caso que mida clases propias. Validación mínima: correr el menubar con
  el Pin y comprobar que `src/css/custom.css` solo tiene overrides justificados
  y que las clases `docs-*` que quedan están en la lista permitida; dos corridas
  consecutivas.
- Validación canónica: un check `sin-clases-propias-innecesarias` en el
  Caso-página (o en un Caso nuevo del menubar) que compare las clases del
  `custom.css` con una lista blanca y exija un comentario por override.
- [ ] Dos corridas consecutivas; si no, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-styles-reference`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada, mergeada y medida. Confirmada por el humano el 2026-12-16.** PR #51, merge `2d937a0`. El Caso-decisión `implement-component/eleccion-de-componente` da **2/2 EXCELENTE** (ejecuciones 3 y 4) con el flujo `implement-component` + `styles-reference`. El Caso-página `patron-pagina-paso-1-nombre-nif` da **2/2 EXCELENTE** (106 y 107); los guards `footer-feder` y `footer-sin-plurifondo` pasan en las dos. En la 106 falla el eje `encadenado-canonico` (orden `validate-accessibility` antes de `design-match`), que es un hallazgo aparte, no de esta Petición.

Suite de regresión: **15/15 PASA**; el Caso-decisión 5/5 y el Caso-página 10/10 (encadenado 3/3).
