/**
 * Medida del ticket 51: corre el patrón de domicilio postal por el SUT y grepa
 * el fuente que escribe. No es un Caso del catálogo; vive fuera de `casos/` y no
 * entra en la suite ni en los guardarraíles.
 *
 * Uso:
 *   npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts <checkout> [intentos] [desde]
 *   npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts --pin [intentos] [desde]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PIN_PATH } from "../../../../src/bump.js";
import { cargarCaso } from "../../../../src/caso-loader.js";
import { ejecutarCaso } from "../../../../src/ejecutar.js";
import { sinComentariosNunjucks } from "../../../../src/grader.js";
import { problemasDeArbolLocalSucio } from "../../../../src/guardarrail-pin.js";
import { pinLocal, readPin, rutaEnElRepo } from "../../../../src/pin.js";
import { REPO_ROOT } from "../../../../src/repo.js";
import { createSandbox, realCommand, SCAFFOLD_CACHE_DIR } from "../../../../src/runner.js";

const aqui = dirname(fileURLToPath(import.meta.url));
const casoDir = join(aqui, "implement-pattern", "componente", "domicilio-postal");
const checkout = process.argv[2];
const intentos = Number(process.argv[3] ?? "2");
const desde = Number(process.argv[4] ?? "1");
const modoPin = checkout === "--pin";
const prefijo = modoPin ? "pin-intento" : "intento";

/**
 * Las clases del fuente, sin los comentarios Nunjucks: lo comentado no se
 * renderiza y no es lo que escribe la página. Se leen `class="..."` y las props
 * `"classes": "..."` de las llamadas a macro.
 */
function clasesDelFuente(fuente: string): string[] {
  const sinComentarios = sinComentariosNunjucks(fuente);
  const clases: string[] = [];
  for (const m of sinComentarios.matchAll(/\bclass\s*=\s*["']([^"']*)["']/gi)) {
    clases.push(...m[1]!.split(/\s+/).filter(Boolean));
  }
  for (const m of sinComentarios.matchAll(/"classes"\s*:\s*"([^"]*)"/gi)) {
    clases.push(...m[1]!.split(/\s+/).filter(Boolean));
  }
  return clases;
}

function contar(clases: string[], buscada: string): number {
  return clases.filter((c) => c === buscada).length;
}

if (checkout === undefined) {
  console.error("Uso: medir.ts <checkout-de-desy-skills | --pin> [intentos] [desde]");
  process.exit(2);
}

if (!modoPin) {
  const hallazgos = problemasDeArbolLocalSucio(checkout);
  if (hallazgos.length > 0) {
    console.error(hallazgos.join("\n"));
    process.exit(1);
  }
}

const caso = cargarCaso(casoDir);
const pin = modoPin
  ? readPin(PIN_PATH)
  : pinLocal(rutaEnElRepo(REPO_ROOT, checkout), new Date().toISOString().slice(0, 10));

for (let intento = desde; intento < desde + intentos; intento++) {
  const deps = {
    sandbox: {
      create: () =>
        createSandbox(existsSync(SCAFFOLD_CACHE_DIR) ? { scaffoldDir: SCAFFOLD_CACHE_DIR } : {}),
    },
    command: realCommand,
  };
  const r = await ejecutarCaso(caso, pin, deps);
  const dir = join(aqui, `${prefijo}-${intento}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "ejecucion.json"), JSON.stringify(r, null, 2));
  for (const [nombre, contenido] of Object.entries(r.artefactos)) {
    writeFileSync(join(dir, nombre.replaceAll("/", "_")), contenido);
  }
  const clases = Object.values(r.artefactos).flatMap(clasesDelFuente);
  const texto = Object.values(r.artefactos).join("\n");
  console.log(
    JSON.stringify(
      {
        intento,
        pin: r.pin,
        arbolHash: r.arbolHash,
        grade: r.grade,
        entrega: r.entrega,
        exitCode: r.exitCode,
        flujo: r.flujoObservado,
        gap4EnClases: contar(clases, "gap-x-4"),
        gapBaseEnClases: contar(clases, "gap-x-base"),
        gap4EnTexto: (texto.match(/\bgap-x-4\b/g) ?? []).length,
        gapBaseEnTexto: (texto.match(/\bgap-x-base\b/g) ?? []).length,
        artefactos: Object.keys(r.artefactos),
        ...(r.entrega === "sin-artefacto"
          ? { salida: r.salida.stdout.slice(-2000) + r.salida.stderr.slice(-2000) }
          : {}),
      },
      null,
      2,
    ),
  );
}
