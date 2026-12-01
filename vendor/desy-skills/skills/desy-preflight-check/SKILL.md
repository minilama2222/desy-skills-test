---
name: desy-preflight-check
description: "Pre-flight check obligatorio antes de cualquier tarea DESY. Verifica si existe proyecto DESY, identifica la librería (desy-html / desy-angular / desy-ionic), detecta la versión instalada. Si no hay proyecto, bifurca al flujo scaffold con permiso del usuario. Invocar SIEMPRE antes de desy-choose-library, desy-choose-page-template, desy-implement-pattern o cualquier skill de implementación."
---

# desy-preflight-check

Verifica el estado del proyecto antes de planificar cualquier tarea DESY. Es la **primera skill que se debe cargar** en una sesión de trabajo DESY, sin excepciones.

> 🎯 **Para el agente:** esta skill existe porque el patrón detectado en sesiones reales (junio-julio 2026) muestra que un agente cargado con skills DESY tiende a saltar directo a `desy-choose-library` o `desy-implement-pattern` sin verificar si el proyecto existe. Resultado: planificar 6 pasos de implementación sobre una carpeta vacía. Esta skill cierra ese gap con un check explícito de runtime.

## Cuándo usarla
- **Triggers:** *"maqueta esta página con DESY"*, *"implementa X con desy-html"*, *"crea un componente DESY"*, *"tengo esta imagen / mockup, hazme la página"*, *"añade una página a mi proyecto DESY"*.
- **Cargar:** SIEMPRE al iniciar tarea DESY, antes de `desy-choose-library` + `desy-implement-*`.
- **Atajo:** si el usuario ya dio contexto explícito (librería + repo + ruta), puedes saltarte la detección (Pasos 1-3), pero **no** la secuencia de «Posición en el workflow DESY» ni el checklist de salida (Paso 5).
- **NO usar para:** tarea puramente conceptual; validar output ya implementado (→ `desy-validate-accessibility` o `desy-design-match`).

## Posición en el workflow DESY

Paso **0** y **orquestador** de la cadena. Esta skill no termina al detectar el proyecto: decide qué skills se cargan después y en qué orden. Cada paso de la tabla es una **invocación de la herramienta `Skill`**, no un recordatorio: leer el nombre de una skill no la carga.

**Si la tarea pide un componente suelto** (un botón, un input, una tabla, un modal: no una página), la ruta es `preflight-check` → `desy-implement-component`. `desy-choose-page-template` **no aplica**: no hay página que vestir. `desy-implement-component` se invoca **antes** de leer los `_examples` de `node_modules` o de escribir código; si no, el agente acaba copiando la librería a ojo.

**Secuencia obligatoria si la tarea pide una página DESY:**

| # | Invoca | Cuándo | Por qué |
|---|---|---|---|
| 1 | `desy-component-recognizer` | Si hay imagen de referencia | Decide componente, variante, tamaño y fieldsets antes de escribir código |
| 2 | `desy-choose-page-template` | Siempre que la tarea pida una página | La plantilla trae header, footer y el espacio superior del contenido |
| 3 | `desy-implement-pattern`, `desy-implement-layout-patterns`, `desy-implement-component` | Si la página pide un patrón de negocio (datos de identidad, contacto, domicilio, cookies, FAQ), invoca **primero** `desy-implement-pattern`; después `desy-implement-layout-patterns` (fieldset, rejilla, acciones) y `desy-implement-component` (controles). Son capas, no alternativas | El patrón trae el contenido; la tabla del recognizer lista componentes, no patrones |
| 4 | `desy-design-match` | Si hay imagen, **en bucle**: la primera vuelta puede ser antes de implementar (leer las medidas del mockup) y las demás tras cada tanda de cambios; **la última, antes de dar la página por terminada** | Mide tipografía, anchos y márgenes contra la referencia y los lleva al token |
| 5 | `desy-validate-accessibility` | Siempre, al final | Checklist sin servidor: fieldsets, un solo h1, labels, skip-link |
| — | `desy-styles-reference` | Cada vez que vayas a escribir una clase de utilidad que no sale de una macro (`mb-`, `gap-`, `w-`, `max-w-`, `grid-cols-`, `text-`) | Evita Tailwind por defecto y valores arbitrarios en px |

