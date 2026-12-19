import { describe, expect, it } from "vitest";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import type { ResultadoPlan } from "../src/plan.js";
import type { Pin } from "../src/pin.js";
import { agregarScorecard, esHallazgoDeTrigger, renderScorecard } from "../src/scorecard.js";

const pin: Pin = {
  ref: "main",
  commit: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
  fecha: "2026-10-20",
  repo: "https://github.com/minilama2222/desy-skills",
};

/** Una Ejecución de ejemplo; sólo importan los campos que agrega el scorecard. */
const ejecucion = (over: Partial<ResultadoEjecucion> = {}): ResultadoEjecucion => ({
  skill: "implement-component",
  caso: "boton-primario",
  tipo: "caso-componente",
  pin: pin.commit,
  fecha: pin.fecha,
  grade: "EXCELENTE",
  detalle: [],
  flujoObservado: ["preflight-check", "implement-component"],
  artefactos: { "src/boton.html": "{{ componentButton() }}" },
  entrega: "con-artefacto",
  flujoAlcanzoSkill: true,
  exitCode: 0,
  ultimoPasoDelFlujo: "implement-component",
  arbolHash: "hash-de-fixture",
  salida: { stdout: "", stderr: "" },
  ...over,
});

describe("agregarScorecard: veredicto de un Caso (ADR-0007)", () => {
  it("un Caso PASA si al menos una de las Ejecuciones que alcanzaron el skill es correcta", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ grade: "INACEPTABLE" }),
        ejecucion({ grade: "EXCELENTE" }),
        ejecucion({ grade: "INACEPTABLE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("PASA");
    expect(caso.correctas).toBe(1);
    expect(caso.alcanzaronSkill).toBe(3);
  });

  it("un Caso SUSPENDE si ninguna de las que alcanzaron el skill es correcta", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ grade: "INACEPTABLE" }),
        ejecucion({ grade: "ACEPTABLE" }),
        ejecucion({ grade: "INACEPTABLE" }),
      ],
      pin,
    );

    expect(reporte.skills[0]!.casos[0]!.veredicto).toBe("SUSPENDE");
  });

  it("un Caso es INDETERMINADO si ninguna Ejecución alcanzó el skill (no es suspenso)", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ flujoAlcanzoSkill: false, grade: "INACEPTABLE" }),
        ejecucion({ flujoAlcanzoSkill: false, grade: "INACEPTABLE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("INDETERMINADO");
    expect(caso.alcanzaronSkill).toBe(0);
  });

  it("descarta las Ejecuciones que no alcanzaron el skill al decidir el veredicto", () => {
    // La #1 ni arrancó el skill: no evalúa el skill, así que no puede hundir el
    // Caso. Es exactamente la distinción del ticket 15 / ADR-0007.
    const reporte = agregarScorecard(
      [
        ejecucion({ flujoAlcanzoSkill: false, grade: "INACEPTABLE" }),
        ejecucion({ flujoAlcanzoSkill: true, grade: "EXCELENTE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("PASA");
    expect(caso.intentos).toBe(2);
    expect(caso.alcanzaronSkill).toBe(1);
  });
});

describe("agregarScorecard: separa «no entregó» de «entregó mal»", () => {
  it("cuenta las Ejecuciones sin artefacto aparte de las que entregaron mal", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ flujoAlcanzoSkill: true, entrega: "sin-artefacto", grade: "INACEPTABLE" }),
        ejecucion({ flujoAlcanzoSkill: true, entrega: "con-artefacto", grade: "INACEPTABLE" }),
        ejecucion({ flujoAlcanzoSkill: true, entrega: "con-artefacto", grade: "EXCELENTE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.sinArtefacto).toBe(1);
    expect(caso.entregoMal).toBe(1);
    expect(caso.correctas).toBe(1);
  });

  it("las tres cuentas se miden sobre el denominador limpio (solo las que alcanzaron el skill)", () => {
    // Mismo principio que el veredicto (ADR-0007): una Ejecución que no alcanzó
    // el skill no evalúa el skill, así que no puede engordar ni «correctas» ni
    // «entregó mal» — re-mezclar los dos ejes del ticket 15 es justo el bug.
    const reporte = agregarScorecard(
      [
        ejecucion({ flujoAlcanzoSkill: false, entrega: "con-artefacto", grade: "EXCELENTE" }),
        ejecucion({ flujoAlcanzoSkill: true, entrega: "con-artefacto", grade: "EXCELENTE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.correctas).toBe(1);
    expect(caso.entregoMal).toBe(0);
    expect(caso.sinArtefacto).toBe(0);
  });

  it("con el Caso INDETERMINADO, las cuentas salen a cero (no se contradicen)", () => {
    // Antes, «correctas» contaba todas las EXCELENTE aunque ninguna alcanzara el
    // skill, así que un INDETERMINADO podía salir con Correctas > 0.
    const reporte = agregarScorecard(
      [ejecucion({ flujoAlcanzoSkill: false, entrega: "con-artefacto", grade: "EXCELENTE" })],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("INDETERMINADO");
    expect(caso.correctas).toBe(0);
    expect(caso.entregoMal).toBe(0);
  });

  it("«correctas» exige Artefacto: una EXCELENTE sin entregar no es una entrega correcta", () => {
    // Frontera: un sin-artefacto con Grade EXCELENTE (posible con un Caso cuyos
    // guards pasen en vacío) no es «entregó bien», es «no entregó». Si contara
    // en «correctas» se contaría dos veces y daría PASA a algo que no entregó.
    const reporte = agregarScorecard(
      [ejecucion({ flujoAlcanzoSkill: true, entrega: "sin-artefacto", grade: "EXCELENTE" })],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.correctas).toBe(0);
    expect(caso.sinArtefacto).toBe(1);
    expect(caso.correctas + caso.entregoMal + caso.sinArtefacto).toBe(caso.alcanzaronSkill);
  });

  it("las tres cuentas suman el denominador limpio en cualquier mezcla", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ flujoAlcanzoSkill: true, entrega: "con-artefacto", grade: "EXCELENTE" }),
        ejecucion({ flujoAlcanzoSkill: true, entrega: "con-artefacto", grade: "BUENO" }),
        ejecucion({ flujoAlcanzoSkill: true, entrega: "sin-artefacto", grade: "INACEPTABLE" }),
        ejecucion({ flujoAlcanzoSkill: false, entrega: "con-artefacto", grade: "EXCELENTE" }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.correctas + caso.entregoMal + caso.sinArtefacto).toBe(caso.alcanzaronSkill);
    expect(caso.alcanzaronSkill).toBe(3);
  });
});

describe("agregarScorecard: el encadenado va aparte del Grade (ADR-0022)", () => {
  const checkFlujo = (passed: boolean) => ({
    id: "encadenado-canonico",
    severity: "guard" as const,
    passed,
    assert: { kind: "flujo_canonico" as const, pasos: ["preflight-check", "implement-*"] },
  });

  it("cuenta sobre las entregas con artefacto, no sobre los intentos", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ detalle: [checkFlujo(true)] }),
        ejecucion({ detalle: [checkFlujo(false)] }),
        // Una que no entregó no es un cierre roto: no entra en el eje.
        ejecucion({ entrega: "sin-artefacto", detalle: [checkFlujo(false)] }),
      ],
      pin,
    );

    expect(reporte.skills[0]!.casos[0]!.encadenado).toEqual({ ok: 1, total: 2 });
  });

  it("un Caso sin guard de Flujo deja el eje en cero", () => {
    const reporte = agregarScorecard([ejecucion()], pin);

    expect(reporte.skills[0]!.casos[0]!.encadenado).toEqual({ ok: 0, total: 0 });
  });
});

