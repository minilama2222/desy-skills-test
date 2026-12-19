import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import {
  guardarEjecucion,
  leerEjecucionDeCaso,
  leerEjecuciones,
  rutaRelativa,
  EJECUCIONES_DIR,
} from "../src/reportes.js";

const ejecucion = (over: Partial<ResultadoEjecucion> = {}): ResultadoEjecucion => ({
  skill: "implement-component",
  caso: "boton-primario",
  tipo: "caso-componente",
  pin: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-10-20",
  grade: "EXCELENTE",
  detalle: [],
  flujoObservado: [],
  artefactos: {},
  entrega: "con-artefacto",
  flujoAlcanzoSkill: true,
  exitCode: 0,
  ultimoPasoDelFlujo: null,
  arbolHash: "hash-de-fixture",
  salida: { stdout: "", stderr: "" },
  ...over,
});

function conDirTemporal<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "reportes-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("guardarEjecucion / leerEjecuciones", () => {
  it("una Ejecución guardada se puede volver a leer íntegra", () => {
    conDirTemporal((dir) => {
      const original = ejecucion({ grade: "BUENO" });
      guardarEjecucion(dir, original);

      expect(leerEjecuciones(dir)).toEqual([original]);
    });
  });

  it("lee las Ejecuciones de todos los Skill y Casos del árbol", () => {
    conDirTemporal((dir) => {
      guardarEjecucion(dir, ejecucion({ skill: "implement-component", caso: "a" }));
      guardarEjecucion(dir, ejecucion({ skill: "implement-component", caso: "b" }));
      guardarEjecucion(dir, ejecucion({ skill: "implement-pattern", caso: "c" }));

      const leidas = leerEjecuciones(dir);
      expect(leidas.map((e) => `${e.skill}/${e.caso}`).sort()).toEqual([
        "implement-component/a",
        "implement-component/b",
        "implement-pattern/c",
      ]);
    });
  });

  it("persiste la marca explícita de control sin inferirla (ticket 12)", () => {
    conDirTemporal((dir) => {
      guardarEjecucion(dir, ejecucion());
      guardarEjecucion(dir, ejecucion({ control: true }));

      const leidas = leerEjecuciones(dir);
      expect(leidas[0]).not.toHaveProperty("control");
      expect(leidas[1]?.control).toBe(true);
    });
  });

  it("varias Ejecuciones del mismo Caso se conservan como N distintas", () => {
    conDirTemporal((dir) => {
      guardarEjecucion(dir, ejecucion({ grade: "INACEPTABLE" }));
      guardarEjecucion(dir, ejecucion({ grade: "EXCELENTE" }));

      expect(leerEjecuciones(dir).map((e) => e.grade)).toEqual([
        "INACEPTABLE",
        "EXCELENTE",
      ]);
    });
  });

  it("un directorio sin Ejecuciones devuelve la lista vacía", () => {
    conDirTemporal((dir) => {
      expect(leerEjecuciones(dir)).toEqual([]);
    });
  });
});

describe("EJECUCIONES_DIR", () => {
  it("vive bajo reports/ del repo", () => {
    expect(EJECUCIONES_DIR.replace(/\\/g, "/")).toMatch(/\/reports\/ejecuciones$/);
  });
});

describe("leerEjecucionDeCaso (compartido por los jueces)", () => {
  function escribir(
    reportsDir: string,
    indice: number,
    datos: unknown,
  ): string {
    const dir = join(reportsDir, "ejecuciones", "skill-demo", "caso-demo");
    mkdirSync(dir, { recursive: true });
    const path = join(dir, `${indice}.json`);
    writeFileSync(path, JSON.stringify(datos, null, 2) + "\n");
    return path;
  }

  it("elige la última Ejecución por índice numérico y acepta una pedida", () => {
    conDirTemporal((reportsDir) => {
      escribir(reportsDir, 1, ejecucion({ grade: "BUENO" }));
      escribir(reportsDir, 2, ejecucion({ grade: "ACEPTABLE" }));
      const decima = escribir(reportsDir, 10, ejecucion({ grade: "EXCELENTE" }));

      const ultima = leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo");
      expect(ultima.path).toBe(decima);
      expect(ultima.ejecucion.grade).toBe("EXCELENTE");

      const primera = leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo", 1);
      expect(primera.ejecucion.grade).toBe("BUENO");
      expect(primera.path).toBe(
        join(reportsDir, "ejecuciones", "skill-demo", "caso-demo", "1.json"),
      );
    });
  });

  it("falla claro si no hay Ejecuciones o no existe la pedida", () => {
    conDirTemporal((reportsDir) => {
      expect(() =>
        leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo"),
      ).toThrow(/No hay Ejecuciones/);

      escribir(reportsDir, 1, ejecucion());
      expect(() =>
        leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo", 9),
      ).toThrow(/No existe la Ejecución 9/);
    });
  });

  it("falla claro si el JSON es inválido o le faltan detalle o artefactos", () => {
    conDirTemporal((reportsDir) => {
      const dir = join(reportsDir, "ejecuciones", "skill-demo", "caso-demo");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "1.json"), "{ no es json");
      expect(() =>
        leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo", 1),
      ).toThrow(/Ejecución inválida.*1\.json/);

      writeFileSync(join(dir, "2.json"), JSON.stringify({ grade: "EXCELENTE" }));
      expect(() =>
        leerEjecucionDeCaso(reportsDir, "skill-demo", "caso-demo", 2),
      ).toThrow(/faltan "detalle" o "artefactos"/);
    });
  });
});

describe("rutaRelativa", () => {
  it("admite una base opcional y normaliza separadores", () => {
    conDirTemporal((base) => {
      expect(rutaRelativa(join(base, "reports", "juez"), base)).toBe("reports/juez");
      expect(rutaRelativa(base, base)).toBe(".");
    });
  });

  it("deja la ruta absoluta si queda fuera de la base", () => {
    conDirTemporal((base) => {
      const fuera = join(base, "..", "otra-cosa");
      expect(rutaRelativa(fuera, join(base, "sub")).startsWith("..")).toBe(false);
      expect(rutaRelativa(fuera, join(base, "sub"))).toContain("otra-cosa");
    });
  });
});
