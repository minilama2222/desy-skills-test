import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";
import type { CasoScorecard, Scorecard, SkillScorecard } from "../src/scorecard.js";
import type {
  CorridaDeVersion,
  CuentasDeCaso,
  ScorecardDeVersion,
} from "../src/versiones.js";

/**
 * Ticket 04: `npm run tasa` como producto del CLI, sobre un `--reports`
 * temporal. No hay SUT ni red: sólo lee JSON de versión ya escritos.
 */

const TSX = join(REPO_ROOT, "node_modules", "tsx", "dist", "cli.mjs");

function correr(
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
): { status: number; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [TSX, "src/cli.ts", "tasa", ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env,
  });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

const HASH_A = "a".repeat(64);
const HASH_B = "b".repeat(64);
const MODELO_1017 = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1017";
const MODELO_1214 = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214";

const PIN: Scorecard["pin"] = {
  ref: "main",
  commit: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-10-20",
};

const cuentas = (over: Partial<CuentasDeCaso> = {}): CuentasDeCaso => ({
  correctas: 3,
  entregas: 3,
  intentos: 3,
  conDato: 3,
  alcanzaronSkill: 3,
  hallazgosDeTrigger: 0,
  ...over,
});

const casoScorecard = (caso: string): CasoScorecard => ({
  caso,
  tipo: "caso-componente",
  veredicto: "PASA",
  entregas: 3,
  intentos: 3,
  alcanzaronSkill: 3,
  conDato: 3,
  correctas: 3,
  entregoMal: 0,
  sinArtefacto: 0,
  sinMedir: 0,
  hallazgosConArtefacto: 0,
  fallos: [],
  guards: { ok: 4, total: 4 },
  gradeCalidad: "EXCELENTE",
  encadenado: { ok: 3, total: 3 },
  plan: { ok: 3, total: 3, desviaciones: 0, sinPlan: 0 },
  hallazgosDeTrigger: 0,
  triggerConEvidencia: 0,
  contradiccionesDeclaradas: [],
});

const skillScorecard = (skill: string, casos: string[]): SkillScorecard => {
  const lista = casos.map(casoScorecard);
  return {
    skill,
    casos: lista,
    pasados: lista.length,
    suspendidos: 0,
    indeterminados: 0,
  };
};

const corrida = (
  modelo: string | undefined,
  clave: string,
  veredicto: string,
  cuenta: CuentasDeCaso | undefined,
): CorridaDeVersion => ({
  fecha: "2026-11-20T05:34:00.000Z",
  ...(modelo === undefined ? {} : { modelo }),
  veredictos: { [clave]: veredicto },
  ...(cuenta === undefined ? {} : { cuentas: { [clave]: cuenta } }),
});

const version = (
  arbolHash: string,
  skills: SkillScorecard[],
  opciones: { modelo?: string; corridas?: CorridaDeVersion[] } = {},
): ScorecardDeVersion => ({
  arbolHash,
  pin: PIN,
  ...(opciones.modelo === undefined ? {} : { modelo: opciones.modelo }),
  skills,
  ...(opciones.corridas === undefined ? {} : { corridas: opciones.corridas }),
});

