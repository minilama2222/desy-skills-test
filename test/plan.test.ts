import { describe, expect, it } from "vitest";
import { evaluarPlan, parsePlan } from "../src/plan.js";

const PASOS = [
  "preflight-check",
  "choose-page-template",
  "implement-*",
  "design-match",
  "validate-accessibility",
] as const;

const INVOCACIONES = [
  "preflight-check",
  "choose-page-template",
  "implement-pattern",
  "design-match",
  "validate-accessibility",
];

const PLAN_COMPLETO = `
# Plan de pagina-formulario-paso-1

## Pasos
- [x] preflight-check — plan creado
- [x] choose-page-template — plantilla: logged
- [x] implement-pattern — fichero: src/pagina-formulario-paso-1.html
- [x] design-match — tabla: 6 filas, 0 bloqueantes
- [x] validate-accessibility — h1 ✓ fieldset ✓ labels ✓ skip-link ✓

LISTO
`;

describe("parsePlan: el markdown del plan", () => {
  it("lee los pasos, la marca y la evidencia", () => {
    const plan = parsePlan(PLAN_COMPLETO);

    expect(plan.listo).toBe(true);
    expect(plan.pasos.map((p) => p.paso)).toEqual([
      "preflight-check",
      "choose-page-template",
      "implement-pattern",
      "design-match",
      "validate-accessibility",
    ]);
    expect(plan.pasos.every((p) => p.hecho)).toBe(true);
    expect(plan.pasos[2]!.evidencia).toBe(
      "fichero: src/pagina-formulario-paso-1.html",
    );
  });

  it("una línea de desviación se pega al paso que nombra", () => {
    const plan = parsePlan(`
- [ ] design-match
desviación: design-match — no hay imagen de referencia
`);

    expect(plan.pasos).toHaveLength(1);
    expect(plan.pasos[0]!.desviacion).toBe("no hay imagen de referencia");
  });

  it("acepta la desviación dentro de la línea del paso", () => {
    const plan = parsePlan("- [x] design-match — desviación: sin mockup\n");

    expect(plan.pasos[0]!.desviacion).toBe("sin mockup");
  });

  it("lee el plan en dos secciones: Pasos y Testigos", () => {
    const plan = parsePlan(`
## Pasos
- [x] preflight-check
- [x] design-match

## Testigos
- preflight-check: plan creado
- design-match: tabla: 4 filas, 0 bloqueantes
`);

    const designMatch = plan.pasos.find((p) => p.paso === "design-match");
    expect(designMatch?.hecho).toBe(true);
    expect(designMatch?.evidencia).toBe("tabla: 4 filas, 0 bloqueantes");
  });
});

