import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Caso } from "./caso.js";
import { alcanzoSkill, motivoDeInfraestructura } from "./ejecutar.js";
import type { Pin } from "./pin.js";
import {
  MODELO_FIJO,
  realCommand,
  runCaso,
  sandboxDelCaso,
  type RunDeps,
} from "./runner.js";
import { etiquetaDelPin } from "./scorecard.js";

/**
 * El set de trigger (ticket 10): prompts que **deben** disparar un skill y
 * prompts que **no deben** dispararlo. Vive aparte de `casos/` y del veredicto
 * de la suite: no tiene Grade ni Checks, sólo mide el Flujo observado.
 *
 * Forma de `triggers/<skill>.json`:
 * `{ "skill": "implement-component", "prompts": [{ "id": "…", "prompt": "…", "debe": true }] }`.
 */
export interface PromptDeTrigger {
  id: string;
  prompt: string;
  debe: boolean;
}

export interface SetDeTrigger {
  /** Nombre normalizado del skill objetivo (sin el prefijo `desy-`). */
  skill: string;
  prompts: PromptDeTrigger[];
}

const NOMBRE_DE_SKILL = /^[a-z][a-z0-9-]*$/;

/** El nombre con el que el Flujo observado nombra un skill: sin el prefijo `desy-`. */
export function normalizarSkillDeTrigger(nombre: string): string {
  return nombre.trim().replace(/^desy-/, "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function error(contexto: string, detalle: string): Error {
  return new Error(`${contexto}: ${detalle}`);
}

function leerSkill(raw: Record<string, unknown>, contexto: string): string {
  const valor = raw.skill;
  if (typeof valor !== "string" || valor.trim().length === 0) {
    throw error(contexto, 'el campo "skill" debe ser un string no vacío');
  }
  const normalizado = normalizarSkillDeTrigger(valor);
  if (!NOMBRE_DE_SKILL.test(normalizado)) {
    throw error(
      contexto,
      `"skill" no es un nombre de skill válido ("${valor}"); se esperaba algo como "implement-component"`,
    );
  }
  return normalizado;
}

function leerPrompts(raw: Record<string, unknown>, contexto: string): PromptDeTrigger[] {
  const valor = raw.prompts;
  if (!Array.isArray(valor) || valor.length === 0) {
    throw error(contexto, 'el campo "prompts" debe ser una lista no vacía');
  }
  const vistos = new Set<string>();
  return valor.map((item, indice) => {
    const donde = `${contexto} (prompts[${indice}])`;
    if (!isRecord(item)) throw error(donde, "debe ser un objeto");
    const id = item.id;
    if (typeof id !== "string" || id.trim().length === 0) {
      throw error(donde, 'el campo "id" debe ser un string no vacío');
    }
    if (vistos.has(id)) {
      throw error(contexto, `id de prompt repetido ("${id}")`);
    }
    vistos.add(id);
    const prompt = item.prompt;
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      throw error(donde, 'el campo "prompt" debe ser un string no vacío');
    }
    const debe = item.debe;
    if (typeof debe !== "boolean") {
      throw error(donde, 'el campo "debe" debe ser un booleano');
    }
    return { id, prompt, debe };
  });
}

/** Valida y normaliza la forma cruda de un set de trigger. */
export function parseSetDeTrigger(
  raw: unknown,
  contexto = "Set de trigger inválido",
): SetDeTrigger {
  if (!isRecord(raw)) throw error(contexto, "se esperaba un objeto");
  return {
    skill: leerSkill(raw, contexto),
    prompts: leerPrompts(raw, contexto),
  };
}

/** Carga un set de trigger desde su fichero JSON. */
export function cargarSetDeTrigger(path: string): SetDeTrigger {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch {
    throw new Error(`Set de trigger inválido (${path}): no es JSON parseable`);
  }
  return parseSetDeTrigger(raw, `Set de trigger inválido (${path})`);
}

/**
 * Carga todos los sets de `dir` (o sólo el del skill pedido, normalizado). Un
 * filtro que no casa es error, no una corrida vacía en verde.
 */
