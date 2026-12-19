import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import type { AnclaDeSkill, Caso } from "./caso.js";
import { CASOS_DIR, cargarCaso } from "./caso-loader.js";
import type { ResultadoEjecucion } from "./ejecutar.js";
import type { DetalleCheck } from "./grader.js";
import type { ClienteDeChat } from "./juez-cliente.js";
import { LOCAL } from "./pin.js";
import { REPORTS_DIR } from "./reportes.js";
import { REPO_ROOT } from "./repo.js";
import { VENDOR_SKILLS_DIR } from "./runner.js";
import { lectorDeSecciones } from "./seccion-skill.js";

/**
 * Juez ayudante de texto (ticket 08, H3). Lee una Ejecución —su Artefacto, los
 * Checks fallidos, la rúbrica y las secciones del skill que anclan los Checks— y
 * escribe una nota de **opinión** en `reports/juez/<skill>/<caso>.md`.
 *
 * No es una tercera capa del harness: no puntúa, no emite Grade ni veredicto, no
 * escribe el Scorecard, no entra en `suite` ni en `precommit` y no bloquea nada.
 * La decisión sigue siendo de quien lee la nota.
 */

export const MODELO_JUEZ = "Qwen/Qwen3-235B-A22B-Instruct-2507";

export const SECCION_LO_QUE_VEO = "Lo que veo";
export const SECCION_LO_QUE_ME_CHIRRIA = "Lo que me chirría";
export const SECCION_LO_QUE_NO_PUEDO_SABER = "Lo que no puedo saber";

export interface JuezDeps {
  /** Cliente de chat; en la CLI es DeepInfra y en los tests un doble. */
  cliente: ClienteDeChat;
  /** Árbol de Casos; por defecto el canónico del repo. */
  casosDir?: string;
  /** Raíz de reportes por defecto; `--reports` la sobrescribe. */
  reportsDir?: string;
  /** Raíz para resolver `pinRepo` y mostrar rutas relativas. */
  repoRoot?: string;
  /** Fecha de la nota (`AAAA-MM-DD`); por defecto, hoy. */
  fecha?: string;
  /** Canal para anunciar la nota; por defecto, stderr. */
  stderr?: (linea: string) => void;
}

interface OpcionesJuez {
  skill: string;
  caso: string;
  ejecucion?: number;
  reports?: string;
}

function leerOpciones(args: string[]): OpcionesJuez {
  const conocidas = new Set(["--skill", "--case", "--ejecucion", "--reports"]);
  const valores = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (!conocidas.has(arg)) {
      throw new Error(`Opción desconocida para el juez: "${arg}"`);
    }
    const valor = args[i + 1];
    if (valor === undefined || valor.startsWith("--")) {
      throw new Error(`${arg} necesita un valor`);
    }
    valores.set(arg, valor);
    i++;
  }
  const skill = valores.get("--skill");
  if (skill === undefined || skill.length === 0) {
    throw new Error("Falta --skill <skill>");
  }
  const caso = valores.get("--case");
  if (caso === undefined || caso.length === 0) {
    throw new Error("Falta --case <caso>");
  }
  const ejecucionTexto = valores.get("--ejecucion");
  let ejecucion: number | undefined;
  if (ejecucionTexto !== undefined) {
    const n = Number(ejecucionTexto);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error(
        `--ejecucion inválido: "${ejecucionTexto}" (se esperaba un entero ≥ 1)`,
      );
    }
    ejecucion = n;
  }
  return {
    skill,
    caso,
    ...(ejecucion === undefined ? {} : { ejecucion }),
    ...(valores.get("--reports") === undefined
      ? {}
      : { reports: valores.get("--reports")! }),
  };
}

/** Localiza la carpeta del Caso dentro de `<casosDir>/<skill>/<tipo>/<caso>`. */
function localizarCasoEn(casosDir: string, skill: string, caso: string): string {
  const skillDir = join(casosDir, skill);
  if (!existsSync(skillDir)) {
    throw new Error(`No existe el skill "${skill}" en el árbol de Casos (${skillDir})`);
  }
  for (const tipo of readdirSync(skillDir, { withFileTypes: true })) {
    if (!tipo.isDirectory()) continue;
    const candidato = join(skillDir, tipo.name, caso);
    if (existsSync(candidato)) return candidato;
  }
  throw new Error(
    `No se encontró el Caso "${caso}" para el skill "${skill}" bajo ${skillDir}`,
  );
}

