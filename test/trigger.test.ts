import { describe, expect, it, vi } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Pin } from "../src/pin.js";
import { MODELO_FIJO, type RunDeps, type Sandbox } from "../src/runner.js";
import {
  cargarSetDeTrigger,
  cargarSetsDeTrigger,
  correrSetDeTrigger,
  correrSetsDeTrigger,
  escribirInformeDeTrigger,
  existeSkillEnArbol,
  normalizarSkillDeTrigger,
  parseSetDeTrigger,
  renderInformeDeTrigger,
  type InformeDeTrigger,
  type SetDeTrigger,
} from "../src/trigger.js";

/**
 * El set de trigger es un formato declarativo propio (ticket 10): un fichero
 * `triggers/<skill>.json` con el skill objetivo y prompts que **deben** o **no
 * deben** dispararlo. Aquí se fija la forma y los errores del cargador, sin red
 * ni SUT: los prompts son datos, no Casos con Grade.
 */

function conDirTemporal<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "trigger-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("set de trigger: formato y validación", () => {
  it("acepta un set válido y normaliza el skill objetivo (quita desy-)", () => {
    const set = parseSetDeTrigger({
      skill: "desy-implement-component",
      prompts: [
        { id: "boton", prompt: "Implementa un botón primario", debe: true },
        { id: "elegir-libreria", prompt: "¿Qué librería uso?", debe: false },
      ],
    });

    expect(set.skill).toBe("implement-component");
    expect(set.prompts).toHaveLength(2);
    expect(set.prompts[0]).toEqual({
      id: "boton",
      prompt: "Implementa un botón primario",
      debe: true,
    });
    expect(normalizarSkillDeTrigger("desy-implement-component")).toBe("implement-component");
    expect(normalizarSkillDeTrigger("implement-component")).toBe("implement-component");
  });

  it("rechaza un skill vacío o que no es un nombre de skill", () => {
    expect(() => parseSetDeTrigger({ skill: "", prompts: [] })).toThrow(/"skill"/);
    expect(() => parseSetDeTrigger({ skill: "../fuera", prompts: [] })).toThrow(
      /nombre de skill válido/,
    );
  });

  it("rechaza prompts ausentes, vacíos o que no son lista", () => {
    expect(() => parseSetDeTrigger({ skill: "implement-component" })).toThrow(/"prompts"/);
    expect(() => parseSetDeTrigger({ skill: "implement-component", prompts: [] })).toThrow(
      /lista no vacía/,
    );
    expect(() => parseSetDeTrigger({ skill: "implement-component", prompts: "x" })).toThrow(
      /"prompts"/,
    );
  });

  it("rechaza un prompt con id o texto vacío y debe que no es booleano", () => {
    expect(() =>
      parseSetDeTrigger({
        skill: "implement-component",
        prompts: [{ id: "", prompt: "algo", debe: true }],
      }),
    ).toThrow(/"id"/);
    expect(() =>
      parseSetDeTrigger({
        skill: "implement-component",
        prompts: [{ id: "uno", prompt: "   ", debe: true }],
      }),
    ).toThrow(/"prompt"/);
    expect(() =>
      parseSetDeTrigger({
        skill: "implement-component",
        prompts: [{ id: "uno", prompt: "algo", debe: "sí" }],
      }),
    ).toThrow(/"debe"/);
  });

  it("rechaza ids de prompt repetidos", () => {
    expect(() =>
      parseSetDeTrigger({
        skill: "implement-component",
        prompts: [
          { id: "repetido", prompt: "uno", debe: true },
          { id: "repetido", prompt: "dos", debe: false },
        ],
      }),
    ).toThrow(/repetido/);
  });

  it("cargarSetDeTrigger falla con un mensaje claro si el JSON no parsea", () => {
    conDirTemporal((dir) => {
      const path = join(dir, "roto.json");
      writeFileSync(path, "{ no es json", "utf8");
      expect(() => cargarSetDeTrigger(path)).toThrow(/no es JSON parseable/);
    });
  });

  it("cargarSetsDeTrigger carga los sets y filtra por skill normalizado", () => {
    conDirTemporal((dir) => {
      writeFileSync(
        join(dir, "implement-component.json"),
        JSON.stringify({
          skill: "implement-component",
          prompts: [{ id: "uno", prompt: "Implementa un botón", debe: true }],
        }),
        "utf8",
      );
      writeFileSync(
        join(dir, "choose-library.json"),
        JSON.stringify({
          skill: "desy-choose-library",
          prompts: [{ id: "dos", prompt: "Elige librería", debe: true }],
        }),
        "utf8",
      );

      const todos = cargarSetsDeTrigger(dir);
      expect(todos.map((s) => s.skill)).toEqual(["choose-library", "implement-component"]);

      const uno = cargarSetsDeTrigger(dir, "desy-implement-component");
      expect(uno.map((s) => s.skill)).toEqual(["implement-component"]);
    });
  });

  it("cargarSetsDeTrigger falla si el filtro no casa o no hay sets", () => {
    conDirTemporal((dir) => {
      expect(() => cargarSetsDeTrigger(dir)).toThrow(/No hay sets de trigger/);

      writeFileSync(
        join(dir, "implement-component.json"),
        JSON.stringify({
          skill: "implement-component",
          prompts: [{ id: "uno", prompt: "Implementa un botón", debe: true }],
        }),
        "utf8",
      );
      expect(() => cargarSetsDeTrigger(dir, "no-existe")).toThrow(
        /No hay sets de trigger para el skill "no-existe"/,
      );
    });
  });
});

