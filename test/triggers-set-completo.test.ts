import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo.js";
import { cargarSetsDeTrigger } from "../src/trigger.js";

/**
 * Ticket 11: el set de trigger completo cubre los 12 skills con un fichero
 * `triggers/<skill>.json` por skill normalizado. El test fija la forma del set
 * (cobertura, un «debe» y un «no debe» por skill, prompts no vacíos y únicos)
 * sin leer la prosa de los SKILL.md ni tocar red.
 */
const SKILLS_ESPERADOS = [
  "angular-translator",
  "choose-library",
  "choose-page-template",
  "component-recognizer",
  "design-match",
  "implement-component",
  "implement-layout-patterns",
  "implement-pattern",
  "preflight-check",
  "scaffold-project",
  "styles-reference",
  "validate-accessibility",
];

describe("set de trigger completo de los 12 skills", () => {
  it("tiene un fichero por skill normalizado y los 12 cargan sin errores de validación", () => {
    const dir = join(REPO_ROOT, "triggers");
    const ficheros = readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .sort();
    expect(ficheros).toEqual(SKILLS_ESPERADOS.map((s) => `${s}.json`).sort());

    const sets = cargarSetsDeTrigger(dir);
    expect(sets.map((s) => s.skill).sort()).toEqual([...SKILLS_ESPERADOS].sort());
  });

  it("cada set tiene al menos un «debe» y un «no debe», con prompts no vacíos y únicos", () => {
    const sets = cargarSetsDeTrigger(join(REPO_ROOT, "triggers"));
    const textos = new Set<string>();

    for (const set of sets) {
      expect(
        set.prompts.some((p) => p.debe),
        `${set.skill}: falta un prompt de «debe»`,
      ).toBe(true);
      expect(
        set.prompts.some((p) => !p.debe),
        `${set.skill}: falta un prompt de «no debe»`,
      ).toBe(true);

      for (const prompt of set.prompts) {
        expect(prompt.id.trim().length, `${set.skill}: id vacío`).toBeGreaterThan(0);
        expect(
          prompt.prompt.trim().length,
          `${set.skill}/${prompt.id}: prompt vacío`,
        ).toBeGreaterThan(0);
        expect(
          textos.has(prompt.prompt),
          `${set.skill}/${prompt.id}: prompt repetido en el set completo`,
        ).toBe(false);
        textos.add(prompt.prompt);
      }
    }
  });
});
