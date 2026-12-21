import { describe, expect, it } from "vitest";
import { estaRefinado } from "../src/scorecard.js";
import {
  agruparPorVersionYModelo,
  construirInformeDeTasa,
  entregasQueFaltan,
  intervaloDeWilson,
  nivelDeCaso,
  renderTasa,
} from "../src/tasa.js";
import {
  HASH_A,
  HASH_B,
  MODELO_1017,
  MODELO_1214,
  casoScorecard,
  corrida,
  corridaDeControl,
  cuentas,
  cuentasControl,
  skillScorecard,
  version,
} from "./fixtures/versiones.js";

/**
 * Ticket 04: la tasa con intervalo. Las funciones de `src/tasa.ts` son puras:
 * reciben datos ya leídos y no tocan disco ni procesos.
 */

const cotaInferiorEnPorcentaje = (correctas: number, entregas: number): number =>
  Number((intervaloDeWilson(correctas, entregas).inferior * 100).toFixed(1));

describe("intervaloDeWilson: la cota inferior al 95% (z = 1,96)", () => {
  it("da los valores de la tabla del ADR-0024", () => {
    expect(cotaInferiorEnPorcentaje(3, 3)).toBe(43.8);
    expect(cotaInferiorEnPorcentaje(4, 4)).toBe(51.0);
    expect(cotaInferiorEnPorcentaje(6, 6)).toBe(61.0);
    expect(cotaInferiorEnPorcentaje(8, 10)).toBe(49.0);
    expect(cotaInferiorEnPorcentaje(9, 10)).toBe(59.6);
  });

  it("0/0 no revienta: devuelve un intervalo vacío y finito", () => {
    const intervalo = intervaloDeWilson(0, 0);

    expect(Number.isFinite(intervalo.inferior)).toBe(true);
    expect(Number.isFinite(intervalo.superior)).toBe(true);
    expect(intervalo.inferior).toBe(0);
    expect(intervalo.superior).toBe(1);
  });
});

describe("entregasQueFaltan: planificación, no predicción", () => {
  it("cuenta las próximas como correctas hasta cumplir las dos condiciones del listón: ≥10 entregas y Wilson ≥0,5", () => {
    expect(entregasQueFaltan(0, 0)).toBe(10);
    expect(entregasQueFaltan(3, 3)).toBe(7);
    expect(entregasQueFaltan(4, 4)).toBe(6);
    expect(entregasQueFaltan(6, 6)).toBe(4);
    expect(entregasQueFaltan(8, 10)).toBe(1);
    expect(entregasQueFaltan(9, 10)).toBe(0);
    expect(entregasQueFaltan(10, 10)).toBe(0);
  });

  it("desde cero también se planifica: hacen falta 10 aciertos seguidos", () => {
    expect(entregasQueFaltan(0, 0)).toBe(10);
  });
});

describe("estaRefinado: la regla de H1 (ADR-0024)", () => {
  it("con ≥10 entregas y cota inferior de Wilson ≥0,5: 10/10 y 9/10 son refinado", () => {
    expect(estaRefinado({ correctas: 10, entregas: 10 })).toBe(true);
    expect(estaRefinado({ correctas: 9, entregas: 10 })).toBe(true);
  });

  it("8/10 no es refinado: su cota inferior (49,0%) queda por debajo de 0,5", () => {
    expect(estaRefinado({ correctas: 8, entregas: 10 })).toBe(false);
  });

  it("3/3 y 6/6 no son refinado por faltar entregas, aunque acierten todo", () => {
    expect(estaRefinado({ correctas: 3, entregas: 3 })).toBe(false);
    expect(estaRefinado({ correctas: 6, entregas: 6 })).toBe(false);
  });

  it("0/0 no es refinado", () => {
    expect(estaRefinado({ correctas: 0, entregas: 0 })).toBe(false);
  });
});