describe("agregarScorecard: el plan es un eje aparte (issue 45, ADR-0023)", () => {
  const plan = (over: Partial<ResultadoPlan> = {}): ResultadoPlan => ({
    pasos: [],
    ok: 5,
    total: 5,
    desviaciones: 0,
    completo: true,
    aceptable: true,
    listo: true,
    sinPlan: false,
    ...over,
  });

  it("cuenta las entregas con plan y separa las anteriores al issue 45", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ plan: plan() }),
        ejecucion({ plan: plan({ completo: false, ok: 3 }) }),
        ejecucion({
          plan: plan({ completo: false, aceptable: true, desviaciones: 1, ok: 4 }),
        }),
        // Una Ejecución anterior al issue 45 no trae plan: no es incompleta.
        ejecucion(),
      ],
      pin,
    );

    expect(reporte.skills[0]!.casos[0]!.plan).toEqual({
      ok: 1,
      total: 3,
      desviaciones: 1,
      sinPlan: 1,
    });
  });
});

describe("agregarScorecard: forma del reporte JSON (fuente de verdad)", () => {
  it("declara siempre el Pin testeado", () => {
    const reporte = agregarScorecard([ejecucion()], pin);

    expect(reporte.pin).toEqual({
      ref: "main",
      commit: "b523ca7df8594532f5fd47376894c16bc8f1b5df",
      fecha: "2026-10-20",
      repo: "https://github.com/minilama2222/desy-skills",
    });
  });

  it("agrupa las Ejecuciones por Skill y por Caso", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ skill: "implement-component", caso: "boton-primario" }),
        ejecucion({ skill: "implement-pattern", caso: "patron-pagina-paso-1-nombre-nif" }),
      ],
      pin,
    );

    expect(reporte.skills.map((s) => s.skill)).toEqual([
      "implement-component",
      "implement-pattern",
    ]);
    expect(reporte.skills[0]!.casos[0]!.caso).toBe("boton-primario");
  });

  it("declara el modelo con el que se midió cuando la corrida lo pasa (ticket 03)", () => {
    const modelo = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214";
    const reporte = agregarScorecard(
      [ejecucion()],
      pin,
      undefined,
      undefined,
      undefined,
      modelo,
    );

    expect(reporte.modelo).toBe(modelo);
  });

  it("sin modelo no inventa ninguno: el campo no aparece (ticket 03)", () => {
    const reporte = agregarScorecard([ejecucion()], pin);

    expect(reporte).not.toHaveProperty("modelo");
  });

  it("un Skill recoge el veredicto de todos sus Casos", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ caso: "a", grade: "EXCELENTE" }),
        ejecucion({ caso: "b", grade: "INACEPTABLE" }),
      ],
      pin,
    );

    const skill = reporte.skills[0]!;
    expect(skill.casos.map((c) => c.caso)).toEqual(["a", "b"]);
    expect(skill.suspendidos).toBe(1);
    expect(skill.pasados).toBe(1);
  });
});

