import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  capturarPaginaConAgentBrowser,
  dimensionesDePng,
  problemaDePng,
  TOLERANCIA_SCROLLBAR,
} from "../src/captura-gold.js";

/**
 * Verifica el adaptador real de captura del juez visual (ver ADR-0008): captura
 * un HTML de fixture con `agent-browser` a la anchura pedida, con su hoja de
 * estilo local junto al HTML, y comprueba con `dimensionesDePng`/`problemaDePng`
 * que el PNG tiene el ancho esperado.
 *
 * Vive fuera de la suite porque abre un navegador (lento y con proceso propio),
 * como `scripts/verificar-captura-gold.ts`; no entra en el precommit.
 *
 * Uso: npx tsx scripts/verificar-juez-visual.ts
 */
const ANCHO = 1280;
const dir = mkdtempSync(join(tmpdir(), "verificar-juez-visual-"));
const html = join(dir, "pagina.html");
const cssDir = join(dir, "css");
const png = join(dir, "captura.png");
mkdirSync(cssDir, { recursive: true });
writeFileSync(join(cssDir, "styles.css"), "body { margin: 0; font-family: sans-serif; }\n");
writeFileSync(
  html,
  [
    "<!doctype html>",
    '<html lang="es"><head><meta charset="utf-8">',
    '<link rel="stylesheet" href="css/styles.css">',
    "</head><body><main><h1>Fixture del juez visual</h1></main></body></html>",
  ].join("\n"),
);

try {
  console.log(`Capturando con agent-browser a ${ANCHO}px ...`);
  capturarPaginaConAgentBrowser(html, ANCHO, png);

  const bytes = readFileSync(png);
  const dims = dimensionesDePng(bytes);
  console.log(`PNG: ${png}`);
  console.log(
    `  firma: ${dims?.firma ?? "?"}, ${dims?.ancho ?? "?"}x${dims?.alto ?? "?"}, ` +
      `${bytes.length} bytes`,
  );

  const problema = problemaDePng(bytes, ANCHO, TOLERANCIA_SCROLLBAR);
  if (problema !== undefined) {
    throw new Error(problema);
  }

  console.log("\nOK: la captura del juez visual mide el ancho pedido.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
