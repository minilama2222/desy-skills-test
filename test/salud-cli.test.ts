import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import * as os from "node:os";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import type { DetalleCheck } from "../src/grader.js";
import { REPO_ROOT } from "../src/repo.js";
import { guardarEjecucion } from "../src/reportes.js";

/**
 * Ticket 14: `npm run salud` como producto del CLI, sobre un `--reports`
 * temporal. No hay SUT ni red: sólo lee Ejecuciones ya escritas.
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
  const r = spawnSync(process.execPath, [TSX, "src/cli.ts", "salud", ...args], {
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
    `la CLI de salud tardó ${corrida.segundos.toFixed(2)}s (techo ${SEGUNDOS_POR_EJECUCION}s; carga ${carga} en ${nucleos} núcleo/s)`,
  ).toBeLessThan(SEGUNDOS_POR_EJECUCION);
}

function conDirTemporal<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "salud-cli-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const check = (id: string, passed: boolean): DetalleCheck => ({
  id,
  severity: "guard",
  passed,
});

type EjecucionDePrueba = ResultadoEjecucion & { control?: boolean };

const ejecucion = (over: Partial<EjecucionDePrueba> = {}): EjecucionDePrueba => ({
  skill: "implement-component",
  caso: "boton-primario",
  tipo: "caso-componente",
  pin: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-12-19",
  grade: "EXCELENTE",
  detalle: [
    check("tokens-del-sistema", true),
    check("usa-macro-boton", true),
  ],
  flujoObservado: [],
  artefactos: { "src/ejemplo.njk": "{{ componentButton({}) }}" },
  entrega: "con-artefacto",
  flujoAlcanzoSkill: true,
  exitCode: 0,
  ultimoPasoDelFlujo: null,
  arbolHash: "a".repeat(64),
  salida: { stdout: "", stderr: "" },
  ...over,
});

describe("npm run salud: texto legible sobre un --reports temporal", () => {
  it("agrupa por Skill/Caso/Check y muestra origen, cuentas, señal y muestra mínima", () => {
    conDirTemporal((dir) => {
      const ejecucionesDir = join(dir, "ejecuciones");
      for (let i = 0; i < 3; i++) {
        guardarEjecucion(
          ejecucionesDir,
          ejecucion({
            detalle: [
              check("tokens-del-sistema", true),
              check("usa-macro-boton", false),
            ],
          }),
        );
      }
      // Sin Artefacto: sus Checks fallidos no deben contar como fallos reales.
      guardarEjecucion(
        ejecucionesDir,
        ejecucion({
          entrega: "sin-artefacto",
          artefactos: {},
          detalle: [check("tokens-del-sistema", false)],
        }),
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("Muestra mínima: 3");
      expect(r.stdout).toContain("### implement-component / boton-primario");
      expect(r.stdout).toContain(
        "| Check | Origen | Evaluaciones | Pasadas | Falladas | Señal |",
      );
      expect(r.stdout).toContain(
        "| tokens-del-sistema | framework | 3 | 3 | 0 | siempre pasa |",
      );
      expect(r.stdout).toContain(
        "| usa-macro-boton | caso | 3 | 0 | 3 | siempre falla |",
      );
    });
  }, 60_000);

  it("acepta la raíz de reportes, una suite con ejecuciones/ y el propio directorio de Ejecuciones", () => {
    conDirTemporal((dir) => {
      guardarEjecucion(join(dir, "suite", "ejecuciones"), ejecucion());

      const porSuite = correr(["--reports", join(dir, "suite")]);
      expectDentroDelPresupuesto(porSuite);
      expect(porSuite.status, porSuite.stderr).toBe(0);
      expect(porSuite.stdout).toContain("| tokens-del-sistema | framework | 1 | 1 | 0 | muestra insuficiente |");

      const porEjecuciones = correr(["--reports", join(dir, "suite", "ejecuciones")]);
      expectDentroDelPresupuesto(porEjecuciones);
      expect(porEjecuciones.status, porEjecuciones.stderr).toBe(0);
      expect(porEjecuciones.stdout).toContain("| tokens-del-sistema | framework | 1 | 1 | 0 | muestra insuficiente |");
    });

    conDirTemporal((dir) => {
      // Sin subdirectorio `ejecuciones/`: el directorio dado es el de Ejecuciones.
      guardarEjecucion(dir, ejecucion());
      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("### implement-component / boton-primario");
    });
  }, 60_000);

  it("sin Ejecuciones (o en un directorio inexistente) dice que no hay Evidencia y sale con 0", () => {
    conDirTemporal((dir) => {
      const inexistente = join(dir, "no-existe");
      const r = correr(["--reports", inexistente]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("No hay Evidencia");
      expect(r.stdout).not.toContain("| Check |");
    });
  }, 60_000);

  it("una raíz de reportes con versiones/ pero sin ejecuciones/ no confunde scorecards con Ejecuciones", () => {
    conDirTemporal((dir) => {
      mkdirSync(join(dir, "versiones"), { recursive: true });
      writeFileSync(
        join(dir, "versiones", "a.json"),
        JSON.stringify({
          arbolHash: "a",
          pin: { ref: "main", commit: "abc", fecha: "2026-12-19" },
          skills: [],
        }),
        "utf8",
      );

      const r = correr(["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("No hay Evidencia");
    });
  }, 60_000);
});

describe("npm run salud --json: forma cruda y estable", () => {
  it("emite sólo JSON parseable con la muestra mínima, exclusiones y Checks por Caso", () => {
    conDirTemporal((dir) => {
      const ejecucionesDir = join(dir, "ejecuciones");
      for (let i = 0; i < 3; i++) {
        guardarEjecucion(ejecucionesDir, ejecucion());
      }
      guardarEjecucion(
        ejecucionesDir,
        ejecucion({
          entrega: "sin-artefacto",
          artefactos: {},
          detalle: [check("tokens-del-sistema", false)],
        }),
      );
      guardarEjecucion(
        ejecucionesDir,
        ejecucion({
          control: true,
          detalle: [check("tokens-del-sistema", false)],
        }),
      );

      const r = correr(["--reports", dir, "--json"]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      const json = JSON.parse(r.stdout) as {
        muestraMinima: number;
        ejecucionesConsideradas: number;
        ejecucionesExcluidas: {
          sinArtefacto: number;
          infraestructura: number;
          control: number;
        };
        skills: {
          skill: string;
          casos: {
            caso: string;
            checks: {
              id: string;
              origen: string;
              evaluaciones: number;
              pasadas: number;
              falladas: number;
              senal: string;
            }[];
          }[];
        }[];
      };

      expect(json.muestraMinima).toBe(3);
      expect(json.ejecucionesConsideradas).toBe(3);
      expect(json.ejecucionesExcluidas).toEqual({
        sinArtefacto: 1,
        infraestructura: 0,
        control: 1,
      });
      expect(json.skills).toHaveLength(1);
      expect(json.skills[0]!.skill).toBe("implement-component");
      expect(json.skills[0]!.casos[0]!.caso).toBe("boton-primario");
      expect(json.skills[0]!.casos[0]!.checks).toContainEqual({
        id: "tokens-del-sistema",
        origen: "framework",
        evaluaciones: 3,
        pasadas: 3,
        falladas: 0,
        senal: "siempre pasa",
      });
    });
  }, 60_000);

  it("sin Evidencia también emite JSON válido y sale con 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports", join(dir, "no-existe"), "--json"]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(JSON.parse(r.stdout)).toEqual({
        muestraMinima: 3,
        ejecucionesConsideradas: 0,
        ejecucionesExcluidas: {
          sinArtefacto: 0,
          infraestructura: 0,
          control: 0,
        },
        skills: [],
      });
    });
  }, 60_000);
});

describe("npm run salud: errores de uso y cableado", () => {
  it("--reports sin valor sale con código ≠ 0", () => {
    conDirTemporal((dir) => {
      const r = correr(["--reports"]);
      expectDentroDelPresupuesto(r);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("--reports");
    });
  }, 60_000);

  it("está cableado como script npm y no entra en suite ni en precommit", () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.salud).toContain("cli.ts salud");
    expect(pkg.scripts.precommit).not.toContain("salud");
    expect(pkg.scripts.suite).not.toContain("salud");
  });
});