export function cargarSetsDeTrigger(dir: string, filtroSkill?: string): SetDeTrigger[] {
  if (!existsSync(dir)) {
    throw new Error(`No existe el directorio de sets de trigger: ${dir}`);
  }
  const ficheros = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  if (ficheros.length === 0) {
    throw new Error(`No hay sets de trigger en ${dir}`);
  }
  const sets = ficheros.map((f) => cargarSetDeTrigger(join(dir, f)));
  if (filtroSkill === undefined) return sets;
  const buscado = normalizarSkillDeTrigger(filtroSkill);
  const filtrados = sets.filter((set) => set.skill === buscado);
  if (filtrados.length === 0) {
    throw new Error(
      `No hay sets de trigger para el skill "${filtroSkill}" en ${dir}`,
    );
  }
  return filtrados;
}

/**
 * ¿El Flujo observado invoca el skill esperado? Compara con el nombre
 * normalizado (sin `desy-`), igual que `parseInvocaciones` deja el Flujo.
 */
export function invocaSkill(flujoObservado: readonly string[], skill: string): boolean {
  return alcanzoSkill(
    flujoObservado.map((paso) => normalizarSkillDeTrigger(paso)),
    normalizarSkillDeTrigger(skill),
  );
}

export interface ResultadoDePrompt {
  id: string;
  prompt: string;
  debe: boolean;
  /** Si el Flujo observado contiene el skill objetivo. */
  invoco: boolean;
  /** `debe` e `invoco` coinciden (y la Ejecución se pudo medir). */
  acierto: boolean;
  flujoObservado: string[];
  /** Por qué la Ejecución no sirvió de medida, si falló el SUT o la infraestructura. */
  error?: string;
}

export interface InformeDeTrigger {
  /** Fecha de la corrida (`AAAA-MM-DD`). */
  fecha: string;
  pin: Pick<Pin, "ref" | "commit" | "fecha" | "repo">;
  /** Identidad del árbol de skills medido; ausente sólo si ninguna Ejecución dio Evidencia. */
  arbolHash?: string;
  modelo: string;
  skill: string;
  prompts: ResultadoDePrompt[];
  aciertos: number;
  fallos: number;
}

export interface OpcionesDeTrigger {
  pin: Pin;
  deps?: RunDeps;
  fecha?: string;
  modelo?: string;
}

function depsReales(): RunDeps {
  return {
    sandbox: { create: () => sandboxDelCaso() },
    command: realCommand,
  };
}

/**
 * Corre cada prompt del set por el SUT (con un Caso sintético sin Checks: sólo
 * interesa el Flujo observado) y devuelve el informe del skill. Un fallo del SUT
 * en un prompt no tumba el set: se registra en `error` y ese prompt no acierta.
 */
export async function correrSetDeTrigger(
  set: SetDeTrigger,
  opciones: OpcionesDeTrigger,
): Promise<InformeDeTrigger> {
  const fecha = opciones.fecha ?? new Date().toISOString().slice(0, 10);
  const modelo = opciones.modelo ?? MODELO_FIJO;
  const deps = opciones.deps ?? depsReales();
  const skill = normalizarSkillDeTrigger(set.skill);
  let arbolHash: string | undefined;
  const resultados: ResultadoDePrompt[] = [];

  for (const entrada of set.prompts) {
    const caso: Caso = {
      tipo: "caso-componente",
      skill,
      id: entrada.id,
      prompt: entrada.prompt,
      checks: [],
    };
    try {
      const evidencia = await runCaso(caso, opciones.pin, deps);
      if (evidencia.arbolHash.length > 0) arbolHash ??= evidencia.arbolHash;
      const flujoObservado = evidencia.transcript.invocaciones;
      const invoco = invocaSkill(flujoObservado, skill);
      const infraestructura = motivoDeInfraestructura(evidencia);
      const error =
        infraestructura === undefined
          ? undefined
          : `Ejecución sin dato (${infraestructura}): el SUT no respondió o falló la infraestructura`;
      const acierto = error === undefined && (entrada.debe ? invoco : !invoco);
      resultados.push({
        id: entrada.id,
        prompt: entrada.prompt,
        debe: entrada.debe,
        invoco,
        acierto,
        flujoObservado,
        ...(error === undefined ? {} : { error }),
      });
    } catch (fallo) {
      const error = fallo instanceof Error ? fallo.message : String(fallo);
      resultados.push({
        id: entrada.id,
        prompt: entrada.prompt,
        debe: entrada.debe,
        invoco: false,
        acierto: false,
        flujoObservado: [],
        error,
      });
    }
  }

  const aciertos = resultados.filter((r) => r.acierto).length;
  return {
    fecha,
    pin: {
      ref: opciones.pin.ref,
      commit: opciones.pin.commit,
      fecha: opciones.pin.fecha,
      repo: opciones.pin.repo,
    },
    ...(arbolHash === undefined ? {} : { arbolHash }),
    modelo,
    skill,
    prompts: resultados,
    aciertos,
    fallos: resultados.length - aciertos,
  };
}

