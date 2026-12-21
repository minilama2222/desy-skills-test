import { describe, expect, it } from "vitest";
import type { CasoScorecard, Scorecard, SkillScorecard } from "../src/scorecard.js";
import {
  CORRIDAS_QUE_SE_GUARDAN,
  agregarCorrida,
  diffDeVersiones,
  renderDiff,
  scorecardDeVersion,
  serializarVersion,
  validarVersion,
  type CuentasDeCaso,
  type ScorecardDeVersion,
} from "../src/versiones.js";
import {
  HASH_A,
  HASH_B,
  MODELO_1017,
  MODELO_1214,
  PIN,
  casoScorecard,
  cuentas,
  cuentasControl,
  skillScorecard,
  version as versionDeFixture,
} from "./fixtures/versiones.js";

/**
 * Ticket 09: la forma del scorecard de versión y el diff entre dos.
 *
 * El diff es **puro** y se prueba sobre dos JSON de fixture —lo que un fichero
 * de `reports/versiones/` contiene, leído de disco—, sin CLI, sin SUT y sin
 * escribir nada: la parte de rutas la cubre `test/diff-versiones-cli.test.ts`.
 */

/** Un Caso del scorecard; sólo importan las cuentas que el diff compara. */
const caso = (over: Partial<CasoScorecard> = {}): CasoScorecard =>
  casoScorecard("boton-primario", over);

const skill = (over: Partial<SkillScorecard> = {}): SkillScorecard => ({
  ...skillScorecard("implement-component", [caso()]),
  ...over,
});

/** El JSON tal como vive en `reports/versiones/<hash>.json`. */
const version = (
  arbolHash: string,
  skills: SkillScorecard[] = [skill()],
  pin: Scorecard["pin"] = PIN,
): ScorecardDeVersion => versionDeFixture(arbolHash, skills, { pin });

describe("scorecardDeVersion: la forma de lo versionado", () => {
  const scorecard = (over: Partial<Scorecard> = {}): Scorecard => ({
    pin: { ...PIN, repo: "C:/Users/alguien/desy-skills" },
    arbolHash: HASH_A,
    skills: [skill()],
    ...over,
  });

  it("lleva el hash, el Pin y los Skills, sin re-envolver el scorecard", () => {
    const v = scorecardDeVersion(scorecard());

    expect(v.arbolHash).toBe(HASH_A);
    expect(v.skills).toEqual([skill()]);
    // Sin `arbolHash` duplicado en `pin` ni un envoltorio tipo `{ scorecard: … }`:
    // la versión es el scorecard con su identidad al lado.
    expect(Object.keys(v).sort()).toEqual(["arbolHash", "pin", "skills"]);
  });

  it("no versiona la ruta del checkout local del Pin (ADR-0015)", () => {
    const v = scorecardDeVersion(
      scorecard({ pin: { ref: "local", commit: "local", fecha: "2026-10-28", repo: "C:/Users/alguien/desy-skills" } }),
    );

    expect(v.pin).toEqual({ ref: "local", commit: "local", fecha: "2026-10-28" });
    expect(JSON.stringify(v)).not.toContain("alguien");
  });

  it("versiona el pin del starter cuando la corrida lo declara (ticket 39)", () => {
    const starter = {
      ref: "37748bd",
      commit: "37748bdede1ba8d5b0190f24cdbc14c91f7059f5",
      fecha: "2026-07-24",
      repo: "https://bitbucket.org/sdaragon/desy-html-starter.git",
    };
    const v = scorecardDeVersion(scorecard({ starter }));

    expect(v.starter).toEqual(starter);
  });

  it("copia el modelo con el que se midió, y no lo inventa si falta (ticket 03)", () => {
    const modelo = "deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214";
    const conModelo = scorecardDeVersion(scorecard({ modelo }));

    expect(conModelo.modelo).toBe(modelo);
    // Sin el dato en el Scorecard, el fichero de versión no declara ninguno.
    expect(scorecardDeVersion(scorecard())).not.toHaveProperty("modelo");
  });

  it("sin arbolHash no hay versión que versionar", () => {
    expect(() => scorecardDeVersion(scorecard({ arbolHash: undefined }))).toThrow(
      /arbolHash/,
    );
  });

  it("se serializa como JSON con salto final y se vuelve a leer entero", () => {
    const original = scorecardDeVersion(scorecard());
    const texto = serializarVersion(original);

    expect(texto.endsWith("\n")).toBe(true);
    expect(validarVersion(JSON.parse(texto))).toEqual(original);
  });

  it("rechaza un JSON que no dice de qué versión habla", () => {
    expect(() => validarVersion({ pin: PIN, skills: [] })).toThrow(/arbolHash/);
    expect(() => validarVersion({ arbolHash: "", pin: PIN, skills: [] })).toThrow(/arbolHash/);
    expect(() => validarVersion(null)).toThrow(/objeto/);
  });
});

