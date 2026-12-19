import type { ResultadoEjecucion } from "./ejecutar.js";
import { frameworkDeChecks } from "./grader.js";

/**
 * Ticket 14: salud de los Checks.
 *
 * Este módulo es **puro**: recibe las Ejecuciones ya leídas y devuelve el
 * informe; el adaptador de la CLI resuelve rutas y escribe por consola. No
 * cambia ningún Grade ni entra en el gate: sirve para cazar Checks que no
 * vigilan nada (siempre pasan) o imposibles (siempre fallan).
 */

/**
 * Evaluaciones mínimas para declarar «siempre pasa» o «siempre falla».
 *
 * Es un **umbral de trabajo fijado antes de ver datos reales y todavía no
 * validado** con una distribución de Evidencia: con una o dos evaluaciones el
 * resultado puede ser casualidad, pero 3 no es una cifra medida. Por debajo se
 * presenta como «muestra insuficiente» y la cifra queda a la vista en el
 * informe; se ajustará cuando haya datos que lo justifiquen.
 */
export const MUESTRA_MINIMA = 3;

export type SenalDeCheck =
  | "siempre pasa"
  | "siempre falla"
  | "mezcla"
  | "muestra insuficiente";

export type OrigenDeCheck = "framework" | "caso";

/**
 * Lo que la salud necesita de una Ejecución. `control` forma parte de
 * `ResultadoEjecucion` (ticket 12): si una Ejecución lo trae a `true`, se
 * excluye de la salud normal para que no distorsione los Checks del Caso.
 */
export type EjecucionDeSalud = Pick<
  ResultadoEjecucion,
  "skill" | "caso" | "tipo" | "detalle" | "entrega" | "infraestructura" | "control"
>;

export interface EjecucionesExcluidas {
  sinArtefacto: number;
  infraestructura: number;
  control: number;
}

export interface CheckEnSalud {
  id: string;
  origen: OrigenDeCheck;
  evaluaciones: number;
  pasadas: number;
  falladas: number;
  senal: SenalDeCheck;
}

export interface CasoEnSalud {
  caso: string;
  checks: CheckEnSalud[];
}

export interface SkillEnSalud {
  skill: string;
  casos: CasoEnSalud[];
}

export interface InformeDeSalud {
  muestraMinima: number;
  ejecucionesConsideradas: number;
  ejecucionesExcluidas: EjecucionesExcluidas;
  skills: SkillEnSalud[];
}

export interface OpcionesDeSalud {
  muestraMinima?: number;
}

/**
 * La señal de un Check a partir de sus cuentas. Si hay pasadas y falladas es
 * «mezcla» aunque la muestra sea pequeña; si todas coinciden sólo se declara
 * con al menos `muestraMinima` evaluaciones.
 */
export function senalDeCheck(
  evaluaciones: number,
  pasadas: number,
  falladas: number,
  muestraMinima: number = MUESTRA_MINIMA,
): SenalDeCheck {
  if (pasadas > 0 && falladas > 0) return "mezcla";
  if (evaluaciones >= muestraMinima) {
    return falladas === 0 ? "siempre pasa" : "siempre falla";
  }
  return "muestra insuficiente";
}

interface AcumuladorCheck {
  id: string;
  origen: OrigenDeCheck;
  pasadas: number;
  falladas: number;
}

interface AcumuladorCaso {
  skill: string;
  caso: string;
  checks: Map<string, AcumuladorCheck>;
}

/**
 * Agrega las Ejecuciones por Skill, Caso y Check.
 *
 * Sólo cuentan las Ejecuciones que produjeron Artefacto (`entrega ===
 * "con-artefacto"`) y no son fallos de infraestructura: el grader fuerza
 * `passed: false` en todos los Checks cuando no hay Artefacto, y contarlas
 * convertiría cada Check sano en «siempre falla». Las Ejecuciones de control se
 * excluyen aparte, para que la salud normal describa el Caso con skill.
 *
 * El origen sale de `frameworkDeChecks(ejecucion.tipo)`, no de la lista amplia
 * `IDS_DEL_FRAMEWORK`: un Check que el Caso declara con un id compartido (p.
 * ej. `fieldset-con-legend` en un Caso-componente) es un Check del Caso.
 */
