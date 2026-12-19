# Tests del harness

Guía de los tests de `test/`. `AGENTS.md` apunta aquí; no repite esto.

## Un test que necesita un binario externo

Sí, cuando el test tiene que medir un proceso real (p. ej. el exit code de la CLI).

No lo hagas por `PATH`: en Windows `spawn` sólo mira la clave **`Path`** (un `PATH`
inyectado se ignora en silencio y responde el binario **real**), un `.exe` hermano
gana a un `.cmd`, y un `.cmd` por ruta absoluta no lo lanza `spawn` sin `shell`.

La vía portable es un **preludio**: un fichero que corre dentro del proceso de la
suite vía `NODE_OPTIONS=--require`, que envuelve `child_process.spawn` y decide por
el nombre del comando. El doble deja una **marca por Ejecución** que el test afirma,
para que un falso que nunca corrió falle en vez de pasar en verde.

La fixture que funciona es `test/suite-cli.test.ts`; la allowlist que la vigila,
`npm run verificar-tests`.

## Qué puede vivir en `test/`

Tests (`*.test.ts`) y fixture declarada, nada más. Un temporal de una sesión de
depuración se borra al terminar: si se queda, `vitest` lo carga, arrastra lo que
importe y un rojo de verdad pasa por ruido del terminal. `verificar-tests` lo caza.

La fixture se declara en `FIXTURE_DECLARADA` (`scripts/verificar-tests.ts`) con su
motivo, igual que los binarios exentos.

## Un test que afirma el aislamiento del sandbox

Afirma **dónde acabó el artefacto**, no qué variables recibió el comando: el SUT
escribe en el `src/` del `workDir` y el repo no gana ni un fichero sin rastrear.
Es la afirmación que sobrevive a que el mecanismo cambie de forma (ADR-0019), y
la que el smoke del runner no hacía mientras el `cwd` «correcto» convivía con
escrituras en el repo (`CODING_STANDARDS.md` → «A sandbox is `cwd` *and* `PWD`»).

Basta con doblar el comando para que escriba bajo `opts.cwd` y comparar
`git status --porcelain` antes y después: `test/runner.smoke.test.ts`.

## Una suite que corre en una máquina sin login

`createSandbox()` copia al sandbox el `auth.json` del usuario, así que en local
todo pasa y en un runner limpio — sin `opencode auth login` — la suite revienta
con «no tiene con qué resolver el modelo». Eso no es un rojo del cambio: es la
suite dependiendo de la máquina de quien la lanza (retro del ticket 16).

`OPENCODE_AUTH_JSON` **redirige** ese fichero, igual que `DESY_VERSIONES_DIR`
redirige las versiones. El CI la apunta a una cuenta de fixture
(`.github/workflows/gate.yml`); para reproducir el CI en local:

```bash
HOME=$(mktemp -d) OPENCODE_AUTH_JSON=/ruta/a/auth.json npm run test:gate
```

Un test que espera el **error** de no tener cuenta borra la variable antes de
crear el sandbox, o la redirección le convertiría el rojo en verde.

## Un test que toca el estado del repo

Un test que escribe donde escribe el producto **redirige** ese directorio a su
temporal (`DESY_VERSIONES_DIR` en `src/reportes.ts` es el caso hecho), y pasa la
misma variable al proceso hijo que lance. La regla y el fallo que la originó
están en `CODING_STANDARDS.md` → «A test that needs the repo's own state redirects
it»; aquí sólo el puntero.

## Un test que lee `vendor/` o `casos/`

Un test afirma la **forma** del árbol real — la sección que el Caso ancla existe,
el Caso existe — y prueba el **texto** con un fixture. Con el árbol real, cada
mejora legítima de un Skill ponía rojo `npm test` por algo que no es un defecto del
harness; es justo el rojo que el tier rápido dice que no debe ser (ticket 08).

Leer el árbol a propósito se declara, con su motivo, en `ARBOL_REAL_EXENTO`
(`scripts/verificar-tests.ts`): hoy lo hacen `informe.test.ts` (cita la sección
anclada, no afirma su texto), `sandbox.test.ts` (enumera las skills para copiarlas),
`caso-pagina-paso-1.test.ts` (lee el Gold del Caso, una fixture) y `runner.test.ts`
(lee un fichero de su sandbox temporal). La regla que lo vigila es
`pruebasQueAfirmanContenidoDelArbol`, en `npm run verificar-tests`.

## El gate
`vitest run [fichero]` para mirar un fichero mientras se trabaja. `npm run test:gate`
corre la suite entera, recoge los dos canales y reproduce el exit code: es lo que
usa el pre-commit, y su exit es el veredicto (ver `AGENTS.md`).

Los gates comparten la CPU: no lances `npm run precommit` en varios worktrees a
la vez. Cada uno corre con un worker (`--maxWorkers=1`), pero dos gates en una
máquina de dos núcleos se pisan y el presupuesto de tiempo de `test/fixtures/cli.ts`
puede fallar por contención (pasó en el ticket 12: 590 s bajo carga 6,8). Si
necesitas varios, lánzalos en serie.