Para un **componente suelto** no se recorre esta tabla: va la ruta de arriba.

Si `PROYECTO_NO_EXISTE`, antes va `desy-scaffold-project` (Paso 2). `desy-choose-library` solo si la librería no está decidida. Si el destino es `desy-angular`, `desy-angular-translator` va después del paso 5.

**Regla:** la página **no está terminada** hasta haber invocado `desy-design-match` **sobre la página ya implementada** (su última vuelta) y `desy-validate-accessibility`, y haber pasado el checklist de salida (Paso 5). Un build en verde no es «terminado». Una invocación que solo leyó la referencia **no** cumple el paso 4: hay que volver a invocarlo sobre el HTML que se entrega.

## Plan de página: el estado fuera de la conversación

Cuando la tarea sea **maquetar una página**, el orden no se fía a la memoria:
escribe el plan en `.desy/<pagina>.plan.md` y **relee el paso que toca antes de
cada invocación**. Es el mismo orden de la tabla de arriba, con el **testigo** de
cada paso.

Al empezar, crea `.desy/` si no existe y el plan con los cinco pasos:

```md
# Plan de <pagina>

## Pasos
- [ ] preflight-check
- [ ] choose-page-template
- [ ] implement-*
- [ ] design-match
- [ ] validate-accessibility

## Testigos
- preflight-check: plan creado
- choose-page-template: plantilla: <id>
- implement-*: fichero: src/<pagina>.html
- design-match: tabla: <N> filas, <M> bloqueantes
- validate-accessibility: h1 ✓ fieldset ✓ labels ✓ skip-link ✓
```

Trabaja el **primer paso sin `[x]`**: cada paso está bloqueado por el anterior.
Antes de invocarlo, relee el plan; al volver, marca el paso en `## Pasos` y
escribe su **testigo** en `## Testigos`. Márcalo solo si cumple el criterio:

| Paso | Testigo | Está hecho cuando |
|---|---|---|
| `preflight-check` | `plan creado` | el plan existe con los cinco pasos |
| `choose-page-template` | `plantilla: <id>` | la plantilla está elegida y anotada |
| `implement-*` | `fichero: src/<pagina>.html` | el fichero existe |
| `design-match` | `tabla: <N> filas, <M> bloqueantes` | la **última** vuelta, sobre el HTML final, deja `0 bloqueantes`; una excepción declarada no sustituye a un bloqueante (la rejilla madre no se declara) |
| `validate-accessibility` | `h1 ✓ fieldset ✓ labels ✓ skip-link ✓` | los cuatro pasan |

`design-match` puede llamarse **varias veces**: una línea por vuelta en
`## Testigos`, o la misma línea actualizada. La que cierra el paso es la
**última**, sobre el HTML final; las vueltas anteriores pueden tener
bloqueantes. La línea final es `tabla: <N> filas, 0 bloqueantes`: la historia de
correcciones va en `## Notas`, no en el testigo.

Márcalo solo si cumple el criterio; si no, vuelve al paso. Una
`desviación: <paso> — <motivo>` declara un paso que no se pudo hacer, nunca un
bloqueante de `design-match`: si la tabla tiene un bloqueante, se corrige. Al
terminar, escribe `LISTO` solo si los cinco pasos están hechos o declarados como
desviación.

El plan es **estado**, no un entregable: vive en `.desy/`, no en `src/` ni en
`dist/`, y se escribe con las herramientas de ficheros. Los cinco pasos de la
tabla son los que cuentan; los pasos extra (por ejemplo `component-recognizer`)
son notas y no sustituyen a ninguno.

El plan queda en el proyecto y se puede revisar: el testigo debe coincidir con
lo que hiciste. `LISTO` cierra el plan, no la página: la página se cierra con
`desy-validate-accessibility` y el checklist de salida (Paso 5).

## Cómo aplicar

### Paso 1: Detección de existencia del proyecto

Ejecuta este check desde la raíz del directorio de trabajo:

```bash
test -f package.json && test -d node_modules && echo "PROYECTO_OK" || echo "PROYECTO_NO_EXISTE"
```