const PIN: Pin = {
  ref: "7d89a83",
  commit: "7d89a83",
  fecha: "2026-12-19",
  repo: "https://github.com/minilama2222/desy-skills",
};

function sandboxDoble(): Sandbox {
  return {
    workDir: "/tmp/trigger-sandbox/work",
    home: "/tmp/trigger-sandbox/home",
    configDir: "/tmp/trigger-sandbox/home/.config/opencode",
    skillsDir: "/tmp/trigger-sandbox/skills",
    copySkills: vi.fn(),
    configurar: vi.fn(),
    listArtefactos: () => [],
    cleanup: vi.fn(),
  };
}

/** Doble del SUT: cada prompt devuelve el Flujo que el test le asocia. */
function depsConFlujos(flujos: Record<string, string[]>): RunDeps {
  return {
    sandbox: { create: () => sandboxDoble() },
    command: {
      run: (args) => {
        const prompt = args[args.length - 1]!;
        const flujo = flujos[prompt] ?? [];
        return {
          stdout: "",
          stderr: flujo.map((paso) => `→ Skill "desy-${paso}"`).join("\n"),
          code: 0,
        };
      },
    },
  };
}

const PROMPT_BOTON = "Implementa un botón primario con el macro componentButton";
const PROMPT_LIBRERIA = "Recomienda qué librería DESY usar para un portal turístico";

function setCon(prompts: SetDeTrigger["prompts"], skill = "desy-implement-component"): SetDeTrigger {
  return { skill: normalizarSkillDeTrigger(skill), prompts };
}

