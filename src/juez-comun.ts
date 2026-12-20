/**
 * Piezas compartidas por los dos jueces ayudantes (tickets 08 y 09): parseo de
 * las opciones de la CLI, extracción del objeto JSON de una respuesta del modelo
 * y mensaje de error legible. Lo específico de cada juez (contexto, prompts,
 * captura y nota) vive en su módulo.
 */

export interface OpcionesJuez {
  skill: string;
  caso: string;
  ejecucion?: number;
  reports?: string;
  skillsLocal?: string;
}

/**
 * Lee las opciones comunes a `juez` y `juez-visual`. Rechaza opciones
 * desconocidas, opciones sin valor y `--ejecucion` que no sea un entero ≥ 1.
 * `--skills-local` sólo se admite en el juez que lee secciones del skill
 * (`permitirSkillsLocal`).
 */
export function leerOpcionesJuez(
  args: string[],
  opciones: { permitirSkillsLocal?: boolean } = {},
): OpcionesJuez {
  const conocidas = new Set(["--skill", "--case", "--ejecucion", "--reports"]);
  if (opciones.permitirSkillsLocal === true) conocidas.add("--skills-local");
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
  const reports = valores.get("--reports");
  const skillsLocal = valores.get("--skills-local");
  return {
    skill,
    caso,
    ...(ejecucion === undefined ? {} : { ejecucion }),
    ...(reports === undefined ? {} : { reports }),
    ...(skillsLocal === undefined ? {} : { skillsLocal }),
  };
}

/**
 * Extrae el primer objeto JSON de una respuesta del modelo: JSON directo,
 * bloque ```json o el primer `{`…último `}`. Devuelve `undefined` si no hay
 * ninguno válido (no acepta arrays ni primitivos).
 */
export function extraerObjetoJson(texto: string): Record<string, unknown> | undefined {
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
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      continue;
    }
    return parsed as Record<string, unknown>;
  }
  return undefined;
}

export function mensajeDeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
