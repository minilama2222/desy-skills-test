import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { leerManifiestoCaptura } from "./captura-gold.js";
import { cargarCaso } from "./caso-loader.js";
import type { ResultadoEjecucion } from "./ejecutar.js";
import type { ClienteDeChat, ImagenParaElJuez } from "./juez-cliente.js";

/**
 * Juez ayudante de visión (ticket 09, H3): captura la página generada de una
 * Ejecución de un Caso-página a la anchura del Gold, la compara con el
 * Gold-imagen mediante un modelo de visión y escribe una nota de opinión.
 *
 * No puntúa, no escribe el Scorecard, no entra en `suite` ni en `precommit` y
 * no bloquea nada: complementa a los Checks de fidelidad estructural, no los
 * sustituye.
 */

/** Modelo fijado del juez visual; se escribe en la cabecera de la nota. */
export const MODELO_JUEZ_VISUAL = "Qwen/Qwen3-VL-235B-A22B-Instruct";

export type CapturadorDePagina = (
  htmlPath: string,
  ancho: number,
  destinoPng: string,
) => void | Promise<void>;

export interface DepsJuezVisual {
  cliente: ClienteDeChat;
  capturar: CapturadorDePagina;
  /** Raíz del árbol de Casos; inyectable para los tests con fixtures. */
  casosDir: string;
}

export interface ResultadoJuezVisual {
  nota: string;
  captura: string;
}

interface PartesDeLaNota {
  loQueCoincide: string;
  loQueDifiere: string;
  loQueNoPuedoSaber: string;
}

function opcion(
  args: string[],
  nombre: string,
  { valorObligatorio = false }: { valorObligatorio?: boolean } = {},
): string | undefined {
  const i = args.indexOf(nombre);
  if (i === -1) return undefined;
  const valor = args[i + 1];
  if (valorObligatorio && (valor === undefined || valor.startsWith("--"))) {
    throw new Error(`${nombre} necesita un valor`);
  }
  return valor;
}

function localizarCasoEn(casosDir: string, skill: string, id: string): string {
  const skillDir = join(casosDir, skill);
  if (!existsSync(skillDir)) {
    throw new Error(`No existe el skill "${skill}" en el árbol de Casos (${skillDir})`);
  }
  for (const tipo of readdirSync(skillDir, { withFileTypes: true })) {
    if (!tipo.isDirectory()) continue;
    const candidato = join(skillDir, tipo.name, id);
    if (existsSync(candidato)) return candidato;
  }
  throw new Error(
    `No se encontró el Caso "${id}" para el skill "${skill}" bajo ${skillDir}`,
  );
}

