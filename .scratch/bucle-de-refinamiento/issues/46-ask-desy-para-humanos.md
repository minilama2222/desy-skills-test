# 46: `ask-desy`, el router de skills DESY para humanos

**What to build:** un skill **human-only** llamado `ask-desy`, en `desy-skills`,
que oriente a una persona sobre qué skill DESY usar y en qué orden, como
`ask-matt` orienta sobre los skills de Matt. No lo invoca el SUT, no tiene Caso
y **no se mide** con el harness.

**Blocked by:** —

**Status:** ready-for-human

**Status depende de:** la petición se escribe en este repo; el skill se aplica en
`desy-skills` y se cierra cuando entra en el Pin.

---

## Por qué

El issue 45 necesita una válvula para que el **SUT** declare una desviación
durante una Ejecución. Un skill human-only no sirve para eso: el SUT no lo puede
invocar y, en el harness, no hay una persona a la que preguntar. La válvula del
SUT es la línea `desviación:` del plan.

Pero sí hay una persona —el mantenedor o quien usa DESY— que no recuerda qué
skill resuelve qué. Para esa persona, un router es útil aunque no se mida. Es el
mismo patrón que `ask-matt`:

```yaml
name: ask-desy
description: Pregunta qué skill o flujo DESY encaja con tu situación.
disable-model-invocation: true
```

El nombre `ask-desy` —y no `desy-ask`— es deliberado: el prefijo `desy-*` es la
familia que el SUT invoca, y este skill no lo es. La garantía real es
`disable-model-invocation: true`, no el nombre: el sandbox puede copiar su
carpeta, pero el modelo no puede invocarla.

## Qué contiene

- Un mapa de los 12 skills, agrupados por flujo, no una copia de su contenido:
  - **Entrada:** `desy-preflight-check`, `desy-choose-library`,
    `desy-choose-page-template`, `desy-component-recognizer`.
  - **Implementación:** `desy-implement-component`,
    `desy-implement-layout-patterns`, `desy-implement-pattern`,
    `desy-scaffold-project`, `desy-angular-translator`.
  - **Cierre:** `desy-design-match`, `desy-validate-accessibility`.
  - **Referencia:** `desy-styles-reference`.
- La regla de `ask-matt`: antes de decir qué hace un skill o de recomendar
  saltarse un paso, **leer su `SKILL.md`**; el mapa es solo orientación.
- La frontera con el issue 45: `ask-desy` no es la válvula del SUT; la válvula
  es la línea de desviación del plan.

## Lo que no debe hacer

- No ser model-invocable: `disable-model-invocation: true`, sin `description`
  pensada para el agente.
- No tener Caso, check ni `expected/`: no se mide con el SUT.
- No duplicar el contenido de los skills; apuntar a ellos.
- No usar el prefijo `desy-` en el nombre: el prefijo es la familia que el SUT
  invoca y este skill no lo es.

## Trabajo

- [x] Escribir `peticion-ask-desy.md` en
      `.scratch/bucle-de-refinamiento/peticiones/`.
- [ ] Aplicar en `desy-skills` (rama `skill/ask-desy`), siguiendo su
      `CONTRIBUTING.md`.
- [ ] Comprobar que el SUT no la ve: no hay Caso, no hay check, y
      `checklist-casos` no la lista.
- [ ] Cerrar con el `bump-pin` cuando entre en el Pin.
