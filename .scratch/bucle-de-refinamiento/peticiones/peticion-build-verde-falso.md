# Build verde falso: un error de render Nunjucks no rompe el build del starter

**Fichero destino:** `skills/desy-scaffold-project/SKILL.md` y
`skills/desy-implement-component/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y el starter `37748bd` (v13.0.2). No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PRs #68 y #69 mergeados en `b58b627` y `18d623e` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-scaffold-project` y `desy-implement-component` avisen de que un error
de render Nunjucks en el `vite.config.js` del starter imprime
`Error processing file …` pero no falla el build (sale con «✅ Custom build
completed» y exit 0), y que tras `npm run build` hay que comprobar que existe
`dist/<pagina>.html` y buscar `Error processing file` en la salida.

## 2. Por qué (evidencia)

El `vite.config.js` del starter v13.0.2 (`37748bd`) captura el error de cada
fichero y solo lo imprime con `console.error`:

```js
} catch (fileError) {
  console.error(`Error processing file ${htmlFile}:`, fileError);
}
```

(`vite.config.js:188-220`). El `catch` exterior también traga el error. Después
`closeBundle` llama a `processNunjucksFiles`, `rewriteHtmlImagePaths` y
`validateBuild`, y termina con `console.log('✅ Custom build completed')`
(`vite.config.js:925-937`). `validateBuild` recorre los HTML que ya existen en
`dist/` (`vite.config.js:413-…`); no exige que exista el fichero de la página.

Un error de render (por ejemplo, una coma final en un objeto Nunjucks) deja
`Error processing file <fichero>:` en la salida, no actualiza el HTML de esa
página (o no lo crea) y el build sigue en verde con exit 0.

```
check:      qué hace el build ante un error de render Nunjucks
evidencia:  vite.config.js:213-215: console.error sin relanzar ni exitCode
            vite.config.js:937: «✅ Custom build completed» tras processNunjucksFiles
esperado:   el skill pide comprobar dist/<pagina>.html y buscar «Error processing file»
```

## 3. La sección que lo causa

En `desy-scaffold-project` → «🟦 desy-html (sitios web, portales)», el bloque
de comandos termina en `npm run build` / `ls dist/`, pero no advierte del error
tragado. En `desy-implement-component` → «Gotchas» se habla del CSS compilado y
del build, pero no de este caso. No hay una sección que lo cause: es una
ausencia.

### Texto propuesto

Añadir en `desy-scaffold-project` (junto al build de `desy-html`) y en
`desy-implement-component` → «Gotchas»:

> **Build verde falso en el starter:** el `processNunjucksFiles` del
> `vite.config.js` del starter captura los errores de render Nunjucks con un
> `console.error` (`Error processing file <fichero>: …`) y no falla el build:
> termina con «✅ Custom build completed» y exit 0. No te fíes solo del «✅»:
> después de `npm run build`, comprueba que existe `dist/<pagina>.html`
> (`test -f dist/<pagina>.html`) y busca `Error processing file` en la salida.
> Si aparece, corrige el error de Nunjucks y vuelve a compilar.

## 4. Restricciones

- No arreglar el `vite.config.js` del starter desde esta Petición: el arreglo de
  raíz vive en `desy-html-starter` (ver ticket upstream en `.scratch/desy-html-starter/`).
- No presentar el «✅» como prueba de que la página se generó.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en los skills.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-scaffold-project` y `desy-implement-component` advierten del build verde falso y piden comprobar `dist/<pagina>.html` y buscar `Error processing file`.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill scaffold-project --case no-scaffoldea-sin-permiso --skills-local <ruta de desy-skills>`
      y `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa.
- [ ] **Lo que estos Casos no miden:** el comportamiento del build del starter; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-scaffold-project`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar el `vite.config.js` del starter en esta Petición.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en los PRs #68 (`b58b627`, `desy-implement-component`) y #69 (`18d623e`, `desy-scaffold-project`): ambos skills avisan del build verde falso, piden comprobar `dist/<pagina>.html` y buscar `Error processing file` en la salida.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `implement-component/boton-primario` (ejecuciones 24 y 25) y `scaffold-project/no-scaffoldea-sin-permiso` (13 y 14), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