Si el directorio tiene subcarpetas con `package.json` (monorepo), pregunta al usuario cuál es la raíz del proyecto DESY.

### Paso 2: Si PROYECTO_NO_EXISTE → bifurcar al scaffold

**Comportamiento esperado:** el agente NO debe seguir planificando implementación. En su lugar:

1. Pregunta al usuario: *"El directorio está vacío (o no tiene un proyecto DESY clonado). ¿Quieres que clone el starter oficial de [librería detectada o preguntada]?"*
2. Si el usuario confirma, invoca `desy-scaffold-project` para arrancar el proyecto.
3. Si el usuario prefiere hacerlo manualmente, pasa los comandos del bloque `## Setup inicial` de `desy-scaffold-project` y espera a que termine.

**Por qué este paso es obligatorio:** sin starter clonado, no hay `node_modules/desy-html` (o `desy-angular`/`desy-ionic`), y por tanto no se pueden usar los macros, los SVGs ni los tokens del proyecto. Generar HTML "a ojo" produce un output que **no se compila** con la toolchain oficial.

### Paso 3: Si PROYECTO_OK → identificar contexto

Lee el `package.json` y reporta:

```bash
jq '{ name: .name, desy_html: .dependencies["desy-html"] // .devDependencies["desy-html"], desy_angular: .dependencies["desy-angular"] // .devDependencies["desy-angular"], desy_ionic: .dependencies["desy-ionic"] // .devDependencies["desy-ionic"], scripts_dev: .scripts.dev, scripts_build: .scripts.build }' package.json
```

Devuelve al usuario:

- **Proyecto:** `<name>` del `package.json`
- **Librería detectada:** desy-html / desy-angular / desy-ionic / mixta (anomalía)
- **Versión:** semver instalada (de `dependencies` o `devDependencies`)
- **Comando dev:** `npm run dev` o el que esté definido
- **Comando build:** `npm run build` o `npm run build-prod` o el equivalente

### Paso 4: Encadena las skills con `Skill`

Con el proyecto identificado, elige la ruta **antes** de invocar o de leer los `_examples`:

- **Componente suelto** (un botón, un input, una tabla, un modal; no una página): invoca `desy-implement-component` antes de escribir. No pases por `desy-choose-page-template`.
- **Página**: invoca con la herramienta `Skill` las skills de la secuencia de «Posición en el workflow DESY», en ese orden. Antes de la primera invocación, crea el plan de página (ver «Plan de página»); antes de cada una, relee el paso que toca:
  1. Si hay imagen (screenshot, mockup, `referencia.png`): `desy-component-recognizer` **antes** de escribir código. Su tabla de salida (componente, variante, tamaño, fieldset) es la lista de trabajo.
  2. `desy-choose-page-template`.
  3. Si la página pide un patrón de negocio (datos de identidad, contacto, domicilio, cookies, FAQ), `desy-implement-pattern` **primero**; después `desy-implement-layout-patterns` (fieldset, rejilla, acciones) y `desy-implement-component` (controles).
  4. `desy-design-match` (**la última vuelta, sobre la página ya implementada**) y `desy-validate-accessibility` al final, aunque la página «se vea bien».

  Si NO hay imagen, empieza en el punto 2.

### Paso 5: Checklist de salida (antes de decir «terminado»)

Cada comando tiene que dar el resultado indicado. Si no lo da, vuelve a la skill que se indica.

```bash
# 1. Un fieldset por grupo de campos y por checkbox legal (HTML compilado): ≥ nº de grupos
#    → desy-implement-layout-patterns
grep -c '<fieldset' dist/<pagina>.html

# 2. Exactamente un h1 (HTML compilado): 1 → desy-validate-accessibility
grep -o '<h1[ >]' dist/<pagina>.html | wc -l

# 3. Ni valores arbitrarios ni escala numérica de Tailwind en las clases que escribiste
#    (fuente de la página): vacío → desy-styles-reference. Los tokens con sufijo
#    (`pb-2xl`, `mt-3xl`) no salen; si una coincidencia viene copiada tal cual de un
#    patrón oficial (`mt-1` en el estado de cabecera-item: una
#    utilidad numérica que el propio patrón del catálogo arrastra; déjala
#    porque no la escribiste tú, pero no la copies a ninguna otra clase), déjala
grep -oE '(class=|"classes": )"[^"]*"' src/<pagina>.html | grep -E '\[[^]]+\]|(^|[ ":])-?[mp][trblxy]?-[1-9][0-9.]*( |"|!)|(^|[ ":])gap(-[xy])?-[1-9][0-9.]*( |"|!)|[a-z0-9]!( |")'
```