function leerEjecucion(
  dirEjecuciones: string,
  skill: string,
  caso: string,
  indicePedido: number | undefined,
): { ruta: string; ejecucion: ResultadoEjecucion } {
  if (!existsSync(dirEjecuciones)) {
    throw new Error(`No hay Ejecuciones para ${skill}/${caso} en ${dirEjecuciones}`);
  }
  let path: string;
  if (indicePedido !== undefined) {
    path = join(dirEjecuciones, `${indicePedido}.json`);
    if (!existsSync(path)) {
      throw new Error(
        `No existe la Ejecución ${indicePedido} de ${skill}/${caso} (${path})`,
      );
    }
  } else {
    const indices = readdirSync(dirEjecuciones, { withFileTypes: true })
      .filter((entrada) => entrada.isFile() && /^\d+\.json$/.test(entrada.name))
      .map((entrada) => Number(entrada.name.slice(0, -".json".length)));
    if (indices.length === 0) {
      throw new Error(`No hay Ejecuciones para ${skill}/${caso} en ${dirEjecuciones}`);
    }
    const ultimo = Math.max(...indices);
    path = join(dirEjecuciones, `${ultimo}.json`);
  }
  try {
    return {
      ruta: path,
      ejecucion: JSON.parse(readFileSync(path, "utf8")) as ResultadoEjecucion,
    };
  } catch (error) {
    throw new Error(
      `Ejecución inválida en ${path}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

function elegirHtml(ejecucion: ResultadoEjecucion, ruta: string): string {
  const claves = Object.keys(ejecucion.artefactos ?? {});
  if (claves.length === 0) {
    throw new Error(`La Ejecución ${ruta} no tiene Artefacto que capturar.`);
  }
  const claveHtml = claves.find((clave) => clave.toLowerCase().endsWith(".html"));
  const elegida = claveHtml ?? claves[0]!;
  const html = ejecucion.artefactos[elegida];
  if (typeof html !== "string") {
    throw new Error(
      `La Ejecución ${ruta} no trae contenido para el Artefacto "${elegida}".`,
    );
  }
  return html;
}

const PROMPT_SISTEMA = [
  "Eres un juez ayudante de visión que compara dos capturas de una página: A es el Gold de referencia y B es la página generada por el SUT.",
  "Devuelve una opinión útil, no un veredicto. No devuelvas Grade, veredicto, puntuación ni nota numérica.",
  "Responde en español con un objeto JSON válido de exactamente tres campos de texto:",
  '{"loQueCoincide":"...","loQueDifiere":"...","loQueNoPuedoSaber":"..."}',
  'En "loQueDifiere" cita cada diferencia con su región: cabecera, rejilla, card o pie. No inventes diferencias que no veas.',
  'En "loQueNoPuedoSaber" di lo que una captura no permite comprobar (interacción, accesibilidad, contenido dinámico o fidelidad estructural del DOM).',
  "No emitas Grade, veredicto ni nota numérica; no sustituyes a los Checks de fidelidad estructural.",
].join("\n");

function promptUsuario(skill: string, caso: string, ancho: number): string {
  return [
    `Compara el Gold (imagen A) con la página generada (imagen B) del Caso ${skill}/${caso}, capturada a ${ancho} px de ancho.`,
    'En "loQueCoincide" di lo que coincide a simple vista.',
    'En "loQueDifiere" señala las diferencias concretas por región: cabecera, rejilla, card y pie.',
    'En "loQueNoPuedoSaber" di lo que no se puede saber desde una captura.',
  ].join("\n");
}

function intentarJson(texto: string): unknown | undefined {
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
}

function extraerJson(texto: string): unknown | undefined {
  const cerca = /^```(?:json)?\s*\n([\s\S]*?)\n```$/i.exec(texto);
  if (cerca) return intentarJson(cerca[1]!.trim());
  const directo = intentarJson(texto);
  if (directo !== undefined) return directo;
  const inicio = texto.indexOf("{");
  const fin = texto.lastIndexOf("}");
  if (inicio !== -1 && fin > inicio) {
    return intentarJson(texto.slice(inicio, fin + 1));
  }
  return undefined;
}

function campoDeTexto(
  objeto: Record<string, unknown>,
  nombre: keyof PartesDeLaNota,
): string | undefined {
  const valor = objeto[nombre];
  return typeof valor === "string" && valor.trim().length > 0 ? valor.trim() : undefined;
}

function partesDeJson(json: unknown): PartesDeLaNota | undefined {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return undefined;
  const objeto = json as Record<string, unknown>;
  const coincide = campoDeTexto(objeto, "loQueCoincide");
  const difiere = campoDeTexto(objeto, "loQueDifiere");
  const noPuedo = campoDeTexto(objeto, "loQueNoPuedoSaber");
  if (coincide === undefined && difiere === undefined && noPuedo === undefined) {
    return undefined;
  }
  return {
    loQueCoincide: coincide ?? "(sin contenido)",
    loQueDifiere: difiere ?? "(sin contenido)",
    loQueNoPuedoSaber: noPuedo ?? "(sin contenido)",
  };
}

function partesPorTitulos(texto: string): PartesDeLaNota | undefined {
  const secciones = new Map<keyof PartesDeLaNota, string[]>();
  let actual: keyof PartesDeLaNota | undefined;
  for (const linea of texto.split(/\r?\n/)) {
    const titulo = /^#{1,6}\s+(.+?)\s*$/.exec(linea);
    if (titulo) {
      const plano = titulo[1]!.replace(/`/g, "").trim().toLowerCase();
      if (plano === "lo que coincide") actual = "loQueCoincide";
      else if (plano === "lo que difiere") actual = "loQueDifiere";
      else if (plano === "lo que no puedo saber") actual = "loQueNoPuedoSaber";
      else actual = undefined;
      if (actual !== undefined) secciones.set(actual, []);
      continue;
    }
    if (actual !== undefined) secciones.get(actual)!.push(linea);
  }
  if (secciones.size < 3) return undefined;
  const leer = (clave: keyof PartesDeLaNota): string =>
    secciones.get(clave)?.join("\n").trim() || "(sin contenido)";
  return {
    loQueCoincide: leer("loQueCoincide"),
    loQueDifiere: leer("loQueDifiere"),
    loQueNoPuedoSaber: leer("loQueNoPuedoSaber"),
  };
}

