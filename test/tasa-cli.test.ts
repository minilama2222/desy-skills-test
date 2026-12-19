import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import * as os from "node:os";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";
import {
  HASH_A,
  HASH_B,
  MODELO_1017,
  MODELO_1214,
  corrida,
  corridaDeControl,
  cuentas,
  cuentasControl,
  escribirVersionDeFixture,
  skillScorecard,
  version,
} from "./fixtures/versiones.js";

/**
 * Ticket 04: `npm run tasa` como producto del CLI, sobre un `--reports`
 * temporal. No hay SUT ni red: sólo lee JSON de versión ya escritos.
 */

const TSX = join(REPO_ROOT, "node_modules", "tsx", "dist", "cli.mjs");

/**
 * Presupuesto de tiempo por invocación real de la CLI (CODING_STANDARDS: «A
 * test that drives a real process carries its own time budget»). Medido en esta
 * máquina: ~0,2 s en caliente y ~0,5 s en frío por `tsx` + lectura de JSON; el
 * techo de 5 s deja margen para contención sin volver a los 60 s de timeout.
 */
const SEGUNDOS_POR_EJECUCION = 5;

interface CorridaDeCli {
  status: number;
  stdout: string;
  stderr: string;
  /** Cuánto tardó el proceso real, en segundos (presupuesto del test). */
  segundos: number;
}

function correr(
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
): CorridaDeCli {
  const inicio = Date.now();
  const r = spawnSync(process.execPath, [TSX, "src/cli.ts", "tasa", ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env,
  });
  const segundos = (Date.now() - inicio) / 1000;
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "", segundos };
}

function expectDentroDelPresupuesto(corrida: CorridaDeCli): void {
  const carga = os.loadavg()[0]!.toFixed(1);
  const nucleos = os.cpus().length;
  expect(
    corrida.segundos,
    `la CLI de tasa tardó ${corrida.segundos.toFixed(2)}s (techo ${SEGUNDOS_POR_EJECUCION}s; carga ${carga} en ${nucleos} núcleo/s)`,
  ).toBeLessThan(SEGUNDOS_POR_EJECUCION);
}

function conDirTemporal<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "tasa-cli-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const CLAVE = "implement-component/boton-primario";

