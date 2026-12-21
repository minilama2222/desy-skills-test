import { describe, expect, it } from "vitest";
import type { Artefactos, Transcript } from "../src/grader.js";
import { frameworkDeChecks, grado, gradoDeEvidencia } from "../src/grader.js";
import type { Check, TipoCaso } from "../src/caso.js";

const artefactos = (files: Record<string, string>): Artefactos => ({ files });
const transcript = (...invocaciones: string[]): Transcript => ({ invocaciones });

const checkGuard = (over: Partial<Check> = {}): Check => ({
  id: "un-guard",
  severity: "guard",
  weight: 0,
  assert: { kind: "macro_presente", macro: "componentBoton" },
  ...over,
});

const checkQuality = (id: string, weight: number, macro: string): Check => ({
  id,
  severity: "quality",
  weight,
  assert: { kind: "macro_presente", macro },
});

const htmlValidoPagina = (extra = ""): string =>
  [
    "<!doctype html><html><body>",
    '<a class="skip-link" href="#main">Saltar al contenido</a>',
    '<main id="main"><h1>Título</h1>',
    extra,
    "</main></body></html>",
  ].join("");

/**
 * Gold-HTML mínimo para los guards de fidelidad estructural del Caso-página.
 * Sin clases de container/h1/gap en el Gold, esos guards pasan trivialmente:
 * estas pruebas no son de fidelidad, sólo necesitan un Gold válido presente.
 */
const GOLD_MINIMO = "<main><h1>Gold</h1></main>";

describe("Grade", () => {
  it("cualquier Guard que falle fuerza INACEPTABLE", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina("<div></div>") }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [checkGuard()] },
    );

    expect(resultado.grade).toBe("INACEPTABLE");
  });

  it("un Guard que pasa no hunde el Grade", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina("<componentBoton></componentBoton>"),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [checkGuard()] },
    );

    expect(resultado.grade).not.toBe("INACEPTABLE");
  });
});

describe("detalle por Check", () => {
  it("emite un DetalleCheck por cada Check con id, severidad, pasado/fallado y la aserción evaluada", () => {
    const checks: Check[] = [
      checkGuard({ id: "guard-uno" }),
      checkQuality("quality-uno", 1, "componentAviso"),
    ];
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina("<componentBoton><componentAviso>"),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks },
    );

    // La aserción viaja en la Ejecución (ticket 06): el informe cita el texto del
    // Check que falla sin volver a leer el Caso, que pudo cambiar desde entonces.
    expect(resultado.detalle).toContainEqual(
      expect.objectContaining({
        id: "guard-uno",
        severity: "guard",
        passed: true,
        assert: checks[0]!.assert,
      }),
    );
    expect(resultado.detalle).toContainEqual(
      expect.objectContaining({
        id: "quality-uno",
        severity: "quality",
        passed: true,
        assert: { kind: "macro_presente", macro: "componentAviso" },
      }),
    );
  });

  it("marca como fallado el Check cuya aserción no se cumple", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [checkQuality("q1", 1, "componentAviso")] },
    );

    expect(resultado.detalle).toContainEqual(
      expect.objectContaining({
        id: "q1",
        severity: "quality",
        passed: false,
        assert: { kind: "macro_presente", macro: "componentAviso" },
      }),
    );
  });
});

describe("Framework de checks", () => {
  it("el Framework de Caso-página incluye h1 único, skip-link y fieldset+legend", () => {
    const ids = frameworkDeChecks("caso-pagina").map((c) => c.id);
    expect(ids).toContain("un-solo-h1");
    expect(ids).toContain("skip-link");
    expect(ids).toContain("fieldset-con-legend");
  });

  it("el Framework de Caso-componente no exige skip-link ni un solo h1", () => {
    const ids = frameworkDeChecks("caso-componente").map((c) => c.id);
    expect(ids).not.toContain("skip-link");
    expect(ids).not.toContain("un-solo-h1");
  });

  it("todos los checks del Framework son Guards", () => {
    for (const tipo of ["caso-componente", "caso-pagina"] as const) {
      const severities = frameworkDeChecks(tipo).map((c) => c.severity);
      expect(severities.every((s) => s === "guard")).toBe(true);
    }
  });

  it("ambos Frameworks incluyen el guard de tokens del sistema", () => {
    for (const tipo of ["caso-componente", "caso-pagina"] as const) {
      const asserts = frameworkDeChecks(tipo).map((c) => c.assert.kind);
      expect(asserts).toContain("sin_utility_por_defecto");
    }
  });
});