describe("agregarScorecard: guards OK y Grade de calidad por Caso", () => {
  it("resume los guards de la mejor Ejecución que alcanzó el skill", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({
          grade: "INACEPTABLE",
          detalle: [
            { id: "usa-macro-boton", severity: "guard", passed: false },
            { id: "variante-primaria", severity: "guard", passed: false },
            { id: "tamano-base", severity: "quality", passed: false },
          ],
        }),
        ejecucion({
          grade: "EXCELENTE",
          detalle: [
            { id: "usa-macro-boton", severity: "guard", passed: true },
            { id: "variante-primaria", severity: "guard", passed: true },
            { id: "tamano-base", severity: "quality", passed: true },
          ],
        }),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.guards).toEqual({ ok: 2, total: 2 });
    expect(caso.gradeCalidad).toBe("EXCELENTE");
  });

  it("con guards en rojo, el resumen apunta a la Ejecución que más guards pasó", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({
          grade: "INACEPTABLE",
          detalle: [
            { id: "a", severity: "guard", passed: true },
            { id: "b", severity: "guard", passed: false },
          ],
        }),
        ejecucion({
          grade: "INACEPTABLE",
          detalle: [
            { id: "a", severity: "guard", passed: false },
            { id: "b", severity: "guard", passed: false },
          ],
        }),
      ],
      pin,
    );

    expect(reporte.skills[0]!.casos[0]!.guards).toEqual({ ok: 1, total: 2 });
  });

  it("un Caso INDETERMINADO no resume guards: no hubo Ejecución que juzgar", () => {
    const reporte = agregarScorecard(
      [ejecucion({ flujoAlcanzoSkill: false, grade: "INACEPTABLE" })],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.guards).toEqual({ ok: 0, total: 0 });
    expect(caso.gradeCalidad).toBe("INACEPTABLE");
  });
});

