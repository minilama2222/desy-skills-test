import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";
import {
  conDirTemporal,
  correrCli,
  expectDentroDelPresupuesto,
} from "./fixtures/cli.js";

/**
 * Cableado del juez ayudante (ticket 08): script npm, subcomando y errores de
 * uso por stderr. Los tests de éxito viven en `juez.test.ts` con el handler y un
 * cliente doble; aquí no se llama a DeepInfra.
 */

describe("npm run juez: cableado y errores de uso", () => {
  it("está cableado como script npm y no entra en suite ni en precommit", () => {
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    expect(pkg.scripts.juez).toContain("cli.ts juez");
    expect(pkg.scripts.precommit).not.toMatch(/\bjuez\b/);
    expect(pkg.scripts.suite).not.toMatch(/\bjuez\b/);
  });

  it("falta --skill o --case sale con código ≠ 0 y lo dice por stderr", () => {
    const sinSkill = correrCli("juez", ["--case", "caso-demo"]);
    expectDentroDelPresupuesto(sinSkill);
    expect(sinSkill.status).not.toBe(0);
    expect(sinSkill.stderr).toContain("--skill");

    const sinCaso = correrCli("juez", ["--skill", "skill-demo"]);
    expectDentroDelPresupuesto(sinCaso);
    expect(sinCaso.status).not.toBe(0);
    expect(sinCaso.stderr).toContain("--case");
  }, 60_000);

  it("opción sin valor o --ejecucion inválida salen con código ≠ 0 y mensaje claro", () => {
    const sinValor = correrCli("juez", ["--skill", "skill-demo", "--case", "caso-demo", "--reports"]);
    expectDentroDelPresupuesto(sinValor);
    expect(sinValor.status).not.toBe(0);
    expect(sinValor.stderr).toContain("--reports");

    const malaEjecucion = correrCli("juez", [
      "--skill",
      "skill-demo",
      "--case",
      "caso-demo",
      "--ejecucion",
      "0",
    ]);
    expectDentroDelPresupuesto(malaEjecucion);
    expect(malaEjecucion.status).not.toBe(0);
    expect(malaEjecucion.stderr).toContain("--ejecucion");
  }, 60_000);

  it("Ejecución inexistente o Caso desconocido salen con código ≠ 0 sin pedir clave ni red", () => {
    conDirTemporal((dir) => {
      const sinCaso = correrCli("juez", [
        "--skill",
        "no-existe",
        "--case",
        "x",
        "--reports",
        dir,
      ]);
      expectDentroDelPresupuesto(sinCaso);
      expect(sinCaso.status).not.toBe(0);
      expect(sinCaso.stderr).toContain("No existe el skill");

      const sinEjecucion = correrCli("juez", [
        "--skill",
        "implement-component",
        "--case",
        "boton-primario",
        "--reports",
        dir,
      ]);
      expectDentroDelPresupuesto(sinEjecucion);
      expect(sinEjecucion.status).not.toBe(0);
      expect(sinEjecucion.stderr).toContain("No hay Ejecuciones");
    });
  }, 60_000);
});
