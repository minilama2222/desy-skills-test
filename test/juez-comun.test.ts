import { describe, expect, it } from "vitest";
import {
  extraerObjetoJson,
  leerOpcionesJuez,
  mensajeDeError,
} from "../src/juez-comun.js";

/**
 * Piezas compartidas por los dos jueces ayudantes (tickets 08 y 09): parseo de
 * opciones, extracción del objeto JSON de la respuesta y mensaje de error.
 */
describe("leerOpcionesJuez", () => {
  it("lee --skill, --case, --ejecucion y --reports", () => {
    expect(
      leerOpcionesJuez([
        "--skill",
        "skill-demo",
        "--case",
        "caso-demo",
        "--ejecucion",
        "2",
        "--reports",
        "reports/suite",
      ]),
    ).toEqual({
      skill: "skill-demo",
      caso: "caso-demo",
      ejecucion: 2,
      reports: "reports/suite",
    });
  });

  it("rechaza opciones desconocidas, sin valor y obligatorias ausentes", () => {
    expect(() =>
      leerOpcionesJuez(["--skill", "s", "--case", "c", "--otra", "x"]),
    ).toThrow(/Opción desconocida/);
    expect(() =>
      leerOpcionesJuez(["--skill", "--case", "c"]),
    ).toThrow(/--skill necesita un valor/);
    expect(() => leerOpcionesJuez(["--case", "c"])).toThrow(/Falta --skill/);
    expect(() => leerOpcionesJuez(["--skill", "s"])).toThrow(/Falta --case/);
  });

  it("rechaza --ejecucion que no es entero positivo", () => {
    for (const valor of ["0", "-1", "1.5", "cero"]) {
      expect(() =>
        leerOpcionesJuez([
          "--skill",
          "s",
          "--case",
          "c",
          "--ejecucion",
          valor,
        ]),
      ).toThrow(/--ejecucion inválido/);
    }
  });

  it("sólo admite --skills-local cuando el juez lo pide", () => {
    expect(() =>
      leerOpcionesJuez(["--skill", "s", "--case", "c", "--skills-local", "checkout"]),
    ).toThrow(/Opción desconocida/);
    expect(
      leerOpcionesJuez(
        ["--skill", "s", "--case", "c", "--skills-local", "checkout"],
        { permitirSkillsLocal: true },
      ),
    ).toEqual({
      skill: "s",
      caso: "c",
      skillsLocal: "checkout",
    });
  });
});

describe("extraerObjetoJson", () => {
  it("acepta JSON directo, en bloque ```json y rodeado de texto", () => {
    expect(extraerObjetoJson('{"a":1}')).toEqual({ a: 1 });
    expect(extraerObjetoJson('Aquí va:\n```json\n{"a":2}\n```\nGracias')).toEqual({
      a: 2,
    });
    expect(extraerObjetoJson('Texto previo {"a":3} texto final')).toEqual({ a: 3 });
  });

  it("devuelve undefined si no hay un objeto JSON válido", () => {
    expect(extraerObjetoJson("sin json")).toBeUndefined();
    expect(extraerObjetoJson("[1,2,3]")).toBeUndefined();
    expect(extraerObjetoJson('{"roto":')).toBeUndefined();
  });
});

describe("mensajeDeError", () => {
  it("saca el mensaje de un Error o convierte lo demás a texto", () => {
    expect(mensajeDeError(new Error("falló"))).toBe("falló");
    expect(mensajeDeError("texto")).toBe("texto");
  });
});