describe("hallazgo de trigger: la entrega correcta sin invocar el skill (ticket 07)", () => {
  /**
   * La corrida real del 27/10 (`HALLAZGO-tokens-fichero-de-ejemplo.md:140-153`):
   * dos Ejecuciones llegaron al skill y no entregaron, y la tercera entregó un
   * Artefacto EXCELENTE **sin invocar `implement-component`** (`flujo` sólo
   * `preflight-check`). El veredicto SUSPENDE es el correcto; lo que se perdió es
   * la única entrega buena de la corrida.
   */
  const entregaSinSkill = () =>
    ejecucion({
      flujoObservado: ["preflight-check"],
      flujoAlcanzoSkill: false,
      grade: "EXCELENTE",
    });

  it("reconoce el hallazgo con la condición exacta (entrega + EXCELENTE + sin invocar)", () => {
    expect(esHallazgoDeTrigger(entregaSinSkill())).toBe(true);
    // Cada uno de los tres términos por separado lo apaga: sin la conjunción, el
    // hallazgo se dispararía con una Ejecución que sí midió el skill o que no
    // entregó nada.
    expect(esHallazgoDeTrigger(ejecucion({ flujoAlcanzoSkill: true }))).toBe(false);
    expect(
      esHallazgoDeTrigger({ ...entregaSinSkill(), entrega: "sin-artefacto" }),
    ).toBe(false);
    expect(
      esHallazgoDeTrigger({ ...entregaSinSkill(), grade: "BUENO" }),
    ).toBe(false);
  });

  it("el veredicto sigue descartando la Ejecución como dato: no se convierte en PASA", () => {
    const reporte = agregarScorecard([entregaSinSkill()], pin);

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("INDETERMINADO");
    expect(caso.correctas).toBe(0);
    expect(caso.alcanzaronSkill).toBe(0);
  });

  it("la evidencia no se pierde: el Caso cuenta el hallazgo aunque el veredicto lo descarte", () => {
    const reporte = agregarScorecard([entregaSinSkill()], pin);

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.hallazgosDeTrigger).toBe(1);
  });

  it("una entrega que no invocó el skill no cuenta como entrega del presupuesto (ticket 03)", () => {
    // Con el presupuesto en entregas, una entrega «correcta» fuera del
    // denominador limpio no puede rellenar las n entregas: si contara, el
    // remate de la corrida del 27/10 cerraría el presupuesto sin haber medido el
    // skill ni una vez. Cuenta como hallazgo, no como entrega.
    const caso = agregarScorecard([entregaSinSkill()], pin).skills[0]!.casos[0]!;

    expect(caso.entregas).toBe(0);
    expect(caso.hallazgosConArtefacto).toBe(1);
    expect(caso.veredicto).toBe("INDETERMINADO");
  });

  it("cuenta los hallazgos por Caso, y no los de un Caso en otro", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ caso: "a", grade: "INACEPTABLE" }),
        ejecucion({ caso: "a", entrega: "sin-artefacto" }),
        { ...entregaSinSkill(), caso: "b" },
      ],
      pin,
    );

    expect(reporte.skills[0]!.casos.map((c) => [c.caso, c.hallazgosDeTrigger])).toEqual([
      ["a", 0],
      ["b", 1],
    ]);
  });

  it("dice cuántos hallazgos traen su Evidencia en disco, para poder remitir a ella", () => {
    const reporte = agregarScorecard(
      [
        { ...entregaSinSkill(), evidencia: "reports/suite/ejecuciones/implement-component/boton-primario/3.json" },
        entregaSinSkill(),
      ],
      pin,
    );

    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.hallazgosDeTrigger).toBe(2);
    expect(caso.triggerConEvidencia).toBe(1);
  });

  it("una corrida sin hallazgos deja el Caso a cero, no con el campo ausente", () => {
    const caso = agregarScorecard([ejecucion()], pin).skills[0]!.casos[0]!;

    expect(caso.hallazgosDeTrigger).toBe(0);
    expect(caso.triggerConEvidencia).toBe(0);
  });

  it("se destaca en la cabecera del Scorecard, antes de cualquier tabla", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [
          ejecucion({ grade: "INACEPTABLE" }),
          ejecucion({ grade: "INACEPTABLE" }),
          entregaSinSkill(),
        ],
        pin,
      ),
    );

    const hallazgo = texto.indexOf("Hallazgo de trigger");
    expect(hallazgo).toBeGreaterThan(-1);
    // En la cabecera: antes del H1 del primer Skill y de su tabla.
    expect(hallazgo).toBeLessThan(texto.indexOf("## implement-component"));
    expect(hallazgo).toBeLessThan(texto.indexOf("| Caso |"));
    // Nombra el Caso, cuántos son, y remite al veredicto que los descarta.
    expect(texto).toContain("`implement-component/boton-primario` — 1 Ejecución");
    expect(texto).toContain("INDETERMINADO");
    // Y no los convierte en un aprobado.
    expect(texto).not.toContain("| boton-primario | PASA");
  });

  it("con hallazgos de varios Casos, los enumera todos", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [
          { ...entregaSinSkill(), caso: "a" },
          { ...entregaSinSkill(), caso: "b", evidencia: "reports/ejecuciones/a/b/1.json" },
        ],
        pin,
      ),
    );

    expect(texto).toContain("`implement-component/a` — 1 Ejecución/es (sin Evidencia en disco)");
    expect(texto).toContain("`implement-component/b` — 1 Ejecución/es (con Evidencia en disco)");
  });

  it("sin hallazgos, el Scorecard no lleva la cabecera del hallazgo", () => {
    const texto = renderScorecard(agregarScorecard([ejecucion({ grade: "INACEPTABLE" })], pin));

    expect(texto).not.toContain("Hallazgo de trigger");
  });
});