describe("diffDeVersiones: dos JSON de fixture (ticket 09)", () => {
  it("un Caso que pasa en las dos versiones no cambia", () => {
    const diff = diffDeVersiones(version(HASH_A), version(HASH_B));

    expect(diff.a.arbolHash).toBe(HASH_A);
    expect(diff.b.arbolHash).toBe(HASH_B);
    expect(diff.resumen).toEqual({ casos: 0, skills: 0 });
    expect(diff.casos).toHaveLength(1);
    expect(diff.casos[0]!.cambio).toBe(false);
    // Los dos lados se listan igual: la fila no cambia, y se ve.
    expect(diff.casos[0]!.antes).toEqual(diff.casos[0]!.despues);
  });

  it("SUSPENDE → PASA con las cuentas de entrega es un cambio", () => {
    const antes = version(HASH_A, [
      skill({ casos: [caso({ veredicto: "SUSPENDE", correctas: 0, entregoMal: 3 })], pasados: 0, suspendidos: 1 }),
    ]);
    const despues = version(HASH_B, [
      skill({ casos: [caso({ veredicto: "PASA", correctas: 3, entregoMal: 0 })], pasados: 1, suspendidos: 0 }),
    ]);

    const diff = diffDeVersiones(antes, despues);
    const fila = diff.casos[0]!;

    expect(fila.cambio).toBe(true);
    expect(fila.antes).toEqual({ veredicto: "SUSPENDE", correctas: 0, entregoMal: 3, sinEntregar: 0 });
    expect(fila.despues).toEqual({ veredicto: "PASA", correctas: 3, entregoMal: 0, sinEntregar: 0 });
    expect(diff.skills[0]!.cambio).toBe(true);
    expect(diff.skills[0]!.antes).toEqual({ pasados: 0, suspendidos: 1, indeterminados: 0 });
    expect(diff.skills[0]!.despues).toEqual({ pasados: 1, suspendidos: 0, indeterminados: 0 });
    expect(diff.resumen).toEqual({ casos: 1, skills: 1 });
  });

  it("mismo veredicto pero distinto «sin entregar» también cambia", () => {
    // El caso que el veredicto esconde: las dos versiones PASA, y lo que cambió
    // fue la tasa de entrega. Comparar sólo el veredicto lo diría «sin cambios».
    const antes = version(HASH_A, [skill({ casos: [caso({ correctas: 1, sinArtefacto: 2 })] })]);
    const despues = version(HASH_B, [skill({ casos: [caso({ correctas: 3, sinArtefacto: 0 })] })]);

    const diff = diffDeVersiones(antes, despues);

    expect(diff.casos[0]!.cambio).toBe(true);
    expect(diff.casos[0]!.antes?.sinEntregar).toBe(2);
    expect(diff.casos[0]!.despues?.sinEntregar).toBe(0);
    // El Skill sigue con el mismo recuento: es el Caso el que cambió.
    expect(diff.skills[0]!.cambio).toBe(false);
  });

  it("un Caso que sólo existe en B se lista con `antes` ausente, no como «sin cambios»", () => {
    const despues = version(HASH_B, [
      skill({
        casos: [caso(), caso({ caso: "boton-secundario" })],
        pasados: 2,
      }),
    ]);

    const diff = diffDeVersiones(version(HASH_A), despues);
    const nuevo = diff.casos.find((c) => c.caso === "boton-secundario")!;

    expect(nuevo.cambio).toBe(true);
    expect(nuevo.antes).toBeUndefined();
    expect(nuevo.despues?.veredicto).toBe("PASA");
    expect(diff.resumen.casos).toBe(1);
  });

  it("un Skill que desaparece también es un cambio", () => {
    const antes = version(HASH_A, [
      skill(),
      skill({ skill: "validate-accessibility", casos: [caso({ caso: "checklist" })] }),
    ]);

    const diff = diffDeVersiones(antes, version(HASH_B));

    const retirado = diff.skills.find((s) => s.skill === "validate-accessibility")!;
    expect(retirado.cambio).toBe(true);
    expect(retirado.despues).toBeUndefined();
    expect(diff.skills.find((s) => s.skill === "implement-component")!.cambio).toBe(false);
  });

  it("el diff es simétrico en qué cambia, y el signo lo da el orden", () => {
    const a = version(HASH_A, [skill({ casos: [caso({ veredicto: "SUSPENDE", correctas: 0, entregoMal: 3 })] })]);
    const b = version(HASH_B, [skill({ casos: [caso({ veredicto: "PASA", correctas: 3, entregoMal: 0 })] })]);

    expect(diffDeVersiones(a, b).resumen).toEqual(diffDeVersiones(b, a).resumen);
    expect(diffDeVersiones(b, a).casos[0]!.antes?.veredicto).toBe("PASA");
  });
});

