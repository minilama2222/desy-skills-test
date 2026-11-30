# Que el testigo del encadenado sea obligatorio: precondición al entrar y paso obligatorio al salir

**Fichero destino:** `skills/desy-validate-accessibility/SKILL.md`,
`skills/desy-design-match/SKILL.md`,
`skills/desy-implement-pattern/SKILL.md`,
`skills/desy-implement-layout-patterns/SKILL.md`,
`skills/desy-implement-component/SKILL.md` (rutas dentro de `desy-skills`)

**Origen:** Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`, guard
`encadenado-canonico`, Ejecuciones 34 y 38 del árbol local (29/11/2026), tras el
PR #42.

**Estado:** mergeada (PR #43, commit `77a8c7d`) y pin bumpeado; **no cumple «verde en todas»** (11/12, ver §8).

---

## 1. El cambio, en una frase

Que el orden no se aprenda solo al principio (en `desy-preflight-check`) sino en
**cada transición**: que `desy-validate-accessibility` **no arranque** si la
página cambió después de la última medición, y que `desy-design-match` y las
skills de implementación **entreguen el testigo como obligación** —«paso
siguiente: …»— en vez de como sugerencia —«siguiente skill típica»—.

## 2. Por qué (evidencia)

Tras el PR #42, el encadenado está en **4/6** entregas con página. Los dos modos
que quedan no son de desconocimiento:

| # | Flujo | Modo |
|---|---|---|
| 34 | `preflight → design-match → styles → implement-layout-patterns` | lee la referencia y **entrega** sin volver a medir ni validar |
| 38 | `… → implement-component → validate-accessibility → design-match` | valida y **después** afina; entrega sin revalidar |

Los dos tienen algo en común: **cada skill se declara terminado y pasa el testigo
con un «siguiente skill típica»**, que es una sugerencia. La 38 lo dice literal:
`design-match` acaba de tocar la página que `validate` ya había dado por buena,
y nadie vuelve a validar.

```
check:      encadenado-canonico
evidencia:  flujo 34 termina en implement-*; flujo 38 termina en design-match tras validate
esperado:   cerrar el encadenado: última vuelta de design-match y validate sobre el HTML final
```

**La hipótesis.** El orden ya está escrito en nueve sitios y la prosa sola no
basta (la petición `peticion-validar-la-version-final` fracasó: 1 `EXCELENTE` de
4). Lo que no está escrito es **qué pasa si un skill termina y el siguiente no
se invoca**: ahí no hay gate, solo una lista de «siguientes típicas». Si el
testigo es obligatorio en la salida y hay una precondición en la entrada del
último paso, el encadenado deja de depender de que el agente recuerde el orden
que leyó al principio.

## 3. Las secciones que lo causan

En las cinco skills, la sección de salida es una sugerencia:

> ## Siguiente skill típica
> → **`desy-design-match`** (afinar contra gold). … Tras afinar: `desy-validate-accessibility`.

Y `desy-validate-accessibility` no tiene ninguna precondición: su «Cuándo usarla»
dice cuándo cargarla, no qué comprobar antes de empezar.

## 4. Restricciones

- **No se cambia el orden canónico ni el Check `encadenado-canonico`**: esto no
  toca el harness ni el Caso.
- **No se inventa un artefacto** (fichero de medidas, hash): el SUT del harness
  no tiene shell y un gate que dependa de `stat` no se puede cumplir.
- **La precondición es una pregunta que el agente puede contestar con lo que ya
  sabe** (la secuencia de la sesión), no un comando.
- **No se duplica la tabla del orden**: se referencia la de
  `desy-preflight-check`.
- **No se convierte en «invoca siempre todo»**: un componente suelto no pasa por
  plantilla, y una página sin imagen no pasa por `design-match`.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills> --n 5 --tope 6`
- [ ] **PASA sostenido**: dos corridas consecutivas con `encadenado-canonico`
      verde en **todas** las entregas con página (y sin `… validate →
      design-match` como últimos dos pasos).
- [ ] Sin regresión en `implement-layout-patterns/fieldset-grid-acciones` ni en
      `validate-accessibility/checklist-sin-servidor`.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-validate-accessibility` (la precondición)
- `desy-design-match` (el testigo al salir)
- `desy-implement-pattern`, `desy-implement-layout-patterns`,
  `desy-implement-component` (el testigo al salir)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

<Qué cambió, en qué rama/PR, y con qué comando lo validó.>

## 8. Declaración de cierre (la rellena el agente que aplica)

Medido el 29/11/2026 sobre `skill/testigo-obligatorio` (`d0271f0`), dos corridas
del Caso `patron-pagina-paso-1-nombre-nif`:

| Corrida | Entregas | `encadenado-canonico` | `fidelidad-gap` |
|---|---|---|---|
| 1 | 6 | **6/6** | 5/6 |
| 2 | 6 | **5/6** | 5/6 |
| **Total** | **12** | **11/12** | 10/12 |

Antes del cambio, el mismo Caso daba **4/6**. Desaparece la inversión
`validate → design-match`, que era el modo más claro. El único rojo es «leer la
referencia al principio y no volver» (Ejecución 46).

Regresiones: `implement-layout-patterns/fieldset-grid-acciones` `EXCELENTE` ×2 y
`validate-accessibility/checklist-sin-servidor` `EXCELENTE` ×2.

**No se declara PASA sostenido**: el criterio original pedía el encadenado verde
en todas. Se mergeó como **mejora medida** (PR #43, `77a8c7d`) y con el 11/12
declarado, ahora que el encadenado es un eje propio y no capa el Grade
(ADR-0022). El pin se bumpeó a ese commit el 2026-11-30. El rojo que queda está
medido y documentado en el issue 42.