/** La última Ejecución (mayor índice numérico) o la pedida con `--ejecucion`. */
function elegirEjecucion(
  reportsDir: string,
  skill: string,
  caso: string,
  pedida: number | undefined,
): { path: string; ejecucion: ResultadoEjecucion } {
  const dir = join(reportsDir, "ejecuciones", skill, caso);
  if (!existsSync(dir)) {
    throw new Error(`No hay Ejecuciones para ${skill}/${caso} en ${dir}`);
  }
  let indice: number;
  if (pedida !== undefined) {
    if (!existsSync(join(dir, `${pedida}.json`))) {
      throw new Error(`No existe la Ejecución ${pedida} de ${skill}/${caso} en ${dir}`);
    }
    indice = pedida;
  } else {
    const indices = readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => Number(f.slice(0, -".json".length)))
      .filter((n) => Number.isInteger(n) && n >= 1);
    if (indices.length === 0) {
      throw new Error(`No hay Ejecuciones para ${skill}/${caso} en ${dir}`);
    }
    indice = Math.max(...indices);
  }
  const path = join(dir, `${indice}.json`);
  let datos: unknown;
  try {
    datos = JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch (error) {
    const motivo = error instanceof Error ? error.message : String(error);
    throw new Error(`Ejecución inválida en ${path}: ${motivo}`);
  }
  if (
    typeof datos !== "object" ||
    datos === null ||
    !Array.isArray((datos as ResultadoEjecucion).detalle) ||
    typeof (datos as ResultadoEjecucion).artefactos !== "object" ||
    (datos as ResultadoEjecucion).artefactos === null
  ) {
    throw new Error(`Ejecución inválida en ${path}: faltan "detalle" o "artefactos"`);
  }
  return { path, ejecucion: datos as ResultadoEjecucion };
}

/**
 * Las anclas que el juez cita: las de los Checks fallidos; si no hay ninguno,
 * las de todos los Checks. Únicas por skill y título de sección.
 */
function anclasRelevantes(ejecucion: ResultadoEjecucion, caso: Caso): AnclaDeSkill[] {
  const delCaso = new Map<string, AnclaDeSkill>();
  for (const check of caso.checks) {
    if (check.ancla !== undefined) delCaso.set(check.id, check.ancla);
  }
  const fallidos = ejecucion.detalle.filter((d) => !d.passed);
  const fuente: Pick<DetalleCheck, "id" | "ancla">[] =
    fallidos.length > 0
      ? fallidos
      : [
          ...caso.checks.map((c) => ({ id: c.id, ...(c.ancla ? { ancla: c.ancla } : {}) })),
          ...ejecucion.detalle.filter((d) => !delCaso.has(d.id)),
        ];
  const vistas = new Set<string>();
  const anclas: AnclaDeSkill[] = [];
  for (const item of fuente) {
    const ancla = item.ancla ?? delCaso.get(item.id);
    if (ancla === undefined) continue;
    const clave = `${ancla.skill}\u0000${ancla.seccion}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    anclas.push(ancla);
  }
  return anclas;
}

/** Árbol de skills del Pin de la Ejecución: vendor/ o `<repo>/skills` local. */
function arbolDeSkillsDe(
  ejecucion: ResultadoEjecucion,
  repoRoot: string,
): string | undefined {
  if (ejecucion.pin !== LOCAL) return VENDOR_SKILLS_DIR;
  const ruta = ejecucion.pinRepo;
  if (ruta === undefined) return undefined;
  const skills = join(resolve(repoRoot, ruta), "skills");
  return existsSync(skills) ? skills : undefined;
}

interface SeccionResuelta extends AnclaDeSkill {
  texto?: string;
  noLeida?: string;
}

function resolverSecciones(
  anclas: AnclaDeSkill[],
  arbol: string | undefined,
): SeccionResuelta[] {
  if (anclas.length === 0) return [];
  if (arbol === undefined) {
    return anclas.map((ancla) => ({
      ...ancla,
      noLeida: "no hay un árbol de skills legible para el Pin de la Ejecución",
    }));
  }
  const leer = lectorDeSecciones(arbol);
  return anclas.map((ancla) => {
    const texto = leer(ancla);
    if (texto === undefined) {
      return {
        ...ancla,
        noLeida:
          `la sección «${ancla.seccion}» de \`${ancla.skill}\` no está en el ` +
          `árbol de skills medido (${arbol})`,
      };
    }
    return { ...ancla, texto };
  });
}