describe("renderDiff", () => {
  it("dice «sin cambios» y no dibuja tablas cuando las versiones coinciden", () => {
    const texto = renderDiff(diffDeVersiones(version(HASH_A), version(HASH_B)));

    expect(texto).toContain("Sin cambios");
    expect(texto).not.toContain("| Caso |");
  });

  it("por Caso y por Skill pone el antes → después de veredicto y cuentas", () => {
    const a = version(HASH_A, [skill({ casos: [caso({ veredicto: "SUSPENDE", correctas: 0, entregoMal: 3 })], pasados: 0, suspendidos: 1 })]);
    const b = version(HASH_B, [skill({ casos: [caso({ veredicto: "PASA", correctas: 3, entregoMal: 0 })], pasados: 1, suspendidos: 0 })]);

    const texto = renderDiff(diffDeVersiones(a, b));

    expect(texto).toContain("Cambian 1 Caso/s y 1 Skill/s");
    expect(texto).toContain("| implement-component/boton-primario | SUSPENDE · 0/3/0 | PASA · 3/0/0 | sí |");
    expect(texto).toContain("| implement-component | 0/1/0 | 1/0/0 | sí |");
  });

  it("un Caso que sólo existe en B se pinta como «— → …»", () => {
    const b = version(HASH_B, [skill({ casos: [caso(), caso({ caso: "boton-secundario" })], pasados: 2 })]);

    const texto = renderDiff(diffDeVersiones(version(HASH_A), b));

    expect(texto).toContain("| implement-component/boton-secundario | — | PASA · 3/0/0 | sí |");
  });
});

/**
 * Ticket 23: dos corridas del mismo árbol de skills compartían fichero y la
 * segunda borraba la primera. El 20/11 se lanzó la suite dos veces sin tocar
 * `vendor/` y de la primera no quedó medida: sólo el historial del shell sabía
 * que había existido.
 */
describe("agregarCorrida: la versión guarda su historia (ticket 23)", () => {
  const corrida = (veredicto: CasoScorecard["veredicto"]) =>
    version(HASH_A, [skill({ casos: [caso({ veredicto })], pasados: veredicto === "PASA" ? 1 : 0 })]);

  it("la primera corrida abre el historial con una entrada", () => {
    const conHistorial = agregarCorrida(undefined, corrida("PASA"), "2026-11-20T05:34:00.000Z");

    expect(conHistorial.corridas).toEqual([
      {
        fecha: "2026-11-20T05:34:00.000Z",
        veredictos: { "implement-component/boton-primario": "PASA" },
        cuentas: {
          "implement-component/boton-primario": {
            correctas: 3,
            entregas: 3,
            intentos: 3,
            conDato: 3,
            alcanzaronSkill: 3,
            hallazgosDeTrigger: 0,
          },
        },
      },
    ]);
    // `skills` sigue siendo la última corrida: el diff no cambia.
    expect(conHistorial.skills).toEqual(corrida("PASA").skills);
  });

  it("la segunda corrida no borra la primera", () => {
    const primera = agregarCorrida(undefined, corrida("SUSPENDE"), "2026-11-19T23:54:00.000Z");
    const segunda = agregarCorrida(primera, corrida("PASA"), "2026-11-20T05:34:00.000Z");

    expect(segunda.corridas?.map((c) => c.veredictos["implement-component/boton-primario"])).toEqual([
      "SUSPENDE",
      "PASA",
    ]);
    expect(segunda.skills[0]!.casos[0]!.veredicto).toBe("PASA");
  });

  it("un legado sin historial se abre con su propia medida, no se pierde", () => {
    const legado = version(HASH_A, [skill({ casos: [caso({ veredicto: "SUSPENDE" })] })]);
    const conHistorial = agregarCorrida(legado, corrida("PASA"), "2026-11-20T05:34:00.000Z");

    expect(conHistorial.corridas).toHaveLength(2);
    // La fecha del legado es la del Pin: es lo único que el fichero guarda.
    expect(conHistorial.corridas?.[0]?.fecha).toBe(PIN.fecha);
  });

  it("el historial tiene tope: no crece sin fin", () => {
    let actual: ScorecardDeVersion | undefined;
    for (let i = 0; i < 12; i++) {
      actual = agregarCorrida(actual, corrida("PASA"), `2026-11-20T${String(i).padStart(2, "0")}:00:00.000Z`, 3);
    }
    expect(actual?.corridas).toHaveLength(3);
    expect(actual?.corridas?.at(-1)?.fecha).toBe("2026-11-20T11:00:00.000Z");
  });

  it("un fichero con historial se valida, y uno con `corridas` que no es lista no", () => {
    expect(() => validarVersion({ ...version(HASH_A), corridas: [] })).not.toThrow();
    expect(() => validarVersion({ ...version(HASH_A), corridas: "no" })).toThrow(/corridas/);
  });
});

