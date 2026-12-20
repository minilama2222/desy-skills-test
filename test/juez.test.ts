import { afterEach, describe, expect, it } from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import { MODELO_JUEZ, runJuez } from "../src/juez.js";
import type { ClienteDeChat, PeticionDeChat } from "../src/juez-cliente.js";
import { LOCAL } from "../src/pin.js";
import { REPO_ROOT } from "../src/repo.js";
import { hashDelArbolDeSkills } from "../src/runner.js";

/**
 * Juez ayudante (ticket 08). Todo corre sobre fixtures temporales y un cliente
 * de chat doble: sin red, sin SUT y sin tocar los árboles del repo.
 */

const DIRS: string[] = [];

afterEach(() => {
  for (const dir of DIRS.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "juez-"));
  DIRS.push(dir);
  return dir;
}

const CHECKS = {
  checks: [
    {
      id: "usa-macro",
      severity: "guard",
      weight: 0,
      assert: { kind: "macro_presente", macro: "componentButton" },
    },
    {
      id: "variante-primaria",
      severity: "quality",
      weight: 1,
      assert: {
        kind: "macro_con_clase",
        macro: "componentButton",
        clase: "c-button--primary",
      },
    },
  ],
};

const RUBRIC = [
  "# Rúbrica de prueba",
  "",
  "Mide que el botón use el macro y la variante primaria.",
  "",
  "## Anclaje en desy-skills",
  "",
  "- usa-macro: skill-demo → «Uso del macro»",
  "- variante-primaria: skill-demo → «Variantes»",
  "",
].join("\n");

const SKILL_MD = [
  "# Skill de prueba",
  "",
  "## Uso del macro",
  "",
  "Usa `componentButton` con la variante primaria.",
  "",
  "## Variantes",
  "",
  "La variante primaria es `c-button--primary`.",
  "",
  "## Otra sección",
  "",
  "Texto que ningún Check ancla.",
  "",
].join("\n");

interface Entorno {
  root: string;
  casosDir: string;
  reportsDir: string;
  ejecucionesDir: string;
  skillMdPath: string;
}

function prepararEntorno(
  opciones: {
    skillMd?: string;
    rubric?: string;
    checks?: unknown;
    tipo?: "componente" | "pagina";
    goldHtml?: string;
  } = {},
): Entorno {
  const root = tempDir();
  const casosDir = join(root, "casos");
  const reportsDir = join(root, "reports");
  const tipo = opciones.tipo ?? "componente";
  const casoDir = join(casosDir, "skill-demo", tipo, "caso-demo");
  mkdirSync(join(casoDir, "input"), { recursive: true });
  mkdirSync(join(casoDir, "expected"), { recursive: true });
  writeFileSync(join(casoDir, "input", "prompt.md"), "Haz un botón primario.\n", "utf8");
  if (tipo === "pagina") {
    writeFileSync(
      join(casoDir, "input", "gold.html"),
      opciones.goldHtml ?? "<main>Gold de fixture</main>\n",
      "utf8",
    );
  }
  writeFileSync(
    join(casoDir, "expected", "checks.json"),
    JSON.stringify(opciones.checks ?? CHECKS, null, 2) + "\n",
    "utf8",
  );
  writeFileSync(join(casoDir, "rubric.md"), opciones.rubric ?? RUBRIC, "utf8");
  const skillDir = join(root, "checkout", "skills", "skill-demo");
  mkdirSync(skillDir, { recursive: true });
  const skillMdPath = join(skillDir, "SKILL.md");
  writeFileSync(skillMdPath, opciones.skillMd ?? SKILL_MD, "utf8");
  return {
    root,
    casosDir,
    reportsDir,
    ejecucionesDir: join(reportsDir, "ejecuciones"),
    skillMdPath,
  };
}