describe("evaluarPlan: el cruce con el Flujo y el transcript", () => {
  it("un plan completo, con sus skills invocados, cierra los cinco pasos", () => {
    const resultado = evaluarPlan(PLAN_COMPLETO, PASOS, INVOCACIONES);

    expect(resultado.ok).toBe(5);
    expect(resultado.total).toBe(5);
    expect(resultado.completo).toBe(true);
    expect(resultado.aceptable).toBe(true);
    expect(resultado.listo).toBe(true);
    expect(resultado.sinPlan).toBe(false);
  });

  it("evalúa el plan en dos secciones (Pasos + Testigos)", () => {
    const resultado = evaluarPlan(
      `
## Pasos
- [x] preflight-check
- [x] choose-page-template
- [x] implement-*
- [x] design-match
- [x] validate-accessibility

## Testigos
- preflight-check: plan creado
- choose-page-template: plantilla: logged
- implement-*: fichero: src/p.html
- design-match: tabla: 4 filas, 0 bloqueantes
- validate-accessibility: h1 ✓ fieldset ✓ labels ✓ skip-link ✓
LISTO
`,
      PASOS,
      INVOCACIONES,
    );

    expect(resultado.ok).toBe(5);
    expect(resultado.completo).toBe(true);
  });

  it("en Testigos, la última línea de design-match es la que cuenta", () => {
    const resultado = evaluarPlan(
      `
## Pasos
- [x] design-match

## Testigos
- design-match: tabla: 8 filas, 3 bloqueantes
- design-match: tabla: 2 filas, 0 bloqueantes
`,
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(1);
    expect(resultado.pasos[0]!.evidencia).toBe("tabla: 2 filas, 0 bloqueantes");
  });

  it("la historia de correcciones no cierra: la línea final debe ser 0 bloqueantes", () => {
    const resultado = evaluarPlan(
      "- [x] design-match — tabla: 8 filas, 3 bloqueantes, 0 tras correcciones\n",
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(0);
  });

  it("marcar sin evidencia no cierra el paso", () => {
    const resultado = evaluarPlan(
      "- [x] choose-page-template\n- [x] implement-pattern — fichero: src/p.html\n",
      ["choose-page-template", "implement-*"],
      ["choose-page-template", "implement-pattern"],
    );

    expect(resultado.ok).toBe(1);
    expect(resultado.completo).toBe(false);
    expect(resultado.pasos[0]!.ok).toBe(false);
  });

  it("la evidencia con forma equivocada no cierra el paso", () => {
    const resultado = evaluarPlan(
      "- [x] design-match — tabla: seis filas\n",
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(0);
    expect(resultado.completo).toBe(false);
  });

  it("la evidencia sin la invocación del skill no cierra el paso", () => {
    const resultado = evaluarPlan(
      "- [x] design-match — tabla: 6 filas, 0 bloqueantes\n",
      ["design-match"],
      [],
    );

    expect(resultado.pasos[0]!.invocado).toBe(false);
    expect(resultado.ok).toBe(0);
  });

  it("una desviación acepta el paso, pero no lo cuenta como cerrado", () => {
    const resultado = evaluarPlan(
      `
- [x] preflight-check — plan creado
- [x] choose-page-template — plantilla: logged
- [x] implement-pattern — fichero: src/p.html
- [x] design-match — desviación: no hay mockup
- [x] validate-accessibility — h1 ✓ fieldset ✓ labels ✓ skip-link ✓
LISTO
`,
      PASOS,
      INVOCACIONES.filter((i) => i !== "design-match"),
    );

    expect(resultado.ok).toBe(4);
    expect(resultado.desviaciones).toBe(1);
    expect(resultado.completo).toBe(false);
    expect(resultado.aceptable).toBe(true);
    expect(resultado.listo).toBe(true);
  });

  it("LISTO con un paso sin hacer no se lee como cerrado", () => {
    const resultado = evaluarPlan(
      "- [x] preflight-check — plan creado\nLISTO\n",
      ["preflight-check", "choose-page-template"],
      ["preflight-check"],
    );

    expect(resultado.aceptable).toBe(false);
    expect(resultado.listo).toBe(false);
  });

  it("sin plan no hay pasos que juzgar: sinPlan, no incompleto", () => {
    const resultado = evaluarPlan(undefined, PASOS, INVOCACIONES);

    expect(resultado.sinPlan).toBe(true);
    expect(resultado.total).toBe(5);
    expect(resultado.ok).toBe(0);
    expect(resultado.completo).toBe(false);
    expect(resultado.aceptable).toBe(false);
  });

  it("normaliza el prefijo desy- y el comodín implement-*", () => {
    const resultado = evaluarPlan(
      `
- [x] desy-preflight-check — plan creado
- [x] desy-choose-page-template — plantilla: portal
- [x] desy-implement-layout-patterns — fichero: src/p.html
- [x] desy-design-match — tabla: 4 filas, 0 bloqueantes
- [x] desy-validate-accessibility — h1 ✓ fieldset ✓ labels ✓ skip-link ✓
`,
      PASOS,
      [
        "preflight-check",
        "choose-page-template",
        "implement-layout-patterns",
        "design-match",
        "validate-accessibility",
      ],
    );

    expect(resultado.ok).toBe(5);
    expect(resultado.completo).toBe(true);
  });

  it("acepta la evidencia detrás de varios skills de implementación", () => {
    const resultado = evaluarPlan(
      "- [x] implement-component + implement-layout-patterns + implement-pattern — fichero: src/p.html\n",
      ["implement-*"],
      ["implement-component", "implement-layout-patterns", "implement-pattern"],
    );

    expect(resultado.ok).toBe(1);
  });

  it("acepta la plantilla por su fichero cuando falta el prefijo plantilla:", () => {
    const resultado = evaluarPlan(
      "- [x] choose-page-template — _template.logged-selector.njk (webapp)\n",
      ["choose-page-template"],
      ["choose-page-template"],
    );

    expect(resultado.ok).toBe(1);
  });

  it("si un paso aparece varias veces, vale la línea que trae la evidencia pedida", () => {
    const resultado = evaluarPlan(
      `
- [x] implement-layout-patterns — fieldset+legend, rejilla
- [x] implement-component — inputs
- [x] implement-* — fichero: src/p.html
`,
      ["implement-*"],
      ["implement-layout-patterns", "implement-component"],
    );

    expect(resultado.ok).toBe(1);
    expect(resultado.pasos[0]!.evidencia).toBe("fichero: src/p.html");
  });

  it("en implement-*, una línea posterior sin fichero no borra la que sí lo trae", () => {
    const resultado = evaluarPlan(
      `
- [x] implement-* — fichero: src/p.html
- [x] implement-component — inputs
`,
      ["implement-*"],
      ["implement-pattern", "implement-component"],
    );

    expect(resultado.ok).toBe(1);
    expect(resultado.pasos[0]!.evidencia).toBe("fichero: src/p.html");
  });

  it("design-match iterativo: la última vuelta es la que cuenta", () => {
    const resultado = evaluarPlan(
      `
- [x] design-match — tabla: 17 filas, 3 bloqueantes
- [x] design-match — tabla: 2 filas, 0 bloqueantes
`,
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(1);
    expect(resultado.pasos[0]!.evidencia).toBe("tabla: 2 filas, 0 bloqueantes");
  });

  it("design-match iterativo: si la última vuelta deja bloqueantes, no cierra", () => {
    const resultado = evaluarPlan(
      `
- [x] design-match — tabla: 2 filas, 0 bloqueantes
- [x] design-match — tabla: 17 filas, 3 bloqueantes
`,
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(0);
    expect(resultado.completo).toBe(false);
  });

  it("design-match con bloqueantes se acepta solo como desviación declarada", () => {
    const resultado = evaluarPlan(
      `
- [x] design-match — tabla: 17 filas, 3 bloqueantes
- [x] design-match — desviación: 1 bloqueante (NIF size=19)
`,
      ["design-match"],
      ["design-match"],
    );

    expect(resultado.ok).toBe(0);
    expect(resultado.aceptable).toBe(true);
    expect(resultado.desviaciones).toBe(1);
  });
});