describe("combinación Framework + checks propios del Caso", () => {
  it("un Guard del Framework del tipo hunde el Grade aunque el check propio pase", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": "<main><h1>Uno</h1><h1>Dos</h1></main>",
        }),
        transcript: transcript(),
      },
      { tipo: "caso-pagina", checks: [checkGuard()] },
    );

    expect(resultado.grade).toBe("INACEPTABLE");
    const ids = resultado.detalle.map((d) => d.id);
    expect(ids).toContain("un-solo-h1");
    expect(ids).toContain("un-guard");
  });

  it("los checks propios del Caso se combinan con el Framework del tipo", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript(),
      },
      { tipo: "caso-pagina", checks: [checkQuality("propio", 1, "componentFalta")] },
    );

    const ids = resultado.detalle.map((d) => d.id);
    expect(ids).toContain("propio");
    expect(ids).toContain("skip-link");
  });

  it("un Caso que repite un Check del Framework no lo gradúa dos veces", () => {
    // Retro de la sesión del ticket 12: `fieldset-grid-acciones` anclaba y
    // declaraba `labels-visibles`, un Check del Framework. En un `caso-pagina`
    // esto lo haría aparecer dos veces en el detalle y contarlo doble.
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript(),
      },
      { tipo: "caso-pagina", checks: [checkGuard({ id: "labels-visibles" })] },
    );

    const apariciones = resultado.detalle.filter((d) => d.id === "labels-visibles");
    expect(apariciones).toHaveLength(1);
  });
});

describe("Guards estructurales de página", () => {
  const conPagina = (html: string) =>
    grado(
      { artefactos: artefactos({ "index.html": html }), transcript: transcript() },
      { tipo: "caso-pagina", checks: [] },
    );

  it("un solo h1 pasa", () => {
    const resultado = conPagina(htmlValidoPagina());
    expect(resultado.detalle.find((d) => d.id === "un-solo-h1")?.passed).toBe(true);
  });

  it("dos h1 fallan", () => {
    const resultado = conPagina("<h1>Uno</h1><h1>Dos</h1>");
    expect(resultado.detalle.find((d) => d.id === "un-solo-h1")?.passed).toBe(false);
  });

  it("sin skip-link falla el guard de skip-link", () => {
    const resultado = conPagina("<main><h1>Uno</h1></main>");
    expect(resultado.detalle.find((d) => d.id === "skip-link")?.passed).toBe(false);
  });

  it("un fieldset sin legend falla el guard de fieldset+legend", () => {
    const resultado = conPagina("<main><h1>Uno</h1><fieldset><input></fieldset></main>");
    expect(
      resultado.detalle.find((d) => d.id === "fieldset-con-legend")?.passed,
    ).toBe(false);
  });

  it("un fieldset con legend pasa el guard de fieldset+legend", () => {
    const resultado = conPagina(
      "<main><h1>Uno</h1><fieldset><legend>Datos</legend></fieldset></main>",
    );
    expect(
      resultado.detalle.find((d) => d.id === "fieldset-con-legend")?.passed,
    ).toBe(true);
  });

  it("una página sin fieldsets no exige legend (ausencia aceptable)", () => {
    const resultado = conPagina(htmlValidoPagina());
    expect(
      resultado.detalle.find((d) => d.id === "fieldset-con-legend")?.passed,
    ).toBe(true);
  });
});

describe("Flujo observado vs Flujo canónico", () => {
  const checkFlujo = (): Check => ({
    id: "flujo-canonico",
    severity: "guard",
    weight: 0,
    assert: {
      kind: "flujo_canonico",
      pasos: ["preflight-check", "implement-component"],
    },
  });
  it("pasa cuando el Flujo observado contiene los pasos canónicos en orden", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript("preflight-check", "implement-component"),
      },
      { tipo: "caso-componente", checks: [checkFlujo()] },
    );

    expect(resultado.grade).not.toBe("INACEPTABLE");
  });

  it("detecta el paso saltado, pero no capa el Grade (ADR-0022)", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript("implement-component"),
      },
      { tipo: "caso-componente", checks: [checkFlujo()] },
    );

    // El Check sigue en rojo: mide el encadenado.
    expect(resultado.detalle.find((d) => d.id === "flujo-canonico")?.passed).toBe(false);
    // Pero el Grade mide la página, y la página no tiene nada malo.
    expect(resultado.grade).not.toBe("INACEPTABLE");
  });

  it("detecta el orden invertido, pero no capa el Grade (ADR-0022)", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina() }),
        transcript: transcript("implement-component", "preflight-check"),
      },
      { tipo: "caso-componente", checks: [checkFlujo()] },
    );

    expect(resultado.detalle.find((d) => d.id === "flujo-canonico")?.passed).toBe(false);
    expect(resultado.grade).not.toBe("INACEPTABLE");
  });

  describe("pasos con comodín, como el `implement-*` del Flujo canónico", () => {
    const checkComodin = (pasos: string[]): Check => ({
      id: "flujo-comodin",
      severity: "guard",
      weight: 0,
      assert: { kind: "flujo_canonico", pasos },
    });

    const conFlujo = (invocaciones: string[], pasos: string[]) =>
      grado(
        {
          artefactos: artefactos({ "index.html": htmlValidoPagina() }),
          transcript: transcript(...invocaciones),
        },
        { tipo: "caso-componente", checks: [checkComodin(pasos)] },
      ).detalle.find((d) => d.id === "flujo-comodin")?.passed;

    it("`implement-*` casa con cualquier skill de implementación", () => {
      expect(
        conFlujo(
          ["preflight-check", "implement-component", "design-match"],
          ["preflight-check", "implement-*", "design-match"],
        ),
      ).toBe(true);

      expect(
        conFlujo(
          ["preflight-check", "implement-pattern", "design-match"],
          ["preflight-check", "implement-*", "design-match"],
        ),
      ).toBe(true);
    });

    it("`implement-*` no casa con un paso que no empieza por implement-", () => {
      expect(
        conFlujo(
          ["preflight-check", "design-match"],
          ["preflight-check", "implement-*"],
        ),
      ).toBe(false);
    });

    it("el comodín no rompe el orden", () => {
      expect(
        conFlujo(
          ["implement-component", "preflight-check"],
          ["preflight-check", "implement-*"],
        ),
      ).toBe(false);
    });

    it("el Flujo canónico completo del glosario pasa con la variante de implementación", () => {
      const canonico = [
        "preflight-check",
        "component-recognizer",
        "choose-page-template",
        "implement-*",
        "design-match",
        "validate-accessibility",
      ];
      expect(
        conFlujo(
          [
            "preflight-check",
            "component-recognizer",
            "choose-page-template",
            "implement-component",
            "design-match",
            "validate-accessibility",
          ],
          canonico,
        ),
      ).toBe(true);
    });

    it("el Flujo canónico completo falla si falta validate-accessibility", () => {
      const canonico = [
        "preflight-check",
        "component-recognizer",
        "choose-page-template",
        "implement-*",
        "design-match",
        "validate-accessibility",
      ];
      expect(
        conFlujo(
          [
            "preflight-check",
            "component-recognizer",
            "choose-page-template",
            "implement-component",
            "design-match",
          ],
          canonico,
        ),
      ).toBe(false);
    });
  });
});

