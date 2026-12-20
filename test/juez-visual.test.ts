import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ResultadoEjecucion } from "../src/ejecutar.js";
import type { ClienteDeChat, PeticionDeChat } from "../src/juez-cliente.js";
import {
  ejecutarJuezVisual,
  MODELO_JUEZ_VISUAL,
  runJuezVisual,
} from "../src/juez-visual.js";
import { REPORTS_DIR } from "../src/reportes.js";
import { REPO_ROOT } from "../src/repo.js";
import { correrCli, expectDentroDelPresupuesto } from "./fixtures/cli.js";

/**
 * Ticket 09: juez ayudante de visión. Todo corre sobre fixtures temporales y
 * dobles inyectados (preparación de página, capturador y cliente): ni navegador
 * ni red.
 */

const PNG_GOLD = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  Buffer.from("GOLD"),
]);
const PNG_CAPTURA = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  Buffer.from("CAPTURA"),
]);

const SKILL = "implement-pattern";
const CASO = "patron-pagina-paso-1-nombre-nif";
const HTML_FIXTURE_PREPARADO =
  "<!doctype html><html><body><h1>Fixture preparada</h1></body></html>";

function crearCasoPagina(
  casosDir: string,
  opciones: {
    ancho?: unknown;
    conManifiesto?: boolean;
    skill?: string;
    id?: string;
  } = {},
): string {
  const skill = opciones.skill ?? SKILL;
  const id = opciones.id ?? CASO;
  const dir = join(casosDir, skill, "pagina", id);
  mkdirSync(join(dir, "input"), { recursive: true });
  mkdirSync(join(dir, "expected"), { recursive: true });
  writeFileSync(join(dir, "input", "prompt.md"), "Genera la página de fixture.\n");
  writeFileSync(join(dir, "input", "gold.html"), "<main>Gold de fixture</main>\n");
  writeFileSync(join(dir, "input", "gold.png"), PNG_GOLD);
  if (opciones.conManifiesto !== false) {
    writeFileSync(
      join(dir, "input", "gold.captura.json"),
      JSON.stringify({
        ancho: opciones.ancho ?? 1900,
        clave: "clave-de-fixture",
        fichero: "gold.png",
      }) + "\n",
    );
  }
  writeFileSync(join(dir, "expected", "checks.json"), JSON.stringify({ checks: [] }) + "\n");
  writeFileSync(join(dir, "rubric.md"), "# Rúbrica de fixture\n");
  return dir;
}

function ejecucionDePagina(
  over: Partial<ResultadoEjecucion> = {},
): ResultadoEjecucion {
  return {
    skill: SKILL,
    caso: CASO,
    tipo: "caso-pagina",
    pin: "a".repeat(40),
    fecha: "2026-12-19",
    grade: "EXCELENTE",
    detalle: [],
    flujoObservado: ["preflight-check", "implement-pattern"],
    artefactos: {
      "dist/pagina.html":
        "<!doctype html><html><body><h1>Generada de fixture</h1></body></html>",
    },
    entrega: "con-artefacto",
    flujoAlcanzoSkill: true,
    exitCode: 0,
    ultimoPasoDelFlujo: "implement-pattern",
    arbolHash: "b".repeat(64),
    salida: { stdout: "", stderr: "" },
    ...over,
  };
}