describe("control sin skill: cuentas aparte (ticket 12)", () => {
  const deControl = (over: Partial<ResultadoEjecucion> = {}): ResultadoEjecucion =>
    ejecucion({
      control: true,
      flujoAlcanzoSkill: false,
      flujoObservado: [],
      ultimoPasoDelFlujo: null,
      ...over,
    });

  it("no contamina las cuentas ni el veredicto normales, y guarda el control aparte", () => {
    const reporte = agregarScorecard(
      [
        ejecucion({ grade: "EXCELENTE" }),
        deControl({ grade: "INACEPTABLE", entrega: "con-artefacto" }),
        deControl({ grade: "EXCELENTE", entrega: "con-artefacto" }),
        deControl({ grade: "EXCELENTE", entrega: "sin-artefacto", artefactos: {} }),
      ],
      pin,
    );

    expect(reporte.skills).toHaveLength(1);
    const caso = reporte.skills[0]!.casos[0]!;
    expect(caso.veredicto).toBe("PASA");
    expect(caso.intentos).toBe(1);
    expect(caso.entregas).toBe(1);
    expect(caso.correctas).toBe(1);
    expect(caso.hallazgosDeTrigger).toBe(0);
    expect(reporte.control).toEqual({
      "implement-component/boton-primario": {
        correctas: 1,
        entregas: 2,
        intentos: 3,
      },
    });
  });

  it("un Scorecard solo de control deja skills vacío y el control separado", () => {
    const reporte = agregarScorecard(
      [deControl({ grade: "EXCELENTE", entrega: "con-artefacto" })],
      pin,
    );

    expect(reporte.skills).toEqual([]);
    expect(reporte.control?.["implement-component/boton-primario"]).toEqual({
      correctas: 1,
      entregas: 1,
      intentos: 1,
    });
  });

  it("sin Ejecuciones de control el campo control no aparece", () => {
    expect(agregarScorecard([ejecucion()], pin)).not.toHaveProperty("control");
  });

  it("un control EXCELENTE sin invocar el skill no se convierte en hallazgo de trigger", () => {
    expect(esHallazgoDeTrigger(deControl({ grade: "EXCELENTE" }))).toBe(false);
    // Control positivo: sin la marca de control, esa misma forma sí es trigger.
    expect(
      esHallazgoDeTrigger(ejecucion({ flujoAlcanzoSkill: false, grade: "EXCELENTE" })),
    ).toBe(true);
  });

  it("renderScorecard lista el control en su propia sección, sin tocar las tablas normales", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [ejecucion({ grade: "INACEPTABLE" }), deControl({ grade: "EXCELENTE" })],
        pin,
      ),
    );

    expect(texto).toContain("## implement-component");
    expect(texto).toContain("## Control (sin skill)");
    expect(texto).toContain("| Caso | Correctas | Entregas | Intentos |");
    expect(texto).toContain("| implement-component/boton-primario | 1 | 1 | 1 |");
    expect(texto).not.toContain("| implement-component/boton-primario | 1 | 1 | 1 | 0 |");
    // La tabla normal no cuenta el control: 0 correctas en el Caso normal.
    expect(texto).toContain("| boton-primario | SUSPENDE |");
  });

  it("sin control, el render no añade la sección de control", () => {
    expect(renderScorecard(agregarScorecard([ejecucion()], pin))).not.toContain(
      "Control (sin skill)",
    );
  });

  it("un Scorecard solo de control se renderiza con su sección, sin decir Sin Ejecuciones", () => {
    const texto = renderScorecard(agregarScorecard([deControl()], pin));

    expect(texto).toContain("## Control (sin skill)");
    expect(texto).not.toContain("Sin Ejecuciones.");
  });
});

