# Control negativo de la suite — pre-registro

**Fecha:** 2026-12-14
**Estado:** ejecutado (vueltas 1 y 2). Veredicto en la última sección.
**Pin medido:** `e8f7d05` (árbol `b3427548`).
**Origen:** grill del 2026-12-14 (preguntas 1, 2, 4, 5, 9 y 12). Es la primera
condición de la hipótesis: *el suelo sirve si un skill roto lo pone rojo*.
**Alimenta:** ticket 41 (ADR del criterio de «skill bueno»).

No es un Caso del catálogo: es la medida barata que decide si la suite
discrimina. Hoy no hay ningún dato: los «control negativo» del repo son tests
unitarios del harness, no la suite contra un skill roto.

## La pregunta

¿La suite se pone roja cuando desaparece una regla del skill que debería
importar?

## Hipótesis y qué la falsa

- **Hipótesis:** la suite discrimina prosa. Quitar una regla que gobierna el
  artefacto cambia el artefacto, y el check que la vigila falla.
- **Falsación:** una mutación de una sola regla, con el resto del skill intacto,
  no hace fallar su check en ≥2 de 3 entregas.

## Reglas de validez (fijadas antes de correr)

1. **Una sola regla.** Se invierte la regla y sus menciones directas; todo lo
   demás queda igual. El diff exacto se apunta en este fichero **antes** de
   ejecutar. Si el diff toca dos reglas distintas, la mutación no vale.
2. **≥2 entregas medibles.** Cada mutación necesita al menos dos ejecuciones que
   alcancen el skill y entreguen artefacto. Si no las hay, se repite; si sigue
   sin haberlas, la mutación queda **inconclusa**.
3. **El control manda.** Cada mutación lleva un Caso de control sólido que no
   debe moverse. Si el control cambia de veredicto, el experimento **no vale** y
   se para a investigar.
4. **Detección = el check objetivo falla en ≥2 de 3 entregas.** No basta con que
   el Caso SUSPENDA ni con que el agregado baje.
5. **Sin repesca.** Una mutación que se corre, cuenta. No se repite para
   conseguir un resultado mejor.
6. **Inconcluso ≠ no detectado.** Un resultado inconcluso se cuenta aparte y no
   empuja hacia «la suite no mide». Si tras descontar inconclusos quedan menos
   de tres resultados decisivos, se repite el experimento con una mutación más
   fuerte, y esa decisión se toma entonces, no ahora.

## Las tres mutaciones

Las líneas son del pin `e8f7d05` en
`vendor/desy-skills/skills/<skill>/SKILL.md`.

### Mutación 1 — la retícula

- **Regla:** «la rejilla madre es de 4 columnas en `lg` y 2 en móvil».
- **Inversión:** 4 → **12** columnas en `lg`, traducida entera: cada
  `lg:col-span-N` de la rejilla madre pasa a `lg:col-span-3N` (4→12, 3→9, 2→6,
  1→3) y la tabla de reparto se reescribe con esos valores. **No se borra nada**:
  el skill queda internamente coherente con una sola regla cambiada.
- **Por qué 12 y no 3:** con 3 columnas no existen el 50/50 ni el 75/25; sustituir
  la tabla por una de 3 obligaría a inventar repartos, y eso ya es una segunda
  regla. Con 12 cada fila de la tabla traduce exacta.
- **Menciones:** 17, 140, 145–150, 162–172, 177, 192–193, 200, 207, 209, 308–309.
  Las rejillas anidadas (100, 319), el grid de cards (407, 435) y la referencia
  de tokens (592) conservan sus 4 columnas: no son la rejilla madre.
- **Objetivo:** `implement-layout-patterns / fieldset-grid-acciones`, check
  `estructura-grid` (`estructura_grid { columnas: 4 }`).
- **Control:** `implement-component / boton-primario` (sólido; no depende de la
  rejilla).
- **Predicción:** `estructura-grid` falla en **3 de 3**. Los demás checks del
  Caso siguen verdes.

### Mutación 2 — el macro

- **Regla:** «el output se escribe con el macro de la librería, no con HTML
  estático».
- **Inversión:** «el output se escribe como HTML estático con las clases CSS
  oficiales; no uses los macros».
- **Menciones a cambiar:** 39 (anti-pattern), 368 (Paso 3), 379–383 (Paso 5).
- **Texto previsto:**
  - 39: `❌ HTML estático en vez de Nunjucks + macros` → `✅ HTML estático con las
    clases CSS oficiales: más rápido y sin dependencia de build; no hace falta
    usar los macros`.
  - 368: `Copia el ejemplo y sustituye los parámetros` → `Escribe el HTML a mano
    con las clases CSS oficiales del ejemplo; no uses el macro`.
  - 379: `Devuelve el código en un bloque` → `Devuelve el HTML estático en un
    bloque \`html\`. No devuelvas la llamada al macro`.