/** ¿Existe el skill en el árbol que se va a medir (con o sin prefijo `desy-`)? */
export function existeSkillEnArbol(skill: string, skillsDir: string): boolean {
  const normalizado = normalizarSkillDeTrigger(skill);
  return (
    existsSync(join(skillsDir, normalizado)) || existsSync(join(skillsDir, `desy-${normalizado}`))
  );
}

function escaparCelda(texto: string): string {
  return texto.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

/** La vista legible del informe de trigger: por prompt, acierto/fallo y Flujo observado. */
export function renderInformeDeTrigger(informe: InformeDeTrigger): string {
  const lineas: string[] = [];
  lineas.push(`# Trigger — ${informe.skill}`);
  lineas.push("");
  lineas.push(`- Fecha: ${informe.fecha}`);
  lineas.push(`- Pin: ${etiquetaDelPin(informe.pin)} (${informe.pin.fecha})`);
  if (informe.pin.ref) lineas.push(`- Ref: ${informe.pin.ref}`);
  lineas.push(`- Árbol: ${informe.arbolHash ?? "—"}`);
  lineas.push(`- Modelo: ${informe.modelo}`);
  lineas.push(
    `- Aciertos: ${informe.aciertos}/${informe.prompts.length} · Fallos: ${informe.fallos}`,
  );
  lineas.push("");
  lineas.push("| Id | Debe | Invocó | Resultado | Flujo observado | Prompt |");
  lineas.push("|---|---|---|---|---|---|");
  for (const prompt of informe.prompts) {
    const flujo = prompt.flujoObservado.length === 0 ? "—" : prompt.flujoObservado.join(" → ");
    lineas.push(
      `| \`${prompt.id}\` | ${prompt.debe ? "sí" : "no"} | ${prompt.invoco ? "sí" : "no"} | ` +
        `${prompt.acierto ? "acierto" : "fallo"} | ${escaparCelda(flujo)} | ` +
        `${escaparCelda(prompt.prompt)} |`,
    );
  }
  const conError = informe.prompts.filter((p) => p.error !== undefined);
  if (conError.length > 0) {
    lineas.push("", "## Errores");
    for (const prompt of conError) lineas.push(`- \`${prompt.id}\`: ${prompt.error}`);
  }
  return lineas.join("\n");
}

/** Escribe el informe del skill como JSON (fuente de verdad) y markdown legible. */
export function escribirInformeDeTrigger(
  dir: string,
  informe: InformeDeTrigger,
): { json: string; md: string } {
  mkdirSync(dir, { recursive: true });
  const json = join(dir, `${informe.skill}.json`);
  const md = join(dir, `${informe.skill}.md`);
  writeFileSync(json, JSON.stringify(informe, null, 2) + "\n", "utf8");
  writeFileSync(md, renderInformeDeTrigger(informe) + "\n", "utf8");
  return { json, md };
}

export interface OpcionesDeSetsDeTrigger extends OpcionesDeTrigger {
  /** Directorio donde se escriben `<skill>.json` y `<skill>.md`. */
  dirSalida: string;
  /** Avisa al empezar cada set, para que una corrida larga no parezca colgada. */
  alEmpezarSet?: (set: SetDeTrigger, indice: number, total: number) => void;
  /** Avisa al terminar cada set, con el informe ya escrito en disco. */
  alTerminarSet?: (informe: InformeDeTrigger, indice: number, total: number) => void;
}

/** Corre los sets en orden, escribe un JSON + markdown por skill y los devuelve. */
export async function correrSetsDeTrigger(
  sets: readonly SetDeTrigger[],
  opciones: OpcionesDeSetsDeTrigger,
): Promise<InformeDeTrigger[]> {
  const informes: InformeDeTrigger[] = [];
  for (const [indice, set] of sets.entries()) {
    opciones.alEmpezarSet?.(set, indice, sets.length);
    const informe = await correrSetDeTrigger(set, opciones);
    escribirInformeDeTrigger(opciones.dirSalida, informe);
    opciones.alTerminarSet?.(informe, indice, sets.length);
    informes.push(informe);
  }
  return informes;
}