describe("npm run tasa: texto legible sobre un --reports temporal", () => {
  it("da por Caso tasa, Wilson, intentos, tasa de entrega, con dato, nivel y entregas que faltan", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario", "boton-secundario", "sin-dato"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(
                MODELO_1214,
                CLAVE,
                "PASA",
                cuentas({ correctas: 3, entregas: 3, intentos: 4 }),
              ),
              corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3, intentos: 3 })),
              corrida(
                MODELO_1214,
                "implement-component/boton-secundario",
                "PASA",
                cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
              ),
            ],
          },
        ),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(`# Tasa — modelo ${MODELO_1214}`);
      expect(r.stdout).toContain(HASH_A);
      expect(r.stdout).toContain("### implement-component");
      expect(r.stdout).toContain("Cobertura: 2/3 Caso/s con dato");
      expect(r.stdout).toContain("Casos por debajo del listón: boton-primario");
      expect(r.stdout).toContain(
        "| Caso | Correctas/Entregas | Tasa | Wilson 95% | Intentos | Tasa de entrega | Con dato | Nivel | Entregas que faltan |",
      );
      // 6/6 acumulado: cota inferior 61,0%, dos PASA → chequeo rápido; faltan
      // 4 entregas para llegar al mínimo de 10 del listón de refinado.
      expect(r.stdout).toContain("| boton-primario | 6/6 | 100,0% | 61,0–100,0% | 7 | 85,7% | sí | chequeo rápido | 4 |");
      // 10/10: refinado, sin entregas pendientes.
      expect(r.stdout).toContain("| boton-secundario | 10/10 | 100,0% | 72,2–100,0% | 10 | 100,0% | sí | refinado | 0 |");
      // Sin cuentas en las corridas: «—», no ceros, y sin datos.
      expect(r.stdout).toContain("| sin-dato | — | — | — | — | — | no | sin datos | — |");
      expect(r.stdout).toContain("planificación, no una predicción");
    });
  }, 60_000);

  it("con --version acota a un hash y con --modelo cambia el modelo de referencia", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(MODELO_1017, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
              corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3 })),
            ],
          },
        ),
      );
      escribirVersionDeFixture(
        dir,
        version(HASH_B, [skillScorecard("implement-component", ["boton-primario"])], {
          modelo: MODELO_1214,
          corridas: [
            corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 2, entregas: 3 })),
          ],
        }),
      );

      const deA = correr(["--reports", dir, "--version", HASH_A]);
      expectDentroDelPresupuesto(deA);
      expect(deA.status, deA.stderr).toBe(0);
      expect(deA.stdout).toContain(HASH_A);
      expect(deA.stdout).not.toContain(HASH_B);
      expect(deA.stdout).toContain("| boton-primario | 3/3 |");
      expect(deA.stderr).toContain("otro modelo con corridas");

      const de1017 = correr(["--reports", dir, "--version", HASH_A, "--modelo", MODELO_1017]);
      expectDentroDelPresupuesto(de1017);
      expect(de1017.status, de1017.stderr).toBe(0);
      expect(de1017.stdout).toContain(`# Tasa — modelo ${MODELO_1017}`);
      // Al cambiar de modelo la cuenta empieza de cero: 0/3, no 3/3.
      expect(de1017.stdout).toContain("| boton-primario | 0/3 | 0,0% |");
    });
  }, 60_000);

  it("una corrida sin modelo con cuentas sale aparte con sus cuentas reales", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario"])],
          {
            corridas: [corrida(undefined, CLAVE, "PASA", cuentas())],
          },
        ),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("Sin modelo declarado");
      expect(r.stdout).toContain("Sin corridas del modelo");
      const aparte = r.stdout.indexOf("## Sin modelo declarado");
      const fila = r.stdout.indexOf("| boton-primario | 3/3 |");
      expect(aparte).toBeGreaterThan(-1);
      expect(fila).toBeGreaterThan(aparte);
      expect(r.stdout).toContain("| sí | sin nivel | 7 |");
    });
  }, 60_000);

  it("un fichero antiguo sin cuentas ni modelo sale aparte como «sin modelo declarado» y con «—»", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(HASH_A, [skillScorecard("implement-component", ["boton-primario"])]),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("Sin modelo declarado");
      expect(r.stdout).toContain("no entran en la tasa");
      expect(r.stdout).toContain("| boton-primario | — | — | — | — | — | no | sin datos | — |");
      expect(r.stdout).not.toContain("| boton-primario | 3/3 |");
    });
  }, 60_000);

  it("sin versiones no es un error: lo dice y sale con 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("No hay versiones");
      expect(r.stdout).toContain("aún no hay historia");
    });
  }, 60_000);

  it("un --reports que es la raíz de reportes lee su subdirectorio versiones/", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        join(dir, "versiones"),
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario"])],
          {
            modelo: MODELO_1214,
            corridas: [corrida(MODELO_1214, CLAVE, "PASA", cuentas())],
          },
        ),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(HASH_A);
      expect(r.stdout).toContain("| boton-primario | 3/3 |");
    });
  }, 60_000);

  it("sin --reports lee DESY_VERSIONES_DIR, el mismo redirect que el resto del repo", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario"])],
          {
            modelo: MODELO_1214,
            corridas: [corrida(MODELO_1214, CLAVE, "PASA", cuentas())],
          },
        ),
      );
      // `env` es una copia: el proceso padre no se toca.
      const env = { ...process.env, DESY_VERSIONES_DIR: dir };
      const r = correr([], env);
      expectDentroDelPresupuesto(r);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(HASH_A);
    });
  }, 60_000);

  it("muestra control y lift por Caso con su muestra, y «—» sin control (ticket 13)", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["con-control", "sin-control"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(
                MODELO_1214,
                "implement-component/con-control",
                "PASA",
                cuentas({ correctas: 6, entregas: 6, intentos: 6 }),
              ),
              corridaDeControl(
                MODELO_1214,
                "implement-component/con-control",
                cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
              ),
              corrida(
                MODELO_1214,
                "implement-component/sin-control",
                "PASA",
                cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
              ),
              corridaDeControl(
                MODELO_1017,
                "implement-component/con-control",
                cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
              ),
            ],
          },
        ),
      );
      escribirVersionDeFixture(
        dir,
        version(
          HASH_B,
          [skillScorecard("implement-component", ["con-control"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(
                MODELO_1214,
                "implement-component/con-control",
                "PASA",
                cuentas({ correctas: 3, entregas: 3, intentos: 3 }),
              ),
              corridaDeControl(
                MODELO_1214,
                "implement-component/con-control",
                cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
              ),
            ],
          },
        ),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("Control y lift (tasa con skill − tasa de control):");
      // El control de otro modelo (1017) y de otra versión (HASH_B) no se mezcla.
      expect(r.stdout).toContain(
        "| con-control | 6/6 | 100,0% | 1/3 | 33,3% | +66,7% |",
      );
      expect(r.stdout).toContain("| sin-control | 10/10 | 100,0% | — | — | — |");
      expect(r.stdout).toContain(
        "| con-control | 3/3 | 100,0% | 3/3 | 100,0% | +0,0% |",
      );
      // La fila de la tasa normal no cambia por tener control.
      expect(r.stdout).toContain(
        "| con-control | 6/6 | 100,0% | 61,0–100,0% | 6 | 100,0% | sí | sin nivel | 4 |",
      );
    });
  }, 60_000);
});