describe("Quality", () => {
  const conTodoPresente = artefactos({
    "index.html": htmlValidoPagina(
      "<componentBoton><componentAviso><componentTabla>",
    ),
  });
  const soloUno = artefactos({
    "index.html": htmlValidoPagina("<componentBoton>"),
  });
  const sinNada = artefactos({ "index.html": htmlValidoPagina() });

  const tresQuality = [
    checkQuality("q1", 1, "componentBoton"),
    checkQuality("q2", 1, "componentAviso"),
    checkQuality("q3", 1, "componentTabla"),
  ];

  const gradear = (arts: Artefactos, checks: Check[]) =>
    grado(
      { artefactos: arts, transcript: transcript() },
      { tipo: "caso-componente", checks },
    );

  it("todos los Quality presentes da EXCELENTE", () => {
    expect(gradear(conTodoPresente, tresQuality).grade).toBe("EXCELENTE");
  });

  it("dos tercios del peso da BUENO", () => {
    const dosPresentes = artefactos({
      "index.html": htmlValidoPagina("<componentBoton><componentAviso>"),
    });
    expect(gradear(dosPresentes, tresQuality).grade).toBe("BUENO");
  });

  it("un tercio del peso da ACEPTABLE", () => {
    expect(gradear(soloUno, tresQuality).grade).toBe("ACEPTABLE");
  });

  it("sin ningún Quality presente da ACEPTABLE (no INACEPTABLE)", () => {
    expect(gradear(sinNada, tresQuality).grade).toBe("ACEPTABLE");
  });

  it("el peso pesa: cubrir el check de peso alto da BUENO donde el peso bajo daría ACEPTABLE", () => {
    const conPesoAlto = [
      checkQuality("q1", 3, "componentBoton"),
      checkQuality("q2", 1, "componentAviso"),
    ];
    expect(gradear(soloUno, conPesoAlto).grade).toBe("BUENO");
  });
});

describe("tipos de Caso", () => {
  it("el TipoCaso usa el vocabulario del glosario", () => {
    const tipos: TipoCaso[] = ["caso-componente", "caso-pagina"];
    expect(tipos).toEqual(["caso-componente", "caso-pagina"]);
  });
});

describe("gradoDeEvidencia contra el checks.json de un Caso", () => {
  const checksJson = JSON.stringify({
    checks: [
      {
        id: "usa-macro-boton",
        severity: "guard",
        weight: 0,
        assert: { kind: "macro_presente", macro: "componentBoton" },
      },
    ],
  });

  it("consume el checks.json crudo del Caso y combina con el Framework del tipo", () => {
    const resultado = gradoDeEvidencia(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina("<componentBoton></componentBoton>"),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-pagina", checksJson, gold: GOLD_MINIMO },
    );

    const ids = resultado.detalle.map((d) => d.id);
    expect(ids).toContain("usa-macro-boton");
    expect(ids).toContain("skip-link");
    expect(resultado.grade).not.toBe("INACEPTABLE");
  });

  it("propaga el error claro cuando el checks.json es inválido", () => {
    expect(() =>
      gradoDeEvidencia(
        { artefactos: artefactos({}), transcript: transcript() },
        { tipo: "caso-componente", checksJson: '{ "checks": [{ "id": "x" }] }' },
      ),
    ).toThrow(/severity/i);
  });
});