/**
 * Ticket 03: el historial guarda las cuentas de cada corrida y el modelo con el
 * que se midió, para poder reconstruir la tasa entre suites sin volver a correr.
 */
describe("agregarCorrida: cuentas y modelo por corrida (ticket 03)", () => {
  const corrida = (
    veredicto: CasoScorecard["veredicto"],
    modelo?: string,
  ): ScorecardDeVersion => ({
    ...version(HASH_A, [
      skill({
        casos: [
          caso({
            veredicto,
            correctas: veredicto === "PASA" ? 3 : 0,
            entregoMal: veredicto === "PASA" ? 0 : 3,
          }),
        ],
        pasados: veredicto === "PASA" ? 1 : 0,
        suspendidos: veredicto === "SUSPENDE" ? 1 : 0,
      }),
    ]),
    ...(modelo === undefined ? {} : { modelo }),
  });

  it("la primera corrida guarda el modelo y las cuentas de cada Caso", () => {
    const nueva = corrida("PASA", MODELO_1214);
    nueva.skills[0]!.casos[0] = caso({
      correctas: 2,
      entregas: 3,
      intentos: 4,
      conDato: 3,
      alcanzaronSkill: 3,
      hallazgosDeTrigger: 1,
    });

    const conHistorial = agregarCorrida(undefined, nueva, "2026-11-20T05:34:00.000Z");

    expect(conHistorial.corridas).toEqual([
      {
        fecha: "2026-11-20T05:34:00.000Z",
        modelo: MODELO_1214,
        veredictos: { "implement-component/boton-primario": "PASA" },
        cuentas: {
          "implement-component/boton-primario": cuentas({
            correctas: 2,
            intentos: 4,
            hallazgosDeTrigger: 1,
          }),
        },
      },
    ]);
  });

  it("dos corridas con cuentas conservan las de cada una y no pisan veredictos", () => {
    const primera = agregarCorrida(
      undefined,
      corrida("SUSPENDE", MODELO_1214),
      "2026-11-19T23:54:00.000Z",
    );
    const segunda = agregarCorrida(
      primera,
      corrida("PASA", MODELO_1214),
      "2026-11-20T05:34:00.000Z",
    );

    expect(segunda.corridas).toHaveLength(2);
    expect(segunda.corridas?.[0]?.veredictos).toEqual({
      "implement-component/boton-primario": "SUSPENDE",
    });
    expect(segunda.corridas?.[0]?.cuentas).toEqual({
      "implement-component/boton-primario": cuentas({ correctas: 0 }),
    });
    expect(segunda.corridas?.[1]?.veredictos).toEqual({
      "implement-component/boton-primario": "PASA",
    });
    expect(segunda.corridas?.[1]?.cuentas).toEqual({
      "implement-component/boton-primario": cuentas({ correctas: 3 }),
    });
    // `skills` sigue siendo la última corrida y la anterior no se muta.
    expect(segunda.skills[0]!.casos[0]!.veredicto).toBe("PASA");
    expect(primera.corridas?.[0]?.veredictos).toEqual({
      "implement-component/boton-primario": "SUSPENDE",
    });
  });

  it("una corrida de otro modelo declara el suyo sin reescribir el de la anterior", () => {
    const primera = agregarCorrida(
      undefined,
      corrida("SUSPENDE", MODELO_1017),
      "2026-11-19T23:54:00.000Z",
    );
    const segunda = agregarCorrida(
      primera,
      corrida("PASA", MODELO_1214),
      "2026-11-20T05:34:00.000Z",
    );

    expect(segunda.corridas?.map((c) => c.modelo)).toEqual([MODELO_1017, MODELO_1214]);
    expect(segunda.modelo).toBe(MODELO_1214);
  });

  it("un fichero antiguo sin cuentas ni modelo se valida sin rellenar ceros", () => {
    const antiguo = {
      arbolHash: HASH_A,
      pin: PIN,
      skills: [skill()],
      corridas: [
        {
          fecha: "2026-11-19T23:54:00.000Z",
          veredictos: { "implement-component/boton-primario": "PASA" },
        },
      ],
    };
    const leida = validarVersion(JSON.parse(serializarVersion(antiguo as ScorecardDeVersion)));

    expect(leida).not.toHaveProperty("modelo");
    expect(leida.corridas?.[0]).not.toHaveProperty("modelo");
    expect(leida.corridas?.[0]).not.toHaveProperty("cuentas");
    expect(leida.corridas?.[0]?.cuentas).toBeUndefined();
    expect(leida.corridas?.[0]?.veredictos).toEqual({
      "implement-component/boton-primario": "PASA",
    });
  });

  it("abrir el historial de un legado no le inventa cuentas ni modelo a la corrida vieja", () => {
    const legado = version(HASH_A, [skill({ casos: [caso({ veredicto: "SUSPENDE" })] })]);
    const conHistorial = agregarCorrida(
      legado,
      corrida("PASA", MODELO_1214),
      "2026-11-20T05:34:00.000Z",
    );

    expect(conHistorial.corridas?.[0]).toEqual({
      fecha: PIN.fecha,
      veredictos: { "implement-component/boton-primario": "SUSPENDE" },
    });
    expect(conHistorial.corridas?.[1]?.modelo).toBe(MODELO_1214);
    expect(conHistorial.corridas?.[1]?.cuentas?.["implement-component/boton-primario"]).toBeDefined();
  });

  it("el historial con cuentas y modelo va y vuelve entero por JSON", () => {
    const original = agregarCorrida(
      undefined,
      corrida("PASA", MODELO_1214),
      "2026-11-20T05:34:00.000Z",
    );
    const leida = validarVersion(JSON.parse(serializarVersion(original)));

    expect(leida).toEqual(original);
    expect(leida.modelo).toBe(MODELO_1214);
    expect(leida.corridas?.[0]?.modelo).toBe(MODELO_1214);
    expect(leida.corridas?.[0]?.cuentas?.["implement-component/boton-primario"]).toEqual(
      cuentas(),
    );
  });

  it("el tope por defecto sigue siendo 10 corridas", () => {
    let actual: ScorecardDeVersion | undefined;
    for (let i = 0; i < 12; i++) {
      actual = agregarCorrida(
        actual,
        corrida("PASA", MODELO_1214),
        `2026-11-20T${String(i).padStart(2, "0")}:00:00.000Z`,
      );
    }

    expect(CORRIDAS_QUE_SE_GUARDAN).toBe(10);
    expect(actual?.corridas).toHaveLength(10);
    expect(actual?.corridas?.[0]?.fecha).toBe("2026-11-20T02:00:00.000Z");
    expect(actual?.corridas?.at(-1)?.fecha).toBe("2026-11-20T11:00:00.000Z");
  });
});

