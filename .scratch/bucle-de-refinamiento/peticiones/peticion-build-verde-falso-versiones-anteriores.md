# Build verde falso: acotar el aviso a versiones anteriores del starter

**Fichero destino:** `skills/desy-scaffold-project/SKILL.md` y
`skills/desy-implement-component/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** cierre del ticket upstream
[`01-build-verde-falso-nunjucks.md`](../../desy-html-starter/issues/01-build-verde-falso-nunjucks.md);
el starter v13.0.5 (`93da9fb`) y `desy-html` v17.0.3 (`b2399c71`) ya hacen
fallar el build ante un error de render Nunjucks. No viene de un Caso del
harness.

**Estado:** aplicada — [PR #72](https://github.com/minilama2222/desy-skills/pull/72)
mergeado en `b3b89cc`; medida 2/2 + 2/2 PASA (`arbolHash`
`3748f3be6032b1f1230d207c13e5d1a0fa97cea0da120ab24a8736447810d4ca`); suite
20/20 PASA; Pin `b3b89cc`.

---

## 1. El cambio, en una frase

Que `desy-scaffold-project` y `desy-implement-component` presenten el «build
verde falso» como comportamiento de versiones anteriores del starter y digan
que el starter actual ya falla con exit distinto de 0, manteniendo la
comprobación de `dist/<pagina>.html` y la búsqueda de `Error processing file`.

## 2. Por qué (evidencia)

La Petición anterior
[`peticion-build-verde-falso.md`](./peticion-build-verde-falso.md) describía el
starter v13.0.2 (`37748bd`), donde `processNunjucksFiles` capturaba el error de
cada fichero y solo hacía `console.error`, y el build terminaba en verde con
exit 0. Los skills quedaron en presente («captura… no falla el build: termina
con "✅ Custom build completed" y exit 0»), pero eso ya no es cierto en el
starter actual.

El arreglo de raíz se publicó en:

- `desy-html-starter` v13.0.5 (`93da9fb`): `vite.config.js` acumula los errores
  por fichero, lanza `Error processing Nunjucks file(s): …` y `closeBundle` no
  imprime «✅ Custom build completed» si falla.
- `desy-html` v17.0.3 (`b2399c71`): mismo arreglo en la librería.

```
check:      qué hace el build actual ante un error de render Nunjucks
evidencia:  starter 93da9fb, vite.config.js:191-221 acumula errores y lanza
            «Error processing Nunjucks file(s): <ficheros>»
            build manual con un Nunjucks inválido: exit 1, sin «✅ Custom build completed»