describe("nivelDeCaso: los dos niveles del ADR-0024", () => {
  it("sin entregas no hay nivel: «sin datos»", () => {
    expect(nivelDeCaso(undefined, [])).toBe("sin datos");
    expect(nivelDeCaso({ correctas: 0, entregas: 0 }, [])).toBe("sin datos");
  });

  it("dos PASA consecutivas son chequeo rápido aunque no haya cuentas", () => {
    expect(nivelDeCaso(undefined, ["PASA", "PASA"])).toBe("chequeo rápido");
    expect(nivelDeCaso(undefined, ["SUSPENDE", "PASA", "PASA"])).toBe("chequeo rápido");
    expect(nivelDeCaso({ correctas: 0, entregas: 0 }, ["PASA", "PASA"])).toBe(
      "chequeo rápido",
    );
    // Sin cuentas y sin dos PASA no hay dato que dar: «sin datos».
    expect(nivelDeCaso(undefined, ["PASA"])).toBe("sin datos");
    expect(nivelDeCaso(undefined, ["PASA", "SUSPENDE"])).toBe("sin datos");
  });

  it("10/10 y 9/10 son refinado aunque no haya dos verdes", () => {
    expect(nivelDeCaso({ correctas: 10, entregas: 10 }, [])).toBe("refinado");
    expect(nivelDeCaso({ correctas: 9, entregas: 10 }, [])).toBe("refinado");
  });

  it("8/10 no es refinado (cota 49,0%)", () => {
    expect(nivelDeCaso({ correctas: 8, entregas: 10 }, [])).toBe("sin nivel");
  });

  it("con dos PASA consecutivas y sin llegar al listón es chequeo rápido", () => {
    expect(nivelDeCaso({ correctas: 3, entregas: 3 }, ["PASA", "PASA"])).toBe(
      "chequeo rápido",
    );
    expect(nivelDeCaso({ correctas: 6, entregas: 6 }, ["PASA", "PASA"])).toBe(
      "chequeo rápido",
    );
    expect(nivelDeCaso({ correctas: 8, entregas: 10 }, ["PASA", "PASA"])).toBe(
      "chequeo rápido",
    );
  });

  it("una sola PASA o dos corridas que no pasan no dan chequeo rápido", () => {
    expect(nivelDeCaso({ correctas: 3, entregas: 3 }, ["PASA"])).toBe("sin nivel");
    expect(nivelDeCaso({ correctas: 0, entregas: 3 }, ["SUSPENDE", "SUSPENDE"])).toBe(
      "sin nivel",
    );
  });

  it("si cumple los dos niveles, refinado manda sobre chequeo rápido", () => {
    expect(nivelDeCaso({ correctas: 10, entregas: 10 }, ["PASA", "PASA"])).toBe("refinado");
  });
});

const CLAVE = "implement-component/boton-primario";

