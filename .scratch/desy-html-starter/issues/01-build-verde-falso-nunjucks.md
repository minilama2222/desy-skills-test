# 01: El build del starter no falla cuando un fichero Nunjucks tiene error de render

**What to build:** Que `processNunjucksFiles` del `vite.config.js` de
`desy-html-starter` propague el error de render (o marque `process.exitCode = 1`)
en vez de limitarse a `console.error`, para que un error Nunjucks no termine
con «✅ Custom build completed» y exit 0 sin generar la página.

**Blocked by:** —

**Status:** ready-for-human

**Repo upstream:** `https://bitbucket.org/sdaragon/desy-html-starter` (starter
v13.0.2, commit `37748bd`). Este ticket vive en `.scratch/` de
`desy-skills-test` como spec para llevar al repo del starter; no se implementa
aquí.

- [ ] `processNunjucksFiles` distingue el error por fichero y no lo traga: o
      relanza la excepción, o deja constancia acumulada y marca `process.exitCode = 1`
- [ ] `closeBundle` no imprime «✅ Custom build completed» si hubo algún error
      de render
- [ ] Test o comprobación manual: un `.njk`/`.html` con error de sintaxis
      Nunjucks hace fallar `npm run build` con exit distinto de 0
- [ ] Un build correcto sigue terminando con exit 0 y generando
      `dist/<pagina>.html`
- [ ] Documentar en el changelog/README del starter si cambia el comportamiento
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