describe("control sin skill en la versión (ticket 12)", () => {
  const CONTROL = {
    "implement-component/boton-primario": cuentasControl({
      correctas: 1,
      entregas: 2,
      intentos: 3,
    }),
  };

  const scorecard = (over: Partial<Scorecard> = {}): Scorecard => ({
    pin: { ...PIN, repo: "C:/Users/alguien/desy-skills" },
    arbolHash: HASH_A,
    skills: [skill()],
    ...over,
  });

  it("scorecardDeVersion copia el control y no lo inventa si falta", () => {
    expect(scorecardDeVersion(scorecard({ control: CONTROL })).control).toEqual(CONTROL);
    expect(scorecardDeVersion(scorecard())).not.toHaveProperty("control");
  });

  it("agregarCorrida copia el control a la corrida nueva sin meterlo en veredictos ni cuentas normales", () => {
    const nueva: ScorecardDeVersion = {
      ...version(HASH_A, [skill()]),
      control: CONTROL,
    };

    const conHistorial = agregarCorrida(undefined, nueva, "2026-11-20T05:34:00.000Z");

    expect(conHistorial.control).toEqual(CONTROL);
    expect(conHistorial.corridas?.[0]?.control).toEqual(CONTROL);
    expect(conHistorial.corridas?.[0]?.veredictos).toEqual({
      "implement-component/boton-primario": "PASA",
    });
    expect(conHistorial.corridas?.[0]?.cuentas).toEqual({
      "implement-component/boton-primario": cuentas(),
    });
    expect(conHistorial.corridas?.[0]?.veredictos).not.toHaveProperty("control");
  });

  it("un Scorecard solo de control conserva skills y pin de la versión anterior y no inventa veredictos ni cuentas normales", () => {
    const anterior = version(HASH_A, [
      skill({
        casos: [caso({ veredicto: "SUSPENDE", correctas: 0, entregoMal: 3 })],
        pasados: 0,
        suspendidos: 1,
      }),
    ]);
    const soloControl: ScorecardDeVersion = {
      ...version(HASH_A, []),
      pin: { ...PIN, commit: "otro-commit", fecha: "2026-11-21" },
      control: CONTROL,
    };

    const conHistorial = agregarCorrida(
      anterior,
      soloControl,
      "2026-11-21T05:34:00.000Z",
    );

    expect(conHistorial.skills).toEqual(anterior.skills);
    expect(conHistorial.pin).toEqual(anterior.pin);
    expect(conHistorial.control).toEqual(CONTROL);
    expect(conHistorial.corridas?.at(-1)?.control).toEqual(CONTROL);
    expect(conHistorial.corridas?.at(-1)?.veredictos).toEqual({});
    expect(conHistorial.corridas?.at(-1)).not.toHaveProperty("cuentas");
    // La corrida anterior sigue intacta.
    expect(conHistorial.corridas?.[0]?.veredictos).toEqual({
      "implement-component/boton-primario": "SUSPENDE",
    });
  });

  it("sin versión anterior, un Scorecard solo de control deja skills vacío", () => {
    const soloControl: ScorecardDeVersion = { ...version(HASH_A, []), control: CONTROL };

    const conHistorial = agregarCorrida(
      undefined,
      soloControl,
      "2026-11-21T05:34:00.000Z",
    );

    expect(conHistorial.skills).toEqual([]);
    expect(conHistorial.control).toEqual(CONTROL);
    expect(conHistorial.corridas).toHaveLength(1);
    expect(conHistorial.corridas?.[0]?.control).toEqual(CONTROL);
    expect(conHistorial.corridas?.[0]).not.toHaveProperty("cuentas");
  });

  it("el control va y vuelve entero por JSON", () => {
    const original = agregarCorrida(
      undefined,
      { ...version(HASH_A, [skill()]), control: CONTROL },
      "2026-11-20T05:34:00.000Z",
    );

    const leida = validarVersion(JSON.parse(serializarVersion(original)));

    expect(leida).toEqual(original);
    expect(leida.control).toEqual(CONTROL);
    expect(leida.corridas?.[0]?.control).toEqual(CONTROL);
  });

  it("un fichero antiguo sin control se sigue validando", () => {
    const antiguo = { arbolHash: HASH_A, pin: PIN, skills: [skill()] };

    const leida = validarVersion(JSON.parse(serializarVersion(antiguo as ScorecardDeVersion)));

    expect(leida).not.toHaveProperty("control");
  });

  it("un control antiguo con los campos normales a cero se sigue validando", () => {
    const antiguo = {
      arbolHash: HASH_A,
      pin: PIN,
      skills: [skill()],
      control: {
        "implement-component/boton-primario": {
          correctas: 1,
          entregas: 2,
          intentos: 3,
          conDato: 0,
          alcanzaronSkill: 0,
          hallazgosDeTrigger: 0,
        },
      },
    };

    const leida = validarVersion(JSON.parse(serializarVersion(antiguo as ScorecardDeVersion)));

    expect(leida.control?.["implement-component/boton-primario"]).toMatchObject({
      correctas: 1,
      entregas: 2,
      intentos: 3,
    });
  });

  it("diffDeVersiones ignora el control y sigue comparando veredictos y skills", () => {
    const a: ScorecardDeVersion = { ...version(HASH_A, [skill()]), control: CONTROL };
    const b: ScorecardDeVersion = {
      ...version(HASH_B, [skill()]),
      control: {
        "implement-component/boton-primario": cuentasControl({
          correctas: 0,
          entregas: 3,
          intentos: 3,
        }),
      },
    };

    expect(diffDeVersiones(a, b).resumen).toEqual({ casos: 0, skills: 0 });
  });
});