describe("npm run tasa --json: forma cruda y estable", () => {
  it("emite sólo JSON parseable y los avisos van por stderr", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["boton-primario"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(MODELO_1017, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
              corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3, intentos: 4 })),
            ],
          },
        ),
      );
      escribirVersionDeFixture(
        dir,
        version(HASH_B, [skillScorecard("implement-component", ["boton-primario"])]),
      );

      const r = correr(["--reports", dir, "--json"]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stderr).toContain(MODELO_1017);
      expect(() => JSON.parse(r.stdout)).not.toThrow();
      const json = JSON.parse(r.stdout) as {
        modelo: string;
        versiones: {
          arbolHash: string;
          modelo: string;
          skills: {
            skill: string;
            cobertura: number;
            porDebajoDelListon: string[];
            casos: {
              caso: string;
              correctas: number;
              entregas: number;
              intentos: number;
              tasaAcierto: number;
              tasaEntrega: number;
              wilson: { inferior: number; superior: number };
              tieneDato: boolean;
              nivel: string;
              entregasQueFaltan: number;
            }[];
          }[];
        }[];
        sinModeloDeclarado: {
          arbolHash: string;
          modelo: null;
          skills: { casos: { correctas: null; tasaAcierto: null; nivel: string }[] }[];
        }[];
      };

      expect(json.modelo).toBe(MODELO_1214);
      expect(json.versiones).toHaveLength(1);
      expect(json.versiones[0]!.arbolHash).toBe(HASH_A);
      const skill = json.versiones[0]!.skills[0]!;
      expect(skill.skill).toBe("implement-component");
      expect(skill.cobertura).toBe(1);
      expect(skill.porDebajoDelListon).toEqual(["boton-primario"]);
      const caso = skill.casos[0]!;
      expect(caso.caso).toBe("boton-primario");
      expect(caso.correctas).toBe(3);
      expect(caso.entregas).toBe(3);
      expect(caso.intentos).toBe(4);
      expect(caso.tasaAcierto).toBe(1);
      expect(caso.tasaEntrega).toBe(0.75);
      expect(caso.wilson.inferior).toBeCloseTo(0.4385, 3);
      expect(caso.tieneDato).toBe(true);
      expect(caso.nivel).toBe("sin nivel");
      expect(caso.entregasQueFaltan).toBe(7);

      expect(json.sinModeloDeclarado).toHaveLength(1);
      expect(json.sinModeloDeclarado[0]!.arbolHash).toBe(HASH_B);
      expect(json.sinModeloDeclarado[0]!.modelo).toBeNull();
      expect(json.sinModeloDeclarado[0]!.skills[0]!.casos[0]!.correctas).toBeNull();
      expect(json.sinModeloDeclarado[0]!.skills[0]!.casos[0]!.tasaAcierto).toBeNull();
      expect(json.sinModeloDeclarado[0]!.skills[0]!.casos[0]!.nivel).toBe("sin datos");
    });
  }, 60_000);

  it("--json da los tres niveles pedidos: sin datos, chequeo rápido y refinado", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [
            skillScorecard("implement-component", [
              "sin-dato",
              "rapido",
              "refinado",
            ]),
          ],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(
                MODELO_1214,
                "implement-component/rapido",
                "PASA",
                cuentas({ correctas: 3, entregas: 3 }),
              ),
              corrida(
                MODELO_1214,
                "implement-component/rapido",
                "PASA",
                cuentas({ correctas: 3, entregas: 3 }),
              ),
              corrida(
                MODELO_1214,
                "implement-component/refinado",
                "PASA",
                cuentas({ correctas: 10, entregas: 10 }),
              ),
            ],
          },
        ),
      );

      const r = correr(["--reports", dir, "--json"]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      const json = JSON.parse(r.stdout) as {
        versiones: {
          skills: { casos: { caso: string; nivel: string }[] }[];
        }[];
      };
      const niveles = Object.fromEntries(
        json.versiones[0]!.skills[0]!.casos.map((caso) => [caso.caso, caso.nivel]),
      );
      expect(niveles).toEqual({
        "sin-dato": "sin datos",
        rapido: "chequeo rápido",
        refinado: "refinado",
      });
    });
  }, 60_000);

  it("sin versiones también emite JSON válido y sale con 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports", dir, "--json"]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(JSON.parse(r.stdout)).toEqual({
        modelo: MODELO_1214,
        versiones: [],
        sinModeloDeclarado: [],
        otrosModelos: [],
      });
    });
  }, 60_000);

  it("--json sin valor no es error de uso", () => {
    conDirTemporal((dir) => {
      const env = { ...process.env, DESY_VERSIONES_DIR: dir };
      const r = correr(["--json"], env);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(JSON.parse(r.stdout)).toEqual({
        modelo: MODELO_1214,
        versiones: [],
        sinModeloDeclarado: [],
        otrosModelos: [],
      });
    });
  }, 60_000);

  it("incluye control y lift de forma estable: objeto con muestra y tasa, o null (ticket 13)", () => {
    conDirTemporal((dir) => {
      escribirVersionDeFixture(
        dir,
        version(
          HASH_A,
          [skillScorecard("implement-component", ["con-control", "sin-control", "control-vacio"])],
          {
            modelo: MODELO_1214,
            corridas: [
              corrida(
                MODELO_1214,
                "implement-component/con-control",
                "PASA",
                cuentas({ correctas: 6, entregas: 6, intentos: 6 }),
              ),
              corridaDeControl(
                MODELO_1214,
                "implement-component/con-control",
                cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
              ),
              corrida(
                MODELO_1214,
                "implement-component/sin-control",
                "PASA",
                cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
              ),
              corrida(
                MODELO_1214,
                "implement-component/control-vacio",
                "PASA",
                cuentas({ correctas: 3, entregas: 3, intentos: 3 }),
              ),
              corridaDeControl(
                MODELO_1214,
                "implement-component/control-vacio",
                cuentasControl({ correctas: 0, entregas: 0, intentos: 2 }),
              ),
              corridaDeControl(
                MODELO_1017,
                "implement-component/con-control",
                cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
              ),
            ],
          },
        ),
      );

      const r = correr(["--reports", dir, "--json"]);
      expectDentroDelPresupuesto(r);
      expect(r.status, r.stderr).toBe(0);
      type CasoJson = {
        caso: string;
        correctas: number | null;
        entregas: number | null;
        nivel: string;
        control: {
          correctas: number;
          entregas: number;
          intentos: number;
          tasaAcierto: number | null;
        } | null;
        lift: number | null;
      };
      const json = JSON.parse(r.stdout) as {
        versiones: { skills: { casos: CasoJson[] }[] }[];
      };
      const casos = Object.fromEntries(
        json.versiones[0]!.skills[0]!.casos.map((caso) => [caso.caso, caso]),
      );

      const con = casos["con-control"]!;
      expect(con.correctas).toBe(6);
      expect(con.entregas).toBe(6);
      expect(con.nivel).toBe("sin nivel");
      expect(con.control).toEqual({
        correctas: 1,
        entregas: 3,
        intentos: 4,
        tasaAcierto: 1 / 3,
      });
      expect(con.lift).toBeCloseTo(2 / 3, 5);

      const sin = casos["sin-control"]!;
      expect(sin.control).toBeNull();
      expect(sin.lift).toBeNull();

      const vacio = casos["control-vacio"]!;
      expect(vacio.control).toEqual({
        correctas: 0,
        entregas: 0,
        intentos: 2,
        tasaAcierto: null,
      });
      expect(vacio.lift).toBeNull();

      for (const caso of Object.values(casos)) {
        expect(caso).toHaveProperty("control");
        expect(caso).toHaveProperty("lift");
      }

      const de1017 = correr(["--reports", dir, "--json", "--modelo", MODELO_1017]);
      expectDentroDelPresupuesto(de1017);
      expect(de1017.status, de1017.stderr).toBe(0);
      const json1017 = JSON.parse(de1017.stdout) as {
        versiones: { skills: { casos: CasoJson[] }[] }[];
      };
      const con1017 = json1017.versiones[0]!.skills[0]!.casos.find(
        (caso) => caso.caso === "con-control",
      )!;
      expect(con1017.control).toEqual({
        correctas: 3,
        entregas: 3,
        intentos: 3,
        tasaAcierto: 1,
      });
      expect(con1017.lift).toBeNull();
    });
  }, 60_000);
});

describe("npm run tasa: errores de uso", () => {
  it("--version sin valor sale con código ≠ 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports", dir, "--version"]);
      expectDentroDelPresupuesto(r);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("--version");
    });
  }, 60_000);

  it("--reports y --modelo sin valor salen con código ≠ 0", () => {
    conDirTemporal((dir) => {
      const sinReports = correr(["--reports"]);
      expectDentroDelPresupuesto(sinReports);
      expect(sinReports.status).not.toBe(0);
      expect(sinReports.stderr).toContain("--reports");

      const sinModelo = correr(["--reports", dir, "--modelo"]);
      expectDentroDelPresupuesto(sinModelo);
      expect(sinModelo.status).not.toBe(0);
      expect(sinModelo.stderr).toContain("--modelo");
    });
  }, 60_000);
});
