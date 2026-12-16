# Que `desy-implement-component` diga que un subtítulo no es una miga de pan

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana `ses_d8143de55ffe0To4k0nGXZu5cu` (sesión 1) y
`ses_d80f94cceffehjR2p7q8WyPd4y` (sesión 2); punto C del mensaje A–N. Registro en
[`medidas/53-sesion-humana/transcript.md`](../medidas/53-sesion-humana/transcript.md).

**Estado:** aplicada — PR #51 mergeado en `2d937a0`; medida 2/2 + 2/2; confirmada por el humano (2026-12-16).

**PR:** https://github.com/minilama2222/desy-skills/pull/51 (draft)

---

## 1. El cambio, en una frase

Que el catálogo de componentes diga que las migas de pan son **navegación
jerárquica** y que un texto que solo presenta la sección (por ejemplo, «Paso 1
de 3» antes del `h1`) es un párrafo o un subtítulo, no una miga.

## 2. Por qué (evidencia)

En la sesión humana, el SUT puso «Mostrar y ocultar» dentro de un `<nav>` de
migas. El humano lo corrigió en el punto C:

> «Has usado migas de pan para poner "Mostrar todo" pero no debe ser un
> componente de miga de pan (no es un elemento de navegación sino un subtítulo
> que aparece antes del h1).»

```
check:      (humano) el texto que presenta la sección no es navegación
evidencia:  transcript S2-2, punto C; el SUT usó componentBreadcrumbs
esperado:   un párrafo o un subtítulo, no migas
```

No hay Caso que lo mida: el Caso-página
`implement-pattern/pagina/patron-pagina-paso-1-nombre-nif` no tiene migas.

## 3. La sección que lo causa

En «Mapeo de componentes» el catálogo solo lista la fila, sin decir cuándo **no**
usar el componente:

> | **Migas de pan** | `componente-breadcrumbs-codigo.html.md` | `angular-md/demo-breadcrumbs.md` |

El SUT vio un texto pequeño encima del `h1` y eligió el componente de navegación
por la forma, no por la función.

## 4. Restricciones

- No cambiar el catálogo de URLs ni añadir componentes.
- No tocar `desy-component-recognizer`: la regla es de **uso** del componente,
  no de reconocimiento.
- La autoridad de tipografía sigue siendo `desy-styles-reference`: si el
  subtítulo lleva `c-h2`, `c-h3` o `c-paragraph-*`, se decide allí.
- No tocar `assets/catalog.json`.

## 5. Cómo se valida

- No hay Caso que cubra migas. Validación mínima: correr el menubar con el Pin y
  comprobar que «Mostrar y ocultar» no está dentro de un
  `nav[aria-label*="Migas"]`; dos corridas consecutivas con la misma vara.
- Validación canónica: crear un Caso-decisión
  `componente/subtitulo-o-miga` (el artefacto es la decisión «miga / párrafo /
  heading») o añadir un check al Caso-página cuando tenga una página con
  subtítulo.
- [ ] Dos corridas consecutivas; si no, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-component-recognizer`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada, mergeada y medida. Confirmada por el humano el 2026-12-16.** PR #51, merge `2d937a0`. El Caso-decisión `implement-component/eleccion-de-componente` da **2/2 EXCELENTE** (ejecuciones 3 y 4) con el flujo `implement-component` + `styles-reference`. El Caso-página `patron-pagina-paso-1-nombre-nif` da **2/2 EXCELENTE** (106 y 107); los guards `footer-feder` y `footer-sin-plurifondo` pasan en las dos. En la 106 falla el eje `encadenado-canonico` (orden `validate-accessibility` antes de `design-match`), que es un hallazgo aparte, no de esta Petición.

Suite de regresión: **15/15 PASA**; el Caso-decisión 5/5 y el Caso-página 10/10 (encadenado 3/3).