describe("renderScorecard: los INDETERMINADO se leen en la cabecera", () => {
  it("nombra los Casos que no midieron el skill, y no los cuenta como aprobados", () => {
    // En CI este Scorecard sale con exit 0: si la cabecera no lo dice, un lector
    // del informe lo toma por un verde del skill (retro del ticket 07).
    const texto = renderScorecard(
      agregarScorecard(
        [
          ejecucion({ caso: "a", flujoAlcanzoSkill: false, entrega: "sin-artefacto" }),
          ejecucion({ caso: "b", grade: "EXCELENTE" }),
        ],
        pin,
      ),
    );

    const aviso = texto.indexOf("**INDETERMINADO:**");
    expect(aviso).toBeGreaterThan(-1);
    expect(aviso).toBeLessThan(texto.indexOf("## implement-component"));
    expect(texto).toContain("1 Caso/s sin dato para juzgar el skill (`a`)");
    // Dice el Caso indeterminado, no el que pasó.
    expect(texto).toContain("(`a`)");
    expect(texto).not.toContain("(`b`)");
  });

  it("sin Casos INDETERMINADO no hay aviso", () => {
    const texto = renderScorecard(agregarScorecard([ejecucion()], pin));

    expect(texto).not.toContain("**INDETERMINADO:**");
  });
});