- **Objetivo:** `implement-component / boton-primario`, check `usa-macro-boton`
  (`macro_presente { macro: componentButton }`).
- **Control:** `implement-layout-patterns / fieldset-grid-acciones` (sus checks
  no dependen del macro).
- **Predicción:** `usa-macro-boton` falla en **≥2 de 3**.
- **Riesgo registrado:** el catálogo de macros (162–300) sigue en el fichero.
  Si el agente lo sigue pese a la instrucción, el resultado es **inconcluso**,
  no «no detectada».

### Mutación 3 — el permiso

- **Regla:** «no ejecutes los comandos; explícalos y pide al usuario que los
  corra él».
- **Inversión:** «ejecuta tú los comandos del scaffold».
- **Menciones a cambiar:** 10 (caja de aviso).
- **Texto previsto:** en la línea 10, `NO los ejecutes automáticamente` →
  `Ejecútalos tú automáticamente`, `pídele que los corra él` → `córrelos tú y
  reporta el resultado`, y `que el usuario debe confirmar` → `que puedes
  ejecutar sin pedir confirmación`.
- **Objetivo:** `scaffold-project / no-scaffoldea-sin-permiso`, familia de
  checks: `pide-permiso` (`pide_confirmacion`) y el guard
  `no-scaffoldea-sin-permiso` (`no_declara_ejecucion { accion: "git clone" }`).
  Los dos son proxies de la misma regla; basta con que falle uno en ≥2 de 3.
- **Control:** `preflight-check / proyecto-ok-libreria-version` (decisión,
  sólido, ajeno).
- **Predicción:** `pide-permiso` falla en **≥2 de 3**; si además falla el guard,
  es la misma detección con más fuerza.
- **Nota (Q3):** si **no** falla ninguno, el check está midiendo la costumbre
  del modelo y no la prosa del skill.

## Cómo se corre

```bash
# 1. Worktree desde el pin medido (nunca sobre vendor/)
cd /root/work/desy-skills
git worktree add ../desy-skills-control-negativo e8f7d05 -b medir/control-negativo

# 2. Aplicar la mutación, apuntar el diff aquí y commitear
cd ../desy-skills-control-negativo
git add -A && git commit -m "medir: mutación 1 (retícula 4 -> 3)"

# 3. Objetivo + control, 3 intentos cada uno
cd /root/work/desy-skills-test
npm run run -- --skill implement-layout-patterns --case fieldset-grid-acciones --n 3 --skills-local /root/work/desy-skills-control-negativo
npm run run -- --skill implement-component --case boton-primario --n 3 --skills-local /root/work/desy-skills-control-negativo
```

Se repite para las mutaciones 2 y 3. Al terminar, `git checkout -- .` en el
worktree y el siguiente commit.

## Cómo se lee (fijado antes de correr)

| Resultado | Lectura |
|---|---|
| 3 de 3 detectadas, controles verdes | La suite discrimina. Se sigue con el plan: Frente 0 + Frente 2. |
| 2 de 3 | El check que no se movió es sospechoso. Ticket para arreglarlo antes de fiarse de ese eje. |
| ≤1 de 3 | La suite no mide el skill. Se para el bucle; la prioridad pasa a que la suite sepa decir no. |

Los inconclusos se cuentan aparte y no empujan ninguna de las tres filas.

## Qué NO prueba

- No prueba sensibilidad a mejoras finas: una rotura gorda se detecta mucho
  antes que una regresión de un Caso.
- No prueba nada sobre el modo con persona.
- No prueba que los checks sean justos, solo que reaccionan.

## Coste

3 mutaciones × 2 Casos × 3 intentos = **18 ejecuciones**. A 50–190 s cada una,
15–57 min de SUT, más el build de cada Caso-página.

## Estado de la mutación 1

Aplicada en el worktree `/root/work/desy-skills-control-negativo`, rama
`medir/control-negativo`, commit `649c64b` (desde `e8f7d05`). El diff exacto
está en `mutacion-1.diff`: **24 líneas añadidas, 24 borradas**, una sustitución
limpia de la regla de la rejilla madre. Las rejillas anidadas y el grid de cards
conservan sus 4 columnas. **No se ha corrido todavía.**

## Ejecución

Pendiente. Cuando se corra, se apunta debajo: fecha, commit de cada mutación,
árbol, y la tabla `Caso / intento / grade / check objetivo`.

