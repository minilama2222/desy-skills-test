# Que `desy-implement-component` diga que el footer usa la variante por defecto si el gold no muestra financiación

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana `ses_d8143de55ffe0To4k0nGXZu5cu` y
`ses_d80f94cceffehjR2p7q8WyPd4y`; turno S2-3. Registro en
[`medidas/53-sesion-humana/transcript.md`](../medidas/53-sesion-humana/transcript.md).

**Estado:** aplicada — PR #51 mergeado en `2d937a0`; medida 2/2 + 2/2; confirmada por el humano (2026-12-16).

**PR:** https://github.com/minilama2222/desy-skills/pull/51 (draft)

---

## 1. El cambio, en una frase

Que el catálogo del footer diga que, si el gold no muestra una financiación
concreta, se usa la **variante por defecto (FEDER)** y no se elige
`plurifondo` deduciéndolo de los logos; el componente sin `logo.type` cae en
FEDER.

## 2. Por qué (evidencia)

En la sesión humana, el SUT puso `logo: { type: "plurifondo" }` en el footer
porque la captura mostraba tres logos en fila. El humano lo corrigió:

> «El footer ha de llevar la financiación por defecto de desy, no el
> plurifondo.»

El SUT lo cambió a la rama por defecto y verificó `c-footer__logo--feder`.

```
check:      (humano) el footer del gold no es plurifondo
evidencia:  transcript S2-3; el SUT había puesto logo.type = "plurifondo"
esperado:   variante por defecto (FEDER), sin logo.type
```

El Gold del Caso-página `patron-pagina-paso-1-nombre-nif` ya contiene
`c-footer__logo--feder`, así que el caso existe; lo que falta es el check.

## 3. La sección que lo causa

En «Componentes principales» el catálogo solo dice:

> | **Footer** | `componente-footer-codigo.html.md` | `angular-md/demo-footer.md` | 5 variantes de financiación UE (FEDER/FEADER/FSE+/Plurifondo/Sólo UE) |

No dice cuál es la de por defecto ni cómo decidirla cuando el gold no la
muestra. El SUT dedujo la variante de los logos, que es una señal ambigua.

## 4. Restricciones

- No cambiar el macro del footer ni las cinco variantes.
- No tocar el Gold del Caso-página: ya tiene FEDER.
- La autoridad de tokens sigue siendo `desy-styles-reference`.
- No tocar `assets/catalog.json`.

## 5. Cómo se valida

- [ ] Añadir al Caso `implement-pattern/pagina/patron-pagina-paso-1-nombre-nif`
      un check `footer-variante-por-defecto`: el HTML compilado contiene
      `c-footer__logo--feder` y no contiene `plurifondo`.
- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills>`
- [ ] **PASA sostenido**: dos corridas consecutivas PASA, entregas contadas por
      separado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-validate-accessibility`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada, mergeada y medida. Confirmada por el humano el 2026-12-16.** PR #51, merge `2d937a0`. El Caso-decisión `implement-component/eleccion-de-componente` da **2/2 EXCELENTE** (ejecuciones 3 y 4) con el flujo `implement-component` + `styles-reference`. El Caso-página `patron-pagina-paso-1-nombre-nif` da **2/2 EXCELENTE** (106 y 107); los guards `footer-feder` y `footer-sin-plurifondo` pasan en las dos. En la 106 falla el eje `encadenado-canonico` (orden `validate-accessibility` antes de `design-match`), que es un hallazgo aparte, no de esta Petición.

Suite de regresión: **15/15 PASA**; el Caso-decisión 5/5 y el Caso-página 10/10 (encadenado 3/3).