function escribirVersion(dir: string, v: ScorecardDeVersion): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${v.arbolHash}.json`), JSON.stringify(v, null, 2) + "\n", "utf8");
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
  it("da por Caso tasa, Wilson, intentos, tasa de entrega, cobertura, nivel y entregas que faltan", () => {
    conDirTemporal((dir) => {
      escribirVersion(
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

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(`# Tasa — modelo ${MODELO_1214}`);
      expect(r.stdout).toContain(HASH_A);
      expect(r.stdout).toContain("### implement-component");
      expect(r.stdout).toContain("Cobertura: 2/3 Caso/s con dato");
      expect(r.stdout).toContain("Casos por debajo del listón: boton-primario");
      // 6/6 acumulado: cota inferior 61,0%, dos PASA → chequeo rápido.
      expect(r.stdout).toContain("| boton-primario | 6/6 | 100,0% | 61,0–100,0% | 7 | 85,7% | sí | chequeo rápido | 0 |");
      // 10/10: refinado, sin entregas pendientes.
      expect(r.stdout).toContain("| boton-secundario | 10/10 | 100,0% | 72,2–100,0% | 10 | 100,0% | sí | refinado | 0 |");
      // Sin cuentas en las corridas: «—», no ceros, y sin datos.
      expect(r.stdout).toContain("| sin-dato | — | — | — | — | — | no | sin datos | — |");
      expect(r.stdout).toContain("planificación, no una predicción");
    });
  }, 60_000);

  it("con --version acota a un hash y con --modelo cambia el modelo de referencia", () => {
    conDirTemporal((dir) => {
      escribirVersion(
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
      escribirVersion(
        dir,
        version(HASH_B, [skillScorecard("implement-component", ["boton-primario"])], {
          modelo: MODELO_1214,
          corridas: [
            corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 2, entregas: 3 })),
          ],
        }),
      );

      const deA = correr(["--reports", dir, "--version", HASH_A]);
      expect(deA.status, deA.stderr).toBe(0);
      expect(deA.stdout).toContain(HASH_A);
      expect(deA.stdout).not.toContain(HASH_B);
      expect(deA.stdout).toContain("| boton-primario | 3/3 |");
      expect(deA.stderr).toContain("otro modelo con corridas");

      const de1017 = correr(["--reports", dir, "--version", HASH_A, "--modelo", MODELO_1017]);
      expect(de1017.status, de1017.stderr).toBe(0);
      expect(de1017.stdout).toContain(`# Tasa — modelo ${MODELO_1017}`);
      // Al cambiar de modelo la cuenta empieza de cero: 0/3, no 3/3.
      expect(de1017.stdout).toContain("| boton-primario | 0/3 | 0,0% |");
    });
  }, 60_000);

  it("un fichero antiguo sin cuentas ni modelo sale aparte como «sin modelo declarado» y con «—»", () => {
    conDirTemporal((dir) => {
      escribirVersion(
        dir,
        version(HASH_A, [skillScorecard("implement-component", ["boton-primario"])]),
      );

      const r = correr(["--reports", dir]);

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

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("No hay versiones");
      expect(r.stdout).toContain("aún no hay historia");
    });
  }, 60_000);

  it("un --reports que es la raíz de reportes lee su subdirectorio versiones/", () => {
    conDirTemporal((dir) => {
      escribirVersion(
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

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(HASH_A);
      expect(r.stdout).toContain("| boton-primario | 3/3 |");
    });
  }, 60_000);

  it("sin --reports lee DESY_VERSIONES_DIR, el mismo redirect que el resto del repo", () => {
    conDirTemporal((dir) => {
      escribirVersion(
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
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(HASH_A);
    });
  }, 60_000);
});

describe("npm run tasa --json: forma cruda y estable", () => {
  it("emite sólo JSON parseable y los avisos van por stderr", () => {
    conDirTemporal((dir) => {
      escribirVersion(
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
      escribirVersion(
        dir,
        version(HASH_B, [skillScorecard("implement-component", ["boton-primario"])]),
      );

      const r = correr(["--reports", dir, "--json"]);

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
              cobertura: boolean;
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
      expect(caso.cobertura).toBe(true);
      expect(caso.nivel).toBe("sin nivel");
      expect(caso.entregasQueFaltan).toBe(1);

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
      escribirVersion(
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

      expect(r.status, r.stderr).toBe(0);
      expect(JSON.parse(r.stdout)).toEqual({
        modelo: MODELO_1214,
        versiones: [],
        sinModeloDeclarado: [],
        otrosModelos: [],
      });
    });
  }, 60_000);
});

describe("npm run tasa: errores de uso", () => {
  it("--version sin valor sale con código ≠ 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports", dir, "--version"]);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("--version");
    });
  }, 60_000);
});