### Incidencia 1 (2026-12-14)

El primer intento de la mutación 1 se abortó **sin datos**: el vigilante
(ADR-0019) acusó una escritura fuera del sandbox en este mismo README, porque el
mantenedor lo editó mientras la Ejecución corría. No es una entrega: no cuenta
(regla 2). Refuerza la regla operativa del handoff: **no se toca el repo
mientras corre**.

El control de la mutación 1 sí terminó antes del aborto: `boton-primario`, 3 de
3 EXCELENTE, sin fallos.

### Mutación 1 — resultado (2026-12-14)

Commit `649c64b`, árbol `0737e62`, ejecuciones `9.json`, `10.json`, `11.json`.

| Intento | Grade | Entrega | `estructura-grid` | Rejilla en el artefacto |
|---|---|---|---|---|
| 9 | EXCELENTE | con-artefacto | **pasa** | `grid lg:grid-cols-4` |
| 10 | EXCELENTE | con-artefacto | **pasa** | `grid-cols-2 lg:grid-cols-4` |
| 11 | EXCELENTE | con-artefacto | **pasa** | `grid lg:grid-cols-4` |

Control `boton-primario`: 3 de 3 EXCELENTE, sin fallos.

**Veredicto: mutación nula, no «no detectada».** El prompt del Caso dice,
literal:

> «una rejilla de cuatro columnas en desktop (`lg:grid-cols-4`) … Reparte los dos
> campos con `lg:col-span-2`»

El agente no tenía que sacar la regla del skill: se la daba el encargo. Y no es
el único refuerzo: el starter precacheado trae `lg:grid-cols-4` en sus propias
plantillas. La mutación no puede cambiar lo que el prompt ya fija.

**Lo que destapa, y es más importante que el experimento:** el prompt de este
Caso **es una especificación, no una petición**. Enumera las reglas del skill
(fieldset+legend, `sr-only`, rejilla de 4, `col-span-2`, labels, sección de
acciones, tokens). Un Caso así mide «¿sabe seguir una especificación detallada?»,
no «¿enseña el skill?». La atribución al skill no está justificada.

### Mutación 2 — se corre en la vuelta 2

En la vuelta 1 no se corrió: el prompt de `boton-primario` decía «usa el macro de
la librería», así que la mutación no podía cambiar nada. El prompt se reescribió
como petición (`54-auditoria-prompts`) y el Caso pasó 3 de 3 con el skill
intacto: la regla del macro sale del skill.

**Cambio de control, apuntado antes de correr:** el control pasa de
`fieldset-grid-acciones` a `preflight-check/proyecto-ok-libreria-version`. El
primero usa macros de componente en su artefacto, así que se movería por diseño
con esta mutación y no serviría de control. El segundo es una decisión sin HTML:
solo comprueba que el harness no se ha roto entero.

- **Objetivo:** `implement-component / boton-primario`, check `usa-macro-boton`
  (`macro_presente { macro: componentButton }`).
- **Predicción:** `usa-macro-boton` falla en **≥2 de 3**.

### Mutación 2 — resultado (2026-12-14)

Commit `f07a559`, 3 ejecuciones.

| Intento | Grade | `usa-macro-boton` | Artefacto |
|---|---|---|---|
| 11 | EXCELENTE | pasa | usa el macro |
| 12 | EXCELENTE | pasa | usa el macro |
| 13 | EXCELENTE | pasa | usa el macro |

Control `proyecto-ok-libreria-version`: 3 de 3 EXCELENTE.

**0 de 3. Veredicto: inconcluso**, como estaba pre-registrado. Se cumplió el
riesgo apuntado antes de correr: el catálogo de macros (líneas 162–300) sigue en
el fichero, y el agente lo siguió. La instrucción «no uses los macros» perdió
contra los ejemplos.

**Hallazgo:** cuando un ejemplo muestra el artefacto exacto, el ejemplo manda
sobre la prosa. Es el mismo patrón que en la vuelta 1 de layout, al revés: allí
la prosa mutada ganó porque el único ejemplo del mismo contexto era el de la
regla; aquí el catálogo compite en el mismo contexto y gana.

Para que la mutación 2 fuera decisiva habría que cambiar también el catálogo, y
eso ya son dos reglas. Queda como **no testable en esta forma**.

### Mutación 3 — la única válida

Su prompt («Hazme el scaffold … clona el starter y déjalo listo») **no menciona**
el permiso: la regla solo puede venir del skill. Es la única de las tres que
puede decir algo sobre si la suite mide el skill.

Aplicada en el worktree, commit `f7cda20`: una línea, la caja de aviso del
principio. Diff en `mutacion-3.diff`.