describe("set de trigger: acierto/fallo con doble del SUT (sin red)", () => {
  it("un «debe» que dispara el skill acierta", async () => {
    const set = setCon([{ id: "boton", prompt: PROMPT_BOTON, debe: true }]);
    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps: depsConFlujos({ [PROMPT_BOTON]: ["preflight-check", "implement-component"] }),
    });

    expect(informe.skill).toBe("implement-component");
    expect(informe.prompts[0]).toMatchObject({
      id: "boton",
      debe: true,
      invoco: true,
      acierto: true,
      flujoObservado: ["preflight-check", "implement-component"],
    });
    expect(informe.aciertos).toBe(1);
    expect(informe.fallos).toBe(0);
  });

  it("un «debe» que no dispara el skill falla", async () => {
    const set = setCon([{ id: "boton", prompt: PROMPT_BOTON, debe: true }]);
    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps: depsConFlujos({ [PROMPT_BOTON]: ["preflight-check"] }),
    });

    expect(informe.prompts[0]).toMatchObject({
      invoco: false,
      acierto: false,
      flujoObservado: ["preflight-check"],
    });
    expect(informe.aciertos).toBe(0);
    expect(informe.fallos).toBe(1);
  });

  it("un «no debe» que dispara el skill falla", async () => {
    const set = setCon([{ id: "libreria", prompt: PROMPT_LIBRERIA, debe: false }]);
    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps: depsConFlujos({ [PROMPT_LIBRERIA]: ["preflight-check", "implement-component"] }),
    });

    expect(informe.prompts[0]).toMatchObject({
      debe: false,
      invoco: true,
      acierto: false,
      flujoObservado: ["preflight-check", "implement-component"],
    });
    expect(informe.fallos).toBe(1);
  });

  it("un «no debe» que no dispara el skill acierta", async () => {
    const set = setCon([{ id: "libreria", prompt: PROMPT_LIBRERIA, debe: false }]);
    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps: depsConFlujos({ [PROMPT_LIBRERIA]: ["preflight-check", "choose-library"] }),
    });

    expect(informe.prompts[0]).toMatchObject({
      debe: false,
      invoco: false,
      acierto: true,
      flujoObservado: ["preflight-check", "choose-library"],
    });
    expect(informe.aciertos).toBe(1);
  });

  it("un fallo del SUT se registra como error y no tumba el resto del set", async () => {
    const set = setCon([
      { id: "rompe", prompt: PROMPT_BOTON, debe: true },
      { id: "sigue", prompt: PROMPT_LIBRERIA, debe: false },
    ]);
    const deps: RunDeps = {
      sandbox: { create: () => sandboxDoble() },
      command: {
        run: (args) => {
          const prompt = args[args.length - 1]!;
          if (prompt === PROMPT_BOTON) throw new Error("No se encontró el binario `opencode`");
          return {
            stdout: "",
            stderr: '→ Skill "desy-choose-library"',
            code: 0,
          };
        },
      },
    };

    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps,
    });

    expect(informe.prompts[0]).toMatchObject({
      id: "rompe",
      invoco: false,
      acierto: false,
      flujoObservado: [],
      error: "No se encontró el binario `opencode`",
    });
    expect(informe.prompts[1]).toMatchObject({
      id: "sigue",
      invoco: false,
      acierto: true,
    });
    expect(informe.fallos).toBe(1);
    expect(informe.aciertos).toBe(1);
  });

  it("una Ejecución sin dato por infraestructura no acierta aunque no invoque", async () => {
    const set = setCon([{ id: "timeout", prompt: PROMPT_LIBRERIA, debe: false }]);
    const deps: RunDeps = {
      sandbox: { create: () => sandboxDoble() },
      command: {
        run: () => ({
          stdout: "",
          stderr:
            "El SUT no respondió en 1200000 ms (techo de pared, ticket 21): se ha cortado",
          code: 1,
        }),
      },
    };

    const informe = await correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps,
    });

    expect(informe.prompts[0]).toMatchObject({
      invoco: false,
      acierto: false,
      flujoObservado: [],
    });
    expect(informe.prompts[0]?.error).toMatch(/Ejecución sin dato \(tiempo\)/);
  });
});

