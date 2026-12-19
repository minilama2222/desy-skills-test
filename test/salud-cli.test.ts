import { describe, expect, it } from "vitest";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";
import { guardarEjecucion } from "../src/reportes.js";
import {
  conDirTemporal,
  correrCli,
  expectDentroDelPresupuesto,
} from "./fixtures/cli.js";
import { check, ejecucion } from "./fixtures/salud.js";

/**
 * Ticket 14: `npm run salud` como producto del CLI, sobre un `--reports`
 * temporal. No hay SUT ni red: sólo lee Ejecuciones ya escritas.
 */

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

      const r = correrCli("salud", ["--reports", dir]);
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

      const porSuite = correrCli("salud", ["--reports", join(dir, "suite")]);
      expectDentroDelPresupuesto(porSuite);
      expect(porSuite.status, porSuite.stderr).toBe(0);
      expect(porSuite.stdout).toContain("| tokens-del-sistema | framework | 1 | 1 | 0 | muestra insuficiente |");

      const porEjecuciones = correrCli("salud", ["--reports", join(dir, "suite", "ejecuciones")]);
      expectDentroDelPresupuesto(porEjecuciones);
      expect(porEjecuciones.status, porEjecuciones.stderr).toBe(0);
      expect(porEjecuciones.stdout).toContain("| tokens-del-sistema | framework | 1 | 1 | 0 | muestra insuficiente |");
    });

    conDirTemporal((dir) => {
      // Sin subdirectorio `ejecuciones/`: el directorio dado es el de Ejecuciones.
      guardarEjecucion(dir, ejecucion());
      const r = correrCli("salud", ["--reports", dir]);
      expectDentroDelPresupuesto(r);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("### implement-component / boton-primario");
    });
  }, 60_000);

  it("sin Ejecuciones (o en un directorio inexistente) dice que no hay Evidencia y sale con 0", () => {
    conDirTemporal((dir) => {
      const inexistente = join(dir, "no-existe");
      const r = correrCli("salud", ["--reports", inexistente]);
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

      const r = correrCli("salud", ["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain("No hay Evidencia");
    });
  }, 60_000);

  it("excluye las Ejecuciones de control y las sin Artefacto de la salud normal", () => {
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

      const r = correrCli("salud", ["--reports", dir]);
      expectDentroDelPresupuesto(r);

      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(
        "Evidencia: 3 Ejecución/es con Artefacto · sin artefacto: 1 (fuera) · " +
          "infraestructura: 0 (fuera) · control: 1 (fuera).",
      );
      expect(r.stdout).toContain(
        "| tokens-del-sistema | framework | 3 | 3 | 0 | siempre pasa |",
      );
    });
  }, 60_000);
});

describe("npm run salud: errores de uso y cableado", () => {
  it("--reports sin valor sale con código ≠ 0", () => {
    conDirTemporal((dir) => {
      const r = correrCli("salud", ["--reports"]);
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
