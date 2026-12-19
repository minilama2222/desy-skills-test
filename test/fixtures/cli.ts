import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import * as os from "node:os";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "vitest";
import { REPO_ROOT } from "../../src/repo.js";

/**
 * Arnés compartido por los tests que lanzan la CLI real como proceso
 * (`salud-cli`, `trigger-cli`, `tasa-cli`, `informe-cli`). No es un test; está
 * declarado en `FIXTURE_DECLARADA` de `scripts/verificar-tests.ts`.
 *
 * El presupuesto por invocación es el de CODING_STANDARDS: un test que lanza un
 * proceso real afirma su propia duración contra un techo declarado, con la carga
 * del sistema en el mensaje de fallo para distinguir una regresión de la
 * contención. Medido en esta máquina: ~0,2 s en caliente y ~0,5 s en frío por
 * `tsx` + lectura de JSON; el techo de 5 s deja margen sin volver a los 60 s.
 */
const TSX = join(REPO_ROOT, "node_modules", "tsx", "dist", "cli.mjs");

export const SEGUNDOS_POR_EJECUCION = 5;

export interface CorridaDeCli {
  /** Subcomando ejecutado, para que el mensaje de presupuesto lo nombre. */
  comando: string;
  status: number;
  stdout: string;
  stderr: string;
  /** Cuánto tardó el proceso real, en segundos (presupuesto del test). */
  segundos: number;
}

export function correrCli(
  comando: string,
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
): CorridaDeCli {
  const inicio = Date.now();
  const r = spawnSync(process.execPath, [TSX, "src/cli.ts", comando, ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env,
  });
  const segundos = (Date.now() - inicio) / 1000;
  return {
    comando,
    status: r.status ?? -1,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    segundos,
  };
}

export function expectDentroDelPresupuesto(corrida: CorridaDeCli): void {
  const carga = os.loadavg()[0]!.toFixed(1);
  const nucleos = os.cpus().length;
  expect(
    corrida.segundos,
    `la CLI de ${corrida.comando} tardó ${corrida.segundos.toFixed(2)}s ` +
      `(techo ${SEGUNDOS_POR_EJECUCION}s; carga ${carga} en ${nucleos} núcleo/s)`,
  ).toBeLessThan(SEGUNDOS_POR_EJECUCION);
}

export function conDirTemporal<T>(fn: (dir: string) => T, prefijo = "cli-"): T {
  const dir = mkdtempSync(join(tmpdir(), prefijo));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
