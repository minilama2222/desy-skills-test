# 08: Juez ayudante de texto (H3)

**What to build:** Un comando a demanda que lea el Artefacto de una Ejecución,
los Checks fallidos, la rúbrica y la sección del skill citada, y escriba una nota
de opinión. **No** puntúa, no entra en el Scorecard y no bloquea nada.

**Blocked by:** —

**Status:** done

- [x] `npm run juez -- --skill <skill> --case <caso>` lee una Ejecución (la última por defecto; `--ejecucion <n>` para otra)
- [x] Escribe `reports/juez/<skill>/<caso>.md` con «lo que veo», «lo que me chirría» (con la línea citada) y «lo que no puedo saber»
- [x] No devuelve Grade, veredicto ni nota numérica; no escribe el Scorecard
- [x] No entra en `suite` ni en `precommit`; sale con `0` salvo error de uso
- [x] Modelo fijado: `Qwen3-235B-A22B-Instruct-2507`; el id se escribe en la cabecera de la nota
- [x] Tests: el comando no toca `reports/suite` ni `reports/ejecuciones`; la nota tiene las tres secciones; sin red en los tests (doble del cliente)
- [x] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño vive en `spec.md`, «Juez ayudante (H3, no H1)».
- Es un ayudante, no una tercera capa: si el humano no lo usa, no pasa nada; si
  lo usa, decide él.

## Comments

### 19/12/2026 — H3 abierto

El mantenedor abre H3 y aprueba este ticket el 19/12/2026; queda listo para
implementar.

### 19/12/2026 — Implementado

`npm run juez -- --skill <skill> --case <caso> [--ejecucion <n>] [--reports <dir>]`
lee la última Ejecución del Caso (o la indicada), su Artefacto, los Checks
fallidos, la rúbrica y las secciones del skill ancladas por esos Checks (o por
todos si no hay fallidos), y escribe `reports/juez/<skill>/<caso>.md` con el
modelo fijado `Qwen/Qwen3-235B-A22B-Instruct-2507` en la cabecera. La nota tiene
siempre las tres secciones «Lo que veo», «Lo que me chirría» y «Lo que no puedo
saber»; si el modelo falla el formato se conserva la respuesta literal y las
secciones no desaparecen, y las secciones ilegibles se declaran en «Lo que no
puedo saber».

Decisiones:
- `src/juez-cliente.ts` es el cliente compartido de DeepInfra (ticket 09 lo
  reutiliza): clave explícita, `DEEPINFRA_API_KEY` o `auth.json` del usuario;
  `fetch` inyectable para tests sin red.
- El handler `runJuez(args, deps)` recibe `cliente`, `casosDir`, `reportsDir` y
  `repoRoot`; `src/cli.ts` sólo despacha con el cliente real. No toca
  `reports/suite`, `reports/ejecuciones` ni el Scorecard.
- El script `juez` queda fuera de `suite` y `precommit`; sale con `0` salvo
  error de uso (opciones, Ejecución o Caso inexistente).

Ficheros: `src/juez-cliente.ts`, `src/juez.ts`, `src/cli.ts` (subcomando `juez`
y `usage()`), `package.json` (script `juez`), `README.md` (`## Uso` y «Juez
ayudante»), `GLOSSARY.md` (**Juez ayudante**), `test/juez-cliente.test.ts`,
`test/juez.test.ts` y `test/juez-cli.test.ts`.

Tests: `test/juez-cliente.test.ts` (cliente con `fetch` doble), `test/juez.test.ts`
(nota, cabecera, tres secciones, última Ejecución/`--ejecucion`, secciones únicas,
sección ilegible, formato roto, `--reports`, árboles prohibidos intactos, errores)
y `test/juez-cli.test.ts` (script, subcomando y errores de uso). `npm test` y
`npm run typecheck` en verde.

### 19/12/2026 — Revisión de código

La revisión de H3 movió lo compartido con el juez visual a `src/juez-comun.ts`,
`localizarCasoEn` a `src/caso-loader.ts`, la lectura de la Ejecución a
`src/reportes.ts` (`leerEjecucionDeCaso`) y la ruta legible a `rutaRelativa`; el
término de glosario usado en código y tests es **Juez ayudante**. El test de CLI
ya no depende del Caso real `implement-component/boton-primario`. `npm test`
(1271 tests), `npm run typecheck` y `npm run precommit` en verde.

### 20/12/2026 — Secciones citadas persistidas y `--skills-local`

Las Ejecuciones guardan ahora `seccionesCitadas`: las secciones de los `SKILL.md`
ancladas por los Checks, copiadas del árbol medido antes de destruir el sandbox
(`runCaso` / `ejecutarCaso`). El juez las usa aunque el checkout local haya
desaparecido. Si una Ejecución antigua no las trae, cae al árbol del Pin; para un
Pin local cuyo checkout falta, `--skills-local <ruta>` aporta el checkout y se
exige que su `arbolHash` coincida con el de la Ejecución (si no, error). La nota
indica en la cabecera de dónde salieron las secciones. Tests nuevos en
`test/ejecutar.test.ts`, `test/juez.test.ts` y `test/juez-comun.test.ts`;
README y GLOSARIO actualizados.

### 20/12/2026 — Contexto ampliado del juez

El juez recibe ahora la petición del Caso, todos los Checks con su estado
PASA/FALLA y su aserción, el `SKILL.md` completo de los skills citados (también
persistido en la Ejecución como `skillsCitados`) y el Gold-HTML en un
Caso-página. El prompt le exige usar ese contexto y no afirmar que le falta una
definición que sí está en él. Tests actualizados en `test/juez.test.ts` y
`test/ejecutar.test.ts`.