export function saludDeEjecuciones(
  ejecuciones: readonly EjecucionDeSalud[],
  opciones: OpcionesDeSalud = {},
): InformeDeSalud {
  const muestraMinima = opciones.muestraMinima ?? MUESTRA_MINIMA;
  if (!Number.isInteger(muestraMinima) || muestraMinima < 2) {
    throw new Error(
      `muestraMinima inválida: ${muestraMinima} (se esperaba un entero ≥ 2)`,
    );
  }

  const excluidas: EjecucionesExcluidas = {
    sinArtefacto: 0,
    infraestructura: 0,
    control: 0,
  };
  let consideradas = 0;
  const porCaso = new Map<string, AcumuladorCaso>();

  for (const ejecucion of ejecuciones) {
    if (ejecucion.control === true) {
      excluidas.control += 1;
      continue;
    }
    if (ejecucion.infraestructura !== undefined) {
      excluidas.infraestructura += 1;
      continue;
    }
    if (ejecucion.entrega !== "con-artefacto") {
      excluidas.sinArtefacto += 1;
      continue;
    }

    consideradas += 1;
    const claveCaso = `${ejecucion.skill}\u0000${ejecucion.caso}`;
    let caso = porCaso.get(claveCaso);
    if (caso === undefined) {
      caso = { skill: ejecucion.skill, caso: ejecucion.caso, checks: new Map() };
      porCaso.set(claveCaso, caso);
    }
    const idsDelFramework = new Set(
      frameworkDeChecks(ejecucion.tipo).map((check) => check.id),
    );
    for (const detalle of ejecucion.detalle ?? []) {
      let acumulador = caso.checks.get(detalle.id);
      if (acumulador === undefined) {
        acumulador = {
          id: detalle.id,
          origen: idsDelFramework.has(detalle.id) ? "framework" : "caso",
          pasadas: 0,
          falladas: 0,
        };
        caso.checks.set(detalle.id, acumulador);
      }
      if (detalle.passed) acumulador.pasadas += 1;
      else acumulador.falladas += 1;
    }
  }

  const porSkill = new Map<string, CasoEnSalud[]>();
  const casos = [...porCaso.values()].sort(
    (a, b) => a.skill.localeCompare(b.skill) || a.caso.localeCompare(b.caso),
  );
  for (const caso of casos) {
    const checks: CheckEnSalud[] = [...caso.checks.values()]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((check) => {
        const evaluaciones = check.pasadas + check.falladas;
        return {
          id: check.id,
          origen: check.origen,
          evaluaciones,
          pasadas: check.pasadas,
          falladas: check.falladas,
          senal: senalDeCheck(
            evaluaciones,
            check.pasadas,
            check.falladas,
            muestraMinima,
          ),
        };
      });
    const convertido: CasoEnSalud = { caso: caso.caso, checks };
    const lista = porSkill.get(caso.skill);
    if (lista === undefined) porSkill.set(caso.skill, [convertido]);
    else lista.push(convertido);
  }

  const skills: SkillEnSalud[] = [...porSkill.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([skill, casosDelSkill]) => ({ skill, casos: casosDelSkill }));

  return {
    muestraMinima,
    ejecucionesConsideradas: consideradas,
    ejecucionesExcluidas: excluidas,
    skills,
  };
}

export interface OpcionesDeRenderSalud {
  /** Directorio leído, sólo para el mensaje de «no hay Evidencia». */
  directorio?: string;
}

/**
 * La vista legible de la salud. Presenta las cuentas y la señal; no decide
 * skill-vs-check. La muestra mínima queda visible arriba y en la nota final.
 */
export function renderSalud(
  informe: InformeDeSalud,
  opciones: OpcionesDeRenderSalud = {},
): string {
  if (informe.skills.length === 0) {
    const lugar =
      opciones.directorio === undefined ? "" : ` en ${opciones.directorio}`;
    const { sinArtefacto, infraestructura, control } = informe.ejecucionesExcluidas;
    const fuera = sinArtefacto + infraestructura + control;
    if (fuera === 0) {
      return `No hay Evidencia${lugar}: no hay Ejecuciones guardadas que agregar.`;
    }
    return (
      `No hay Evidencia con Artefacto${lugar}: ` +
      `${informe.ejecucionesConsideradas} Ejecución/es considerada/s y ${fuera} fuera ` +
      `(sin artefacto: ${sinArtefacto}, infraestructura: ${infraestructura}, control: ${control}).`
    );
  }

  const lineas: string[] = [
    "# Salud de los checks",
    "",
    `Muestra mínima: ${informe.muestraMinima} evaluaciones por Check.`,
    `Evidencia: ${informe.ejecucionesConsideradas} Ejecución/es con Artefacto` +
      ` · sin artefacto: ${informe.ejecucionesExcluidas.sinArtefacto} (fuera)` +
      ` · infraestructura: ${informe.ejecucionesExcluidas.infraestructura} (fuera)` +
      ` · control: ${informe.ejecucionesExcluidas.control} (fuera).`,
  ];

  for (const skill of informe.skills) {
    for (const caso of skill.casos) {
      lineas.push(
        "",
        `### ${skill.skill} / ${caso.caso}`,
        "",
        "| Check | Origen | Evaluaciones | Pasadas | Falladas | Señal |",
        "|---|---|---|---|---|---|",
      );
      for (const check of caso.checks) {
        lineas.push(
          `| ${check.id} | ${check.origen} | ${check.evaluaciones} | ` +
            `${check.pasadas} | ${check.falladas} | ${check.senal} |`,
        );
      }
    }
  }

  lineas.push(
    "",
    "Sólo cuentan las Ejecuciones con Artefacto y sin fallo de infraestructura; " +
      "las de control se excluyen para no distorsionar la salud normal. " +
      `Una señal de siempre-pasa o siempre-falla exige al menos ${informe.muestraMinima} evaluaciones.`,
  );
  return lineas.join("\n");
}