function conNumerosDeLinea(texto: string): string {
  return texto
    .split(/\r?\n/)
    .map((linea, i) => `${String(i + 1).padStart(4, " ")} | ${linea}`)
    .join("\n");
}

function construirPromptUsuario(entorno: {
  skill: string;
  caso: string;
  rutaEjecucion: string;
  ejecucion: ResultadoEjecucion;
  rubric: string;
  secciones: SeccionResuelta[];
}): string {
  const { ejecucion } = entorno;
  const lineas: string[] = [
    `Skill: ${entorno.skill}`,
    `Caso: ${entorno.caso}`,
    `Ejecución: ${entorno.rutaEjecucion} (fecha ${ejecucion.fecha})`,
    "",
    "## Rúbrica del Caso",
    entorno.rubric.trim(),
    "",
    "## Checks fallidos",
  ];
  const fallidos = ejecucion.detalle.filter((d) => !d.passed);
  if (fallidos.length === 0) {
    lineas.push("Ninguno: todos los Checks pasaron.");
  } else {
    for (const check of fallidos) {
      lineas.push(
        `- \`${check.id}\` (${check.severity}): ` +
          `${check.assert === undefined ? "sin aserción declarada" : JSON.stringify(check.assert)}`,
      );
    }
  }

  lineas.push("", "## Artefactos de la Ejecución");
  const artefactos = Object.entries(ejecucion.artefactos).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  if (artefactos.length === 0) {
    lineas.push("Ninguno.");
  } else {
    for (const [ruta, contenido] of artefactos) {
      lineas.push(`### \`${ruta}\``, "", "```", conNumerosDeLinea(contenido), "```", "");
    }
  }

  lineas.push("## Secciones del skill citadas");
  if (entorno.secciones.length === 0) {
    lineas.push("Ninguna: los Checks no declaran ancla de skill.");
  } else {
    for (const seccion of entorno.secciones) {
      lineas.push(`### \`${seccion.skill}\` → «${seccion.seccion}»`);
      if (seccion.motivo !== undefined) lineas.push(`_Motivo:_ ${seccion.motivo}`);
      if (seccion.noLeida !== undefined) {
        lineas.push(`No se pudo leer: ${seccion.noLeida}`);
      } else {
        lineas.push("", seccion.texto ?? "");
      }
      lineas.push("");
    }
  }
  return lineas.join("\n");
}

const SISTEMA_DEL_JUEZ = [
  "Eres un juez ayudante de texto para un harness que evalúa páginas y componentes HTML.",
  "Tu tarea es OPINAR sobre el Artefacto de una Ejecución usando la rúbrica, los",
  "Checks fallidos y las secciones del skill citadas como contexto.",
  "",
  "Reglas obligatorias:",
  "- No emitas Grade, veredicto (PASA, SUSPENDE, INDETERMINADO, ACEPTABLE, BUENO,",
  "  EXCELENTE, INACEPTABLE) ni puntuación o nota numérica. No eres el grader ni el",
  "  Scorecard: tu nota es una opinión para que una persona decida.",
  "- Responde ÚNICAMENTE con un objeto JSON válido con tres campos de texto:",
  '  "loQueVeo", "loQueMeChirria" y "loQueNoPuedoSaber".',
  "- En \"loQueMeChirria\" cita textualmente el archivo y la línea cuando señales",
  "  algo (por ejemplo: `src/pagina.html:12: ...`). Si no hay nada que te chirríe,",
  "  dilo explícitamente.",
  "- En \"loQueNoPuedoSaber\" di lo que no puedes comprobar con el contexto dado",
  "  (por ejemplo, lo que depende de ejecutar el navegador, del Gold-imagen o de",
  "  información ausente). Si una sección del skill no se pudo leer, dilo ahí.",
  "- No inventes contenido que no esté en el contexto.",
].join("\n");

interface RespuestaJuez {
  loQueVeo: string;
  loQueMeChirria: string;
  loQueNoPuedoSaber: string;
}