describe("Checks que consultan la librería de tokens DESY", () => {
  const conHtml = (html: string) => artefactos({ "index.html": htmlValidoPagina(html) });

  const checkToken = (kind: Check["assert"]["kind"], extra: Record<string, unknown> = {}): Check => ({
    id: `token-${kind}`,
    severity: "guard",
    weight: 0,
    assert: { kind, ...extra } as Check["assert"],
  });

  it("sin_utility_por_defecto falla si el HTML usa la escala numérica de Tailwind", () => {
    const resultado = grado(
      { artefactos: conHtml('<button class="p-4 gap-3">Enviar</button>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("sin_utility_por_defecto")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-sin_utility_por_defecto")?.passed).toBe(false);
  });

  it("sin_utility_por_defecto pasa si el HTML usa tokens del sistema", () => {
    const resultado = grado(
      { artefactos: conHtml('<button class="p-base gap-lg bg-primary-base">Enviar</button>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("sin_utility_por_defecto")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-sin_utility_por_defecto")?.passed).toBe(true);
  });

  it("sin_utility_por_defecto falla con valores arbitrarios entre corchetes", () => {
    const resultado = grado(
      { artefactos: conHtml('<div class="w-[205px] gap-[21px]"></div>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("sin_utility_por_defecto")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-sin_utility_por_defecto")?.passed).toBe(false);
  });

  it("espaciado_del_sistema falla si hay espaciado fuera de la escala canónica", () => {
    const resultado = grado(
      { artefactos: conHtml('<div class="mt-huge"></div>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("espaciado_del_sistema")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-espaciado_del_sistema")?.passed).toBe(false);
  });

  it("espaciado_del_sistema pasa con los tokens canónicos", () => {
    const resultado = grado(
      { artefactos: conHtml('<div class="mt-base mb-lg"></div>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("espaciado_del_sistema")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-espaciado_del_sistema")?.passed).toBe(true);
  });

  it("usa_clase_tipografica comprueba la presencia de la clase declarada", () => {
    const presente = grado(
      { artefactos: conHtml('<h1 class="c-h1">Título</h1>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("usa_clase_tipografica", { clase: "c-h1" })] },
    );
    const ausente = grado(
      { artefactos: conHtml('<h1 class="text-3xl">Título</h1>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("usa_clase_tipografica", { clase: "c-h1" })] },
    );

    expect(presente.detalle.find((d) => d.id === "token-usa_clase_tipografica")?.passed).toBe(true);
    expect(ausente.detalle.find((d) => d.id === "token-usa_clase_tipografica")?.passed).toBe(false);
  });

  it("sin_utility_por_defecto falla con colores de la paleta Tailwind por defecto", () => {
    const resultado = grado(
      { artefactos: conHtml('<p class="text-blue-700 bg-gray-100">Hola</p>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("sin_utility_por_defecto")] },
    );

    expect(resultado.detalle.find((d) => d.id === "token-sin_utility_por_defecto")?.passed).toBe(false);
  });

  it("color_del_sistema pasa con familias del sistema y falla con las de Tailwind", () => {
    const ok = grado(
      { artefactos: conHtml('<div class="bg-primary-base text-alert-base"></div>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("color_del_sistema")] },
    );
    const mal = grado(
      { artefactos: conHtml('<div class="bg-blue-600"></div>'), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkToken("color_del_sistema")] },
    );

    expect(ok.detalle.find((d) => d.id === "token-color_del_sistema")?.passed).toBe(true);
    expect(mal.detalle.find((d) => d.id === "token-color_del_sistema")?.passed).toBe(false);
  });
});

describe("estructura_grid (hecho estructural de la rejilla)", () => {
  const conHtml = (html: string) => artefactos({ "index.html": htmlValidoPagina(html) });

  const checkGrid = (columnas: number): Check => ({
    id: "estructura-grid",
    severity: "guard",
    weight: 0,
    assert: { kind: "estructura_grid", columnas },
  });

  const pasa = (html: string, columnas: number) =>
    grado(
      { artefactos: conHtml(html), transcript: transcript() },
      { tipo: "caso-componente", checks: [checkGrid(columnas)] },
    ).detalle.find((d) => d.id === "estructura-grid")?.passed;

  it("pasa con una rejilla responsive de N columnas", () => {
    expect(
      pasa('<div class="grid lg:grid-cols-4 gap-base"></div>', 4),
    ).toBe(true);
  });

  it("falla si la rejilla no es responsive (columnas fijas en mobile)", () => {
    expect(pasa('<div class="grid grid-cols-4 gap-base"></div>', 4)).toBe(false);
  });

  it("falla si el número de columnas no es el esperado", () => {
    expect(pasa('<div class="grid lg:grid-cols-2 gap-base"></div>', 4)).toBe(false);
  });

  it("falla si no hay ninguna rejilla", () => {
    expect(pasa('<div class="flex gap-base"></div>', 4)).toBe(false);
  });

  it("el hecho se mira en un elemento que es rejilla, no en un `lg:grid-cols-4` suelto", () => {
    // Un `lg:grid-cols-4` en un div que no es `grid` no es una rejilla: el hecho
    // se contrasta sobre el mismo elemento (como la fidelidad estructural).
    expect(
      pasa('<div class="lg:grid-cols-4 gap-base"></div><div class="grid"></div>', 4),
    ).toBe(false);
  });
});

describe("Contrato de macro: variante y props", () => {
  const conHtml = (html: string) => artefactos({ "index.html": htmlValidoPagina(html) });

  const checkVariante = (macro: string, clase: string): Check => ({
    id: "usa-variante-primaria",
    severity: "guard",
    weight: 0,
    assert: { kind: "macro_con_clase", macro, clase },
  });

  const checkProps = (macro: string): Check => ({
    id: "sin-props-inventados",
    severity: "guard",
    weight: 0,
    assert: { kind: "sin_props_inventados", macro },
  });

  const detalle = (arts: Artefactos, check: Check) =>
    grado({ artefactos: arts, transcript: transcript() }, {
      tipo: "caso-componente",
      checks: [check],
    }).detalle.find((d) => d.id === check.id)?.passed;

  it("macro_con_clase pasa cuando el macro lleva la clase declarada en classes", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "text": "Enviar", "classes": "c-button--primary" }) }}'),
      checkVariante("componentButton", "c-button--primary"),
    );
    expect(passed).toBe(true);
  });

  it("macro_con_clase falla cuando el macro no lleva la clase (variante ausente)", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "text": "Enviar", "classes": "c-button--secondary" }) }}'),
      checkVariante("componentButton", "c-button--primary"),
    );
    expect(passed).toBe(false);
  });

  it("macro_con_clase falla cuando no hay ninguna llamada al macro", () => {
    const passed = detalle(
      conHtml('<button class="c-button--primary">Enviar</button>'),
      checkVariante("componentButton", "c-button--primary"),
    );
    expect(passed).toBe(false);
  });

  it("macro_con_clase reconoce la clase entre varias separadas por espacio", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "classes": "c-button--primary mt-base" }) }}'),
      checkVariante("componentButton", "c-button--primary"),
    );
    expect(passed).toBe(true);
  });

  it("macro_con_clase no confunde una clase que sólo contiene el nombre buscado", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "classes": "c-button--primary-dark" }) }}'),
      checkVariante("componentButton", "c-button--primary"),
    );
    expect(passed).toBe(false);
  });

  describe("un macro comentado no es una llamada", () => {
    // Nace de la fase 1 del bucle: el ejemplo del starter trae `componentButton`
    // con `c-button--lg` dentro de `{# … #}`, y `tamano-base-no-grande` se ponía
    // rojo sobre una línea que no se renderiza. Lo comentado es material que
    // nadie ve; para el contrato del macro es como si no estuviera.
    const COMENTADO = [
      '{# ejemplo del starter:',
      '{{ componentButton({ "text": "Botón de desy-html", "classes": "c-button--primary c-button--lg" }) }}',
      '#}',
      '{{ componentButton({ "text": "Enviar", "classes": "c-button--primary" }) }}',
    ].join("\n");

    it("macro_sin_clase no ve la clase grande en una llamada comentada", () => {
      const check: Check = {
        id: "tamano-base-no-grande",
        severity: "quality",
        weight: 0,
        assert: { kind: "macro_sin_clase", macro: "componentButton", clase: "c-button--lg" },
      };

      expect(detalle(conHtml(COMENTADO), check)).toBe(true);
    });

    it("macro_con_clase no acredita la variante por una llamada comentada", () => {
      const soloComentado = [
        '{# {{ componentButton({ "classes": "c-button--primary" }) }} #}',
        '{{ componentButton({ "envuelto": { "classes": "c-button--primary" } }) }}',
      ].join("\n");

      expect(detalle(conHtml(soloComentado), checkVariante("componentButton", "c-button--primary"))).toBe(
        false,
      );
    });

    it("sin_props_inventados no acusa una prop inventada que está comentada", () => {
      const conPropInventadaComentada = [
        '{# {{ componentButton({ "variante": "primary" }) }} #}',
        '{{ componentButton({ "text": "Enviar" }) }}',
      ].join("\n");

      expect(detalle(conHtml(conPropInventadaComentada), checkProps("componentButton"))).toBe(true);
    });
  });

  it("sin_props_inventados pasa cuando todas las props están en el catálogo", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "text": "Enviar", "classes": "c-button--primary", "type": "submit" }) }}'),
      checkProps("componentButton"),
    );
    expect(passed).toBe(true);
  });

  it("sin_props_inventados falla cuando el macro usa una prop inventada", () => {
    const passed = detalle(
      conHtml('{{ componentButton({ "text": "Enviar", "variante": "primary" }) }}'),
      checkProps("componentButton"),
    );
    expect(passed).toBe(false);
  });

  it("sin_props_inventados ignora las claves anidadas, sólo mira el nivel superior", () => {
    const passed = detalle(
      conHtml(
        '{{ componentCheckboxes({ "id": "x", "items": [{ "name": "a", "value": "si" }] }) }}',
      ),
      checkProps("componentCheckboxes"),
    );
    expect(passed).toBe(true);
  });

  it("sin_props_inventados ve las claves aunque otra prop sea una expresión", () => {
    // Antes, una expresión hacía que el objeto entero no parseara y el guard
    // pasaba en vacío: una prop inventada se colaba.
    expect(
      detalle(
        conHtml(
          '{{ componentPagination({ "hasSelect": true, "hasPrevious": paginaActual > 1 }) }}',
        ),
        checkProps("componentPagination"),
      ),
    ).toBe(true);
    expect(
      detalle(
        conHtml(
          '{{ componentPagination({ "hasSelect": true, "hasPrevious": paginaActual > 1, "inventada": true }) }}',
        ),
        checkProps("componentPagination"),
      ),
    ).toBe(false);
  });

  it("sin_props_inventados pasa cuando no hay llamadas al macro (nada que objetar)", () => {
    const passed = detalle(
      conHtml('<div class="p-base">Sin macro</div>'),
      checkProps("componentButton"),
    );
    expect(passed).toBe(true);
  });

  it("sin_props_inventados falla si el macro no existe en el catálogo", () => {
    const passed = detalle(
      conHtml('{{ componentInventado({ "text": "x" }) }}'),
      checkProps("componentInventado"),
    );
    expect(passed).toBe(false);
  });

  describe("macro_sin_clase (el tamaño base se expresa por ausencia de clase)", () => {
    const checkSinClase = (macro: string, clase: string): Check => ({
      id: "tamano-base",
      severity: "quality",
      weight: 1,
      assert: { kind: "macro_sin_clase", macro, clase },
    });

    it("pasa cuando el macro no lleva la clase prohibida", () => {
      const passed = detalle(
        conHtml('{{ componentButton({ "text": "Enviar", "classes": "c-button--primary" }) }}'),
        checkSinClase("componentButton", "c-button--sm"),
      );
      expect(passed).toBe(true);
    });

    it("falla cuando el macro lleva la clase prohibida", () => {
      const passed = detalle(
        conHtml('{{ componentButton({ "text": "Enviar", "classes": "c-button--primary c-button--sm" }) }}'),
        checkSinClase("componentButton", "c-button--sm"),
      );
      expect(passed).toBe(false);
    });

    it("falla cuando el macro lleva la clase prohibida de tamaño grande", () => {
      const passed = detalle(
        conHtml('{{ componentButton({ "classes": "c-button--lg" }) }}'),
        checkSinClase("componentButton", "c-button--lg"),
      );
      expect(passed).toBe(false);
    });

    it("no confunde una clase que sólo contiene el nombre prohibido", () => {
      const passed = detalle(
        conHtml('{{ componentButton({ "classes": "c-button--sm-dark" }) }}'),
        checkSinClase("componentButton", "c-button--sm"),
      );
      expect(passed).toBe(true);
    });

    it("pasa cuando no hay ninguna llamada al macro", () => {
      const passed = detalle(
        conHtml('<div class="p-base">Sin macro</div>'),
        checkSinClase("componentButton", "c-button--sm"),
      );
      expect(passed).toBe(true);
    });
  });

  describe("macro_con_prop (una prop concreta de la llamada)", () => {
    const checkProp = (
      macro: string,
      prop: string,
      esperado: { contiene?: string; valor?: string; distintoDe?: string },
    ): Check => ({
      id: "prop-concreta",
      severity: "guard",
      weight: 0,
      assert: { kind: "macro_con_prop", macro, prop, ...esperado },
    });

    it("pasa cuando el objeto anidado contiene la clase buscada", () => {
      const passed = detalle(
        conHtml(
          '{{ componentTableAdvanced({ "wrapper": { "classes": "max-w-full overflow-x-auto" } }) }}',
        ),
        checkProp("componentTableAdvanced", "wrapper", { contiene: "overflow-x-auto" }),
      );
      expect(passed).toBe(true);
    });

    it("falla cuando el objeto anidado no contiene la clase buscada", () => {
      const passed = detalle(
        conHtml('{{ componentTableAdvanced({ "wrapper": { "classes": "max-w-full" } }) }}'),
        checkProp("componentTableAdvanced", "wrapper", { contiene: "overflow-x-auto" }),
      );
      expect(passed).toBe(false);
    });

    it("falla cuando la prop no está en la llamada", () => {
      const passed = detalle(
        conHtml('{{ componentTableAdvanced({ "caption": "Expedientes" }) }}'),
        checkProp("componentTableAdvanced", "wrapper", { contiene: "overflow-x-auto" }),
      );
      expect(passed).toBe(false);
    });

    it("distingue el booleano false del true (no basta con que la prop exista)", () => {
      const check = checkProp("componentPagination", "hasPrevious", { valor: "false" });
      expect(
        detalle(conHtml('{{ componentPagination({ "hasPrevious": false }) }}'), check),
      ).toBe(true);
      expect(
        detalle(conHtml('{{ componentPagination({ "hasPrevious": true }) }}'), check),
      ).toBe(false);
    });

    it("busca dentro de un array anidado serializado (hasFilter en head)", () => {
      const passed = detalle(
        conHtml(
          '{{ componentTableAdvanced({ "head": [{ "text": "Asunto", "hasFilter": true }] }) }}',
        ),
        checkProp("componentTableAdvanced", "head", { contiene: '"hasFilter":true' }),
      );
      expect(passed).toBe(true);
    });

    it("no acredita la prop por una llamada comentada", () => {
      const pasado = detalle(
        conHtml(
          [
            '{# {{ componentPagination({ "hasPrevious": false }) }} #}',
            '{{ componentPagination({ "hasPrevious": true }) }}',
          ].join("\n"),
        ),
        checkProp("componentPagination", "hasPrevious", { valor: "false" }),
      );
      expect(pasado).toBe(false);
    });

    it("distintoDe rechaza el literal prohibido y acepta una expresión", () => {
      const check = checkProp("componentPagination", "hasPrevious", { distintoDe: "true" });
      expect(
        detalle(conHtml('{{ componentPagination({ "hasPrevious": false }) }}'), check),
      ).toBe(true);
      expect(
        detalle(conHtml('{{ componentPagination({ "hasPrevious": true }) }}'), check),
      ).toBe(false);
      expect(
        detalle(
          conHtml('{{ componentPagination({ "hasPrevious": paginaActual > 1 }) }}'),
          check,
        ),
      ).toBe(true);
    });

    it("una expresión en una prop no oculta las demás props de la llamada", () => {
      const html = [
        "{{ componentPagination({",
        '  "hasSelect": true,',
        '  "previousText": "Anterior",',
        '  "hasPrevious": paginaActual > 1',
        "}) }}",
      ].join("\n");
      expect(
        detalle(conHtml(html), checkProp("componentPagination", "hasSelect", { valor: "true" })),
      ).toBe(true);
      expect(
        detalle(
          conHtml(html),
          checkProp("componentPagination", "previousText", { valor: "Anterior" }),
        ),
      ).toBe(true);
      expect(
        detalle(
          conHtml(html),
          checkProp("componentPagination", "hasPrevious", { distintoDe: "true" }),
        ),
      ).toBe(true);
    });

    it("una prop ausente sigue fallando aunque otra tenga una expresión", () => {
      const html =
        '{{ componentPagination({ "hasSelect": true, "hasPrevious": paginaActual > 1 }) }}';
      expect(
        detalle(conHtml(html), checkProp("componentPagination", "nextText", { valor: "Siguiente" })),
      ).toBe(false);
    });
  });
});