describe("invalidaciones explícitas de una corrida", () => {
  const INVALIDACION = {
    motivo: "Falso positivo del grader, remedido",
    fecha: "2026-12-21",
  };

  it("una corrida con invalidaciones va y vuelve entera por JSON y se valida", () => {
    const v: ScorecardDeVersion = {
      ...version(HASH_A),
      corridas: [
        {
          fecha: "2026-11-20T05:34:00.000Z",
          modelo: MODELO_1214,
          veredictos: { "implement-component/boton-primario": "SUSPENDE" },
          cuentas: { "implement-component/boton-primario": cuentas({ correctas: 0 }) },
          invalidaciones: { "implement-component/boton-primario": INVALIDACION },
        },
      ],
    };

    const leida = validarVersion(JSON.parse(serializarVersion(v)));

    expect(leida).toEqual(v);
    expect(
      leida.corridas?.[0]?.invalidaciones?.["implement-component/boton-primario"],
    ).toEqual(INVALIDACION);
  });

  it("rechaza invalidaciones que no son un objeto o que no traen motivo y fecha", () => {
    const corridaBase = {
      fecha: "2026-11-20T05:34:00.000Z",
      veredictos: {},
    };
    const base = { ...version(HASH_A), corridas: [corridaBase] };

    expect(() =>
      validarVersion({
        ...base,
        corridas: [{ ...corridaBase, invalidaciones: "no" }],
      }),
    ).toThrow(/invalidaciones/);
    expect(() =>
      validarVersion({
        ...base,
        corridas: [
          {
            ...corridaBase,
            invalidaciones: { "implement-component/boton-primario": { motivo: "x" } },
          },
        ],
      }),
    ).toThrow(/invalidación inválida/);
  });

  it("agregarCorrida conserva las invalidaciones de las corridas anteriores", () => {
    const primera: ScorecardDeVersion = {
      ...version(HASH_A),
      corridas: [
        {
          fecha: "2026-11-19T23:54:00.000Z",
          veredictos: { "implement-component/boton-primario": "SUSPENDE" },
          invalidaciones: { "implement-component/boton-primario": INVALIDACION },
        },
      ],
    };

    const segunda = agregarCorrida(
      primera,
      version(HASH_A),
      "2026-11-20T05:34:00.000Z",
    );

    expect(segunda.corridas).toHaveLength(2);
    expect(segunda.corridas?.[0]?.invalidaciones).toEqual({
      "implement-component/boton-primario": INVALIDACION,
    });
  });
});

describe("diffDeVersiones: los campos nuevos no cambian lo que compara (ticket 03)", () => {
  it("sigue leyendo veredictos y skills aunque las versiones traigan modelo y cuentas", () => {
    const cuentasDeLaCorrida: Record<string, CuentasDeCaso> = {
      "implement-component/boton-primario": cuentas(),
    };
    const a: ScorecardDeVersion = {
      ...version(HASH_A),
      modelo: MODELO_1017,
      corridas: [
        {
          fecha: "2026-11-19T23:54:00.000Z",
          modelo: MODELO_1017,
          veredictos: { "implement-component/boton-primario": "PASA" },
          cuentas: cuentasDeLaCorrida,
        },
      ],
    };
    const b: ScorecardDeVersion = {
      ...version(HASH_B),
      modelo: MODELO_1214,
      corridas: [
        {
          fecha: "2026-11-20T05:34:00.000Z",
          modelo: MODELO_1214,
          veredictos: { "implement-component/boton-primario": "PASA" },
          cuentas: cuentasDeLaCorrida,
        },
      ],
    };

    expect(diffDeVersiones(a, b).resumen).toEqual({ casos: 0, skills: 0 });
  });
});
