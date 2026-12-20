import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { AnclaDeSkill, Caso } from "./caso.js";
import { CASOS_DIR, cargarCaso, localizarCasoEn } from "./caso-loader.js";
import type { ResultadoEjecucion } from "./ejecutar.js";
import type { DetalleCheck } from "./grader.js";
import type { ClienteDeChat } from "./juez-cliente.js";
import { extraerObjetoJson, leerOpcionesJuez } from "./juez-comun.js";
import { skillsDeCheckout } from "./guardarrail-pin.js";
import { LOCAL } from "./pin.js";
import { leerEjecucionDeCaso, REPORTS_DIR, rutaRelativa } from "./reportes.js";
import { REPO_ROOT } from "./repo.js";
import { hashDelArbolDeSkills, VENDOR_SKILLS_DIR } from "./runner.js";
import { lectorDeSecciones, type SkillCitado } from "./seccion-skill.js";

/**
 * Juez ayudante (ticket 08, H3). Lee una Ejecución —su Artefacto, los Checks
 * fallidos, la rúbrica y las secciones del skill que anclan los Checks— y escribe
 * una nota de **opinión** en `reports/juez/<skill>/<caso>.md`.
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

function claveDeSeccion(skill: string, seccion: string): string {
  return `${skill}\u0000${seccion}`;
}

/**
 * Árbol de skills del Pin de la Ejecución: vendor/ o `<repo>/skills` local.
 * Con `--skills-local`, usa ese checkout sólo si su `arbolHash` es el mismo que
 * el de la Ejecución: un árbol distinto falsearía el juicio.
 */
function arbolDeSkillsDe(
  ejecucion: ResultadoEjecucion,
  repoRoot: string,
  skillsLocal: string | undefined,
): string | undefined {
  if (skillsLocal !== undefined) {
    const skills = skillsDeCheckout(resolve(skillsLocal));
    const hash = hashDelArbolDeSkills(skills);
    if (hash !== ejecucion.arbolHash) {
      throw new Error(
        `El árbol de --skills-local no corresponde a la Ejecución: arbolHash esperado ` +
          `${ejecucion.arbolHash}, obtenido ${hash} (${skills}).`,
      );
    }
    return skills;
  }
  if (ejecucion.pin !== LOCAL) return VENDOR_SKILLS_DIR;
  const ruta = ejecucion.pinRepo;
  if (ruta === undefined) return undefined;
  const skills = join(resolve(repoRoot, ruta), "skills");
  return existsSync(skills) ? skills : undefined;
}

type OrigenDeSeccion = "ejecucion" | "arbol" | "skills-local";

interface SeccionResuelta extends AnclaDeSkill {
  texto?: string;
  noLeida?: string;
  origen?: OrigenDeSeccion;
}

function seccionesPersistidas(ejecucion: ResultadoEjecucion): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const seccion of ejecucion.seccionesCitadas ?? []) {
    mapa.set(claveDeSeccion(seccion.skill, seccion.seccion), seccion.texto);
  }
  return mapa;
}

function mensajeSinArbol(ejecucion: ResultadoEjecucion): string {
  return (
    `no hay un árbol de skills legible para el Pin de la Ejecución ` +
    `(arbolHash ${ejecucion.arbolHash}) y la Ejecución no trae la sección ` +
    "persistida; si conservas el checkout, pásalo con --skills-local <ruta>"
  );
}

function resolverSecciones(
  anclas: AnclaDeSkill[],
  ejecucion: ResultadoEjecucion,
  arbol: string | undefined,
  skillsLocal: string | undefined,
): SeccionResuelta[] {
  if (anclas.length === 0) return [];
  const persistidas = seccionesPersistidas(ejecucion);
  const leer = arbol === undefined ? undefined : lectorDeSecciones(arbol);
  return anclas.map((ancla) => {
    const textoPersistido = persistidas.get(claveDeSeccion(ancla.skill, ancla.seccion));
    if (textoPersistido !== undefined) {
      return { ...ancla, texto: textoPersistido, origen: "ejecucion" };
    }
    if (arbol === undefined || leer === undefined) {
      return { ...ancla, noLeida: mensajeSinArbol(ejecucion) };
    }
    const texto = leer(ancla);
    if (texto === undefined) {
      return {
        ...ancla,
        noLeida:
          `la sección «${ancla.seccion}» de \`${ancla.skill}\` no está en el ` +
          `árbol de skills medido (${arbol})`,
      };
    }
    return {
      ...ancla,
      texto,
      origen: skillsLocal === undefined ? "arbol" : "skills-local",
    };
  });
}

