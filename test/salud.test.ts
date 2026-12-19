import { describe, expect, it } from "vitest";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import type { DetalleCheck } from "../src/grader.js";
import {
  MUESTRA_MINIMA,
  renderSalud,
  saludDeEjecuciones,
  type InformeDeSalud,
} from "../src/salud.js";

/**
 * Ticket 14: salud de los Checks. Las funciones de `src/salud.ts` son puras:
 * reciben Ejecuciones ya leídas y no tocan disco ni procesos.
 */

type EjecucionDePrueba = ResultadoEjecucion & { control?: boolean };

const check = (id: string, passed: boolean): DetalleCheck => ({
  id,
  severity: "guard",
  passed,
});

const ejecucion = (over: Partial<EjecucionDePrueba> = {}): EjecucionDePrueba => ({
  skill: "implement-component",
  caso: "boton-primario",
  tipo: "caso-componente",
  pin: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-12-19",
  grade: "EXCELENTE",
  detalle: [check("tokens-del-sistema", true)],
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

function buscarCheck(
  informe: InformeDeSalud,
  skill: string,
  caso: string,
  id: string,
) {
  const skillEnSalud = informe.skills.find((s) => s.skill === skill);
  expect(skillEnSalud, `falta el skill ${skill}`).toBeDefined();
  const casoEnSalud = skillEnSalud!.casos.find((c) => c.caso === caso);
  expect(casoEnSalud, `falta el Caso ${caso}`).toBeDefined();
  const encontrado = casoEnSalud!.checks.find((c) => c.id === id);
  expect(encontrado, `falta el Check ${id}`).toBeDefined();
  return encontrado!;
}

describe("saludDeEjecuciones: señales por Check", () => {
  it("la muestra mínima por defecto es 3 y no declara con una sola evaluación", () => {
    expect(MUESTRA_MINIMA).toBe(3);
    const informe = saludDeEjecuciones([ejecucion()]);

    expect(informe.muestraMinima).toBe(3);
    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toEqual({
      id: "tokens-del-sistema",
      origen: "framework",
      evaluaciones: 1,
      pasadas: 1,
      falladas: 0,
      senal: "muestra insuficiente",
    });
  });

  it("con 3 o más evaluaciones y todas pasadas marca «siempre pasa»", () => {
    const informe = saludDeEjecuciones(
      Array.from({ length: 3 }, () => ejecucion()),
    );

    expect(informe.ejecucionesConsideradas).toBe(3);
    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toEqual({
      id: "tokens-del-sistema",
      origen: "framework",
      evaluaciones: 3,
      pasadas: 3,
      falladas: 0,
      senal: "siempre pasa",
    });
  });

  it("con 3 o más evaluaciones y todas falladas marca «siempre falla»", () => {
    const informe = saludDeEjecuciones(
      Array.from({ length: 3 }, () =>
        ejecucion({ detalle: [check("usa-macro-boton", false)] }),
      ),
    );

    expect(buscarCheck(informe, "implement-component", "boton-primario", "usa-macro-boton")).toEqual({
      id: "usa-macro-boton",
      origen: "caso",
      evaluaciones: 3,
      pasadas: 0,
      falladas: 3,
      senal: "siempre falla",
    });
  });

  it("si hay pasadas y falladas la señal es «mezcla»", () => {
    const informe = saludDeEjecuciones([
      ejecucion(),
      ejecucion(),
      ejecucion({ detalle: [check("tokens-del-sistema", false)] }),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toEqual({
      id: "tokens-del-sistema",
      origen: "framework",
      evaluaciones: 3,
      pasadas: 2,
      falladas: 1,
      senal: "mezcla",
    });
  });

  it("por debajo de la muestra mínima, aunque todas coincidan, la señal es «muestra insuficiente»", () => {
    const dosPasadas = saludDeEjecuciones([ejecucion(), ejecucion()]);
    expect(buscarCheck(dosPasadas, "implement-component", "boton-primario", "tokens-del-sistema")).toMatchObject({
      evaluaciones: 2,
      pasadas: 2,
      falladas: 0,
      senal: "muestra insuficiente",
    });

    const dosFalladas = saludDeEjecuciones([
      ejecucion({ detalle: [check("usa-macro-boton", false)] }),
      ejecucion({ detalle: [check("usa-macro-boton", false)] }),
    ]);
    expect(buscarCheck(dosFalladas, "implement-component", "boton-primario", "usa-macro-boton")).toMatchObject({
      evaluaciones: 2,
      pasadas: 0,
      falladas: 2,
      senal: "muestra insuficiente",
    });
  });

  it("respeta una muestra mínima explícita", () => {
    const informe = saludDeEjecuciones([ejecucion(), ejecucion()], { muestraMinima: 2 });

    expect(informe.muestraMinima).toBe(2);
    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toMatchObject({
      evaluaciones: 2,
      senal: "siempre pasa",
    });
  });
});

describe("saludDeEjecuciones: origen y agrupación", () => {
  it("distingue los Checks del Framework de los del Caso usando frameworkDeChecks(tipo)", () => {
    const informe = saludDeEjecuciones([
      ejecucion({
        detalle: [
          check("tokens-del-sistema", true),
          check("fieldset-con-legend", true),
        ],
      }),
      ejecucion({
        skill: "implement-pattern",
        caso: "pagina-ejemplo",
        tipo: "caso-pagina",
        detalle: [check("fieldset-con-legend", true)],
      }),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema").origen).toBe("framework");
    // Un Caso-componente que declara `fieldset-con-legend` es un Check de negocio
    // con id compartido: no es un Guard del Framework de su tipo.
    expect(buscarCheck(informe, "implement-component", "boton-primario", "fieldset-con-legend").origen).toBe("caso");
    expect(buscarCheck(informe, "implement-pattern", "pagina-ejemplo", "fieldset-con-legend").origen).toBe("framework");
  });

  it("no mezcla el mismo id de Check entre Casos distintos", () => {
    const informe = saludDeEjecuciones([
      ...Array.from({ length: 3 }, () =>
        ejecucion({
          caso: "boton-primario",
          detalle: [check("usa-macro-boton", true)],
        }),
      ),
      ...Array.from({ length: 3 }, () =>
        ejecucion({
          caso: "boton-secundario",
          detalle: [check("usa-macro-boton", false)],
        }),
      ),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "usa-macro-boton")).toMatchObject({
      evaluaciones: 3,
      pasadas: 3,
      falladas: 0,
      senal: "siempre pasa",
    });
    expect(buscarCheck(informe, "implement-component", "boton-secundario", "usa-macro-boton")).toMatchObject({
      evaluaciones: 3,
      pasadas: 0,
      falladas: 3,
      senal: "siempre falla",
    });
  });
});

describe("saludDeEjecuciones: qué Ejecuciones cuentan", () => {
  it("no cuenta las Ejecuciones sin Artefacto como fallos de los Checks", () => {
    const sinArtefacto = (): EjecucionDePrueba =>
      ejecucion({
        entrega: "sin-artefacto",
        artefactos: {},
        detalle: [check("tokens-del-sistema", false)],
      });
    const informe = saludDeEjecuciones([
      ejecucion(),
      ejecucion(),
      ejecucion(),
      sinArtefacto(),
      sinArtefacto(),
      sinArtefacto(),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toEqual({
      id: "tokens-del-sistema",
      origen: "framework",
      evaluaciones: 3,
      pasadas: 3,
      falladas: 0,
      senal: "siempre pasa",
    });
    expect(informe.ejecucionesConsideradas).toBe(3);
    expect(informe.ejecucionesExcluidas).toEqual({
      sinArtefacto: 3,
      infraestructura: 0,
      control: 0,
    });
  });

  it("un fallo real de un Check con Artefacto sí cuenta (control positivo)", () => {
    const informe = saludDeEjecuciones([
      ejecucion(),
      ejecucion(),
      ejecucion(),
      ejecucion({ detalle: [check("tokens-del-sistema", false)] }),
      ejecucion({
        entrega: "sin-artefacto",
        artefactos: {},
        detalle: [check("tokens-del-sistema", false)],
      }),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toMatchObject({
      evaluaciones: 4,
      pasadas: 3,
      falladas: 1,
      senal: "mezcla",
    });
    expect(informe.ejecucionesExcluidas.sinArtefacto).toBe(1);
  });

  it("excluye las Ejecuciones con fallo de infraestructura", () => {
    const informe = saludDeEjecuciones([
      ejecucion(),
      ejecucion(),
      ejecucion(),
      ejecucion({
        infraestructura: "tiempo",
        detalle: [check("tokens-del-sistema", false)],
      }),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toMatchObject({
      evaluaciones: 3,
      pasadas: 3,
      falladas: 0,
      senal: "siempre pasa",
    });
    expect(informe.ejecucionesConsideradas).toBe(3);
    expect(informe.ejecucionesExcluidas.infraestructura).toBe(1);
  });

  it("excluye las Ejecuciones de control para que no distorsionen la salud normal", () => {
    const informe = saludDeEjecuciones([
      ejecucion(),
      ejecucion(),
      ejecucion(),
      ejecucion({
        control: true,
        detalle: [check("tokens-del-sistema", false)],
      }),
    ]);

    expect(buscarCheck(informe, "implement-component", "boton-primario", "tokens-del-sistema")).toMatchObject({
      evaluaciones: 3,
      pasadas: 3,
      falladas: 0,
      senal: "siempre pasa",
    });
    expect(informe.ejecucionesConsideradas).toBe(3);
    expect(informe.ejecucionesExcluidas.control).toBe(1);
  });
});

describe("renderSalud: la vista legible", () => {
  it("muestra la muestra mínima, el origen y la señal por Check", () => {
    const informe = saludDeEjecuciones([
      ...Array.from({ length: 3 }, () =>
        ejecucion({
          detalle: [
            check("tokens-del-sistema", true),
            check("usa-macro-boton", false),
          ],
        }),
      ),
    ]);

    const texto = renderSalud(informe, { directorio: "reports" });

    expect(texto).toContain("Muestra mínima: 3");
    expect(texto).toContain("### implement-component / boton-primario");
    expect(texto).toContain(
      "| Check | Origen | Evaluaciones | Pasadas | Falladas | Señal |",
    );
    expect(texto).toContain(
      "| tokens-del-sistema | framework | 3 | 3 | 0 | siempre pasa |",
    );
    expect(texto).toContain(
      "| usa-macro-boton | caso | 3 | 0 | 3 | siempre falla |",
    );
  });

  it("sin Evidencia lo dice y no inventa tabla", () => {
    const texto = renderSalud(saludDeEjecuciones([]), { directorio: "reports" });

    expect(texto).toContain("No hay Evidencia");
    expect(texto).toContain("reports");
    expect(texto).not.toContain("| Check |");
  });
});
