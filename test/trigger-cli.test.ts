import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import * as os from "node:os";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";

/**
 * Ticket 10: errores de uso y de carga de `npm run trigger`, como proceso real
 * pero sin SUT ni red. Los caminos que sí corren el SUT se prueban con el doble
 * inyectado en `test/trigger.test.ts`; aquí lo que se fija es el exit code y el
 * mensaje claro antes de gastar una sola Ejecución.
 */

const TSX = join(REPO_ROOT, "node_modules", "tsx", "dist", "cli.mjs");

/** Presupuesto por invocación real de la CLI (CODING_STANDARDS). Medido: ~0,4 s. */
const SEGUNDOS_POR_EJECUCION = 5;

interface CorridaDeCli {
  status: number;
  stdout: string;
  stderr: string;
  segundos: number;
}

function correr(args: string[]): CorridaDeCli {
  const inicio = Date.now();
  const r = spawnSync(process.execPath, [TSX, "src/cli.ts", "trigger", ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  return {
    status: r.status ?? -1,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    segundos: (Date.now() - inicio) / 1000,
  };
}

function expectDentroDelPresupuesto(corrida: CorridaDeCli): void {
  const carga = os.loadavg()[0]!.toFixed(1);
  const nucleos = os.cpus().length;
  expect(
    corrida.segundos,
    `la CLI de trigger tardó ${corrida.segundos.toFixed(2)}s (techo ${SEGUNDOS_POR_EJECUCION}s; carga ${carga} en ${nucleos} núcleo/s)`,
  ).toBeLessThan(SEGUNDOS_POR_EJECUCION);
}

function conDirTemporal<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "trigger-cli-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function setValido(skill: string): string {
  return JSON.stringify({
    skill,
    prompts: [{ id: "uno", prompt: "Implementa un botón primario", debe: true }],
  });
}

describe("npm run trigger: errores de carga y uso (sin SUT ni red)", () => {
  it("un set inválido falla con un mensaje claro y no escribe reporte", () => {
    conDirTemporal((dir) => {
      const triggers = join(dir, "triggers");
      const reports = join(dir, "reports");
      // El directorio existe pero el set no tiene prompts: formato inválido.
      mkdirSync(triggers, { recursive: true });
      writeFileSync(
        join(triggers, "implement-component.json"),
        JSON.stringify({ skill: "implement-component", prompts: [] }),
        "utf8",
      );

      const r = correr(["--triggers", triggers, "--reports", reports]);
      expectDentroDelPresupuesto(r);

      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("Set de trigger inválido");
      expect(r.stderr).toContain('"prompts"');
      expect(existsSync(reports)).toBe(false);
    });
  });

  it("un filtro de skill que no casa con ningún set sale con ≠ 0", () => {
    conDirTemporal((dir) => {
      const triggers = join(dir, "triggers");
      const reports = join(dir, "reports");
      mkdirSync(triggers, { recursive: true });
      writeFileSync(join(triggers, "implement-component.json"), setValido("implement-component"), "utf8");

      const r = correr(["--triggers", triggers, "--reports", reports, "--skill", "no-existe"]);
      expectDentroDelPresupuesto(r);

      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain('No hay sets de trigger para el skill "no-existe"');
      expect(existsSync(reports)).toBe(false);
    });
  });

  it("un set que nombra un skill ausente del árbol falla antes de correr el SUT", () => {
    conDirTemporal((dir) => {
      const triggers = join(dir, "triggers");
      const reports = join(dir, "reports");
      mkdirSync(triggers, { recursive: true });
      writeFileSync(join(triggers, "no-existe.json"), setValido("no-existe"), "utf8");

      const r = correr(["--triggers", triggers, "--reports", reports, "--skill", "no-existe"]);
      expectDentroDelPresupuesto(r);

      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain('No existe el skill "no-existe"');
      expect(existsSync(reports)).toBe(false);
    });
  });

  it("--skill o --reports sin valor son error de uso", () => {
    conDirTemporal((dir) => {
      const sinSkill = correr(["--skill"]);
      expectDentroDelPresupuesto(sinSkill);
      expect(sinSkill.status).not.toBe(0);
      expect(sinSkill.stderr).toContain("--skill");

      const sinReports = correr(["--reports"]);
      expectDentroDelPresupuesto(sinReports);
      expect(sinReports.status).not.toBe(0);
      expect(sinReports.stderr).toContain("--reports");
    });
  });
});
