import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CasoScorecard, Scorecard, SkillScorecard } from "../../src/scorecard.js";
import type {
  CorridaDeVersion,
  CuentasDeCaso,
  ScorecardDeVersion,
} from "../../src/versiones.js";

/**
 * Fixture compartida por los tests de versiones y de tasa (tickets 03–05 y 09):
 * hashes, modelos y Pin de mentira, y los constructores de un Scorecard de
 * versión. No es un test; está declarada en `FIXTURE_DECLARADA` de
 * `scripts/verificar-tests.ts`.
 */

export const HASH_A = "a".repeat(64);
export const HASH_B = "b".repeat(64);
export const MODELO_1017 = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1017";
export const MODELO_1214 = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214";

export const PIN: Scorecard["pin"] = {
  ref: "main",
  commit: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-10-20",
};

export const PIN_B: Scorecard["pin"] = {
  ref: "main",
  commit: "c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0",
  fecha: "2026-10-29",
};

export const cuentas = (over: Partial<CuentasDeCaso> = {}): CuentasDeCaso => ({
  correctas: 3,
  entregas: 3,
  intentos: 3,
  conDato: 3,
  alcanzaronSkill: 3,
  hallazgosDeTrigger: 0,
  ...over,
});

/** Las cuentas de una Ejecución de control: sólo importan correctas, entregas e intentos. */
export const cuentasControl = (over: Partial<CuentasDeCaso> = {}): CuentasDeCaso =>
  cuentas({
    correctas: 0,
    entregas: 0,
    intentos: 0,
    conDato: 0,
    alcanzaronSkill: 0,
    hallazgosDeTrigger: 0,
    ...over,
  });

export const casoScorecard = (
  caso: string,
  over: Partial<CasoScorecard> = {},
): CasoScorecard => ({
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
  ...over,
});

export const skillScorecard = (
  skill: string,
  casos: readonly (string | CasoScorecard)[],
  over: Partial<Pick<SkillScorecard, "pasados" | "suspendidos" | "indeterminados">> = {},
): SkillScorecard => {
  const lista = casos.map((caso) =>
    typeof caso === "string" ? casoScorecard(caso) : caso,
  );
  return {
    skill,
    casos: lista,
    pasados: lista.filter((c) => c.veredicto === "PASA").length,
    suspendidos: lista.filter((c) => c.veredicto === "SUSPENDE").length,
    indeterminados: lista.filter((c) => c.veredicto === "INDETERMINADO").length,
    ...over,
  };
};

export const corrida = (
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

/** Una corrida de control sin skill: sin veredictos normales, sólo `control`. */
export const corridaDeControl = (
  modelo: string | undefined,
  clave: string,
  control: CuentasDeCaso,
): CorridaDeVersion => ({
  fecha: "2026-11-20T05:34:00.000Z",
  ...(modelo === undefined ? {} : { modelo }),
  veredictos: {},
  control: { [clave]: control },
});

export interface OpcionesDeVersion {
  pin?: Scorecard["pin"];
  modelo?: string;
  control?: Record<string, CuentasDeCaso>;
  corridas?: CorridaDeVersion[];
}

export const version = (
  arbolHash: string,
  skills: SkillScorecard[],
  opciones: OpcionesDeVersion = {},
): ScorecardDeVersion => ({
  arbolHash,
  pin: opciones.pin ?? PIN,
  ...(opciones.modelo === undefined ? {} : { modelo: opciones.modelo }),
  ...(opciones.control === undefined ? {} : { control: opciones.control }),
  skills,
  ...(opciones.corridas === undefined ? {} : { corridas: opciones.corridas }),
});

/** Escribe una versión en `<dir>/<arbolHash>.json`, como la deja `suite`. */
export function escribirVersionDeFixture(dir: string, v: ScorecardDeVersion): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${v.arbolHash}.json`), JSON.stringify(v, null, 2) + "\n", "utf8");
}
