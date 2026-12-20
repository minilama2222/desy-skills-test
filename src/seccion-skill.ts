import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnclaDeSkill, Check } from "./caso.js";

/**
 * El adaptador que el informe por Caso usa para citar la sección del skill
 * (ticket 06 del bucle de refinamiento). El informe es puro y sólo sabe
 * «dame el texto de esta sección»; aquí se resuelve **dónde** vive el skill y se
 * extrae la sección por su **título**, nunca por número de línea: el ancla es una
 * frase del skill, y las líneas se mueven con cada edición.
 *
 * Los skills de un árbol tienen la forma `<dir>/<skill>/SKILL.md`: el `skills/`
 * de `vendor/desy-skills`, el de un checkout local, o el que copia el sandbox.
 */

/**
 * El texto de una sección de un `SKILL.md`, desde su título hasta el siguiente
 * título del mismo nivel o superior. `undefined` si esa sección no existe.
 *
 * El título se compara **literal** (no normalizado): dos secciones que se
 * distinguen sólo por una tilde o una mayúscula son dos secciones, y el ancla
 * del Caso cita una de ellas por su nombre exacto. Se tolera el `#` final de
 * estilo ATX (`## Título ##`) y los espacios de sobra.
 */
export function seccionDeSkill(
  skillMd: string,
  titulo: string,
): string | undefined {
  const lineas = skillMd.split(/\r?\n/);
  const buscado = titulo.trim();

  let inicio = -1;
  let nivel = 0;
  for (let i = 0; i < lineas.length; i++) {
    const match = /^(#{1,6})\s+(.*?)\s*$/.exec(lineas[i]!);
    if (!match) continue;
    const texto = match[2]!.replace(/\s*#+$/, "").trim();
    if (inicio === -1) {
      if (texto === buscado) {
        inicio = i;
        nivel = match[1]!.length;
      }
      continue;
    }
    if (match[1]!.length <= nivel) {
      return lineas.slice(inicio, i).join("\n").trimEnd();
    }
  }
  if (inicio === -1) return undefined;
  return lineas.slice(inicio).join("\n").trimEnd();
}

/**
 * Los títulos de todas las secciones de un `SKILL.md`. Lo usa el guardarraíl de
 * Casos para contrastar el ancla contra lo que el skill **tiene**: citar una
 * sección inexistente es citar una frase que nadie escribió.
 */
export function titulosDeSkill(skillMd: string): Set<string> {
  const titulos = new Set<string>();
  for (const match of skillMd.matchAll(/^#{1,6}\s+(.*?)\s*$/gm)) {
    titulos.add(match[1]!.replace(/\s*#+$/, "").trim());
  }
  return titulos;
}

/**
 * El lector de secciones sobre un árbol de skills. Devuelve `undefined` si el
 * `SKILL.md` del skill no está en el árbol: el informe lo dirá («la sección no se
 * encontró en el árbol medido»), en vez de citar el `vendor/` cuando se midió
 * otro árbol.
 */
export function lectorDeSecciones(
  arbolDeSkills: string,
): (ancla: AnclaDeSkill) => string | undefined {
  const cache = new Map<string, string | undefined>();
  return (ancla) => {
    if (!cache.has(ancla.skill)) {
      const path = join(arbolDeSkills, ancla.skill, "SKILL.md");
      cache.set(
        ancla.skill,
        existsSync(path) ? readFileSync(path, "utf8") : undefined,
      );
    }
    const skillMd = cache.get(ancla.skill);
    if (skillMd === undefined) return undefined;
    return seccionDeSkill(skillMd, ancla.seccion);
  };
}

/**
 * Una sección de skill anclada por un Check, con el texto que se leyó del árbol
 * medido. Se persiste en la Ejecución (campo `seccionesCitadas`) para que el
 * juez ayudante pueda citarla aunque el checkout local haya desaparecido.
 */
export interface SeccionCitada {
  skill: string;
  seccion: string;
  texto: string;
}

/**
 * Lee las secciones únicas que anclan los Checks de un Caso desde el árbol de
 * skills que se midió. Las secciones que no existen en el árbol se omiten: el
 * juez las declarará ilegibles si las necesita. El orden es el de los Checks.
 */
export function leerSeccionesCitadas(
  checks: readonly Pick<Check, "ancla">[],
  arbolDeSkills: string | undefined,
): SeccionCitada[] {
  if (arbolDeSkills === undefined) return [];
  const leer = lectorDeSecciones(arbolDeSkills);
  const vistas = new Set<string>();
  const secciones: SeccionCitada[] = [];
  for (const check of checks) {
    const ancla = check.ancla;
    if (ancla === undefined) continue;
    const clave = `${ancla.skill}\u0000${ancla.seccion}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    const texto = leer(ancla);
    if (texto === undefined) continue;
    secciones.push({ skill: ancla.skill, seccion: ancla.seccion, texto });
  }
  return secciones;
}

/**
 * El `SKILL.md` completo de un skill citado por los Checks del Caso. Se
 * persiste en la Ejecución (`skillsCitados`) para que el juez ayudante tenga el
 * documento entero aunque el checkout local desaparezca.
 */
export interface SkillCitado {
  skill: string;
  texto: string;
}

/**
 * Lee el `SKILL.md` completo de cada skill distinto que anclan los Checks del
 * Caso, en orden de primera aparición. Los skills sin `SKILL.md` en el árbol se
 * omiten; el juez declarará que no pudo leerlos si los necesita.
 */
export function leerSkillsCitados(
  checks: readonly Pick<Check, "ancla">[],
  arbolDeSkills: string | undefined,
): SkillCitado[] {
  if (arbolDeSkills === undefined) return [];
  const vistas = new Set<string>();
  const skills: SkillCitado[] = [];
  for (const check of checks) {
    const skill = check.ancla?.skill;
    if (skill === undefined || vistas.has(skill)) continue;
    vistas.add(skill);
    const path = join(arbolDeSkills, skill, "SKILL.md");
    if (!existsSync(path)) continue;
    skills.push({ skill, texto: readFileSync(path, "utf8") });
  }
  return skills;
}
