import { describe, expect, it } from "vitest";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  conDirTemporal,
  correrCli,
  expectDentroDelPresupuesto,
} from "./fixtures/cli.js";

/**
 * Ticket 10: errores de uso y de carga de `npm run trigger`, como proceso real
 * pero sin SUT ni red. Los caminos que sí corren el SUT se prueban con el doble
 * inyectado en `test/trigger.test.ts`; aquí lo que se fija es el exit code y el
 * mensaje claro antes de gastar una sola Ejecución.
 */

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

      const r = correrCli("trigger", ["--triggers", triggers, "--reports", reports]);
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

      const r = correrCli("trigger", ["--triggers", triggers, "--reports", reports, "--skill", "no-existe"]);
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

      const r = correrCli("trigger", ["--triggers", triggers, "--reports", reports, "--skill", "no-existe"]);
      expectDentroDelPresupuesto(r);

      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain('No existe el skill "no-existe"');
      expect(existsSync(reports)).toBe(false);
    });
  });

  it("--skill o --reports sin valor son error de uso", () => {
    conDirTemporal((dir) => {
      const sinSkill = correrCli("trigger", ["--skill"]);
      expectDentroDelPresupuesto(sinSkill);
      expect(sinSkill.status).not.toBe(0);
      expect(sinSkill.stderr).toContain("--skill");

      const sinReports = correrCli("trigger", ["--reports"]);
      expectDentroDelPresupuesto(sinReports);
      expect(sinReports.status).not.toBe(0);
      expect(sinReports.stderr).toContain("--reports");
    });
  });
});