function origenDeLasSecciones(secciones: SeccionResuelta[]): string | undefined {
  const origenes = new Set(
    secciones.flatMap((seccion) => (seccion.origen === undefined ? [] : [seccion.origen])),
  );
  if (origenes.size === 0) return undefined;
  if (origenes.size > 1) return "de la Ejecución y del árbol de skills";
  const origen = [...origenes][0]!;
  if (origen === "ejecucion") return "de la Ejecución (secciones medidas al ejecutar)";
  if (origen === "skills-local") return "de --skills-local (verificado por arbolHash)";
  return "del árbol del Pin";
}

function skillsCitadosDe(caso: Caso, ejecucion: ResultadoEjecucion): string[] {
  const skills = new Set<string>();
  for (const check of caso.checks) {
    if (check.ancla !== undefined) skills.add(check.ancla.skill);
  }
  for (const check of ejecucion.detalle) {
    if (check.ancla !== undefined) skills.add(check.ancla.skill);
  }
  return [...skills];
}

interface SkillResuelto {
  skill: string;
  texto?: string;
  origen?: OrigenDeSeccion;
  noLeido?: string;
}

function resolverSkillsCitados(
  ejecucion: ResultadoEjecucion,
  arbol: string | undefined,
  nombres: string[],
  skillsLocal: string | undefined,
): SkillResuelto[] {
  if (nombres.length === 0) return [];
  const persistidos = new Map<string, string>(
    (ejecucion.skillsCitados ?? []).map((skill: SkillCitado) => [skill.skill, skill.texto]),
  );
  return nombres.map((skill) => {
    const textoPersistido = persistidos.get(skill);
    if (textoPersistido !== undefined) {
      return { skill, texto: textoPersistido, origen: "ejecucion" };
    }
    if (arbol === undefined) {
      return {
        skill,
        noLeido:
          `no hay un árbol de skills legible para el Pin de la Ejecución ` +
          `(arbolHash ${ejecucion.arbolHash}); usa --skills-local <ruta> con el mismo árbol`,
      };
    }
    const path = join(arbol, skill, "SKILL.md");
    if (!existsSync(path)) {
      return {
        skill,
        noLeido: `el SKILL.md de \`${skill}\` no está en el árbol de skills medido (${arbol})`,
      };
    }
    return {
      skill,
      texto: readFileSync(path, "utf8"),
      origen: skillsLocal === undefined ? "arbol" : "skills-local",
    };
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
  caso: Caso;
  rutaEjecucion: string;
  ejecucion: ResultadoEjecucion;
  rubric: string;
  secciones: SeccionResuelta[];
  skills: SkillResuelto[];
  goldHtml?: string;
}): string {
  const { ejecucion, caso } = entorno;
  const lineas: string[] = [
    `Skill: ${entorno.skill}`,
    `Caso: ${caso.id}`,
    `Ejecución: ${entorno.rutaEjecucion} (fecha ${ejecucion.fecha})`,
    "",
    "## Petición del Caso",
    caso.prompt.trim(),
    "",
    "## Rúbrica del Caso",
    entorno.rubric.trim(),
    "",
    "## Checks del Caso",
  ];
  const pesos = new Map(caso.checks.map((check) => [check.id, check.weight]));
  if (ejecucion.detalle.length === 0) {
    lineas.push("Sin detalle de Checks en la Ejecución.");
  } else {
    for (const check of ejecucion.detalle) {
      const peso = pesos.get(check.id);
      const sufijoPeso = peso !== undefined && peso > 0 ? `, peso ${peso}` : "";
      lineas.push(
        `- \`${check.id}\` (${check.severity}${sufijoPeso}) — ` +
          `${check.passed ? "PASA" : "FALLA"} — ` +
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

  lineas.push("", "## Skills citados (SKILL.md completo)");
  if (entorno.skills.length === 0) {
    lineas.push("Ninguno: los Checks no anclan ningún skill.");
  } else {
    for (const skill of entorno.skills) {
      lineas.push(`### \`${skill.skill}\``);
      if (skill.noLeido !== undefined) {
        lineas.push(`No se pudo leer: ${skill.noLeido}`);
      } else {
        lineas.push("", skill.texto ?? "");
      }
      lineas.push("");
    }
  }

  if (entorno.goldHtml !== undefined) {
    lineas.push(
      "## Gold-HTML del Caso",
      "",
      "```html",
      conNumerosDeLinea(entorno.goldHtml),
      "```",
      "",
    );
  }
  return lineas.join("\n");
}

const SISTEMA_DEL_JUEZ = [
  "Eres un juez ayudante para un harness que evalúa páginas y componentes HTML.",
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
  "- Usa sólo el contexto proporcionado. Si una definición, token o regla aparece",
  "  en la rúbrica, los Checks, las secciones citadas o el SKILL.md completo, úsala",
  "  y cita de dónde sale; no afirmes que no la tienes si está en el contexto.",
  "- Si de verdad falta un dato, dilo en \"loQueNoPuedoSaber\" sin inventarlo.",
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
  const obj = extraerObjetoJson(texto);
  if (obj === undefined) return undefined;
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

function renderNota(entorno: {
  skill: string;
  caso: string;
  rutaEjecucion: string;
  fechaEjecucion: string;
  fechaNota: string;
  respuesta: RespuestaJuez;
  seccionesNoLeidas: string[];
  origenSecciones?: string;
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
    ...(entorno.origenSecciones === undefined
      ? []
      : [`- **Secciones del skill:** ${entorno.origenSecciones}`]),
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
  const opciones = leerOpcionesJuez(args, { permitirSkillsLocal: true });
  const casosDir = deps.casosDir ?? CASOS_DIR;
  const reportsDir = resolve(deps.reportsDir ?? REPORTS_DIR);
  const repoRoot = deps.repoRoot ?? REPO_ROOT;
  const reportsPedido =
    opciones.reports === undefined ? reportsDir : resolve(opciones.reports);

  const carpetaCaso = localizarCasoEn(casosDir, opciones.skill, opciones.caso);
  const caso = cargarCaso(carpetaCaso);
  const rubric = readFileSync(join(carpetaCaso, "rubric.md"), "utf8");
  const { path: rutaEjecucion, ejecucion } = leerEjecucionDeCaso(
    reportsPedido,
    opciones.skill,
    opciones.caso,
    opciones.ejecucion,
  );

  const anclas = anclasRelevantes(ejecucion, caso);
  const arbol = arbolDeSkillsDe(ejecucion, repoRoot, opciones.skillsLocal);
  const secciones = resolverSecciones(
    anclas,
    ejecucion,
    arbol,
    opciones.skillsLocal,
  );
  const origenSecciones = origenDeLasSecciones(secciones);
  const skills = resolverSkillsCitados(
    ejecucion,
    arbol,
    skillsCitadosDe(caso, ejecucion),
    opciones.skillsLocal,
  );
  const goldHtml =
    caso.tipo === "caso-pagina" ? readFileSync(caso.goldPath, "utf8") : undefined;
  const seccionesNoLeidas = secciones
    .filter((s) => s.noLeida !== undefined)
    .map(
      (s) =>
        `\`${s.skill}\` → «${s.seccion}»: ${s.noLeida}`,
    );
  const rutaEjecucionLegible = rutaRelativa(rutaEjecucion, repoRoot);
  const fechaNota = deps.fecha ?? new Date().toISOString().slice(0, 10);

  const textoModelo = await deps.cliente({
    modelo: MODELO_JUEZ,
    sistema: SISTEMA_DEL_JUEZ,
    usuario: construirPromptUsuario({
      skill: opciones.skill,
      caso,
      rutaEjecucion: rutaEjecucionLegible,
      ejecucion,
      rubric,
      secciones,
      skills,
      ...(goldHtml === undefined ? {} : { goldHtml }),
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
    ...(origenSecciones === undefined ? {} : { origenSecciones }),
  });

  const notaPath = join(reportsPedido, "juez", opciones.skill, `${opciones.caso}.md`);
  mkdirSync(dirname(notaPath), { recursive: true });
  writeFileSync(notaPath, nota, "utf8");
  const anunciar = deps.stderr ?? console.error;
  anunciar(`Nota del juez: ${rutaRelativa(notaPath, repoRoot)}`);
  return 0;
}
