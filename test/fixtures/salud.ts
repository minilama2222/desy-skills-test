import type { ResultadoEjecucion } from "../../src/ejecutar.js";
import type { DetalleCheck } from "../../src/grader.js";

/**
 * Fixture compartida por los tests de salud (ticket 14): el Check y la Ejecución
 * base que usan `salud.test.ts` y `salud-cli.test.ts`. No es un test; está
 * declarada en `FIXTURE_DECLARADA` de `scripts/verificar-tests.ts`.
 */

export const check = (id: string, passed: boolean): DetalleCheck => ({
  id,
  severity: "guard",
  passed,
});

export const ejecucion = (
  over: Partial<ResultadoEjecucion> = {},
): ResultadoEjecucion => ({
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