function guardarEjecucionEn(
  dir: string,
  indice: number,
  ejecucion: ResultadoEjecucion,
): string {
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${indice}.json`);
  writeFileSync(path, JSON.stringify(ejecucion, null, 2) + "\n");
  return path;
}

function crearCasoNoPagina(
  casosDir: string,
  tipo: "componente" | "decision",
): { skill: string; id: string } {
  const skill = tipo === "componente" ? "implement-component" : "component-recognizer";
  const id = tipo === "componente" ? "boton-primario" : "reconocimiento-perfil";
  const dir = join(casosDir, skill, tipo, id);
  mkdirSync(join(dir, "input"), { recursive: true });
  mkdirSync(join(dir, "expected"), { recursive: true });
  writeFileSync(join(dir, "input", "prompt.md"), "Caso que no es página.\n");
  writeFileSync(join(dir, "expected", "checks.json"), JSON.stringify({ checks: [] }) + "\n");
  writeFileSync(join(dir, "rubric.md"), "# Rúbrica de fixture\n");
  return { skill, id };
}

const RESPUESTA_JSON = JSON.stringify({
  loQueCoincide: "La cabecera coincide.",
  loQueDifiere: "rejilla: falta una columna.",
  loQueNoPuedoSaber: "La interacción no se ve en una captura.",
});

function clienteDeFixture(respuesta = RESPUESTA_JSON): ClienteDeChat {
  return async () => respuesta;
}

function capturadorDeFixture(
  registro?: Array<{ html: string; ancho: number; destinoPng: string }>,
): (htmlPath: string, ancho: number, destinoPng: string) => void {
  return (htmlPath, ancho, destinoPng) => {
    registro?.push({
      html: readFileSync(htmlPath, "utf8"),
      ancho,
      destinoPng,
    });
    writeFileSync(destinoPng, PNG_CAPTURA);
  };
}

/** Doble de `prepararPagina`: escribe un HTML de fixture en el temporal. */
function preparadorDeFixture(
  registro?: Array<{ html: string; dirTrabajo: string; ruta: string }>,
): (html: string, dirTrabajo: string) => string {
  return (html, dirTrabajo) => {
    const ruta = join(dirTrabajo, "dist", "juez-visual-pagina.html");
    mkdirSync(join(dirTrabajo, "dist"), { recursive: true });
    writeFileSync(ruta, HTML_FIXTURE_PREPARADO, "utf8");
    registro?.push({ html, dirTrabajo, ruta });
    return ruta;
  };
}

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

describe("juez visual (ticket 09)", () => {
  const temporales: string[] = [];

  afterEach(() => {
    for (const dir of temporales.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  function dirTemporal(): string {
    const dir = mkdtempSync(join(tmpdir(), "juez-visual-"));
    temporales.push(dir);
    return dir;
  }

  it("captura el HTML preparado a la anchura del Gold, consulta al modelo con dos imágenes y escribe la nota", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir, { ancho: 1900 });
    const ejecucionPath = guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );

    const preparaciones: Array<{ html: string; dirTrabajo: string; ruta: string }> = [];
    const capturas: Array<{
      htmlPath: string;
      ancho: number;
      destinoPng: string;
      html: string;
    }> = [];
    const peticiones: PeticionDeChat[] = [];
    const capturar = (htmlPath: string, ancho: number, destinoPng: string): void => {
      capturas.push({
        htmlPath,
        ancho,
        destinoPng,
        html: readFileSync(htmlPath, "utf8"),
      });
      writeFileSync(destinoPng, PNG_CAPTURA);
    };
    const cliente: ClienteDeChat = async (peticion) => {
      peticiones.push(peticion);
      return JSON.stringify({
        loQueCoincide: "La cabecera y el pie coinciden en estructura.",
        loQueDifiere:
          "cabecera: el título ocupa dos líneas; rejilla: falta una columna; card: borde distinto; pie: enlace ausente.",
        loQueNoPuedoSaber:
          "No se puede comprobar la interacción ni la accesibilidad desde una captura.",
      });
    };

    const resultado = await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      {
        cliente,
        capturar,
        casosDir,
        prepararPagina: preparadorDeFixture(preparaciones),
      },
    );

    // La captura recibe el HTML preparado por el doble y la anchura del Gold.
    expect(preparaciones).toHaveLength(1);
    expect(preparaciones[0]!.html).toContain("Generada de fixture");
    expect(preparaciones[0]!.dirTrabajo).not.toBe(reportsDir);
    expect(existsSync(preparaciones[0]!.dirTrabajo)).toBe(false);
    expect(capturas).toHaveLength(1);
    expect(capturas[0]!.html).toBe(HTML_FIXTURE_PREPARADO);
    expect(capturas[0]!.ancho).toBe(1900);
    const dirVisual = join(reportsDir, "juez", SKILL, `${CASO}-visual`);
    const capturaPng = join(dirVisual, "captura.png");
    expect(capturas[0]!.destinoPng).toBe(capturaPng);
    expect(existsSync(capturaPng)).toBe(true);
    expect(readFileSync(capturaPng)).toEqual(PNG_CAPTURA);
    // El HTML del Artefacto se conserva junto a la captura para trazabilidad.
    const artefactoPath = join(dirVisual, "artefacto.html");
    expect(existsSync(artefactoPath)).toBe(true);
    expect(readFileSync(artefactoPath, "utf8")).toContain("Generada de fixture");

    expect(peticiones).toHaveLength(1);
    const peticion = peticiones[0]!;
    expect(peticion.modelo).toBe(MODELO_JUEZ_VISUAL);
    expect(MODELO_JUEZ_VISUAL).toContain("Qwen3-VL-235B-A22B-Instruct");
    expect(peticion.imagenes).toHaveLength(2);
    expect(peticion.imagenes![0]!.etiqueta).toMatch(/Gold/i);
    expect(peticion.imagenes![1]!.etiqueta).toMatch(/generada/i);
    expect(peticion.imagenes![0]!.dataUrl.startsWith("data:image/png;base64,")).toBe(true);
    expect(
      Buffer.from(peticion.imagenes![0]!.dataUrl.split(",")[1]!, "base64"),
    ).toEqual(PNG_GOLD);
    expect(
      Buffer.from(peticion.imagenes![1]!.dataUrl.split(",")[1]!, "base64"),
    ).toEqual(PNG_CAPTURA);
    const prompt = peticion.sistema + "\n" + peticion.usuario;
    for (const region of ["cabecera", "rejilla", "card", "pie"]) {
      expect(prompt).toContain(region);
    }
    expect(prompt).toMatch(/Grade/);

    const notaPath = join(reportsDir, "juez", SKILL, `${CASO}-visual.md`);
    expect(resultado.nota).toBe(notaPath);
    expect(resultado.captura).toBe(capturaPng);
    const nota = readFileSync(notaPath, "utf8");
    expect(nota).toContain(`# Juez ayudante de visión — ${SKILL}/${CASO}`);
    expect(nota).toContain(MODELO_JUEZ_VISUAL);
    expect(nota).toContain("1900");
    expect(nota).toContain(ejecucionPath);
    expect(nota).toContain(join(casosDir, SKILL, "pagina", CASO, "input", "gold.png"));
    expect(nota).toContain(capturaPng);
    expect(nota).toMatch(/fidelidad estructural/i);
    expect(nota).toMatch(/gate/i);
    const secciones = [...nota.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(secciones).toEqual([
      "Lo que coincide",
      "Lo que difiere",
      "Lo que no puedo saber",
    ]);
    expect(nota).toContain("La cabecera y el pie coinciden en estructura.");
    expect(nota).toContain("cabecera: el título ocupa dos líneas");
    expect(nota).toContain("No se puede comprobar la interacción");
    expect(nota).not.toMatch(/Grade/i);
  });

  it("rechaza un Caso-componente sin preparar, capturar ni llamar al modelo y dice que necesita un render", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    const { skill, id } = crearCasoNoPagina(casosDir, "componente");
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", skill, id),
      1,
      ejecucionDePagina({
        skill,
        caso: id,
        tipo: "caso-componente",
        artefactos: { "src/boton.njk": "<button>Enviar</button>" },
      }),
    );
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", skill, "--case", id, "--reports", reportsDir], {
        casosDir,
        prepararPagina: () => {
          preparaciones++;
          throw new Error("no debería preparar");
        },
        capturar: () => {
          capturas++;
          throw new Error("no debería capturar");
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/render que hoy no existe/i);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
    expect(existsSync(join(reportsDir, "juez"))).toBe(false);
  });

  it("rechaza un Caso-decisión sin preparar, capturar ni llamar al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    const { skill, id } = crearCasoNoPagina(casosDir, "decision");
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", skill, "--case", id, "--reports", reportsDir], {
        casosDir,
        prepararPagina: () => {
          preparaciones++;
          throw new Error("no debería preparar");
        },
        capturar: () => {
          capturas++;
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/sólo admite un Caso-página/i);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
    expect(existsSync(join(reportsDir, "juez"))).toBe(false);
  });

  it("falla claro si falta gold.captura.json y no prepara, captura ni llama al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir, { conManifiesto: false });
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: () => {
          preparaciones++;
          throw new Error("no debería preparar");
        },
        capturar: () => {
          capturas++;
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/gold\.captura\.json/);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
    expect(existsSync(join(reportsDir, "juez"))).toBe(false);
  });

  it.each([0, -1900, 1.5, "1900"])(
    "falla claro si el ancho del manifiesto no es válido (%s)",
    async (anchoInvalido) => {
      const raiz = dirTemporal();
      const casosDir = join(raiz, "casos");
      const reportsDir = join(raiz, "reports");
      crearCasoPagina(casosDir, { ancho: anchoInvalido });
      guardarEjecucionEn(
        join(reportsDir, "ejecuciones", SKILL, CASO),
        1,
        ejecucionDePagina(),
      );
      let preparaciones = 0;
      let capturas = 0;
      let consultas = 0;

      await expect(
        runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
          casosDir,
          prepararPagina: () => {
            preparaciones++;
            throw new Error("no debería preparar");
          },
          capturar: () => {
            capturas++;
          },
          cliente: async () => {
            consultas++;
            return RESPUESTA_JSON;
          },
        }),
      ).rejects.toThrow(/ancho.*no es válido/i);

      expect(preparaciones).toBe(0);
      expect(capturas).toBe(0);
      expect(consultas).toBe(0);
    },
  );

  it("falla claro si falta el Gold-imagen y no prepara, captura ni llama al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    const dirCaso = crearCasoPagina(casosDir);
    rmSync(join(dirCaso, "input", "gold.png"));
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: () => {
          preparaciones++;
          throw new Error("no debería preparar");
        },
        capturar: () => {
          capturas++;
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/Gold-imagen/i);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
  });

  it("da un error claro si prepararPagina falla, limpia el temporal y no captura ni llama al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    let dirTrabajo = "";
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: (_html, dir) => {
          dirTrabajo = dir;
          throw new Error("scaffold roto");
        },
        capturar: () => {
          capturas++;
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/No se pudo preparar.*scaffold roto/i);

    expect(dirTrabajo.length).toBeGreaterThan(0);
    expect(existsSync(dirTrabajo)).toBe(false);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
  });

  it("da un error claro si el capturador falla y no llama al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    let consultas = 0;

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: () => {
          throw new Error("el navegador se cayó");
        },
        cliente: async () => {
          consultas++;
          return RESPUESTA_JSON;
        },
      }),
    ).rejects.toThrow(/No se pudo capturar.*el navegador se cayó/i);

    expect(consultas).toBe(0);
  });

  it("falla claro si el capturador no deja la captura en el destino", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: () => {},
        cliente: clienteDeFixture(),
      }),
    ).rejects.toThrow(/no generó la captura/i);
  });

  it("da un error claro si el cliente del modelo falla", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );

    await expect(
      runJuezVisual(["--skill", SKILL, "--case", CASO, "--reports", reportsDir], {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: async () => {
          throw new Error("sin conexión");
        },
      }),
    ).rejects.toThrow(/no pudo consultar al modelo.*sin conexión/i);
  });

  it("elige la última Ejecución por índice numérico y acepta --ejecucion <n>", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    const dirEjecuciones = join(reportsDir, "ejecuciones", SKILL, CASO);
    guardarEjecucionEn(
      dirEjecuciones,
      1,
      ejecucionDePagina({
        artefactos: { "dist/pagina.html": "<h1>primera</h1>" },
      }),
    );
    guardarEjecucionEn(
      dirEjecuciones,
      2,
      ejecucionDePagina({
        artefactos: { "dist/pagina.html": "<h1>segunda</h1>" },
      }),
    );
    const rutaDecima = guardarEjecucionEn(
      dirEjecuciones,
      10,
      ejecucionDePagina({
        artefactos: { "dist/pagina.html": "<h1>décima</h1>" },
      }),
    );
    const preparaciones: Array<{ html: string; dirTrabajo: string; ruta: string }> = [];
    const deps = {
      casosDir,
      prepararPagina: preparadorDeFixture(preparaciones),
      capturar: capturadorDeFixture(),
      cliente: clienteDeFixture(),
    };

    const ultima = await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      deps,
    );
    expect(preparaciones[0]!.html).toContain("décima");
    expect(readFileSync(ultima.nota, "utf8")).toContain(rutaDecima);

    const primera = await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir, "--ejecucion", "1"],
      deps,
    );
    expect(preparaciones[1]!.html).toContain("primera");
    expect(readFileSync(primera.nota, "utf8")).toContain(
      join(dirEjecuciones, "1.json"),
    );
  });

  it("elige de forma determinista el primer Artefacto .html por orden de ruta si hay varios", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    const dirEjecuciones = join(reportsDir, "ejecuciones", SKILL, CASO);
    guardarEjecucionEn(
      dirEjecuciones,
      1,
      ejecucionDePagina({
        artefactos: {
          "dist/estilos.css": "body{}",
          "dist/zeta.html": "<h1>zeta-html</h1>",
          "dist/alfa.html": "<h1>alfa-html</h1>",
        },
      }),
    );
    const preparaciones: Array<{ html: string; dirTrabajo: string; ruta: string }> = [];
    const deps = {
      casosDir,
      prepararPagina: preparadorDeFixture(preparaciones),
      capturar: capturadorDeFixture(),
      cliente: clienteDeFixture(),
    };

    await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir, "--ejecucion", "1"],
      deps,
    );

    expect(preparaciones).toHaveLength(1);
    expect(preparaciones[0]!.html).toContain("alfa-html");
  });

  it("falla claro si la Ejecución no tiene ningún Artefacto .html (no captura .njk ni .css)", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    const dirEjecuciones = join(reportsDir, "ejecuciones", SKILL, CASO);
    guardarEjecucionEn(
      dirEjecuciones,
      1,
      ejecucionDePagina({
        artefactos: {
          "src/primero.njk": "<h1>primero-orden</h1>",
          "dist/estilos.css": "body{}",
        },
      }),
    );
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;
    const deps = {
      casosDir,
      prepararPagina: () => {
        preparaciones++;
        throw new Error("no debería preparar");
      },
      capturar: () => {
        capturas++;
      },
      cliente: async () => {
        consultas++;
        return RESPUESTA_JSON;
      },
    };

    await expect(
      runJuezVisual(
        ["--skill", SKILL, "--case", CASO, "--reports", reportsDir, "--ejecucion", "1"],
        deps,
      ),
    ).rejects.toThrow(/no tiene ningún Artefacto \.html/i);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
    expect(existsSync(join(reportsDir, "juez"))).toBe(false);
  });

  it("falla claro si la Ejecución no tiene Artefacto o no existe", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    const dirEjecuciones = join(reportsDir, "ejecuciones", SKILL, CASO);
    guardarEjecucionEn(
      dirEjecuciones,
      1,
      ejecucionDePagina({ artefactos: {}, entrega: "sin-artefacto" }),
    );
    const deps = {
      casosDir,
      prepararPagina: preparadorDeFixture(),
      capturar: capturadorDeFixture(),
      cliente: clienteDeFixture(),
    };

    await expect(
      runJuezVisual(
        ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
        deps,
      ),
    ).rejects.toThrow(/no tiene Artefacto/i);

    await expect(
      runJuezVisual(
        ["--skill", SKILL, "--case", CASO, "--reports", reportsDir, "--ejecucion", "9"],
        deps,
      ),
    ).rejects.toThrow(/No existe la Ejecución 9/i);
  });

  it("mantiene las tres secciones aunque el modelo no devuelva JSON", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );

    const resultado = await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: clienteDeFixture(
          "El modelo no siguió el formato pedido, pero ve diferencias en la cabecera.",
        ),
      },
    );

    const nota = readFileSync(resultado.nota, "utf8");
    const secciones = [...nota.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(secciones).toEqual([
      "Lo que coincide",
      "Lo que difiere",
      "Lo que no puedo saber",
    ]);
    expect(nota).toContain(
      "El modelo no siguió el formato pedido, pero ve diferencias en la cabecera.",
    );
  });

  it("no toca el Scorecard, ni suite/, ni ejecuciones/ del árbol de reportes", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    const ejecucionPath = guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    const scorecardJson = join(reportsDir, "scorecard.json");
    const scorecardMd = join(reportsDir, "scorecard.md");
    const suiteScorecard = join(reportsDir, "suite", "scorecard.json");
    mkdirSync(join(reportsDir, "suite"), { recursive: true });
    writeFileSync(scorecardJson, "scorecard-json-sentinel");
    writeFileSync(scorecardMd, "scorecard-md-sentinel");
    writeFileSync(suiteScorecard, "suite-sentinel");
    const antesEjecucion = readFileSync(ejecucionPath, "utf8");
    const antesEjecuciones = readdirSync(join(reportsDir, "ejecuciones", SKILL, CASO));

    await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: clienteDeFixture(),
      },
    );

    expect(readFileSync(scorecardJson, "utf8")).toBe("scorecard-json-sentinel");
    expect(readFileSync(scorecardMd, "utf8")).toBe("scorecard-md-sentinel");
    expect(readFileSync(suiteScorecard, "utf8")).toBe("suite-sentinel");
    expect(readFileSync(ejecucionPath, "utf8")).toBe(antesEjecucion);
    expect(readdirSync(join(reportsDir, "ejecuciones", SKILL, CASO))).toEqual(
      antesEjecuciones,
    );
    expect(readdirSync(join(reportsDir, "suite"))).toEqual(["scorecard.json"]);
    expect(existsSync(join(reportsDir, "juez", SKILL, `${CASO}-visual.md`))).toBe(true);
  });

  it("no crea ni cambia reports/suite ni reports/ejecuciones del repo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    const suiteRepo = join(REPO_ROOT, "reports", "suite");
    const ejecucionesRepo = join(REPO_ROOT, "reports", "ejecuciones");
    const antes = {
      suiteExiste: existsSync(suiteRepo),
      ejecucionesExiste: existsSync(ejecucionesRepo),
      suite: snapshot(suiteRepo),
      ejecuciones: snapshot(ejecucionesRepo),
    };

    await runJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: clienteDeFixture(),
      },
    );

    expect(existsSync(suiteRepo)).toBe(antes.suiteExiste);
    expect(existsSync(ejecucionesRepo)).toBe(antes.ejecucionesExiste);
    expect(snapshot(suiteRepo)).toEqual(antes.suite);
    expect(snapshot(ejecucionesRepo)).toEqual(antes.ejecuciones);
  });

  it("ejecutarJuezVisual devuelve 0 tras escribir la nota y anuncia las rutas", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );
    const stderr: string[] = [];

    const code = await ejecutarJuezVisual(
      ["--skill", SKILL, "--case", CASO, "--reports", reportsDir],
      {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: clienteDeFixture(),
        stderr: (linea) => stderr.push(linea),
      },
    );

    expect(code).toBe(0);
    expect(existsSync(join(reportsDir, "juez", SKILL, `${CASO}-visual.md`))).toBe(true);
    expect(stderr.join("\n")).toContain("Nota del juez visual");
    expect(stderr.join("\n")).toContain("Captura:");
  });

  it("usa deps.reportsDir como raíz por defecto cuando no se pasa --reports", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    guardarEjecucionEn(
      join(reportsDir, "ejecuciones", SKILL, CASO),
      1,
      ejecucionDePagina(),
    );

    const resultado = await runJuezVisual(["--skill", SKILL, "--case", CASO], {
      casosDir,
      reportsDir,
      prepararPagina: preparadorDeFixture(),
      capturar: capturadorDeFixture(),
      cliente: clienteDeFixture(),
    });

    const notaPath = join(reportsDir, "juez", SKILL, `${CASO}-visual.md`);
    expect(resultado.nota).toBe(notaPath);
    expect(existsSync(notaPath)).toBe(true);
  });

  it("por defecto lee de REPORTS_DIR (reports del repo) sin escribir en él", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const skill = "skill-sin-ejecuciones";
    const id = "caso-sin-ejecuciones";
    crearCasoPagina(casosDir, { skill, id });
    const juezRepo = join(REPORTS_DIR, "juez", skill);
    const existiaJuez = existsSync(juezRepo);
    let mensaje = "";

    try {
      await runJuezVisual(["--skill", skill, "--case", id], {
        casosDir,
        prepararPagina: preparadorDeFixture(),
        capturar: capturadorDeFixture(),
        cliente: clienteDeFixture(),
      });
    } catch (error) {
      mensaje = error instanceof Error ? error.message : String(error);
    }

    expect(mensaje).toContain(join(REPORTS_DIR, "ejecuciones", skill, id));
    expect(existsSync(juezRepo)).toBe(existiaJuez);
  });

  it("rechaza opciones desconocidas antes de preparar, capturar o llamar al modelo", async () => {
    const raiz = dirTemporal();
    const casosDir = join(raiz, "casos");
    const reportsDir = join(raiz, "reports");
    crearCasoPagina(casosDir);
    let preparaciones = 0;
    let capturas = 0;
    let consultas = 0;

    await expect(
      runJuezVisual(
        ["--skill", SKILL, "--case", CASO, "--desconocida", "x", "--reports", reportsDir],
        {
          casosDir,
          prepararPagina: () => {
            preparaciones++;
            throw new Error("no debería preparar");
          },
          capturar: () => {
            capturas++;
          },
          cliente: async () => {
            consultas++;
            return RESPUESTA_JSON;
          },
        },
      ),
    ).rejects.toThrow(/Opción desconocida/);

    expect(preparaciones).toBe(0);
    expect(capturas).toBe(0);
    expect(consultas).toBe(0);
  });
});