describe("agrupación por arbolHash y modelo", () => {
  it("suma las cuentas de dos corridas del mismo árbol y modelo", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            CLAVE,
            "PASA",
            cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
          ),
          corrida(
            MODELO_1214,
            CLAVE,
            "SUSPENDE",
            cuentas({ correctas: 2, entregas: 3, intentos: 4, conDato: 3, alcanzaronSkill: 3 }),
          ),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]!.arbolHash).toBe(HASH_A);
    expect(grupos[0]!.modelo).toBe(MODELO_1214);
    expect(grupos[0]!.corridasConCuentas).toBe(2);
    expect(grupos[0]!.skills[0]!.casos[0]!.cuentas).toEqual(
      cuentas({ correctas: 3, entregas: 5, intentos: 7, conDato: 5, alcanzaronSkill: 5 }),
    );
    expect(grupos[0]!.skills[0]!.casos[0]!.veredictos).toEqual(["PASA", "SUSPENDE"]);
  });

  it("el control sin skill no se suma a las cuentas normales (ticket 12)", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            CLAVE,
            "PASA",
            cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
          ),
          {
            ...corrida(MODELO_1214, CLAVE, "PASA", undefined),
            veredictos: {},
            control: {
              [CLAVE]: cuentasControl({ correctas: 9, entregas: 10, intentos: 10 }),
            },
          },
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]!.skills[0]!.casos[0]!.cuentas).toEqual(
      cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
    );
    expect(grupos[0]!.skills[0]!.casos[0]!.veredictos).toEqual(["PASA"]);
  });

  it("al cambiar de modelo la cuenta empieza de cero: no mezcla 1017 con 1214", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1017, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 2, entregas: 3 })),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos.map((g) => g.modelo).sort()).toEqual([MODELO_1017, MODELO_1214]);
    const de1214 = grupos.find((g) => g.modelo === MODELO_1214)!;
    const de1017 = grupos.find((g) => g.modelo === MODELO_1017)!;
    expect(de1214.skills[0]!.casos[0]!.cuentas?.correctas).toBe(2);
    expect(de1017.skills[0]!.casos[0]!.cuentas?.correctas).toBe(0);
    expect(de1214.skills[0]!.casos[0]!.veredictos).toEqual(["PASA"]);
    expect(de1017.skills[0]!.casos[0]!.veredictos).toEqual(["SUSPENDE"]);
  });

  it("una corrida sin modelo queda en el grupo «sin modelo declarado»", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        corridas: [
          corrida(undefined, CLAVE, "PASA", cuentas()),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]!.modelo).toBeUndefined();
    expect(grupos[0]!.skills[0]!.casos[0]!.cuentas).toEqual(cuentas());
  });

  it("un fichero antiguo sin cuentas no se rellena con ceros", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        corridas: [corrida(MODELO_1214, CLAVE, "PASA", undefined)],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos[0]!.corridasConCuentas).toBe(0);
    expect(grupos[0]!.corridasSinCuentas).toBe(1);
    expect(grupos[0]!.skills[0]!.casos[0]!.cuentas).toBeUndefined();
  });

  it("una invalidación explícita saca el Caso de esa corrida: ni cuentas ni veredicto", () => {
    const CLAVE_B = "implement-component/boton-secundario";
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", ["boton-primario", "boton-secundario"])],
      {
        modelo: MODELO_1214,
        corridas: [
          {
            ...corrida(MODELO_1214, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
            veredictos: { [CLAVE]: "SUSPENDE", [CLAVE_B]: "PASA" },
            cuentas: {
              [CLAVE]: cuentas({ correctas: 0, entregas: 3 }),
              [CLAVE_B]: cuentas(),
            },
            invalidaciones: {
              [CLAVE]: { motivo: "Falso positivo corregido", fecha: "2026-12-21" },
            },
          },
          corrida(MODELO_1214, CLAVE, "PASA", cuentas()),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);
    const casos = grupos[0]!.skills[0]!.casos;
    const primario = casos.find((c) => c.caso === "boton-primario")!;
    const secundario = casos.find((c) => c.caso === "boton-secundario")!;

    // El Caso invalidado solo conserva la corrida válida; el otro Caso de la
    // misma corrida sigue contando.
    expect(primario.cuentas).toEqual(cuentas());
    expect(primario.veredictos).toEqual(["PASA"]);
    expect(secundario.cuentas).toEqual(cuentas());
    expect(secundario.veredictos).toEqual(["PASA"]);
  });

  it("el veredicto invalidado no cuenta para el chequeo rápido", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          {
            ...corrida(MODELO_1214, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
            invalidaciones: {
              [CLAVE]: { motivo: "Falso positivo corregido", fecha: "2026-12-21" },
            },
          },
          corrida(MODELO_1214, CLAVE, "PASA", cuentas()),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const caso = informe.versiones[0]!.skills[0]!.casos[0]!;

    expect(caso.correctas).toBe(3);
    expect(caso.entregas).toBe(3);
    expect(caso.nivel).toBe("sin nivel");
  });

  it("una invalidación también ignora el control de ese Caso en la corrida", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas()),
          {
            ...corridaDeControl(
              MODELO_1214,
              CLAVE,
              cuentasControl({ correctas: 0, entregas: 3, intentos: 3 }),
            ),
            invalidaciones: {
              [CLAVE]: { motivo: "Control con el grader defectuoso", fecha: "2026-12-21" },
            },
          },
          corridaDeControl(
            MODELO_1214,
            CLAVE,
            cuentasControl({ correctas: 1, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos[0]!.skills[0]!.casos[0]!.control).toEqual(
      cuentasControl({ correctas: 1, entregas: 3, intentos: 3 }),
    );
  });

  it("un fichero antiguo sin historial se lee igual: casos sin cuentas, no con ceros", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]!.skills[0]!.casos[0]!.cuentas).toBeUndefined();
    expect(grupos[0]!.skills[0]!.casos[0]!.veredictos).toEqual([]);
  });
});