function parsearRespuesta(texto: string): PartesDeLaNota {
  const limpio = texto.trim();
  if (limpio.length === 0) {
    return {
      loQueCoincide: "El modelo no devolvió texto.",
      loQueDifiere: "El modelo no devolvió texto.",
      loQueNoPuedoSaber: "El modelo no devolvió texto.",
    };
  }
  const json = extraerJson(limpio);
  if (json !== undefined) {
    const partes = partesDeJson(json);
    if (partes !== undefined) return partes;
  }
  const porTitulos = partesPorTitulos(limpio);
  if (porTitulos !== undefined) return porTitulos;
  return {
    loQueCoincide: "El modelo no separó lo que coincide en el formato pedido.",
    loQueDifiere: limpio,
    loQueNoPuedoSaber:
      "El modelo no devolvió las tres partes en el formato pedido; se muestra su respuesta tal cual en «Lo que difiere».",
  };
}

function mensajeDeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function renderNota(datos: {
  skill: string;
  caso: string;
  ancho: number;
  ejecucionPath: string;
  goldImagenPath: string;
  capturaPng: string;
  partes: PartesDeLaNota;
}): string {
  return [
    `# Juez ayudante de visión — ${datos.skill}/${datos.caso}`,
    "",
    `- **Modelo**: \`${MODELO_JUEZ_VISUAL}\``,
    `- **Anchura de captura**: ${datos.ancho} px`,
    `- **Gold-imagen**: \`${datos.goldImagenPath}\``,
    `- **Captura generada**: \`${datos.capturaPng}\``,
    `- **Ejecución**: \`${datos.ejecucionPath}\``,
    "- **Aviso**: Es una nota de opinión del modelo de visión: no sustituye a los Checks de fidelidad estructural ni entra en el gate, y no puntúa.",
    "",
    "## Lo que coincide",
    "",
    datos.partes.loQueCoincide,
    "",
    "## Lo que difiere",
    "",
    datos.partes.loQueDifiere,
    "",
    "## Lo que no puedo saber",
    "",
    datos.partes.loQueNoPuedoSaber,
    "",
  ].join("\n");
}