describe("npm run juez-visual: cableado y errores de uso", () => {
  it("está cableado como script npm y no entra en suite ni en precommit", () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["juez-visual"]).toContain("cli.ts juez-visual");
    expect(pkg.scripts["verificar-juez-visual"]).toContain(
      "scripts/verificar-juez-visual.ts",
    );
    expect(pkg.scripts.precommit).not.toContain("juez-visual");
    expect(pkg.scripts.suite).not.toContain("juez-visual");
  });

  it(
    "sin --skill sale con código ≠ 0 y un error claro por stderr, sin red ni navegador",
    () => {
      const r = correrCli("juez-visual", []);
      expectDentroDelPresupuesto(r);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("Falta --skill");
      expect(r.stdout).toBe("");
    },
    60_000,
  );

  it(
    "una opción sin valor o un --ejecucion inválido son error de uso",
    () => {
      const sinValor = correrCli("juez-visual", ["--skill", "--case", CASO]);
      expectDentroDelPresupuesto(sinValor);
      expect(sinValor.status).not.toBe(0);
      expect(sinValor.stderr).toContain("--skill necesita un valor");

      const malaEjecucion = correrCli("juez-visual", [
        "--skill",
        SKILL,
        "--case",
        CASO,
        "--ejecucion",
        "0",
      ]);
      expectDentroDelPresupuesto(malaEjecucion);
      expect(malaEjecucion.status).not.toBe(0);
      expect(malaEjecucion.stderr).toContain("--ejecucion inválido");

      const desconocida = correrCli("juez-visual", [
        "--skill",
        SKILL,
        "--case",
        CASO,
        "--desconocida",
        "x",
      ]);
      expectDentroDelPresupuesto(desconocida);
      expect(desconocida.status).not.toBe(0);
      expect(desconocida.stderr).toContain("Opción desconocida");
    },
    60_000,
  );

  it(
    "el usage() de la CLI anuncia el subcomando juez-visual",
    () => {
      const r = correrCli("comando-inexistente", []);
      expectDentroDelPresupuesto(r);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain("juez-visual");
    },
    60_000,
  );
});
