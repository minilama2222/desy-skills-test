# Un skill de cierre: que terminar la página sea un acto explícito, no una impresión

**Fichero destino:** `skills/desy-close-page/SKILL.md` (nuevo), y el testigo de
`skills/desy-implement-pattern`, `skills/desy-implement-layout-patterns`,
`skills/desy-implement-component`, `skills/desy-validate-accessibility` y
`skills/desy-preflight-check` (rutas dentro de `desy-skills`)

**Origen:** issue 42 (el orden canónico), tras medir la vía 2 (11/12) y ver que
la marca de medición no se emitió ni una vez.

**Estado:** descartada con medida (§8) — no se mergea

---

## 1. El cambio, en una frase

Que la cadena termine en un **paso propio y con nombre** —`desy-close-page`— que
comprueba cinco cosas y emite un veredicto (`CIERRE: LISTO` / `CIERRE:
PENDIENTE`), en vez de dejar el cierre como una impresión repartida entre
«siguiente skill típica» y una precondición dentro de `validate`.

## 2. Por qué (evidencia)

La vía 2 dejó el encadenado en **11/12** y eliminó la inversión
`validate → design-match`. Los dos modos que quedan comparten forma: el SUT
**termina sin cerrar**.

| # | Flujo | Qué falta |
|---|---|---|
| 34 | `preflight → design-match → styles → implement-layout-patterns` | no vuelve a medir ni valida |
| 46 | `preflight → design-match → choose → … → validate` | leyó la referencia y no volvió |
| 53 | `… choose → design-match → implement-* → implement-component` | ni mide al final ni valida |

```
check:      encadenado-canonico
evidencia:  los tres flujos terminan en implement-* o en una lectura de la referencia
esperado:   un acto final explícito que compruebe medición + validación
```

**Por qué un skill y no más prosa.** La marca de medición
(`peticion-design-match-en-bucle`, §8) se leyó y **no se emitió ni una vez**: el
estado dentro de otro skill no se adopta. Un skill propio tiene trigger propio
(«¿está terminada?», «cierra», «entrega»), un nombre que el agente puede
invocar, y un veredicto que se puede leer en la salida. No es más orden: es un
paso.

**Por qué no toca el guard.** El guard avanza por subsecuencia e ignora los pasos
que no espera, así que añadir `close-page` **no cambia ningún Grade ya medido**
(no hay DERIVA ni que re-basar las Ejecuciones). La comparación con la vía 2
(11/12) es limpia.

## 3. La sección que lo causa

Hoy el cierre no existe como paso: está repartido entre el «Siguiente paso
obligatorio» de las skills de implementación, la precondición de
`desy-validate-accessibility` («¿esta es la página que se entrega?») y la regla
de `desy-preflight-check` («la página no está terminada hasta…»). Ninguno de los
tres se ejecuta **después** de validar.

## 4. Restricciones

- **No se toca el Caso ni el Check `encadenado-canonico`**: el paso nuevo no
  entra en `checks.json`.
- **El skill no arregla**: solo comprueba y devuelve. Si arreglara, sería un
  segundo `implement-*` y el cierre dejaría de ser un gate.
- **No hay «listo con reservas»**: el veredicto es binario.
- **No se duplica la tabla del orden**: se cita la de `desy-preflight-check`.
- El skill se escribe en `desy-skills`, no en el harness.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill implement-pattern --case patron-pagina-paso-1-nombre-nif --skills-local <ruta de desy-skills> --n 5 --tope 6`
- [ ] **PASA sostenido**: dos corridas consecutivas con `encadenado-canonico`
      verde en **todas** las entregas con página.
- [ ] Que el SUT **invoque** `desy-close-page` (si no lo invoca, la hipótesis
      muere y no se mergea).
- [ ] Sin regresión en `implement-layout-patterns/fieldset-grid-acciones` ni en
      `validate-accessibility/checklist-sin-servidor`.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-close-page` (nuevo)
- `desy-preflight-check` (la tabla y la regla)
- `desy-validate-accessibility` (el testigo)
- `desy-implement-pattern`, `desy-implement-layout-patterns`,
  `desy-implement-component` (el testigo)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.

## 8. Declaración de cierre (la rellena el agente que aplica)

<Qué cambió, en qué rama/PR, y con qué comando lo validó.>

## 8. Declaración de cierre (la rellena el agente que aplica)

Medido el 29/11/2026 sobre `skill/close-page` (`bd7b5a2`), 7 Ejecuciones del
Caso `patron-pagina-paso-1-nombre-nif`:

| | |
|---|---|
| `encadenado-canonico` | **5/7** (la vía 2 sola: 11/12) |
| invocó `desy-close-page` | **4/7** |
| `fidelidad-gap` | 6/7 |

**No supera el criterio.** Dos causas, y las dos son del diseño del skill:

1. **Pide cosas que el SUT no puede hacer.** Las preguntas 1 (compilar) y 3
   (captura contra el Gold) necesitan shell o navegador; el sandbox no tiene
   ninguno. La 58 hizo lo correcto y cerró en `CIERRE: PENDIENTE — falta
   compilar y medir contra el Gold`, pero entonces el gate **no puede llegar a
   `LISTO` nunca** en sesión autónoma, que es justo el caso que dice cubrir.
2. **Cuando se invocó, no devolvió.** La 60 invocó el cierre tras validar, con
   `design-match` en el puesto 3 (antes de elegir plantilla) y sin volver; el
   cierre no detectó que la última medición no era posterior al último cambio.
   La comprobación 2 se quedó en el texto.

**Descartada con medida.** El commit `bd7b5a2` queda como referencia del
experimento; la rama se borró. `main` y `pin.json` no se tocaron (siguen en
`cbfb630`).

Con esto, las cuatro palancas probadas sobre el encadenado son: prosa genérica
(4/6), `design-match` en bucle (4/6), testigo obligatorio (11/12) y skill de
cierre (5/7). La mejor es la vía 2, y **no llega al «verde en todas»**. El issue
42 queda ante la vía 1.