describe("construirInformeDeTasa: lo que se enseña por Caso y por Skill", () => {
  it("calcula tasa, Wilson, tasa de entrega, con dato, nivel y entregas que faltan", () => {
    const v = version(
      HASH_A,
      [
        skillScorecard("implement-component", [
          casoScorecard("boton-primario"),
          casoScorecard("boton-secundario"),
          casoScorecard("sin-dato"),
        ]),
      ],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3, intentos: 4 })),
          corrida(
            MODELO_1214,
            "implement-component/boton-secundario",
            "PASA",
            cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const skill = informe.versiones[0]!.skills[0]!;
    const primario = skill.casos.find((c) => c.caso === "boton-primario")!;
    const secundario = skill.casos.find((c) => c.caso === "boton-secundario")!;
    const sinDato = skill.casos.find((c) => c.caso === "sin-dato")!;

    expect(primario.correctas).toBe(3);
    expect(primario.entregas).toBe(3);
    expect(primario.intentos).toBe(4);
    expect(primario.tasaAcierto).toBe(1);
    expect(primario.wilson?.inferior).toBeCloseTo(0.4385, 3);
    expect(primario.tasaEntrega).toBe(0.75);
    expect(primario.tieneDato).toBe(true);
    expect(primario.nivel).toBe("sin nivel");
    expect(primario.entregasQueFaltan).toBe(7);

    expect(secundario.nivel).toBe("refinado");
    expect(secundario.entregasQueFaltan).toBe(0);

    // Sin cuentas en las corridas del grupo: `—`, no ceros, y fuera de la tasa.
    expect(sinDato.correctas).toBeNull();
    expect(sinDato.entregas).toBeNull();
    expect(sinDato.tasaAcierto).toBeNull();
    expect(sinDato.wilson).toBeNull();
    expect(sinDato.tieneDato).toBe(false);
    expect(sinDato.nivel).toBe("sin datos");
    expect(sinDato.entregasQueFaltan).toBeNull();

    expect(skill.totalCasos).toBe(3);
    expect(skill.casosConDato).toBe(2);
    expect(skill.cobertura).toBeCloseTo(2 / 3, 5);
    // El refinado no está por debajo; el que tiene dato y no es refinado sí.
    // El que no tiene dato no está «por debajo»: está sin medir.
    expect(skill.porDebajoDelListon).toEqual(["boton-primario"]);
  });

  it("con dos PASA consecutivas el Caso con dato es chequeo rápido", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas()),
          corrida(MODELO_1214, CLAVE, "PASA", cuentas()),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const caso = informe.versiones[0]!.skills[0]!.casos[0]!;

    expect(caso.correctas).toBe(6);
    expect(caso.entregas).toBe(6);
    expect(caso.nivel).toBe("chequeo rápido");
  });

  it("un histórico sin cuentas con dos PASA consecutivas es chequeo rápido", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", undefined),
          corrida(MODELO_1214, CLAVE, "PASA", undefined),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const caso = informe.versiones[0]!.skills[0]!.casos[0]!;

    expect(caso.correctas).toBeNull();
    expect(caso.entregas).toBeNull();
    expect(caso.nivel).toBe("chequeo rápido");
  });

  it("separa las corridas sin modelo declarado y no las mete en la tasa", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        corridas: [corrida(undefined, CLAVE, "PASA", cuentas())],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);

    expect(informe.modelo).toBe(MODELO_1214);
    expect(informe.versiones).toEqual([]);
    expect(informe.sinModeloDeclarado).toHaveLength(1);
    const aparte = informe.sinModeloDeclarado[0]!;
    expect(aparte.modelo).toBeNull();
    // Se muestra aparte, fuera de la tasa del modelo de referencia, pero con
    // sus cuentas reales: no se borran por no declarar modelo.
    expect(aparte.skills[0]!.casos[0]!.correctas).toBe(3);
    expect(aparte.skills[0]!.casos[0]!.entregas).toBe(3);
    expect(aparte.skills[0]!.casos[0]!.tasaAcierto).toBe(1);
    expect(aparte.skills[0]!.casos[0]!.nivel).toBe("sin nivel");
    expect(aparte.skills[0]!.casos[0]!.tieneDato).toBe(true);
    expect(aparte.skills[0]!.cobertura).toBe(1);
  });

  it("al cambiar --modelo se lee la cuenta de ese otro modelo, desde cero", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1017, CLAVE, "SUSPENDE", cuentas({ correctas: 0, entregas: 3 })),
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3 })),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1017);

    expect(informe.versiones).toHaveLength(1);
    expect(informe.versiones[0]!.modelo).toBe(MODELO_1017);
    expect(informe.versiones[0]!.skills[0]!.casos[0]!.correctas).toBe(0);
    expect(informe.versiones[0]!.skills[0]!.casos[0]!.entregas).toBe(3);
    expect(informe.otrosModelos).toEqual([MODELO_1214]);
  });

  it("con sólo corridas de otro modelo avisa del otro modelo y de que faltan las del de referencia", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1017,
        corridas: [corrida(MODELO_1017, CLAVE, "PASA", cuentas())],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const texto = renderTasa(informe, { directorio: "reports/versiones" });

    expect(informe.otrosModelos).toEqual([MODELO_1017]);
    expect(texto).not.toContain("No hay versiones");
    expect(texto).not.toContain("aún no hay historia");
    expect(texto).toContain(
      `Otros modelos con corridas (fuera de la tasa): ${MODELO_1017}.`,
    );
    expect(texto).toContain(
      `Sin corridas del modelo ${MODELO_1214}: la tasa no mezcla modelos.`,
    );
  });

  it("dos versiones con hashes distintos se listan por separado", () => {
    const vA = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 1, entregas: 3 }))],
      },
    );
    const vB = version(
      HASH_B,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3 }))],
      },
    );

    const informe = construirInformeDeTasa([vB, vA], MODELO_1214);

    expect(informe.versiones.map((v) => v.arbolHash)).toEqual([HASH_A, HASH_B]);
    expect(informe.versiones[0]!.skills[0]!.casos[0]!.correctas).toBe(1);
    expect(informe.versiones[1]!.skills[0]!.casos[0]!.correctas).toBe(3);
  });
});