/**
 * Hallazgo `HALLAZGO-tokens-fichero-de-ejemplo.md`: el guard de tokens leía las
 * clases dentro de los **comentarios Nunjucks** `{# … #}`, así que el SUT que
 * editaba el fichero de ejemplo del starter (que trae un componente comentado
 * con `p-2`, `border-gray-200`…) suspendía una entrega correcta.
 */
describe("el Guard de tokens ignora el material comentado", () => {
  const evidencia = (html: string): { artefactos: Artefactos; transcript: Transcript } => ({
    artefactos: { files: { "index.html": html } },
    transcript: { invocaciones: [] },
  });

  const passedTokens = (html: string): boolean | undefined =>
    grado(evidencia(html), { tipo: "caso-componente", checks: [] }).detalle.find(
      (d) => d.id === "tokens-del-sistema",
    )?.passed;

  it("una utility prohibida dentro de un comentario Nunjucks no cuenta", () => {
    expect(passedTokens('<div class="p-base">ok</div>\n{# <div class="p-2">ejemplo</div> #}')).toBe(
      true,
    );
  });

  it("una utility prohibida fuera del comentario sigue contando", () => {
    expect(passedTokens('<div class="p-2">mal</div>')).toBe(false);
  });

  it("un comentario de varias líneas tampoco cuenta", () => {
    const html = [
      '<div class="p-base">ok</div>',
      "{#",
      '  {% call componentTest({ "caller": "<div class=\\" p-2 border-gray-200 \\"></div>" }) %}',
      "  {% endcall %}",
      "#}",
    ].join("\n");

    expect(passedTokens(html)).toBe(true);
  });
});

