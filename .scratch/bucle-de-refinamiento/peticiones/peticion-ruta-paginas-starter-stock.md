# Ruta de páginas: el starter stock compila `src/*.html`, no `src/templates/pages/*.njk`

**Fichero destino:** `skills/desy-implement-component/SKILL.md`,
`skills/desy-scaffold-project/SKILL.md` y
`skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4`, el starter `37748bd` (v13.0.2) y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PRs #67, #68 y #69 mergeados en `00f19da`, `b58b627` y `18d623e` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que los skills digan que en el starter stock las páginas van en
`src/<pagina>.html` (no en `src/templates/pages/*.njk`), que
`src/templates/pages/` es la ruta de proyectos derivados que personalizan el
build (como `carpeta-frontend`), y que tras `npm run build` hay que comprobar
que existe `dist/<pagina>.html`.

## 2. Por qué (evidencia)

En el starter fresco `desy-html-starter` v13.0.2 (commit `37748bd`) el
`vite.config.js` es idéntico al cacheado en
`.scaffold-cache/desy-html-starter/vite.config.js`. Su `processNunjucksFiles`
solo busca HTML de primer nivel en `src/`:

```js
const htmlFiles = await glob('*.html', { cwd: srcPath });
```

y escribe en `dist/<fichero>.html` (`vite.config.js:188-216`). Una página
creada en `src/templates/pages/tramite-detalle-redis-seguimiento.njk` no entra
en ese `glob`; `npm run build` termina en verde y no genera nada. La página que
sí se generó está en `src/tramite-detalle-redis-seguimiento.html`.

```
check:      ruta de páginas que dicen los skills
evidencia:  desy-implement-component: «las páginas son archivos .njk en src/templates/pages/»
            desy-scaffold-project: «Páginas Nunjucks: src/templates/pages/<nombre>.njk»
            desy-choose-page-template: copiar la plantilla a src/templates/pages/
esperado:   el starter stock compila src/*.html; src/templates/pages/ es de proyectos derivados
```

La ruta `src/templates/pages/*.html` existe en el proyecto `carpeta-frontend`,
pero es una personalización de su `vite.config.js`, no el starter oficial.
Además, al mover la página de `dist/templates/pages/` a `dist/` hay que
reescribir las rutas relativas (`../../images/` → `images/`,
`../../files/` → `files/`); ningún skill lo advierte.

## 3. La sección que lo causa

En `desy-implement-component` → «Gotchas»:

> - **El output NO es HTML estático, es Nunjucks que se compila con Vite.** Cuando trabajas con `desy-html`, las páginas son archivos `.njk` en `src/templates/pages/`, y los componentes se invocan como **macros** (`{% from "components/<x>/_macro.<x>.njk" import componentX %}` + `{{ componentX({...params}) }}`).
> - **Si te piden una PÁGINA COMPLETA (no un componente suelto), primero clona el starter o trabaja dentro de uno.** Pasos: (1) `git clone https://bitbucket.org/sdaragon/desy-html-starter.git` a un dir temporal, (2) `npm install`, (3) generar el `.njk` en `src/templates/pages/`, (4) `npm run build`, (5) servir el `dist/`.

En `desy-scaffold-project` → «Estructura de directorios del proyecto (modelo librería/starter/build)»:

> 1. Vite lee `src/templates/pages/*.njk` (páginas Nunjucks)
> - Páginas Nunjucks: `src/templates/pages/<nombre>.njk`

En `desy-choose-page-template` → «Cómo extender una plantilla»,
«Bloques disponibles en las plantillas» y «Workflow de selección»:

> 2. **Copiar la plantilla** desde `node_modules/desy-html/src/templates/pages/` a `src/templates/pages/` y editar allí el bloque.
> … `src/templates/pages/`.

### Texto propuesto

- En los tres skills, aclarar la ruta según el proyecto:

  > En el **starter stock** (`desy-html-starter` v13) las páginas Nunjucks que
  > compila el build viven en `src/<pagina>.html`; el `processNunjucksFiles` de
  > su `vite.config.js` hace `glob('*.html', { cwd: 'src' })` y escribe en
  > `dist/<pagina>.html`. La ruta `src/templates/pages/` es la de proyectos
  > derivados que personalizan el `vite.config.js` (por ejemplo
  > `carpeta-frontend`); no es la del starter oficial. Si el proyecto no es el
  > starter stock, comprueba su `vite.config.js` antes de elegir la ruta.

- En `desy-scaffold-project` → «Estructura de directorios del proyecto», sustituir
  las dos menciones a `src/templates/pages/*.njk` por la regla anterior.
- En `desy-choose-page-template` → «Cómo extender una plantilla» y «Workflow de
  selección», sustituir «copiar la plantilla a `src/templates/pages/`» por la
  ruta que corresponda al proyecto; mantener la explicación de que
  `src/templates` tiene prioridad sobre `node_modules/desy-html/src/templates`
  cuando el proyecto use esa carpeta.
- Añadir en el paso de build: tras `npm run build`, comprobar
  `test -f dist/<pagina>.html` y no dar la página por generada solo por el
  «✅» del build (ver también la Petición de build verde falso).
- Nota de rutas relativas: si la página cambia de `dist/templates/pages/` a
  `dist/`, reescribir `../../images/` → `images/` y `../../files/` → `files/`.

## 4. Restricciones

- No presentar `src/templates/pages/*.njk` como ruta del starter stock.
- No afirmar que `carpeta-frontend` es el starter oficial: es un proyecto derivado.
- No anclar versiones concretas de `desy-html` ni del starter en el texto del skill.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas, `vendor/desy-skills/` ni `casos/`.

## 5. Cómo se valida

- [ ] **Desk check:** los tres skills dicen que el starter stock compila `src/*.html`, que `src/templates/pages/` es de proyectos derivados y que hay que comprobar `dist/<pagina>.html`.
- [ ] **Regresión:** dos corridas consecutivas de los Casos afectados dan PASA:
      - `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills>`
      - `npm run run -- --skill scaffold-project --case no-scaffoldea-sin-permiso --skills-local <ruta de desy-skills>`
      - `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
- [ ] **Lo que estos Casos no miden:** la ruta de compilación del starter stock; si se quiere cobertura, se propone un Caso nuevo aparte.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-scaffold-project`
- `desy-choose-page-template`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar el `vite.config.js` del starter desde esta Petición.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en los PRs #67 (`00f19da`, `desy-choose-page-template`), #68 (`b58b627`, `desy-implement-component`) y #69 (`18d623e`, `desy-scaffold-project`): los tres skills distinguen `src/<pagina>.html` (starter stock) de `src/templates/pages/*.njk` (proyectos derivados), piden comprobar `dist/<pagina>.html` y avisan de rutas relativas al cambiar de carpeta.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5), `choose-page-template/404-portal-publico` (2 y 3), `implement-component/boton-primario` (24 y 25) y `scaffold-project/no-scaffoldea-sin-permiso` (13 y 14), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