describe("control y lift: agrupación por arbolHash y modelo (ticket 13)", () => {
  it("suma el control del mismo grupo y no lo mezcla con las cuentas normales", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            CLAVE,
            "PASA",
            cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
          ),
          corridaDeControl(
            MODELO_1214,
            CLAVE,
            cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
          ),
          corridaDeControl(
            MODELO_1214,
            CLAVE,
            cuentasControl({ correctas: 2, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);
    const caso = grupos[0]!.skills[0]!.casos[0]!;

    expect(grupos).toHaveLength(1);
    expect(caso.cuentas).toEqual(
      cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
    );
    expect(caso.veredictos).toEqual(["PASA"]);
    expect(caso.control).toEqual(
      cuentasControl({ correctas: 3, entregas: 6, intentos: 7 }),
    );
  });

  it("el control de otro modelo o de otra versión no se mezcla", () => {
    const de1214 = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 1, entregas: 3 })),
          corridaDeControl(
            MODELO_1214,
            CLAVE,
            cuentasControl({ correctas: 1, entregas: 3, intentos: 3 }),
          ),
          corridaDeControl(
            MODELO_1017,
            CLAVE,
            cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );
    const deOtraVersion = version(
      HASH_B,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 1, entregas: 3 })),
          corridaDeControl(
            MODELO_1214,
            CLAVE,
            cuentasControl({ correctas: 2, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([de1214, deOtraVersion]);
    const buscar = (arbolHash: string, modelo: string) =>
      grupos.find((g) => g.arbolHash === arbolHash && g.modelo === modelo)!
        .skills[0]!.casos[0]!.control;

    expect(buscar(HASH_A, MODELO_1214)).toEqual(
      cuentasControl({ correctas: 1, entregas: 3, intentos: 3 }),
    );
    expect(buscar(HASH_A, MODELO_1017)).toEqual(
      cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
    );
    expect(buscar(HASH_B, MODELO_1214)).toEqual(
      cuentasControl({ correctas: 2, entregas: 3, intentos: 3 }),
    );
  });

  it("un fichero antiguo sin control no tiene datos de control", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3 })),
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);

    expect(grupos[0]!.skills[0]!.casos[0]!.control).toBeUndefined();
  });

  it("una versión sólo de control no inventa Skill, Caso, cobertura ni corridas con cuentas (ticket 13)", () => {
    const v = version(HASH_A, [], {
      modelo: MODELO_1214,
      corridas: [
        corridaDeControl(
          MODELO_1214,
          CLAVE,
          cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
        ),
      ],
    });

    const grupos = agruparPorVersionYModelo([v]);
    const informe = construirInformeDeTasa([v], MODELO_1214);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]!.skills).toEqual([]);
    expect(grupos[0]!.corridasConCuentas).toBe(0);
    expect(grupos[0]!.corridasSinCuentas).toBe(0);
    expect(informe.versiones).toHaveLength(1);
    expect(informe.versiones[0]!.skills).toEqual([]);
    expect(informe.versiones[0]!.corridasConCuentas).toBe(0);
    expect(informe.versiones[0]!.corridasSinCuentas).toBe(0);
  });

  it("un control de un Caso que no está en skills no crea un Caso normal", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            CLAVE,
            "PASA",
            cuentas({ correctas: 1, entregas: 2, intentos: 3, conDato: 2, alcanzaronSkill: 2 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/caso-solo-control",
            cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const skill = informe.versiones[0]!.skills[0]!;

    expect(skill.casos.map((caso) => caso.caso)).toEqual(["boton-primario"]);
    expect(skill.totalCasos).toBe(1);
    expect(skill.cobertura).toBe(1);
    expect(informe.versiones[0]!.corridasConCuentas).toBe(1);
  });

  it("un control antiguo con campos extra se lee sin contaminar la tasa normal (ticket 12)", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", [casoScorecard("boton-primario")])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(MODELO_1214, CLAVE, "PASA", cuentas({ correctas: 3, entregas: 3 })),
          {
            ...corridaDeControl(
              MODELO_1214,
              CLAVE,
              cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
            ),
            control: {
              [CLAVE]: {
                correctas: 1,
                entregas: 3,
                intentos: 4,
                conDato: 0,
                alcanzaronSkill: 0,
                hallazgosDeTrigger: 0,
              } as unknown as ReturnType<typeof cuentasControl>,
            },
          },
        ],
      },
    );

    const grupos = agruparPorVersionYModelo([v]);
    const caso = grupos[0]!.skills[0]!.casos[0]!;

    expect(caso.control).toEqual(cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }));
    expect(caso.cuentas).toEqual(cuentas({ correctas: 3, entregas: 3 }));
    expect(grupos[0]!.corridasConCuentas).toBe(1);
  });
});

