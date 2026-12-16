# Que `desy-implement-component` documente el borde del panel de tabs

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana `ses_d8143de55ffe0To4k0nGXZu5cu` y
`ses_d80f94cceffehjR2p7q8WyPd4y`; punto E del mensaje A–N. Registro en
[`medidas/53-sesion-humana/transcript.md`](../medidas/53-sesion-humana/transcript.md).

**Estado:** aplicada — PR #51 mergeado en `2d937a0`; medida 2/2 + 2/2; confirmada por el humano (2026-12-16).

**PR:** https://github.com/minilama2222/desy-skills/pull/51 (draft)

---

## 1. El cambio, en una frase

Que el catálogo de componentes diga cómo se comporta el borde del panel de tabs
—el componente trae `p-base border mt-base` y la pestaña activa dibuja su
recuadro— y que, si el gold muestra una línea continua sin caja alrededor del
contenido, se quita el borde lateral e inferior del panel (`border-x-0
border-b-0`) sin inventar una clase propia.

## 2. Por qué (evidencia)

En la sesión humana, el SUT usó `componentTabs`, pero el panel seguía dibujando
un recuadro. El humano lo corrigió en el punto E:

> «Los tabs ahora son correctos, pero has mantenido un recuadro en el contenido
> de los tabs cuando en el gold no lo hay.»

El SUT lo arregló después con `border-x-0 border-b-0` en el panel, de modo que
solo queda el borde superior y se funde con la línea de la pestaña activa.

```
check:      (humano) el contenido de los tabs no va dentro de una caja
evidencia:  transcript S2-2, punto E; el panel conservaba el recuadro
esperado:   borde superior continuo, sin caja lateral ni inferior
```

No hay Caso que lo mida: el Caso-página no tiene tabs.

## 3. La sección que lo causa

En «Mapeo de componentes» el catálogo solo lista la fila:

> | **Pestañas (tabs)** | `componente-tabs-codigo.html.md` | `angular-md/demo-tabs.md` |

No dice qué clases trae el panel por defecto ni cómo se quita el recuadro. El
SUT tuvo que descubrirlo midiendo el componente.

## 4. Restricciones

- No cambiar el macro ni el CSS de la librería: la nota es de uso, no de
  implementación.
- No inventar una clase propia para el panel: se usan las utilidades de Tailwind
  o las clases del componente.
- La autoridad de tokens sigue siendo `desy-styles-reference`.
- No tocar `assets/catalog.json`.

## 5. Cómo se valida

- No hay Caso que cubra tabs. Validación mínima: correr el menubar con el Pin y
  comprobar que el panel de tabs no tiene borde lateral ni inferior y que la
  pestaña activa queda unida a la línea superior; dos corridas consecutivas.
- Validación canónica: un Caso-decisión `componente/tabs-panel-sin-recuadro`
  (el artefacto es la decisión de clases del panel) o un check en un
  Caso-página con tabs.
- [ ] Dos corridas consecutivas; si no, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-styles-reference`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

**Aplicada, mergeada y medida. Confirmada por el humano el 2026-12-16.** PR #51, merge `2d937a0`. El Caso-decisión `implement-component/eleccion-de-componente` da **2/2 EXCELENTE** (ejecuciones 3 y 4) con el flujo `implement-component` + `styles-reference`. El Caso-página `patron-pagina-paso-1-nombre-nif` da **2/2 EXCELENTE** (106 y 107); los guards `footer-feder` y `footer-sin-plurifondo` pasan en las dos. En la 106 falla el eje `encadenado-canonico` (orden `validate-accessibility` antes de `design-match`), que es un hallazgo aparte, no de esta Petición.

Suite de regresión: **15/15 PASA**; el Caso-decisión 5/5 y el Caso-página 10/10 (encadenado 3/3).
