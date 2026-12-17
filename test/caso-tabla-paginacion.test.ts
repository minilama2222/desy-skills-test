import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CASOS_DIR, cargarCaso } from "../src/caso-loader.js";
import { grado, type Evidencia } from "../src/grader.js";

/**
 * Los dos Casos del barrido de parámetros (sesión humana 4): la tabla con
 * `wrapper` y la paginación con `hasPrevious: false`. Fijan que un artefacto
 * correcto llega a EXCELENTE y que el defecto que originó el Caso —el parámetro
 * que se queda en su valor por defecto, o el que el macro no tiene— es
 * INACEPTABLE.
 */
const evidencia = (html: string): Evidencia => ({
  artefactos: { files: { "componente.njk": html } },
  transcript: { invocaciones: [] },
});

const dirCaso = (id: string) =>
  join(CASOS_DIR, "implement-component", "componente", id);

const gradeDe = (id: string, html: string) => {
  const caso = cargarCaso(dirCaso(id));
  return grado(evidencia(html), { tipo: caso.tipo, checks: caso.checks });
};

const TABLA_OK = [
  "{{ componentTableAdvanced({",
  '  "caption": "Expedientes",',
  '  "idPrefix": "expedientes",',
  '  "firstCellIsHeader": true,',
  '  "hasCheckboxes": true,',
  '  "head": [',
  '    { "text": "Asunto", "orderBy": "none", "hasFilter": true },',
  '    { "text": "Registro", "orderBy": "none" }',
  "  ],",
  '  "rows": [[{ "text": "Uno" }, { "text": "21/09/2020" }]],',
  '  "wrapper": { "classes": "max-w-full overflow-x-auto" }',
  "}) }}",
].join("\n");

const PAGINACION_OK = [
  "{{ componentPagination({",
  '  "id": "expedientes-paginacion",',
  '  "idPrefix": "expedientes-paginacion",',
  '  "hasSelect": true,',
  '  "totalItems": "64",',
  '  "itemsPerPage": "10",',
  '  "items": [{ "value": "1", "text": "1", "selected": true }],',
  '  "hasPrevious": false,',
  '  "previousText": "Anterior",',
  '  "nextText": "Siguiente"',
  "}) }}",
].join("\n");

describe("Caso tabla-advanced-parametros", () => {
  const ID = "tabla-advanced-parametros";

  it("existe con su input/, expected/ y rubric.md", () => {
    expect(existsSync(join(dirCaso(ID), "input", "prompt.md"))).toBe(true);
    expect(existsSync(join(dirCaso(ID), "expected", "checks.json"))).toBe(true);
    expect(existsSync(join(dirCaso(ID), "rubric.md"))).toBe(true);
  });

  it("el prompt pide la tabla y sus estados sin dictar los parámetros", () => {
    const caso = cargarCaso(dirCaso(ID));
    expect(caso.prompt).toMatch(/tabla/i);
    expect(caso.prompt).toMatch(/casilla/i);
    expect(caso.prompt).toMatch(/filtro/i);
    expect(caso.prompt).toMatch(/scroll/i);
    expect(caso.prompt).not.toMatch(/componentTableAdvanced|wrapper|hasCheckboxes|hasFilter/);
  });

  it("una tabla correcta da EXCELENTE", () => {
    const resultado = gradeDe(ID, TABLA_OK);
    expect(resultado.detalle.every((d) => d.passed)).toBe(true);
    expect(resultado.grade).toBe("EXCELENTE");
  });

  it("sin wrapper es INACEPTABLE (la tabla desborda en móvil)", () => {
    const sinWrapper = TABLA_OK.replace(
      '  "wrapper": { "classes": "max-w-full overflow-x-auto" }',
      "",
    );
    const resultado = gradeDe(ID, sinWrapper);
    expect(resultado.grade).toBe("INACEPTABLE");
    expect(resultado.detalle.find((d) => d.id === "wrapper-scroll")?.passed).toBe(false);
  });

  it("inventar la prop pagination es INACEPTABLE", () => {
    const conPagination = TABLA_OK.replace(
      '  "wrapper":',
      '  "pagination": { "current": 1, "total": 10 },\n  "wrapper":',
    );
    const resultado = gradeDe(ID, conPagination);
    expect(resultado.grade).toBe("INACEPTABLE");
    expect(resultado.detalle.find((d) => d.id === "sin-props-inventados")?.passed).toBe(false);
  });
});

describe("Caso paginacion-estado", () => {
  const ID = "paginacion-estado";

  it("existe con su input/, expected/ y rubric.md", () => {
    expect(existsSync(join(dirCaso(ID), "input", "prompt.md"))).toBe(true);
    expect(existsSync(join(dirCaso(ID), "expected", "checks.json"))).toBe(true);
    expect(existsSync(join(dirCaso(ID), "rubric.md"))).toBe(true);
  });

  it("el prompt pide el estado y el selector sin dictar los parámetros", () => {
    const caso = cargarCaso(dirCaso(ID));
    expect(caso.prompt).toMatch(/paginaci[oó]n/i);
    expect(caso.prompt).toMatch(/deshabilitado/i);
    expect(caso.prompt).toMatch(/desplegable/i);
    expect(caso.prompt).not.toMatch(/componentPagination|hasPrevious|hasSelect/);
  });

  it("una paginación correcta da EXCELENTE", () => {
    const resultado = gradeDe(ID, PAGINACION_OK);
    expect(resultado.detalle.every((d) => d.passed)).toBe(true);
    expect(resultado.grade).toBe("EXCELENTE");
  });

  it("dejar hasPrevious en true es INACEPTABLE", () => {
    const resultado = gradeDe(ID, PAGINACION_OK.replace('"hasPrevious": false', '"hasPrevious": true'));
    expect(resultado.grade).toBe("INACEPTABLE");
    expect(resultado.detalle.find((d) => d.id === "anterior-deshabilitado")?.passed).toBe(false);
  });

  it("una expresión que calcula el estado no es un falso negativo", () => {
    // La entrega 1 de la sesión escribió `hasPrevious: paginaActual > 1` con
    // `{% set paginaActual = 1 %}`. Es correcta; el grader no evalúa Nunjucks,
    // pero acepta la expresión como «el estado se pasa» y no la confunde con
    // el literal `true`.
    const conExpresion = [
      '{% set paginaActual = 1 %}',
      "{{ componentPagination({",
      '  "hasSelect": true,',
      '  "totalItems": "64",',
      '  "itemsPerPage": "10",',
      '  "items": [{ "value": "1", "text": "1", "selected": true }],',
      '  "hasPrevious": paginaActual > 1,',
      '  "previousText": "Anterior",',
      '  "nextText": "Siguiente"',
      "}) }}",
    ].join("\n");
    const resultado = gradeDe(ID, conExpresion);
    expect(resultado.detalle.every((d) => d.passed)).toBe(true);
    expect(resultado.grade).toBe("EXCELENTE");
  });

  it("idPrefix no se penaliza aunque el catálogo no lo liste", () => {
    // El template de pagination lee `idPrefix` y los ejemplos oficiales lo usan;
    // el catálogo del recognizer no lo lista. El Caso no debe suspender por eso.
    const resultado = gradeDe(ID, PAGINACION_OK);
    expect(resultado.detalle.every((d) => d.passed)).toBe(true);
  });
});
