# Trigger de `implement-component`: incluir paginación y desplegable en la descripción/triggers

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** mesa `trigger-paginacion-estado`, Ejecución 1 de
`implement-component/paginacion-estado` en la suite del árbol
`3748f3be6032b1f1230d207c13e5d1a0fa97cea0da120ab24a8736447810d4ca` (starter
`93da9fb`). No viene de un Caso nuevo.

**Acta de la mesa:** [`trigger-paginacion-estado.md`](../../mesa-de-reports/sesiones/trigger-paginacion-estado.md)

**Estado:** propuesta

---

## 1. El cambio, en una frase

Que `desy-implement-component` se active también cuando la petición habla de una
**paginación** o de un **desplegable**, sin depender de que el texto diga
«componente» o nombre un macro.

## 2. Por qué (evidencia)

En la suite del árbol `3748f3be`, el Caso `implement-component/paginacion-estado`
tuvo 4 intentos con el mismo prompt y el mismo árbol:

- **Ejecución 1**: `EXCELENTE`, `con-artefacto`, `flujoObservado: []`,
  `flujoAlcanzoSkill: false`; no invocó ningún skill y resolvió leyendo
  directamente `node_modules/desy-html` (`_template`, `_examples`,
  `params.pagination.yaml`) y escribiendo
  `src/componente-paginacion-expedientes.html`.
- **Ejecuciones 2–4**: `EXCELENTE`, `con-artefacto`,
  `flujoObservado: ["preflight-check", "implement-component", "validate-accessibility"]`,
  `flujoAlcanzoSkill: true`; también leyeron la librería.
- Las 4 pasaron los 6 Checks del Caso.

```
check:      hallazgo de trigger (entrega EXCELENTE sin invocar el skill)
evidencia:  reports/suite/ejecuciones/implement-component/paginacion-estado/1.json
            flujoObservado: [], flujoAlcanzoSkill: false
            reports/suite/ejecuciones/implement-component/paginacion-estado/2-4.json
            flujoObservado: preflight-check → implement-component → validate-accessibility
esperado:   que el skill se invoque de forma fiable ante una petición de paginación
```

El prompt del Caso pide «la paginación» con desplegable y «escribe el
componente», sin nombrar ningún skill. La `description` actual del skill dice
«cualquier componente DESY» y enumera «botón, tabla, acordeón u otro», pero no
«paginación»; los triggers mencionan «tabla con paginación» y no «paginación» o
«desplegable» aislados. El set `triggers/implement-component.json` no incluye
ningún prompt de paginación.

## 3. La sección que lo causa

En `desy-implement-component`, frontmatter:

> description: "Implementa cualquier componente DESY con el macro de su librería, sea botón, tabla, acordeón u otro. SIEMPRE un componente suelto, nunca una página entera."

Y en «Cuándo usarla»:

> - **Triggers:** *"implementa el botón X"*, *"genera el código del componente Y"*, *"necesito un input con autocomplete X"*, *"tabla con paginación"*, *"modal de confirmación"*, *"macro `componentButton`"*, *"`componentInput` con variante primary"*.

### Texto propuesto

Sustituir la `description` por (152 bytes, dentro del límite de 160):

> description: "Implementa cualquier componente DESY con su macro: botón, tabla, paginación, acordeón u otro. SIEMPRE un componente suelto, nunca una página entera."

Y ampliar los triggers:

> - **Triggers:** *"implementa el botón X"*, *"genera el código del componente Y"*, *"necesito un input con autocomplete X"*, *"tabla con paginación"*, *"necesito la paginación"*, *"paginación con desplegable"*, *"modal de confirmación"*, *"macro `componentButton`"*, *"`componentInput` con variante primary"*.

## 4. Restricciones

- Mantener la `description` en ≤ 160 bytes y sin anclar versiones del starter ni
  de `desy-html`.
- No cambiar la ruta de `desy-preflight-check` ni el orden de skills.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una
  sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.
- No afirmar que este cambio elimina por sí solo la variabilidad del agente/SUT.

## 5. Cómo se valida

- [ ] **Desk check:** la `description` menciona «paginación» y los triggers
      incluyen «necesito la paginación» y «paginación con desplegable».
- [ ] **Regresión:** dos corridas consecutivas de
      `implement-component/paginacion-estado` con `--skills-local <ruta de desy-skills>`
      dan PASA y **0 hallazgos de trigger**; `implement-component/boton-primario`
      sigue PASA.
- [ ] **Lo que no mide:** la variabilidad del SUT; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar el prompt del Caso en esta Petición.

## 8. Declaración de cierre (la rellena el agente que aplica)

Pendiente.