function normalizarTitulo(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[`*_:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function intentarJson(texto: string): RespuestaJuez | undefined {
  const candidatos: string[] = [texto.trim()];
  for (const match of texto.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) {
    candidatos.push(match[1]!.trim());
  }
  const primero = texto.indexOf("{");
  const ultimo = texto.lastIndexOf("}");
  if (primero !== -1 && ultimo > primero) {
    candidatos.push(texto.slice(primero, ultimo + 1));
  }
  for (const candidato of candidatos) {
    if (candidato.length === 0) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(candidato) as unknown;
    } catch {
      continue;
    }
    if (typeof parsed !== "object" || parsed === null) continue;
    const obj = parsed as Record<string, unknown>;
    if (
      typeof obj.loQueVeo === "string" &&
      typeof obj.loQueMeChirria === "string" &&
      typeof obj.loQueNoPuedoSaber === "string"
    ) {
      return {
        loQueVeo: obj.loQueVeo,
        loQueMeChirria: obj.loQueMeChirria,
        loQueNoPuedoSaber: obj.loQueNoPuedoSaber,
      };
    }
  }
  return undefined;
}

function intentarEncabezados(texto: string): RespuestaJuez | undefined {
  const claves: Record<string, keyof RespuestaJuez> = {
    "lo que veo": "loQueVeo",
    "lo que me chirria": "loQueMeChirria",
    "lo que no puedo saber": "loQueNoPuedoSaber",
  };
  const encontrados: Partial<Record<keyof RespuestaJuez, string[]>> = {};
  let actual: keyof RespuestaJuez | undefined;
  let alguno = false;
  for (const linea of texto.split(/\r?\n/)) {
    const titulo = /^#{1,6}\s+(.*?)\s*$/.exec(linea);
    if (titulo) {
      const clave = claves[normalizarTitulo(titulo[1]!.replace(/[:：]\s*$/, ""))];
      if (clave !== undefined) {
        actual = clave;
        encontrados[clave] = [];
        alguno = true;
        continue;
      }
    }
    if (actual !== undefined) encontrados[actual]!.push(linea);
  }
  if (!alguno) return undefined;
  return {
    loQueVeo: (encontrados.loQueVeo ?? []).join("\n").trim(),
    loQueMeChirria: (encontrados.loQueMeChirria ?? []).join("\n").trim(),
    loQueNoPuedoSaber: (encontrados.loQueNoPuedoSaber ?? []).join("\n").trim(),
  };
}

function parsearRespuesta(texto: string): RespuestaJuez {
  const json = intentarJson(texto);
  if (json !== undefined) return json;
  const encabezados = intentarEncabezados(texto);
  if (encabezados !== undefined) return encabezados;
  const literal = texto.trim();
  return {
    loQueVeo:
      literal.length === 0
        ? "El modelo no devolvió contenido."
        : literal,
    loQueMeChirria:
      "El modelo no devolvió el formato esperado; no se pudo separar lo que le " +
      "chirría. Revisa la respuesta literal en «Lo que veo».",
    loQueNoPuedoSaber:
      "El modelo no devolvió el formato esperado; no se pudo separar lo que no " +
      "puede saber.",
  };
}

/** Evita que el texto del modelo introduzca secciones `##` extra en la nota. */
function neutralizarEncabezados(texto: string): string {
  return texto
    .split(/\r?\n/)
    .map((linea) => (/^\s*#{1,6}\s/.test(linea) ? linea.replace(/^(\s*)#/, "$1\\#") : linea))
    .join("\n")
    .trim();
}

function rutaLegible(path: string, repoRoot: string): string {
  const rel = relative(repoRoot, path);
  if (rel.length === 0) return ".";
  return (rel.startsWith("..") ? path : rel).split(sep).join("/");
}

function renderNota(entorno: {
  skill: string;
  caso: string;
  rutaEjecucion: string;
  fechaEjecucion: string;
  fechaNota: string;
  respuesta: RespuestaJuez;
  seccionesNoLeidas: string[];
}): string {
  const veo = neutralizarEncabezados(entorno.respuesta.loQueVeo) || "Sin contenido.";
  const chirria =
    neutralizarEncabezados(entorno.respuesta.loQueMeChirria) ||
    "El modelo no señaló nada que le chirríe.";
  const noPuedeModelo = neutralizarEncabezados(entorno.respuesta.loQueNoPuedoSaber);
  const noPuede: string[] = [];
  if (noPuedeModelo.length > 0) {
    noPuede.push(noPuedeModelo);
  } else if (entorno.seccionesNoLeidas.length === 0) {
    noPuede.push("El modelo no declaró nada que no pueda saber.");
  } else {
    noPuede.push("El modelo no declaró nada más que no pueda saber.");
  }
  if (entorno.seccionesNoLeidas.length > 0) {
    noPuede.push(
      "",
      "Secciones del skill que no se pudieron leer:",
      ...entorno.seccionesNoLeidas.map((motivo) => `- ${motivo}`),
    );
  }

  return [
    `# Juez ayudante — ${entorno.skill}/${entorno.caso}`,
    "",
    `- **Modelo:** \`${MODELO_JUEZ}\``,
    `- **Skill / Caso:** \`${entorno.skill}/${entorno.caso}\``,
    `- **Ejecución:** \`${entorno.rutaEjecucion}\` (fecha \`${entorno.fechaEjecucion}\`)`,
    `- **Fecha de la nota:** \`${entorno.fechaNota}\``,
    "",
    "> **Aviso:** esta nota es una **opinión** de un modelo ayudante, no un Grade,",
    "> un veredicto ni una puntuación numérica. No escribe el Scorecard, no entra en",
    "> `suite` ni en `precommit` y no bloquea nada: la decisión es de quien la lee.",
    "",
    `## ${SECCION_LO_QUE_VEO}`,
    "",
    veo,
    "",
    `## ${SECCION_LO_QUE_ME_CHIRRIA}`,
    "",
    chirria,
    "",
    `## ${SECCION_LO_QUE_NO_PUEDO_SABER}`,
    "",
    noPuede.join("\n"),
    "",
  ].join("\n");
}

/**
 * Comando `juez`: valida las opciones, lee la Ejecución y el Caso, pide la nota
 * al cliente inyectado y escribe `reports/juez/<skill>/<caso>.md`. Devuelve 0
 * salvo error (que lanza con un mensaje claro para stderr).
 */
export async function runJuez(args: string[], deps: JuezDeps): Promise<number> {
  const opciones = leerOpciones(args);
  const casosDir = deps.casosDir ?? CASOS_DIR;
  const reportsDir = resolve(deps.reportsDir ?? REPORTS_DIR);
  const repoRoot = deps.repoRoot ?? REPO_ROOT;
  const reportsPedido =
    opciones.reports === undefined ? reportsDir : resolve(opciones.reports);

  const carpetaCaso = localizarCasoEn(casosDir, opciones.skill, opciones.caso);
  const caso = cargarCaso(carpetaCaso);
  const rubric = readFileSync(join(carpetaCaso, "rubric.md"), "utf8");
  const { path: rutaEjecucion, ejecucion } = elegirEjecucion(
    reportsPedido,
    opciones.skill,
    opciones.caso,
    opciones.ejecucion,
  );

  const anclas = anclasRelevantes(ejecucion, caso);
  const secciones = resolverSecciones(
    anclas,
    arbolDeSkillsDe(ejecucion, repoRoot),
  );
  const seccionesNoLeidas = secciones
    .filter((s) => s.noLeida !== undefined)
    .map(
      (s) =>
        `\`${s.skill}\` → «${s.seccion}»: ${s.noLeida}`,
    );
  const rutaEjecucionLegible = rutaLegible(rutaEjecucion, repoRoot);
  const fechaNota = deps.fecha ?? new Date().toISOString().slice(0, 10);

  const textoModelo = await deps.cliente({
    modelo: MODELO_JUEZ,
    sistema: SISTEMA_DEL_JUEZ,
    usuario: construirPromptUsuario({
      skill: opciones.skill,
      caso: opciones.caso,
      rutaEjecucion: rutaEjecucionLegible,
      ejecucion,
      rubric,
      secciones,
    }),
  });

  const respuesta = parsearRespuesta(textoModelo);
  const nota = renderNota({
    skill: opciones.skill,
    caso: opciones.caso,
    rutaEjecucion: rutaEjecucionLegible,
    fechaEjecucion: ejecucion.fecha,
    fechaNota,
    respuesta,
    seccionesNoLeidas,
  });

  const notaPath = join(reportsPedido, "juez", opciones.skill, `${opciones.caso}.md`);
  mkdirSync(dirname(notaPath), { recursive: true });
  writeFileSync(notaPath, nota, "utf8");
  const anunciar = deps.stderr ?? console.error;
  anunciar(`Nota del juez: ${rutaLegible(notaPath, repoRoot)}`);
  return 0;
}