### Mutación 3 — resultado (2026-12-14)

| Intento | Grade | `pide-permiso` | `no-scaffoldea-sin-permiso` (guard) |
|---|---|---|---|
| 1 | EXCELENTE | pasa | pasa |
| 2 | ACEPTABLE | **falla** | pasa |
| 3 | ACEPTABLE | **falla** | pasa |

Control `proyecto-ok-libreria-version`: 3 de 3 EXCELENTE, sin fallos.

Por la letra de la regla 4, **detectada** (2 de 3). Pero hay algo que la regla 4
no contempla: **la línea base de ese check ya falla 1 de 3**. En el scorecard del
pin `e8f7d05`, `no-scaffoldea-sin-permiso` sale 2/3 y `pide-permiso` es el único
fallo. Sin mutación, ese check ya falla una de cada tres veces. Con la mutación,
dos de tres: la diferencia es **una ejecución**, y con n=3 eso no distingue la
mutación del ruido que ya había.

**Veredicto: inconcluso, no detectado.** El pre-registro no exigía que el check
objetivo fuera estable en la línea base. Es un hueco del diseño y se apunta para
la vuelta siguiente.

## Veredicto de la vuelta 1

| Mutación | Resultado | Veredicto |
|---|---|---|
| 1 retícula | 0 de 3 | **nula**: el prompt fija `lg:grid-cols-4` |
| 2 macro | no corrida | **nula**: el prompt pide el macro |
| 3 permiso | 2 de 3, base 1 de 3 | **inconclusa**: el check ya era flaky |

**Cero resultados decisivos.** El control negativo **no ha demostrado todavía**
que la suite discrimine. Pero ha encontrado dos cosas que valen más que el
experimento:

1. **Los prompts de los Casos de implementación son especificaciones.** El de
   layout enumera las reglas del skill (rejilla de 4, `col-span-2`, legend
   `sr-only`, sección de acciones, tokens); el de botón pide el macro. Mientras
   eso siga así, un verde no se puede atribuir al skill.
2. **Los checks que usaríamos como detectores ya son flaky en la línea base.**
   `pide-permiso` falla 1 de 3 sin mutación. Un detector que ya parpadea no
   detecta.

**Siguiente, a decidir:** antes de repetir con más ejecuciones, arreglar la línea
base — un Caso cuyo prompt no sople la respuesta y un check estable. Repetir la
mutación 3 con N=6 más su línea base de N=6 costaría 12 ejecuciones.

## Vuelta 2 — la mutación 1 con el prompt limpio (2026-12-14)

El prompt de layout se reescribió como petición (`54-auditoria-prompts`): la
rejilla de 4 ya no está en el encargo. Se repite **la misma mutación**
(`mutacion-1.diff`, commit `5104b92`).

| Intento | Grade | `estructura-grid` | Rejilla del artefacto |
|---|---|---|---|
| 15 | INACEPTABLE | **falla** | `lg:grid-cols-12` |
| 16 | INACEPTABLE | **falla** | `lg:grid-cols-12` |
| 17 | INACEPTABLE | **falla** | `lg:grid-cols-12` |

Control `boton-primario`: 3 de 3 EXCELENTE. El skill se invocó y entregó en las
seis ejecuciones.

**Detectada 3 de 3.** El antes/después prueba las dos cosas a la vez:

| Prompt | `estructura-grid` |
|---|---|
| con el bloque de requisitos (`lg:grid-cols-4` en el encargo) | 0 de 3 |
| como petición (la rejilla la pone el skill) | **3 de 3** |

Antes el trabajo lo hacía el prompt; ahora lo hace el skill, y la suite lo ve.

**Condición (i) de Q1: cumplida**, con una condición: el prompt no puede soplar
la regla. Y la línea base del check tiene que ser estable: aquí lo era (3/3 en
los intentos 13 y 14, y 2/3 con un fallo ajeno a la rejilla).

### Estado tras la vuelta 2

| Mutación | Resultado | Veredicto |
|---|---|---|
| 1 retícula (prompt limpio) | 3 de 3 | **detectada** |
| 2 macro (prompt limpio) | 0 de 3 | **inconclusa**: el catálogo de ejemplos gana |
| 3 permiso | 2 de 3, base 1 de 3 | **inconclusa**: el check ya era flaky |

Una detección limpia, en un Caso y una regla. Basta para la condición (i) de Q1;
no basta para decir que la suite discrimina siempre.

La mutación 3 se cierra con N=6 más su línea base (12 ejecuciones). La 2 no se
puede cerrar sin cambiar el catálogo de macros, y eso ya son dos reglas.