describe("control y lift: el Caso en la tasa (ticket 13)", () => {
  it("con control expone control y lift sin alterar cuentas normales, nivel ni cobertura", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", ["con-control", "sin-control"])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            "implement-component/con-control",
            "PASA",
            cuentas({ correctas: 6, entregas: 6, intentos: 6 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/con-control",
            cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
          ),
          corrida(
            MODELO_1214,
            "implement-component/sin-control",
            "PASA",
            cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const skill = informe.versiones[0]!.skills[0]!;
    const con = skill.casos.find((c) => c.caso === "con-control")!;
    const sin = skill.casos.find((c) => c.caso === "sin-control")!;

    expect(con.correctas).toBe(6);
    expect(con.entregas).toBe(6);
    expect(con.intentos).toBe(6);
    expect(con.tasaAcierto).toBe(1);
    expect(con.nivel).toBe("sin nivel");
    expect(con.entregasQueFaltan).toBe(4);
    expect(con.control).toEqual({
      correctas: 1,
      entregas: 3,
      intentos: 4,
      tasaAcierto: 1 / 3,
    });
    expect(con.lift).toBeCloseTo(2 / 3, 5);

    expect(sin.control).toBeNull();
    expect(sin.lift).toBeNull();
    expect(skill.totalCasos).toBe(2);
    expect(skill.casosConDato).toBe(2);
    expect(skill.cobertura).toBe(1);
    expect(skill.porDebajoDelListon).toEqual(["con-control"]);
  });

  it("un control con 0 entregas no inventa tasa ni lift: null, nunca 0 ni 100%", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", ["control-vacio"])],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            "implement-component/control-vacio",
            "PASA",
            cuentas({ correctas: 3, entregas: 3 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/control-vacio",
            cuentasControl({ correctas: 0, entregas: 0, intentos: 2 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const caso = informe.versiones[0]!.skills[0]!.casos[0]!;

    expect(caso.control).toEqual({
      correctas: 0,
      entregas: 0,
      intentos: 2,
      tasaAcierto: null,
    });
    expect(caso.lift).toBeNull();
  });

  it("sin tasa con skill el lift es null aunque haya control", () => {
    const v = version(
      HASH_A,
      [skillScorecard("implement-component", ["solo-control"])],
      {
        modelo: MODELO_1214,
        corridas: [
          corridaDeControl(
            MODELO_1214,
            "implement-component/solo-control",
            cuentasControl({ correctas: 1, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const caso = informe.versiones[0]!.skills[0]!.casos[0]!;

    expect(caso.correctas).toBeNull();
    expect(caso.tasaAcierto).toBeNull();
    expect(caso.control).toEqual({
      correctas: 1,
      entregas: 3,
      intentos: 3,
      tasaAcierto: 1 / 3,
    });
    expect(caso.lift).toBeNull();
  });
});

describe("renderTasa: control y lift (ticket 13)", () => {
  it("muestra la tasa con skill, la del control y el lift con la muestra; sin control pinta «—»", () => {
    const v = version(
      HASH_A,
      [
        skillScorecard("implement-component", [
          "con-control",
          "sin-control",
          "control-vacio",
          "lift-negativo",
        ]),
      ],
      {
        modelo: MODELO_1214,
        corridas: [
          corrida(
            MODELO_1214,
            "implement-component/con-control",
            "PASA",
            cuentas({ correctas: 6, entregas: 6, intentos: 6 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/con-control",
            cuentasControl({ correctas: 1, entregas: 3, intentos: 4 }),
          ),
          corrida(
            MODELO_1214,
            "implement-component/sin-control",
            "PASA",
            cuentas({ correctas: 10, entregas: 10, intentos: 10 }),
          ),
          corrida(
            MODELO_1214,
            "implement-component/control-vacio",
            "PASA",
            cuentas({ correctas: 3, entregas: 3, intentos: 3 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/control-vacio",
            cuentasControl({ correctas: 0, entregas: 0, intentos: 2 }),
          ),
          corrida(
            MODELO_1214,
            "implement-component/lift-negativo",
            "PASA",
            cuentas({ correctas: 1, entregas: 3, intentos: 3 }),
          ),
          corridaDeControl(
            MODELO_1214,
            "implement-component/lift-negativo",
            cuentasControl({ correctas: 3, entregas: 3, intentos: 3 }),
          ),
        ],
      },
    );

    const informe = construirInformeDeTasa([v], MODELO_1214);
    const texto = renderTasa(informe, { directorio: "reports/versiones" });

    expect(texto).toContain("Control y lift (tasa con skill − tasa de control):");
    expect(texto).toContain(
      "| Caso | Con skill | Tasa con skill | Control | Tasa control | Lift |",
    );
    expect(texto).toContain("| con-control | 6/6 | 100,0% | 1/3 | 33,3% | +66,7% |");
    expect(texto).toContain("| sin-control | 10/10 | 100,0% | — | — | — |");
    expect(texto).toContain("| control-vacio | 3/3 | 100,0% | 0/0 | — | — |");
    expect(texto).toContain(
      "| lift-negativo | 1/3 | 33,3% | 3/3 | 100,0% | -66,7% |",
    );
  });
});