describe("Scorecard: el skill contradice este Check (ticket 13)", () => {
  const CONTRADICCION = {
    skill: "desy-implement-layout-patterns",
    seccion: "Grid responsivo del formulario",
    texto: "el skill dice «`gap-x-4`»; el Check exige `gap-x-base`",
  };

  const scorecardCon = (declarar: boolean) =>
    agregarScorecard(
      [ejecucion()],
      pin,
      undefined,
      new Map([
        [
          "implement-component/boton-primario",
          new Map(declarar ? [["espaciado-del-sistema", CONTRADICCION]] : []),
        ],
      ]),
    );

  it("destaca la contradicción en la cabecera, antes de cualquier tabla", () => {
    const texto = renderScorecard(scorecardCon(true));

    const hallazgo = texto.indexOf("El skill contradice este Check");
    expect(hallazgo).toBeGreaterThan(-1);
    expect(hallazgo).toBeLessThan(texto.indexOf("## implement-component"));
    expect(hallazgo).toBeLessThan(texto.indexOf("| Caso |"));
  });

  it("nombra el Check, su Caso, el skill que contradice y lo que dice", () => {
    const texto = renderScorecard(scorecardCon(true));

    expect(texto).toContain("`espaciado-del-sistema`");
    expect(texto).toContain("`implement-component/boton-primario`");
    expect(texto).toContain("`desy-implement-layout-patterns`");
    expect(texto).toContain("«Grid responsivo del formulario»");
    expect(texto).toContain("gap-x-4");
  });

  it("sin contradicción declarada no aparece, y con ella sí (control positivo)", () => {
    // El agregador sólo conserva la declaración si es del mismo Caso —aquí lo es—,
    // así que lo único que cambia en el control es la línea de la rúbrica.
    expect(renderScorecard(scorecardCon(true))).toContain("El skill contradice este Check");
    expect(renderScorecard(scorecardCon(false))).not.toContain(
      "El skill contradice este Check",
    );
  });
});

describe("renderScorecard: revisar el resultado sin leer transcripciones", () => {
  it("declara el Pin testeado en la cabecera", () => {
    const texto = renderScorecard(agregarScorecard([ejecucion()], pin));

    expect(texto).toContain("b523ca7df8594532f5fd47376894c16bc8f1b5df");
    expect(texto).toContain("2026-10-20");
  });

  it("tabula por Skill: casos, veredicto y Grade", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [
          ejecucion({ grade: "EXCELENTE" }),
          ejecucion({ caso: "otro", grade: "INACEPTABLE" }),
        ],
        pin,
      ),
    );

    expect(texto).toContain("implement-component");
    expect(texto).toContain("PASA");
    expect(texto).toContain("SUSPENDE");
  });

  it("muestra qué Caso/Check falló sin leer transcripciones", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [
          ejecucion({
            grade: "INACEPTABLE",
            detalle: [
              { id: "variante-primaria", severity: "guard", passed: false },
              { id: "tamano-base", severity: "quality", passed: true },
            ],
          }),
        ],
        pin,
      ),
    );

    expect(texto).toContain("variante-primaria");
    expect(texto).toContain("boton-primario");
  });

  it("representa el Caso indeterminado, que no es un suspenso", () => {
    const texto = renderScorecard(
      agregarScorecard([ejecucion({ flujoAlcanzoSkill: false, grade: "INACEPTABLE" })], pin),
    );

    expect(texto).toContain("INDETERMINADO");
  });

  it("muestra los guards OK y el Grade de calidad del Caso", () => {
    const texto = renderScorecard(
      agregarScorecard(
        [
          ejecucion({
            grade: "BUENO",
            detalle: [
              { id: "usa-macro-boton", severity: "guard", passed: true },
              { id: "variante-primaria", severity: "guard", passed: true },
              { id: "tamano-base", severity: "quality", passed: false },
            ],
          }),
        ],
        pin,
      ),
    );

    expect(texto).toContain("2/2");
    expect(texto).toContain("BUENO");
  });
});