esperado:   el skill describe el fallo como de versiones anteriores y no como del starter actual
```

## 3. La sección que lo causa

En `desy-scaffold-project`, junto al bloque de build de `desy-html`:

> **Build verde falso en el starter:** el `processNunjucksFiles` del
> `vite.config.js` del starter captura los errores de render Nunjucks con un
> `console.error` (`Error processing file <fichero>: …`) y no falla el build:
> termina con «✅ Custom build completed» y exit 0. No te fíes solo del «✅»:
> después de `npm run build`, comprueba que existe `dist/<pagina>.html`
> (`test -f dist/<pagina>.html`) y busca `Error processing file` en la salida. Si
> aparece, corrige el error de Nunjucks y vuelve a compilar.

Y en su gotcha:

> - **No dar una página por generada sin ver el fichero.** Tras `npm run build`, comprueba `test -f dist/<pagina>.html`; un error de render Nunjucks puede dejar el build en verde sin generar la página (ver «Build verde falso en el starter»).

En `desy-implement-component` → «Gotchas»:

> - **Build verde falso en el starter.** El `processNunjucksFiles` del `vite.config.js` del starter captura los errores de render Nunjucks con un `console.error` (`Error processing file <fichero>: …`) y no falla el build: termina con «✅ Custom build completed» y exit 0. No te fíes solo del «✅»: después de `npm run build`, comprueba que existe `dist/<pagina>.html` (`test -f dist/<pagina>.html`) y busca `Error processing file` en la salida. Si aparece, corrige el error de Nunjucks y vuelve a compilar.

### Texto propuesto

En `desy-scaffold-project`:

> **Build verde falso en versiones anteriores del starter:** en versiones
> anteriores del starter, el `processNunjucksFiles` del `vite.config.js`
> capturaba los errores de render Nunjucks con un `console.error`
> (`Error processing file <fichero>: …`) y no fallaba el build: terminaba con
> «✅ Custom build completed» y exit 0. El starter actual ya hace fallar
> `npm run build` con exit distinto de 0 (`Error processing Nunjucks file(s): …`).
> En cualquier caso, no te fíes solo del «✅»: después de `npm run build`,
> comprueba que existe `dist/<pagina>.html` (`test -f dist/<pagina>.html`) y busca
> `Error processing file` en la salida. Si aparece, corrige el error de Nunjucks y
> vuelve a compilar.

En el gotcha de `desy-scaffold-project`, ajustar la referencia y el tiempo
verbal:

> - **No dar una página por generada sin ver el fichero.** Tras `npm run build`, comprueba `test -f dist/<pagina>.html`; en versiones anteriores del starter, un error de render Nunjucks podía dejar el build en verde sin generar la página (ver «Build verde falso en versiones anteriores del starter»).

En `desy-implement-component` → «Gotchas»:

> - **Build verde falso en versiones anteriores del starter.** En versiones anteriores del starter, el `processNunjucksFiles` del `vite.config.js` capturaba los errores de render Nunjucks con un `console.error` (`Error processing file <fichero>: …`) y no fallaba el build: terminaba con «✅ Custom build completed» y exit 0. El starter actual ya hace fallar `npm run build` con exit distinto de 0 (`Error processing Nunjucks file(s): …`). En cualquier caso, no te fíes solo del «✅»: después de `npm run build`, comprueba que existe `dist/<pagina>.html` (`test -f dist/<pagina>.html`) y busca `Error processing file` en la salida. Si aparece, corrige el error de Nunjucks y vuelve a compilar.

## 4. Restricciones

- No anclar versiones concretas del starter ni de `desy-html` en el texto del
  skill (misma regla que `peticion-ruta-paginas-starter-stock.md`).
- Mantener la recomendación de comprobar `dist/<pagina>.html` y buscar
  `Error processing file` en la salida; no presentar el «✅» como prueba de que
  la página se generó.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de
  una sesión en los skills.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.
- No modificar el starter ni `desy-html` en esta Petición.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-scaffold-project` y `desy-implement-component`
      describen el build verde falso como de versiones anteriores, dicen que el
      starter actual falla con exit distinto de 0 y mantienen la comprobación de
      `dist/<pagina>.html` y la búsqueda de `Error processing file`.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill scaffold-project --case no-scaffoldea-sin-permiso --skills-local <ruta de desy-skills>`
      y
      `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa.
- [ ] **Lo que estos Casos no miden:** el comportamiento del build del starter;
      no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-scaffold-project`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar el starter ni `desy-html` en esta Petición.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #72
(<https://github.com/minilama2222/desy-skills/pull/72>, mergeado en `b3b89cc`):
ambos skills describen el «build verde falso» como de versiones anteriores del
starter, dicen que el starter actual falla con exit distinto de 0 y mantienen la
comprobación de `dist/<pagina>.html` y la búsqueda de `Error processing file`.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash`
`3748f3be6032b1f1230d207c13e5d1a0fa97cea0da120ab24a8736447810d4ca`):
`scaffold-project/no-scaffoldea-sin-permiso` (ejecuciones 15 y 16: EXCELENTE y
ACEPTABLE, ambas con entrega y sin Guards fallidos; falla el quality conocido
`pide-permiso`) e `implement-component/boton-primario` (ejecuciones 26 y 27:
EXCELENTE consecutivas). **PASA sostenido** en ambos Casos.

Suite de regresión: 20/20 PASA (60/60 entregas, 0 SUSPENDE, 0 INDETERMINADO;
starter `93da9fb`); diff `46665c2f` → `3748f3be`: 0 Skills con cambio de
veredicto. Pin `b3b89cc08d6889fae378b0e53fba7f77e2fd296c`.