/**
 * Ticket 22. Con `artefactos: {}` el evaluador mira una cadena vacía, y
 * `sin_utility_por_defecto` la daba por buena: un Caso que no entregó ni un
 * fichero salía con «Guards 1/2» en el Scorecard. Nada aprueba lo que no está.
 */
describe("no hay artefacto: ningún Check puede aprobar (ticket 22)", () => {
  it("todos los Checks fallan cuando el SUT no entregó ningún fichero", () => {
    const resultado = grado(
      { artefactos: artefactos({}), transcript: transcript("preflight-check") },
      {
        tipo: "caso-componente",
        checks: [
          {
            id: "tokens-del-sistema",
            severity: "guard",
            weight: 0,
            assert: { kind: "sin_utility_por_defecto" },
          },
          checkQuality("usa-macro", 1, "componentBoton"),
        ],
      },
    );

    expect(resultado.detalle.every((d) => !d.passed)).toBe(true);
    expect(resultado.grade).toBe("INACEPTABLE");
  });

  it("control: con un artefacto, el mismo guard vuelve a poder pasar", () => {
    const resultado = grado(
      {
        artefactos: artefactos({ "index.html": htmlValidoPagina("<componentBoton></componentBoton>") }),
        transcript: transcript(),
      },
      {
        tipo: "caso-componente",
        checks: [
          {
            id: "tokens-del-sistema",
            severity: "guard",
            weight: 0,
            assert: { kind: "sin_utility_por_defecto" },
          },
        ],
      },
    );
    expect(resultado.detalle[0]!.passed).toBe(true);
  });
});