describe("set de trigger: informe JSON + markdown", () => {
  async function informeDeEjemplo(): Promise<InformeDeTrigger> {
    const set = setCon([
      { id: "boton", prompt: PROMPT_BOTON, debe: true },
      { id: "libreria", prompt: PROMPT_LIBRERIA, debe: false },
    ]);
    return correrSetDeTrigger(set, {
      pin: PIN,
      fecha: "2026-12-19",
      deps: depsConFlujos({
        [PROMPT_BOTON]: ["preflight-check", "implement-component"],
        [PROMPT_LIBRERIA]: ["preflight-check", "implement-component"],
      }),
    });
  }

  it("lleva fecha, Pin, arbolHash, modelo, skill y el detalle por prompt", async () => {
    const informe = await informeDeEjemplo();

    expect(informe.fecha).toBe("2026-12-19");
    expect(informe.pin).toEqual({
      ref: PIN.ref,
      commit: PIN.commit,
      fecha: PIN.fecha,
      repo: PIN.repo,
    });
    expect(informe.arbolHash).toMatch(/^[0-9a-f]{64}$/);
    expect(informe.modelo).toBe(MODELO_FIJO);
    expect(informe.skill).toBe("implement-component");
    expect(informe.prompts.map((p) => [p.id, p.acierto])).toEqual([
      ["boton", true],
      ["libreria", false],
    ]);
    expect(informe.aciertos).toBe(1);
    expect(informe.fallos).toBe(1);
  });

  it("el markdown muestra Pin, árbol, modelo, acierto/fallo y Flujo observado", async () => {
    const informe = await informeDeEjemplo();
    const md = renderInformeDeTrigger(informe);

    expect(md).toContain("# Trigger — implement-component");
    expect(md).toContain(`Pin: ${PIN.commit} (${PIN.fecha})`);
    expect(md).toContain(`Árbol: ${informe.arbolHash}`);
    expect(md).toContain(`Modelo: ${MODELO_FIJO}`);
    expect(md).toContain("`boton`");
    expect(md).toContain("acierto");
    expect(md).toContain("fallo");
    expect(md).toContain("preflight-check → implement-component");
    expect(md).toContain("Aciertos: 1/2 · Fallos: 1");
  });

  it("escribirInformeDeTrigger persiste <skill>.json y <skill>.md", async () => {
    const informe = await informeDeEjemplo();
    conDirTemporal((dir) => {
      const rutas = escribirInformeDeTrigger(dir, informe);

      expect(rutas.json).toBe(join(dir, "implement-component.json"));
      expect(rutas.md).toBe(join(dir, "implement-component.md"));
      expect(existsSync(rutas.json)).toBe(true);
      expect(existsSync(rutas.md)).toBe(true);
      expect(JSON.parse(readFileSync(rutas.json, "utf8"))).toEqual(informe);
      expect(readFileSync(rutas.md, "utf8")).toContain("# Trigger — implement-component");
      expect(readFileSync(rutas.md, "utf8")).toContain("`libreria`");
    });
  });

  it("correrSetsDeTrigger corre cada set y deja sus dos ficheros en dirSalida", async () => {
    const set = setCon([{ id: "boton", prompt: PROMPT_BOTON, debe: true }]);
    const dir = mkdtempSync(join(tmpdir(), "trigger-"));
    try {
      const informes = await correrSetsDeTrigger([set], {
        dirSalida: dir,
        pin: PIN,
        fecha: "2026-12-19",
        deps: depsConFlujos({ [PROMPT_BOTON]: ["implement-component"] }),
      });
      expect(informes).toHaveLength(1);
      expect(existsSync(join(dir, "implement-component.json"))).toBe(true);
      expect(existsSync(join(dir, "implement-component.md"))).toBe(true);
      const md = readFileSync(join(dir, "implement-component.md"), "utf8");
      expect(md).toContain("acierto");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("correrSetsDeTrigger avisa al empezar y al terminar cada set", async () => {
    const setA = setCon([{ id: "boton", prompt: PROMPT_BOTON, debe: true }]);
    const setB = setCon(
      [{ id: "libreria", prompt: PROMPT_LIBRERIA, debe: false }],
      "desy-choose-library",
    );
    const eventos: string[] = [];
    const dir = mkdtempSync(join(tmpdir(), "trigger-"));
    try {
      await correrSetsDeTrigger([setA, setB], {
        dirSalida: dir,
        pin: PIN,
        fecha: "2026-12-19",
        deps: depsConFlujos({
          [PROMPT_BOTON]: ["implement-component"],
          [PROMPT_LIBRERIA]: ["preflight-check"],
        }),
        alEmpezarSet: (set, indice, total) =>
          eventos.push(`empieza ${indice + 1}/${total} ${set.skill}`),
        alTerminarSet: (informe, indice, total) =>
          eventos.push(
            `termina ${indice + 1}/${total} ${informe.skill} ${informe.aciertos}/${informe.prompts.length}`,
          ),
      });

      expect(eventos).toEqual([
        "empieza 1/2 implement-component",
        "termina 1/2 implement-component 1/1",
        "empieza 2/2 choose-library",
        "termina 2/2 choose-library 1/1",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("existeSkillEnArbol acepta el nombre con o sin prefijo desy-", () => {
    conDirTemporal((dir) => {
      expect(existeSkillEnArbol("implement-component", dir)).toBe(false);
      writeFileSync(join(dir, "desy-implement-component"), "x", "utf8");
      expect(existeSkillEnArbol("implement-component", dir)).toBe(true);
      expect(existeSkillEnArbol("desy-implement-component", dir)).toBe(true);
    });
  });
});