- [ ] He invocado `desy-design-match` y comparado con la referencia al mismo viewport (1280 px de ancho).
- [ ] He invocado `desy-validate-accessibility` y pasado su checklist sin servidor.
- [ ] Las acciones de página («Volver», «Cancelar», «Ver más») son `c-button c-button--transparent`, no `c-link`.

## Errores típicos que evita
- ❌ **Planificar implementación sobre carpeta vacía**: sesión OCX julio 2026 (maqueta 404 Portal Salud) planeó 6 pasos sobre `attached_assets/` sin verificar. Tuvo que retroceder.
- ❌ **Asumir librería sin verificar**: el agente salta directo a `desy-choose-library` cuando ya hay Angular 19 en pie.
- ❌ **Asumir versión outdated**: sin leer `package.json`, el agente puede usar APIs de una versión no instalada.
- ❌ **HTML estático "a ojo"** sin starter clonado: el output no se compila, no usa macros reales (anti-patrón detectado en benchmarks 2026-06-07).
- ❌ **Saltarse el check por pereza**: "el usuario ya dijo desy-html, no hace falta verificar".

## Siguiente skill típica
→ Si preflight = NO_EXISTE: `desy-scaffold-project` → volver a invocar `desy-preflight-check` para re-verificar.
→ Si preflight OK y la tarea es un **componente suelto**: `desy-implement-component` (sin `desy-choose-page-template`), y el cierre de siempre con `desy-validate-accessibility`.
→ Si preflight OK y la tarea es una **página**: la secuencia de «Posición en el workflow DESY», empezando por `desy-component-recognizer` si hay imagen; si la página pide un patrón de negocio, `desy-implement-pattern` va **antes** de layout y component; termina **siempre** en `desy-design-match` + `desy-validate-accessibility`.

## Anti-patterns

- ❌ Saltarse esta skill "porque el usuario ya dijo la librería". El usuario puede equivocarse o el proyecto puede haber cambiado desde la última sesión.
- ❌ Asumir que una carpeta con `node_modules` significa proyecto DESY. Verificar `package.json` + `desy-html` / `desy-angular` / `desy-ionic` en deps.
- ❌ En monorepos, asumir que la raíz es el proyecto DESY. Preguntar.
- ❌ Continuar planificando 5 pasos de implementación cuando preflight devolvió NO_EXISTE. La cadena se rompe en ese punto — bifurcar a scaffold.
- ❌ Confundir "directorio con archivos sueltos" (ej. solo `attached_assets/` o `README.md`) con proyecto DESY. El criterio es `package.json` + `node_modules/<librería>`.
- ❌ Meter un componente suelto en la secuencia de página: `desy-choose-page-template` no aplica a un botón; la ruta es `desy-implement-component` y se invoca antes de leer la librería.
- ❌ **Montar un patrón de negocio con layout + component** sin invocar `desy-implement-pattern`: un formulario de identidad, un domicilio o una FAQ se reconocen por su contenido, no por su rejilla.

## Related

- **Skill: `desy-scaffold-project`** — siguiente paso si preflight = NO_EXISTE.
- **Skill: `desy-implement-component`** — siguiente paso si preflight OK y la tarea es un componente suelto.
- **Skill: `desy-choose-page-template`** — siguiente paso si preflight OK y la tarea es una página.
- **Skill: `desy-choose-library`** — solo si la librería no está decidida.
- **Skill: `desy-component-recognizer`** — siguiente paso si preflight OK y hay imagen.
- **Mapa del ecosistema DESY:** `docs/ecosystem-map.md` (en este repo).
- **Doc oficial:** https://desy.aragon.es/como-empezar-tutorial.html.md