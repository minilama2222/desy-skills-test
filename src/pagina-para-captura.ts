import { cpSync, existsSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import {
  npmCommand,
  SCAFFOLD_CACHE_DIR,
  type CommandRunner,
} from "./runner.js";

/**
 * Prepara una página renderizable para el juez visual (ticket 09): el Artefacto
 * de una Ejecución de Caso-página es el HTML compilado que enlaza
 * `css/styles.css`, así que no basta con abrir ese HTML en un temporal. Se copia
 * el starter cacheado (sin `node_modules`, `dist` ni `.git`), se enlaza su
 * `node_modules`, se escribe el HTML en `src/juez-visual-pagina.html` y se
 * compila con el build del starter; la captura se hace sobre el HTML de `dist/`
 * con sus hojas de estilo y fuentes.
 */

export interface OpcionesPaginaParaCaptura {
  /** Scaffold cacheado; por defecto, el del repo (`SCAFFOLD_CACHE_DIR`). */
  scaffoldDir?: string;
  /** Runner del build; por defecto, `npmCommand` de `runner.ts`. */
  command?: CommandRunner;
  /** Entorno del build; por defecto, `process.env` como `Record<string,string>`. */
  env?: Record<string, string>;
}

const NOMBRE_PAGINA = "juez-visual-pagina.html";

function entornoDelProceso(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(process.env)) {
    if (valor !== undefined) env[clave] = valor;
  }
  return env;
}

function esExcluido(scaffold: string, origen: string): boolean {
  const rel = relative(scaffold, origen);
  if (rel.length === 0) return false;
  return rel
    .split(/[\\/]/)
    .some((segmento) => segmento === "node_modules" || segmento === "dist" || segmento === ".git");
}

function errorSinScaffold(scaffold: string): Error {
  return new Error(
    `No hay scaffold cacheado en ${scaffold} para preparar la página del juez visual: ` +
      "prepáralo con `powershell -File scripts/preparar-scaffold.ps1` (Windows) o " +
      "`sh scripts/preparar-scaffold.sh` (macOS/Linux).",
  );
}

/**
 * Devuelve la ruta del HTML compilado (`<dirTrabajo>/dist/juez-visual-pagina.html`)
 * listo para capturar, con el CSS del starter junto a él.
 */
export function prepararPaginaParaCaptura(
  html: string,
  dirTrabajo: string,
  opciones: OpcionesPaginaParaCaptura = {},
): string {
  const scaffold = opciones.scaffoldDir ?? SCAFFOLD_CACHE_DIR;
  if (!existsSync(scaffold)) {
    throw errorSinScaffold(scaffold);
  }
  const nodeModules = join(scaffold, "node_modules");
  if (!existsSync(nodeModules)) {
    throw new Error(
      `El scaffold cacheado en ${scaffold} no tiene node_modules: ` +
        "regenera la caché con `scripts/preparar-scaffold.sh` (macOS/Linux) o " +
        "`scripts/preparar-scaffold.ps1` (Windows).",
    );
  }

  mkdirSync(dirTrabajo, { recursive: true });
  cpSync(scaffold, dirTrabajo, {
    recursive: true,
    filter: (origen) => !esExcluido(scaffold, origen),
  });
  symlinkSync(
    nodeModules,
    join(dirTrabajo, "node_modules"),
    process.platform === "win32" ? "junction" : "dir",
  );

  const srcHtml = join(dirTrabajo, "src", NOMBRE_PAGINA);
  mkdirSync(dirname(srcHtml), { recursive: true });
  writeFileSync(srcHtml, html, "utf8");

  const command = opciones.command ?? npmCommand;
  const resultado = command.run(["run", "build"], {
    cwd: dirTrabajo,
    env: opciones.env ?? entornoDelProceso(),
  });
  if (resultado.code !== 0) {
    const salida = (resultado.stderr || resultado.stdout).replace(/\s+/g, " ").trim();
    const extracto = salida.slice(0, 500);
    throw new Error(
      `El build del starter para el juez visual falló (código ${resultado.code}): ` +
        (extracto.length === 0 ? "(sin salida)" : extracto),
    );
  }

  const destino = join(dirTrabajo, "dist", NOMBRE_PAGINA);
  if (!existsSync(destino)) {
    throw new Error(
      `El build del starter no generó dist/${NOMBRE_PAGINA} en ${dirTrabajo}.`,
    );
  }
  return destino;
}
