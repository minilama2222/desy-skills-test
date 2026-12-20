import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { prepararPaginaParaCaptura } from "../src/pagina-para-captura.js";
import type { CommandRunner } from "../src/runner.js";

/**
 * Preparación de la página renderizable del juez visual (ticket 09): copia el
 * starter cacheado sin node_modules/dist/.git, enlaza node_modules, escribe el
 * Artefacto en src/ y compila con el build del starter. Todo con un scaffold
 * temporal y un CommandRunner doble: sin npm real ni red.
 */

const ROOT_TEMPS: string[] = [];

afterEach(() => {
  for (const dir of ROOT_TEMPS.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "pagina-captura-"));
  ROOT_TEMPS.push(dir);
  return dir;
}

function crearScaffold(root: string): string {
  const scaffold = join(root, "scaffold");
  mkdirSync(join(scaffold, "src"), { recursive: true });
  mkdirSync(join(scaffold, "node_modules", "dependencia"), { recursive: true });
  mkdirSync(join(scaffold, "dist"), { recursive: true });
  mkdirSync(join(scaffold, ".git"), { recursive: true });
  writeFileSync(join(scaffold, "package.json"), '{"scripts":{"build":"vite build"}}\n');
  writeFileSync(join(scaffold, "src", "index.html"), "<h1>starter</h1>\n");
  writeFileSync(
    join(scaffold, "node_modules", "dependencia", "index.js"),
    "export const valor = 1;\n",
  );
  writeFileSync(join(scaffold, "dist", "viejo.html"), "no debe copiarse\n");
  writeFileSync(join(scaffold, ".git", "HEAD"), "ref: refs/heads/main\n");
  return scaffold;
}

describe("prepararPaginaParaCaptura", () => {
  it("copia el scaffold, enlaza node_modules, escribe el HTML, llama al build con su cwd y devuelve dist", () => {
    const root = tempDir();
    const scaffold = crearScaffold(root);
    const trabajo = join(root, "trabajo");
    const html = "<!doctype html><html><body><h1>Página del Artefacto</h1></body></html>";
    const llamadas: Array<{
      args: string[];
      cwd: string;
      env: Record<string, string>;
      htmlEnSrc: string | undefined;
    }> = [];
    const command: CommandRunner = {
      run(args, opts) {
        llamadas.push({
          args,
          cwd: opts.cwd,
          env: opts.env,
          htmlEnSrc: readFileSync(
            join(opts.cwd, "src", "juez-visual-pagina.html"),
            "utf8",
          ),
        });
        mkdirSync(join(opts.cwd, "dist"), { recursive: true });
        writeFileSync(
          join(opts.cwd, "dist", "juez-visual-pagina.html"),
          "<!doctype html><html><body>compilado</body></html>\n",
        );
        return { code: 0, stdout: "", stderr: "" };
      },
    };

    const ruta = prepararPaginaParaCaptura(html, trabajo, {
      scaffoldDir: scaffold,
      command,
      env: { MODO: "prueba" },
    });

    expect(ruta).toBe(join(trabajo, "dist", "juez-visual-pagina.html"));
    expect(existsSync(ruta)).toBe(true);
    expect(readFileSync(ruta, "utf8")).toContain("compilado");

    // Copia del scaffold con sus ficheros y sin node_modules/dist/.git.
    expect(readFileSync(join(trabajo, "package.json"), "utf8")).toContain("vite build");
    expect(readFileSync(join(trabajo, "src", "index.html"), "utf8")).toContain("starter");
    expect(existsSync(join(trabajo, "dist", "viejo.html"))).toBe(false);
    expect(existsSync(join(trabajo, ".git"))).toBe(false);

    // node_modules es un enlace al del scaffold, no una copia.
    const enlace = join(trabajo, "node_modules");
    expect(lstatSync(enlace).isSymbolicLink()).toBe(true);
    expect(
      readFileSync(join(enlace, "dependencia", "index.js"), "utf8"),
    ).toContain("export const valor");

    // El HTML del Artefacto se escribe en src/ antes del build.
    expect(readFileSync(join(trabajo, "src", "juez-visual-pagina.html"), "utf8")).toBe(
      html,
    );

    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.args).toEqual(["run", "build"]);
    expect(llamadas[0]!.cwd).toBe(trabajo);
    expect(llamadas[0]!.env).toEqual({ MODO: "prueba" });
    expect(llamadas[0]!.htmlEnSrc).toBe(html);
  });

  it("da un error claro si falta el scaffold y menciona preparar-scaffold", () => {
    const root = tempDir();
    let llamadas = 0;
    const command: CommandRunner = {
      run() {
        llamadas++;
        return { code: 0, stdout: "", stderr: "" };
      },
    };

    expect(() =>
      prepararPaginaParaCaptura("<html></html>", join(root, "trabajo"), {
        scaffoldDir: join(root, "no-existe"),
        command,
      }),
    ).toThrow(/preparar-scaffold/);
    expect(llamadas).toBe(0);
  });

  it("da un error claro con extracto de stderr si el build falla", () => {
    const root = tempDir();
    const scaffold = crearScaffold(root);
    const command: CommandRunner = {
      run() {
        return {
          code: 2,
          stdout: "",
          stderr: "Error: falta una dependencia\nsegunda línea del error\n",
        };
      },
    };

    expect(() =>
      prepararPaginaParaCaptura("<html></html>", join(root, "trabajo"), {
        scaffoldDir: scaffold,
        command,
      }),
    ).toThrow(/build.*falló.*falta una dependencia/is);
  });

  it("da un error claro si el build no genera dist/juez-visual-pagina.html", () => {
    const root = tempDir();
    const scaffold = crearScaffold(root);
    const command: CommandRunner = {
      run() {
        return { code: 0, stdout: "", stderr: "" };
      },
    };

    expect(() =>
      prepararPaginaParaCaptura("<html></html>", join(root, "trabajo"), {
        scaffoldDir: scaffold,
        command,
      }),
    ).toThrow(/no generó.*dist[\\/]juez-visual-pagina\.html/i);
  });
});
