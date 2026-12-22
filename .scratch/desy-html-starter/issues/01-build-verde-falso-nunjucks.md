# 01: El build del starter no falla cuando un fichero Nunjucks tiene error de render

**What to build:** Que `processNunjucksFiles` del `vite.config.js` de
`desy-html-starter` propague el error de render (o marque `process.exitCode = 1`)
en vez de limitarse a `console.error`, para que un error Nunjucks no termine
con «✅ Custom build completed» y exit 0 sin generar la página.

**Blocked by:** —

**Status:** done

**Repo upstream:** `https://bitbucket.org/sdaragon/desy-html-starter` (spec
original contra starter v13.0.2, commit `37748bd`; arreglado y publicado en
starter v13.0.5, commit `93da9fb`, con `desy-html` v17.0.3). Este ticket vive en
`.scratch/` de `desy-skills-test` como spec para llevar al repo del starter; no
se implementa aquí.

- [x] `processNunjucksFiles` distingue el error por fichero y no lo traga: o
      relanza la excepción, o deja constancia acumulada y marca `process.exitCode = 1`
- [x] `closeBundle` no imprime «✅ Custom build completed» si hubo algún error
      de render
- [x] Test o comprobación manual: un `.njk`/`.html` con error de sintaxis
      Nunjucks hace fallar `npm run build` con exit distinto de 0
- [x] Un build correcto sigue terminando con exit 0 y generando
      `dist/<pagina>.html`
- [x] Documentar en el changelog/README del starter si cambia el comportamiento
- [x] Aprobado en el gate humano (2026-12-22); listo para implementar en el repo upstream

## La evidencia

En el starter v13.0.2 (`37748bd`), `vite.config.js:188-220` captura el error de
cada fichero y solo lo imprime:

```js
} catch (fileError) {
  console.error(`Error processing file ${htmlFile}:`, fileError);
}
```

El `catch` exterior también traga el error. `closeBundle` llama a
`processNunjucksFiles`, `rewriteHtmlImagePaths` y `validateBuild`, y termina
con `console.log('✅ Custom build completed')` (`vite.config.js:925-937`).
`validateBuild` recorre los HTML existentes en `dist/` (`vite.config.js:413-…`),
así que si la página no se generó no falla por ausencia.

Un error de render Nunjucks (por ejemplo, una coma final en un objeto) imprime
`Error processing file <fichero>: …` y el build termina en verde con exit 0,
dejando el `dist/` con la versión anterior o sin el fichero.

## Origen

Acta de la mesa de reports:
[`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md),
pista D6. El aviso para los skills (comprobar `dist/<pagina>.html` y buscar
`Error processing file` en la salida) va en la Petición
[`peticion-build-verde-falso.md`](../../bucle-de-refinamiento/peticiones/peticion-build-verde-falso.md);
este ticket es el arreglo de raíz en el starter.

## Comments

### 2026-12-22 — Aprobado

El humano da el OK al ticket en el gate del 2026-12-22. Queda en
`ready-for-agent` para llevarlo al repo `desy-html-starter`; no se implementa en
`desy-skills-test`.

### 2026-12-22 — PR upstream abierto

PR abierto en `gorilas/desy-html-starter`:
<https://github.com/gorilas/desy-html-starter/pull/3> (rama
`fix/nunjucks-build-error` → `master-github`, commit `bb8ba53`). Antes del
cambio se comprobó que el árbol de `master-github` coincide con `master` de
Bitbucket (`37748bd`).

Verificación manual: un build correcto termina con exit 0 y genera
`dist/index.html`; un `src/zz-nunjucks-error-test.html` con `{% if true %}` sin
cerrar hace fallar `npm run build` con exit 1, imprime `Error processing file …`
y no muestra «✅ Custom build completed». Queda pendiente de revisión y merge en
el repo upstream.

### 2026-12-22 — Cerrado

El arreglo de raíz está mergeado y publicado en los dos repos upstream:

- **`gorilas/desy-html-starter`** — PR #3
  (<https://github.com/gorilas/desy-html-starter/pull/3>) mergeado en
  `4e1098eaee3d8a1b6156da8a7bfb2fe235a90d94`; el fix llega al canónico de
  Bitbucket en `b0f00b2` y la versión publicada es `93da9fb` (starter v13.0.5,
  `desy-html ^17.0.3`). `master` y `develop` de GitHub están alineados con
  `master-github`/`develop-github` en `93da9fb`, igual que `master`/`develop` de
  Bitbucket.
- **`gorilas/desy-html`** — PR #4
  (<https://github.com/gorilas/desy-html/pull/4>) mergeado en
  `c41f64c46abe7dd2e470aeb36a2debb653b9ffde`; el fix llega al canónico de
  Bitbucket en `93fd6ead` y la versión publicada es `b2399c71` (`v17.0.3`).
  `master` y `develop` de GitHub están alineados con
  `master-github`/`develop-github` en `286026d6`, con el mismo árbol que
  `master`/`develop` de Bitbucket (`b2399c71`).

Verificación manual repetida en ambos repos: build correcto con exit 0,
`dist/index.html` generado y «✅ Custom build completed»; build con un fichero
Nunjucks inválido con exit 1, `Error processing file …`, error
`Error processing Nunjucks file(s): …` y sin mensaje de éxito. El harness queda
alineado con el starter canónico en `scaffold-pin.json` (`93da9fb`).
