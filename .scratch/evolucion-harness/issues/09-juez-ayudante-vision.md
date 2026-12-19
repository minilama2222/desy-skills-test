# 09: Juez ayudante de visión (H3)

**What to build:** Un comando a demanda que capture la página generada a la
anchura del Gold, la compare con el Gold-imagen y escriba una nota de opinión.
**No** puntúa, no entra en el Scorecard y no bloquea nada.

**Blocked by:** —

**Status:** done

- [x] `npm run juez-visual -- --skill <skill> --case <caso>` captura la página generada con `agent-browser` a la anchura de `gold.captura.json`
- [x] Guarda la captura junto a la nota (`reports/juez/<skill>/<caso>-visual/`)
- [x] Escribe «lo que coincide», «lo que difiere» (por región) y «lo que no puedo saber»; sin Grade ni nota numérica
- [x] Sólo Caso-página: un Caso-componente necesita un render que hoy no existe
- [x] Modelo fijado: `Qwen3-VL-235B-A22B-Instruct`; el id y la anchura se escriben en la cabecera
- [x] No entra en `suite` ni en `precommit`; no toca el Scorecard
- [x] Tests: la captura se hace contra un HTML de fixture; el cliente del modelo es un doble; sin red
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño vive en `spec.md`, «Juez ayudante de visión (H3, no H1)».
- Complementa a los Checks de fidelidad estructural; no los sustituye.
- Si el Gold y la página no comparten anchura, la nota no vale: la anchura va en
  la cabecera.
- **Extensión posterior (19/12/2026):** comparar mobile y desktop (varias
  anchuras por Caso) queda fuera de este ticket. Requiere antes un Gold
  multi-viewport (un `gold.*.png` y su manifiesto por anchura, con
  `capturar-gold`/`verificar-captura-gold` adaptados) y decidir qué imagen se
  adjunta al SUT; cuando exista, el juez visual podrá comparar cada captura con
  su Gold por viewport y escribir la anchura en la cabecera.

## Comments

### 19/12/2026 — H3 abierto

El mantenedor abre H3 y aprueba este ticket el 19/12/2026; queda listo para
implementar.

### 19/12/2026 — implementado

Implementado `npm run juez-visual` (ticket 09): subcomando `juez-visual` en
`src/cli.ts`, módulo `src/juez-visual.ts` con handler inyectable y cliente
compartido `src/juez-cliente.ts` (DeepInfra, OpenAI-compatible). Captura el HTML
del Artefacto a la anchura de `gold.captura.json` con un adaptador inyectable
(`capturarPaginaConAgentBrowser` en la CLI real, sin validar hojas de estilo
locales), guarda la captura en `reports/juez/<skill>/<caso>-visual/` y escribe la
nota en `reports/juez/<skill>/<caso>-visual.md` con cabecera (modelo
`Qwen/Qwen3-VL-235B-A22B-Instruct`, anchura, rutas y aviso) y tres secciones.
Sólo admite Caso-página: rechaza componente y decisión antes de capturar o
llamar al modelo. No toca Scorecard, `suite` ni `ejecuciones`, y queda fuera de
`suite` y `precommit`.

Tests: `test/juez-visual.test.ts` con fixtures temporales de Caso-página y
Ejecución, capturador y cliente dobles (sin red ni navegador), rechazo de
componente/decisión, manifiesto ausente o inválido, fallo de captura, selección
de última Ejecución y `--ejecucion`, Artefacto `.html`, secciones garantizadas
ante formato inesperado, no toque del Scorecard/suite/ejecuciones, cliente
DeepInfra con `fetch` doble y cableado del script/usage. `npm test` y
`npm run typecheck` en verde.

### 19/12/2026 — Revisión de código

La revisión de H3 corrigió la captura visual: ya no se captura el HTML del
Artefacto aislado (que enlazaba `css/styles.css` sin tenerlo al lado), sino una
página compilada con `prepararPaginaParaCaptura` —copia el scaffold, escribe
`src/juez-visual-pagina.html`, ejecuta el build con `CommandRunner` inyectable y
devuelve el `dist/`—. `capturarPaginaConAgentBrowser` valida las hojas de estilo
locales y espera a que las fuentes estén cargadas. Sólo se captura un Artefacto
`.html` (sin fallback a `.njk`/`.css`). El adaptador real se verifica fuera de la
suite con `npm run verificar-juez-visual` (`scripts/verificar-juez-visual.ts`).

También se añadieron: test de éxito con código 0, aislamiento comprobado contra
`reports/suite` y `reports/ejecuciones` del repo, `--reports` por defecto
`REPORTS_DIR`, extracción de lo común a `src/juez-comun.ts`, `localizarCasoEn` en
`src/caso-loader.ts`, `leerEjecucionDeCaso` en `src/reportes.ts`, y fuera el
`describe` duplicado del cliente. `npm test` (1271 tests), `npm run typecheck` y
`npm run precommit` en verde.