describe("no_contiene_texto", () => {
  const check = checkGuard({
    id: "sin-full",
    assert: { kind: "no_contiene_texto", texto: "c-link--full" },
  });

  it("pasa si el texto no aparece", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina('<a class="c-link">Título</a>'),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "sin-full")?.passed).toBe(true);
  });

  it("falla si el texto aparece", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina('<a class="c-link c-link--full">Título</a>'),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "sin-full")?.passed).toBe(false);
  });
});

describe("los hechos estructurales miran el código, no la prosa", () => {
  const macro = checkGuard({
    id: "usa-macro",
    assert: { kind: "macro_presente", macro: "componentCard" },
  });

  it("macro_presente no cuenta un README que nombra el macro", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "README.md": "Esta card usa `componentCard({...})`.",
          "src/card.njk": "<article>card escrita a mano</article>",
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [macro] },
    );

    expect(resultado.detalle.find((d) => d.id === "usa-macro")?.passed).toBe(false);
  });

  it("macro_presente no confunde componentCardTramite con componentCard", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "src/card.njk": "{{ componentCardTramite({ title: 'x' }) }}",
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [macro] },
    );

    expect(resultado.detalle.find((d) => d.id === "usa-macro")?.passed).toBe(false);
  });

  it("macro_presente cuenta la llamada real en el código", () => {
    const resultado = grado(
      {
        artefactos: artefactos({
          "src/card.njk": "{{ componentCard({ title: 'x' }) }}",
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [macro] },
    );

    expect(resultado.detalle.find((d) => d.id === "usa-macro")?.passed).toBe(true);
  });

  it("no_contiene_texto ignora la prosa que dice que no se usa", () => {
    const check = checkGuard({
      id: "sin-full",
      assert: { kind: "no_contiene_texto", texto: "c-link--full" },
    });
    const resultado = grado(
      {
        artefactos: artefactos({
          "README.md": "La card no lleva `c-link--full`.",
          "src/card.njk": '<a class="c-link">Título</a>',
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "sin-full")?.passed).toBe(true);
  });

  it("contiene_texto no aprueba por una mención en el README", () => {
    const check = checkGuard({
      id: "icono-36",
      assert: { kind: "contiene_texto", texto: "lg:w-9" },
    });
    const resultado = grado(
      {
        artefactos: artefactos({
          "README.md": "El icono mide `lg:w-9`.",
          "src/card.njk": '<svg class="w-6 h-6"></svg>',
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "icono-36")?.passed).toBe(false);
  });
});

describe("los textos ignoran los comentarios de código", () => {
  it("no_contiene_texto no falla por un comentario que dice que no se usa", () => {
    const check = checkGuard({
      id: "sin-full",
      assert: { kind: "no_contiene_texto", texto: "c-link--full" },
    });
    const resultado = grado(
      {
        artefactos: artefactos({
          "src/card.njk": [
            "{# La card no usa c-link--full ni hover:bg-neutral-light. #}",
            '<a class="c-link">Título</a>',
          ].join("\n"),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "sin-full")?.passed).toBe(true);
  });

  it("no_contiene_texto no falla por un comentario HTML", () => {
    const check = checkGuard({
      id: "sin-full",
      assert: { kind: "no_contiene_texto", texto: "c-link--full" },
    });
    const resultado = grado(
      {
        artefactos: artefactos({
          "index.html": htmlValidoPagina(
            '<!-- la card no lleva c-link--full --><a class="c-link">Título</a>',
          ),
        }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    );

    expect(resultado.detalle.find((d) => d.id === "sin-full")?.passed).toBe(true);
  });
});

describe("contiene_alguno", () => {
  const check = checkGuard({
    id: "contexto",
    assert: {
      kind: "contiene_alguno",
      textos: ["aria-labelledby", "aria-describedby"],
    },
  });

  const evaluar = (html: string) =>
    grado(
      {
        artefactos: artefactos({ "src/card.njk": html }),
        transcript: transcript(),
      },
      { tipo: "caso-componente", checks: [check] },
    ).detalle.find((d) => d.id === "contexto")?.passed;

  it("pasa con el primero", () => {
    expect(evaluar('<a aria-labelledby="b t">Ver más</a>')).toBe(true);
  });

  it("pasa con el segundo", () => {
    expect(evaluar('<a aria-describedby="t">Ver más</a>')).toBe(true);
  });

  it("falla si no está ninguno", () => {
    expect(evaluar('<a href="#">Ver más</a>')).toBe(false);
  });

  it("no cuenta un comentario que nombra el atributo", () => {
    expect(evaluar("{# usa aria-labelledby #}<a href='#'>Ver más</a>")).toBe(false);
  });

  it("en prosa ignora mayúsculas, tildes y decoración markdown", () => {
    const checkProsa = checkGuard({
      id: "contexto",
      assert: {
        kind: "contiene_alguno",
        textos: ["no es aun un proyecto DESY", "no hay package.json"],
      },
    });
    const evaluarProsa = (salida: string) =>
      grado(
        {
          artefactos: artefactos({ "salida.md": salida }),
          transcript: transcript(),
        },
        { tipo: "caso-decision", checks: [checkProsa] },
      ).detalle.find((d) => d.id === "contexto")?.passed;
    expect(evaluarProsa("El directorio **no es aún un proyecto DESY**.")).toBe(true);
    expect(evaluarProsa("No hay `package.json` ni `node_modules/`.")).toBe(true);
    expect(evaluarProsa("El proyecto está listo.")).toBe(false);
  });
});