function ejecucionBase(over: Partial<ResultadoEjecucion> = {}): ResultadoEjecucion {
  return {
    skill: "skill-demo",
    caso: "caso-demo",
    tipo: "caso-componente",
    pin: LOCAL,
    pinRepo: "checkout",
    fecha: "2026-12-19",
    grade: "INACEPTABLE",
    detalle: [
      {
        id: "usa-macro",
        severity: "guard",
        passed: true,
        assert: { kind: "macro_presente", macro: "componentButton" },
      },
      {
        id: "variante-primaria",
        severity: "quality",
        passed: false,
        assert: {
          kind: "macro_con_clase",
          macro: "componentButton",
          clase: "c-button--primary",
        },
      },
    ],
    flujoObservado: ["skill-demo"],
    artefactos: {
      "src/boton.njk": [
        "linea uno",
        '{{ componentButton({ "classes": "c-button--secondary" }) }}',
        "",
      ].join("\n"),
    },
    entrega: "con-artefacto",
    flujoAlcanzoSkill: true,
    exitCode: 0,
    ultimoPasoDelFlujo: "skill-demo",
    arbolHash: "a".repeat(64),
    salida: { stdout: "", stderr: "" },
    ...over,
  };
}

function escribirEjecucion(
  entorno: Entorno,
  ejecucion: ResultadoEjecucion,
  indice: number,
): string {
  const dir = join(entorno.ejecucionesDir, ejecucion.skill, ejecucion.caso);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${indice}.json`);
  writeFileSync(path, JSON.stringify(ejecucion, null, 2) + "\n", "utf8");
  return path;
}

function clienteDoble(respuesta: string): {
  cliente: ClienteDeChat;
  peticiones: PeticionDeChat[];
} {
  const peticiones: PeticionDeChat[] = [];
  const cliente: ClienteDeChat = async (peticion) => {
    peticiones.push(peticion);
    return respuesta;
  };
  return { cliente, peticiones };
}

const RESPUESTA_JSON = JSON.stringify({
  loQueVeo: "Veo un botón con el macro y la clase secundaria.",
  loQueMeChirria: "src/boton.njk línea 2: usa `c-button--secondary` donde se espera `c-button--primary`.",
  loQueNoPuedoSaber: "No puedo saber si el resultado visual se parece al Gold.",
});

function snapshot(dir: string): Record<string, string> {
  const resultado: Record<string, string> = {};
  const visitar = (actual: string): void => {
    if (!existsSync(actual)) return;
    for (const entry of readdirSync(actual, { withFileTypes: true })) {
      const full = join(actual, entry.name);
      if (entry.isDirectory()) visitar(full);
      else {
        resultado[relative(dir, full).split("\\").join("/")] = readFileSync(
          full,
          "utf8",
        );
      }
    }
  };
  visitar(dir);
  return resultado;
}

describe("runJuez: nota de opinión del juez ayudante", () => {
  it("escribe la nota con cabecera, tres secciones y el modelo fijado, sin tocar suite ni ejecuciones", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(entorno, ejecucionBase(), 1);
    // Árboles que el juez no puede tocar, con contenido propio.
    mkdirSync(join(entorno.reportsDir, "suite"), { recursive: true });
    writeFileSync(
      join(entorno.reportsDir, "suite", "scorecard.md"),
      "scorecard ajeno\n",
      "utf8",
    );
    writeFileSync(
      join(entorno.ejecucionesDir, "skill-demo", "caso-demo", "ajeno.txt"),
      "no tocar\n",
      "utf8",
    );
    const suiteAntes = snapshot(join(entorno.reportsDir, "suite"));
    const ejecucionesAntes = snapshot(entorno.ejecucionesDir);
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);
    const stderr: string[] = [];

    const code = await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: (linea) => stderr.push(linea),
    });

    expect(code).toBe(0);
    const notaPath = join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md");
    expect(existsSync(notaPath)).toBe(true);
    const nota = readFileSync(notaPath, "utf8");

    // Cabecera: modelo fijado, skill/caso, ruta de la Ejecución, fecha y aviso.
    expect(nota).toContain(MODELO_JUEZ);
    expect(nota).toContain("Qwen/Qwen3-235B-A22B-Instruct-2507");
    expect(nota).toContain("skill-demo/caso-demo");
    expect(nota).toContain("reports/ejecuciones/skill-demo/caso-demo/1.json");
    expect(nota).toContain("2026-12-19");
    expect(nota).toMatch(/opini[óo]n/i);
    expect(nota).toContain("Grade");
    expect(nota).toContain("veredicto");
    expect(nota).toContain("puntuación");

    // Exactamente las tres secciones pedidas, en orden.
    const secciones = [...nota.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
    expect(secciones).toEqual(["Lo que veo", "Lo que me chirría", "Lo que no puedo saber"]);
    expect(nota).toContain("Veo un botón con el macro y la clase secundaria.");
    expect(nota).toContain("src/boton.njk línea 2: usa `c-button--secondary`");
    expect(nota).toContain("No puedo saber si el resultado visual se parece al Gold.");

    // El cliente recibe el contexto del juez y el modelo fijado.
    expect(peticiones).toHaveLength(1);
    const peticion = peticiones[0]!;
    expect(peticion.modelo).toBe(MODELO_JUEZ);
    expect(peticion.sistema).toMatch(/JSON/);
    expect(peticion.sistema).toContain("loQueVeo");
    expect(peticion.sistema).toContain("loQueMeChirria");
    expect(peticion.sistema).toContain("loQueNoPuedoSaber");
    expect(peticion.usuario).toContain("c-button--secondary");
    expect(peticion.usuario).toContain("variante-primaria");
    expect(peticion.usuario).toContain("Mide que el botón use el macro");
    expect(peticion.usuario).toContain("## Petición del Caso");
    expect(peticion.usuario).toContain("Haz un botón primario.");
    expect(peticion.usuario).toContain("## Checks del Caso");
    expect(peticion.usuario).toMatch(/`usa-macro`.*PASA/);
    expect(peticion.usuario).toMatch(/`variante-primaria`.*FALLA/);
    expect(peticion.sistema).toContain("no afirmes que no la tienes");
    // En «Secciones del skill citadas» sólo va la sección anclada por el Check
    // fallido; el SKILL.md completo viaja aparte como contexto ampliado.
    const bloqueSecciones =
      peticion.usuario
        .split("## Secciones del skill citadas")[1]
        ?.split("## Skills citados")[0] ?? "";
    expect(bloqueSecciones).toContain("La variante primaria es `c-button--primary`.");
    expect(bloqueSecciones).not.toContain("Usa `componentButton` con la variante primaria.");
    expect(peticion.usuario).toContain("## Skills citados (SKILL.md completo)");
    expect(peticion.usuario).toContain("## Otra sección");

    // No se escribe Scorecard ni se tocan los árboles prohibidos.
    expect(existsSync(join(entorno.reportsDir, "scorecard.json"))).toBe(false);
    expect(existsSync(join(entorno.reportsDir, "scorecard.md"))).toBe(false);
    expect(snapshot(join(entorno.reportsDir, "suite"))).toEqual(suiteAntes);
    expect(snapshot(entorno.ejecucionesDir)).toEqual(ejecucionesAntes);
    expect(stderr.join("\n")).toContain("Nota del juez");
  });

  it("elige la última Ejecución por defecto y --ejecucion <n> cambia la leída", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(
      entorno,
      ejecucionBase({ artefactos: { "src/uno.njk": "MARCA-UNO" } }),
      1,
    );
    escribirEjecucion(
      entorno,
      ejecucionBase({ artefactos: { "src/dos.njk": "MARCA-DOS" } }),
      2,
    );
    const deps = {
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    };

    const ultima = clienteDoble(RESPUESTA_JSON);
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      ...deps,
      cliente: ultima.cliente,
    });
    expect(ultima.peticiones[0]!.usuario).toContain("MARCA-DOS");
    expect(ultima.peticiones[0]!.usuario).not.toContain("MARCA-UNO");
    const notaPath = join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md");
    expect(readFileSync(notaPath, "utf8")).toContain("2.json");

    const primera = clienteDoble(RESPUESTA_JSON);
    await runJuez(
      ["--skill", "skill-demo", "--case", "caso-demo", "--ejecucion", "1"],
      { ...deps, cliente: primera.cliente },
    );
    expect(primera.peticiones[0]!.usuario).toContain("MARCA-UNO");
    expect(primera.peticiones[0]!.usuario).not.toContain("MARCA-DOS");
    expect(readFileSync(notaPath, "utf8")).toContain("1.json");
  });

  it("sin Checks fallidos cita las secciones ancladas de todos los Checks, sin repetirlas", async () => {
    const checks = {
      checks: [
        {
          id: "uno",
          severity: "guard",
          weight: 0,
          assert: { kind: "macro_presente", macro: "componentButton" },
        },
        {
          id: "dos",
          severity: "quality",
          weight: 1,
          assert: {
            kind: "macro_con_clase",
            macro: "componentButton",
            clase: "c-button--primary",
          },
        },
      ],
    };
    const rubric = [
      "# Rúbrica",
      "",
      "## Anclaje en desy-skills",
      "",
      "- uno: skill-demo → «Uso del macro»",
      "- dos: skill-demo → «Uso del macro»",
      "",
    ].join("\n");
    const entorno = prepararEntorno({ checks, rubric });
    escribirEjecucion(
      entorno,
      ejecucionBase({
        detalle: [
          {
            id: "uno",
            severity: "guard",
            passed: true,
            assert: { kind: "macro_presente", macro: "componentButton" },
          },
          {
            id: "dos",
            severity: "quality",
            passed: true,
            assert: {
              kind: "macro_con_clase",
              macro: "componentButton",
              clase: "c-button--primary",
            },
          },
        ],
      }),
      1,
    );
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });
    const usuario = peticiones[0]!.usuario;
    const textoSeccion = "Usa `componentButton` con la variante primaria.";
    const bloqueSecciones =
      usuario
        .split("## Secciones del skill citadas")[1]
        ?.split("## Skills citados")[0] ?? "";
    expect(bloqueSecciones.split(textoSeccion).length - 1).toBe(1);
    expect(bloqueSecciones).not.toContain("La variante primaria es `c-button--primary`.");
    const bloqueSkills =
      usuario.split("## Skills citados (SKILL.md completo)")[1] ?? "";
    expect(bloqueSkills).toContain(textoSeccion);
    expect(bloqueSkills).toContain("La variante primaria es `c-button--primary`.");
  });

  it("usa las secciones persistidas en la Ejecución aunque el checkout local ya no exista", async () => {
    const entorno = prepararEntorno();
    rmSync(join(entorno.root, "checkout"), { recursive: true, force: true });
    escribirEjecucion(
      entorno,
      ejecucionBase({
        seccionesCitadas: [
          {
            skill: "skill-demo",
            seccion: "Variantes",
            texto: "SECCIÓN PERSISTIDA EN LA EJECUCIÓN.",
          },
        ],
        skillsCitados: [
          {
            skill: "skill-demo",
            texto: "# Skill persistido\n\n## Variantes\n\nSKILL COMPLETO PERSISTIDO.\n",
          },
        ],
      }),
      1,
    );
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);

    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });

    expect(peticiones[0]!.usuario).toContain("SECCIÓN PERSISTIDA EN LA EJECUCIÓN.");
    expect(peticiones[0]!.usuario).toContain("SKILL COMPLETO PERSISTIDO.");
    expect(peticiones[0]!.usuario).not.toContain("No se pudo leer");
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    expect(nota).toContain("de la Ejecución (secciones medidas al ejecutar)");
    expect(nota).not.toContain("Secciones del skill que no se pudieron leer");
  });

  it("--skills-local usa el checkout si su arbolHash coincide y falla si no coincide", async () => {
    const entorno = prepararEntorno();
    const otroCheckout = join(entorno.root, "otro-checkout");
    const otroSkill = join(otroCheckout, "skills", "skill-demo");
    mkdirSync(otroSkill, { recursive: true });
    writeFileSync(
      join(otroSkill, "SKILL.md"),
      [
        "# Skill de otro checkout",
        "",
        "## Variantes",
        "",
        "SECCIÓN DEL CHECKOUT PASADO POR --skills-local.",
        "",
      ].join("\n"),
      "utf8",
    );
    const arbolHash = hashDelArbolDeSkills(join(otroCheckout, "skills"));
    rmSync(join(entorno.root, "checkout"), { recursive: true, force: true });
    escribirEjecucion(entorno, ejecucionBase({ arbolHash }), 1);
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);

    await runJuez(
      [
        "--skill",
        "skill-demo",
        "--case",
        "caso-demo",
        "--skills-local",
        otroCheckout,
      ],
      {
        cliente,
        casosDir: entorno.casosDir,
        reportsDir: entorno.reportsDir,
        repoRoot: entorno.root,
        fecha: "2026-12-19",
        stderr: () => {},
      },
    );

    expect(peticiones[0]!.usuario).toContain(
      "SECCIÓN DEL CHECKOUT PASADO POR --skills-local.",
    );
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    expect(nota).toContain("de --skills-local (verificado por arbolHash)");

    escribirEjecucion(
      entorno,
      ejecucionBase({ arbolHash: "b".repeat(64) }),
      2,
    );
    await expect(
      runJuez(
        [
          "--skill",
          "skill-demo",
          "--case",
          "caso-demo",
          "--ejecucion",
          "2",
          "--skills-local",
          otroCheckout,
        ],
        {
          cliente,
          casosDir: entorno.casosDir,
          reportsDir: entorno.reportsDir,
          repoRoot: entorno.root,
          fecha: "2026-12-19",
          stderr: () => {},
        },
      ),
    ).rejects.toThrow(/arbolHash/);
    expect(peticiones).toHaveLength(1);
  });

  it("si no hay árbol ni sección persistida, lo dice y sugiere --skills-local", async () => {
    const entorno = prepararEntorno();
    rmSync(join(entorno.root, "checkout"), { recursive: true, force: true });
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);

    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });

    expect(peticiones[0]!.usuario).toContain("No se pudo leer");
    expect(peticiones[0]!.usuario).toContain("SKILL.md completo");
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    expect(nota).toContain("no hay un árbol de skills legible");
    expect(nota).toContain("--skills-local");
  });

  it("incluye el Gold-HTML del Caso-página en el contexto", async () => {
    const entorno = prepararEntorno({
      tipo: "pagina",
      goldHtml: "<main>MARCA-GOLD-HTML</main>\n",
    });
    escribirEjecucion(
      entorno,
      ejecucionBase({
        tipo: "caso-pagina",
        artefactos: { "dist/pagina.html": "<h1>Generada</h1>" },
      }),
      1,
    );
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);

    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });

    expect(peticiones[0]!.usuario).toContain("## Gold-HTML del Caso");
    expect(peticiones[0]!.usuario).toContain("MARCA-GOLD-HTML");
  });

  it("si una sección no se puede leer lo dice en el contexto y en «Lo que no puedo saber»", async () => {
    const entorno = prepararEntorno({
      skillMd: "# Skill de prueba\n\n## Otra sección\n\nSin la sección anclada.\n",
    });
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const { cliente, peticiones } = clienteDoble(
      JSON.stringify({
        loQueVeo: "Veo un botón.",
        loQueMeChirria: "Nada que me chirríe.",
        loQueNoPuedoSaber: "No sé el Gold.",
      }),
    );
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });
    expect(peticiones[0]!.usuario).toContain("No se pudo leer");
    expect(peticiones[0]!.usuario).toContain("Variantes");
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    const secciones = [...nota.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
    expect(secciones).toEqual(["Lo que veo", "Lo que me chirría", "Lo que no puedo saber"]);
    const tercera = nota.slice(nota.indexOf("## Lo que no puedo saber"));
    expect(tercera).toContain("No sé el Gold.");
    expect(tercera).toContain("Secciones del skill que no se pudieron leer");
    expect(tercera).toContain("Variantes");
  });

  it("si el modelo falla el formato, la nota conserva las tres secciones", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const { cliente } = clienteDoble(
      "Respuesta libre sin JSON ni encabezados.\n## Sección que no debe colarse",
    );
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    const secciones = [...nota.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
    expect(secciones).toEqual(["Lo que veo", "Lo que me chirría", "Lo que no puedo saber"]);
    expect(nota).toContain("Respuesta libre sin JSON ni encabezados.");
  });

  it("parsea la respuesta en encabezados markdown cuando no es JSON", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const { cliente } = clienteDoble(
      [
        "## Lo que veo",
        "Veo el botón.",
        "## Lo que me chirría",
        "src/boton.njk:2 usa la clase equivocada.",
        "## Lo que no puedo saber",
        "No puedo ver el Gold.",
      ].join("\n"),
    );
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });
    const nota = readFileSync(
      join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md"),
      "utf8",
    );
    expect(nota).toContain("Veo el botón.");
    expect(nota).toContain("src/boton.njk:2 usa la clase equivocada.");
    expect(nota).toContain("No puedo ver el Gold.");
  });

  it("respeta --reports como raíz de lectura y escritura", async () => {
    const entorno = prepararEntorno();
    const otraRaiz = join(entorno.root, "otra-raiz");
    const ejecucionDir = join(otraRaiz, "ejecuciones", "skill-demo", "caso-demo");
    mkdirSync(ejecucionDir, { recursive: true });
    writeFileSync(
      join(ejecucionDir, "1.json"),
      JSON.stringify(ejecucionBase({ artefactos: { "src/otra.njk": "MARCA-OTRA-RAIZ" } })),
      "utf8",
    );
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);
    await runJuez(
      ["--skill", "skill-demo", "--case", "caso-demo", "--reports", otraRaiz],
      {
        cliente,
        casosDir: entorno.casosDir,
        reportsDir: entorno.reportsDir,
        repoRoot: entorno.root,
        fecha: "2026-12-19",
        stderr: () => {},
      },
    );
    expect(peticiones[0]!.usuario).toContain("MARCA-OTRA-RAIZ");
    expect(
      existsSync(join(otraRaiz, "juez", "skill-demo", "caso-demo.md")),
    ).toBe(true);
    expect(
      existsSync(join(entorno.reportsDir, "juez", "skill-demo", "caso-demo.md")),
    ).toBe(false);
  });

  it("no crea ni cambia reports/suite ni reports/ejecuciones del repo", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const suiteRepo = join(REPO_ROOT, "reports", "suite");
    const ejecucionesRepo = join(REPO_ROOT, "reports", "ejecuciones");
    const antes = {
      suiteExiste: existsSync(suiteRepo),
      ejecucionesExiste: existsSync(ejecucionesRepo),
      suite: snapshot(suiteRepo),
      ejecuciones: snapshot(ejecucionesRepo),
    };
    const { cliente } = clienteDoble(RESPUESTA_JSON);
    await runJuez(["--skill", "skill-demo", "--case", "caso-demo"], {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    });
    expect(existsSync(suiteRepo)).toBe(antes.suiteExiste);
    expect(existsSync(ejecucionesRepo)).toBe(antes.ejecucionesExiste);
    expect(snapshot(suiteRepo)).toEqual(antes.suite);
    expect(snapshot(ejecucionesRepo)).toEqual(antes.ejecuciones);
  });

  it("errores de uso y Ejecución inexistente: mensaje claro y sin llamar al cliente", async () => {
    const entorno = prepararEntorno();
    escribirEjecucion(entorno, ejecucionBase(), 1);
    const { cliente, peticiones } = clienteDoble(RESPUESTA_JSON);
    const deps = {
      cliente,
      casosDir: entorno.casosDir,
      reportsDir: entorno.reportsDir,
      repoRoot: entorno.root,
      fecha: "2026-12-19",
      stderr: () => {},
    };
    await expect(runJuez(["--case", "caso-demo"], deps)).rejects.toThrow(/--skill/);
    await expect(runJuez(["--skill", "skill-demo"], deps)).rejects.toThrow(/--case/);
    await expect(
      runJuez(["--skill", "skill-demo", "--case", "caso-demo", "--reports"], deps),
    ).rejects.toThrow(/--reports necesita un valor/);
    await expect(
      runJuez(
        ["--skill", "skill-demo", "--case", "caso-demo", "--ejecucion", "cero"],
        deps,
      ),
    ).rejects.toThrow(/--ejecucion inválido/);
    await expect(
      runJuez(
        ["--skill", "skill-demo", "--case", "caso-demo", "--ejecucion", "99"],
        deps,
      ),
    ).rejects.toThrow(/No existe la Ejecución 99/);
    await expect(
      runJuez(["--skill", "skill-demo", "--case", "no-existe"], deps),
    ).rejects.toThrow(/No se encontró el Caso/);
    await expect(
      runJuez(
        ["--skill", "skill-demo", "--case", "caso-demo", "--desconocida", "x"],
        deps,
      ),
    ).rejects.toThrow(/Opción desconocida/);
    expect(peticiones).toHaveLength(0);
  });
});