export async function runJuezVisual(
  args: string[],
  deps: DepsJuezVisual,
): Promise<ResultadoJuezVisual> {
  const skill = opcion(args, "--skill", { valorObligatorio: true });
  const id = opcion(args, "--case", { valorObligatorio: true });
  if (skill === undefined || skill.length === 0) throw new Error("Falta --skill <skill>");
  if (id === undefined || id.length === 0) throw new Error("Falta --case <caso>");
  const ejecucionArg = opcion(args, "--ejecucion", { valorObligatorio: true });
  const reportsArg = opcion(args, "--reports", { valorObligatorio: true });
  let indicePedido: number | undefined;
  if (ejecucionArg !== undefined) {
    const n = Number(ejecucionArg);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error(
        `--ejecucion inválida: "${ejecucionArg}" (se esperaba un entero ≥ 1)`,
      );
    }
    indicePedido = n;
  }
  const reportsDir = resolve(reportsArg ?? "reports");

  const carpetaCaso = localizarCasoEn(deps.casosDir, skill, id);
  const caso = cargarCaso(carpetaCaso);
  if (caso.tipo !== "caso-pagina") {
    const motivo =
      caso.tipo === "caso-componente"
        ? "un Caso-componente necesitaría un render que hoy no existe"
        : "un Caso-decisión no produce una página que capturar";
    throw new Error(
      `El Caso ${skill}/${id} es ${caso.tipo}: el juez visual sólo admite un Caso-página; ${motivo}.`,
    );
  }

  const dirInput = dirname(caso.goldPath);
  const manifiesto = leerManifiestoCaptura(dirInput);
  if (manifiesto === undefined) {
    throw new Error(
      `No se puede juzgar visualmente ${skill}/${id}: falta o no se puede leer ` +
        `gold.captura.json en ${dirInput}; el juez necesita el ancho de captura del Gold.`,
    );
  }
  const ancho: unknown = manifiesto.ancho;
  if (typeof ancho !== "number" || !Number.isInteger(ancho) || ancho <= 0) {
    throw new Error(
      `No se puede juzgar visualmente ${skill}/${id}: el ancho de gold.captura.json ` +
        `no es válido (${String(ancho)}); se esperaba un entero positivo.`,
    );
  }
  if (!existsSync(caso.goldImagenPath)) {
    throw new Error(
      `No se puede juzgar visualmente ${skill}/${id}: falta el Gold-imagen (${caso.goldImagenPath}).`,
    );
  }

  const { ruta: ejecucionPath, ejecucion } = leerEjecucion(
    join(reportsDir, "ejecuciones", skill, id),
    skill,
    id,
    indicePedido,
  );
  const html = elegirHtml(ejecucion, ejecucionPath);

  const dirJuez = join(reportsDir, "juez", skill);
  const notaPath = join(dirJuez, `${id}-visual.md`);
  const dirVisual = join(dirJuez, `${id}-visual`);
  const htmlPath = join(dirVisual, "artefacto.html");
  const capturaPng = join(dirVisual, "captura.png");
  mkdirSync(dirVisual, { recursive: true });
  writeFileSync(htmlPath, html, "utf8");
  try {
    await deps.capturar(htmlPath, ancho, capturaPng);
  } catch (error) {
    throw new Error(
      `No se pudo capturar la página generada de ${skill}/${id}: ${mensajeDeError(error)}`,
    );
  }
  if (!existsSync(capturaPng)) {
    throw new Error(
      `El capturador no generó la captura de ${skill}/${id} en ${capturaPng}.`,
    );
  }

  const imagenes: ImagenParaElJuez[] = [
    {
      etiqueta: "A (Gold)",
      dataUrl: `data:image/png;base64,${readFileSync(caso.goldImagenPath).toString("base64")}`,
    },
    {
      etiqueta: "B (generada)",
      dataUrl: `data:image/png;base64,${readFileSync(capturaPng).toString("base64")}`,
    },
  ];
  let respuesta: string;
  try {
    respuesta = await deps.cliente({
      modelo: MODELO_JUEZ_VISUAL,
      sistema: PROMPT_SISTEMA,
      usuario: promptUsuario(skill, id, ancho),
      imagenes,
    });
  } catch (error) {
    throw new Error(
      `El juez visual no pudo consultar al modelo: ${mensajeDeError(error)}`,
    );
  }
  const partes = parsearRespuesta(respuesta);
  const nota = renderNota({
    skill,
    caso: id,
    ancho,
    ejecucionPath,
    goldImagenPath: caso.goldImagenPath,
    capturaPng,
    partes,
  });
  mkdirSync(dirname(notaPath), { recursive: true });
  writeFileSync(notaPath, nota, "utf8");
  return { nota: notaPath, captura: capturaPng };
}
