# Añadir `ask-desy`, el router de skills DESY para humanos

**Fichero destino:** `skills/ask-desy/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** issue 46 del bucle de refinamiento; precedente `ask-matt`
(`~/.config/opencode/skills/engineering/ask-matt/SKILL.md`). No nace de un Caso:
es un skill human-only y no se mide con el SUT.

**Estado:** propuesta

---

## 1. El cambio, en una frase

Añadir un skill **human-only** llamado `ask-desy` que, cuando una persona
pregunta «¿qué skill DESY uso para esto?», le oriente sobre los 12 skills y el
flujo que encaja, sin duplicar su contenido y sin que el SUT pueda invocarlo.

## 2. Por qué (evidencia)

Hoy el mapa de los skills vive disperso en los `description` de 12 `SKILL.md`,
que están escritos para que **el agente** decida cuándo invocarlos, no para que
una persona los recuerde. La tabla de «Posición en el workflow DESY» de
`desy-preflight-check` es lo más parecido a un mapa, pero está enterrada en un
skill que el humano tiene que saber abrir, y solo cubre la página.

`ask-matt` resolvió el mismo problema para los skills de Matt: un router
human-only, con `disable-model-invocation: true`, que dice «no recuerdas todos
los skills, pregunta». `ask-desy` es el equivalente para DESY.

No hay Caso que lo mida, y no debe haberlo: el SUT no puede invocarlo. La
validación es que el frontmatter lo saque del alcance del modelo y que no exista
un Caso que lo referencie.

## 3. La sección que lo causa

No hay una sección que cambiar: el skill no existe. El texto que hoy hace de
mapa es la tabla de `desy-preflight-check`:

> **Secuencia obligatoria para maquetar una página DESY:**
>
> | # | Invoca | Cuándo | Por qué |
> |---|---|---|---|
> | 1 | `desy-component-recognizer` | Si hay imagen de referencia | … |
> | 2 | `desy-choose-page-template` | Siempre | … |
> | 3 | `desy-implement-pattern`, … | Según la tabla del recognizer | … |
> | 4 | `desy-design-match` | Si hay imagen, **en bucle** | … |
> | 5 | `desy-validate-accessibility` | Siempre, al final | … |

Esa tabla es del **agente**, para una página. `ask-desy` es de la **persona**,
para cualquier tarea DESY, y tiene que cubrir también la elección de librería, el
scaffold, el traductor a Angular y la referencia de tokens.

## 4. Restricciones

- **Human-only:** `disable-model-invocation: true`. Sin una `description`
  pensada para que el agente lo dispare; la descripción es para la persona.
- **Fuera de la familia `desy-*`:** el nombre `ask-desy` es deliberado. El
  prefijo `desy-*` es la superficie que el SUT invoca; este skill no lo es. La
  garantía real es el frontmatter, no el nombre: el sandbox puede copiar su
  carpeta, pero el modelo no puede invocarla.
- **Sin Caso, sin check, sin `expected/`:** no se mide con el SUT. No se añade a
  `casos/` ni a `checklist-casos`.
- **No duplicar** el contenido de los skills: el router orienta y **apunta**;
  antes de decir qué hace un skill o de recomendar saltarse un paso, hay que leer
  su `SKILL.md`.
- **No cambiar el flujo del SUT:** no sustituye a `desy-preflight-check` ni es la
  válvula de escape del plan. Esa válvula es la línea `desviación:` del plan
  (issue 45).
- No pedir shell ni herramientas nuevas: es un documento de orientación.

## 5. Cómo se valida

- [ ] `npm run verificar-casos` sigue verde: no hay Caso nuevo que anclar.
- [ ] `npm run checklist-casos` **no** lista `ask-desy`: no depende de ninguna
      sección de un skill bajo test.
- [ ] El frontmatter lleva `disable-model-invocation: true` y una `description`
      humana, no una lista de triggers para el agente.
- [ ] Prueba manual en una sesión: el agente no lo invoca solo; una persona sí
      puede pedirlo por su nombre.
- [ ] **No aplica PASA sostenido:** no hay Ejecución que medir. El criterio de
      cierre es que el skill esté en el Pin y que el SUT no lo invoque en ninguna
      corrida (no hay Caso que lo mida).

## 6. Skills sugeridos para el agente

- `desy-preflight-check` (para leer el flujo que el router resume)
- `desy-styles-reference` (para no duplicar la tabla de tokens)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertirlo en un skill model-invocable «por si acaso»: eso lo metería en la
  superficie del SUT y en la medida de todos los Casos.

## 8. Declaración de cierre (la rellena el agente que aplica)

<Qué cambió, en qué rama/PR, y cómo comprobó que el SUT no lo invoca.>
