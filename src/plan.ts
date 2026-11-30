import { pasoCoincide } from "./grader.js";

/**
 * El **plan de página** (issue 45, ADR-0023): el estado que el SUT escribe en
 * `.desy/<pagina>.plan.md` para no fiarlo todo a su contexto. El runner lo
 * captura aparte de los Artefactos y el Scorecard lo reporta como eje `plan`.
 *
 * El formato es markdown, con una línea por paso del Flujo canónico:
 *
 * ```
 * - [x] choose-page-template — plantilla: logged
 * - [x] implement-pattern — fichero: src/pagina.html
 * - [x] design-match — tabla: 6 filas, 0 bloqueantes
 * - [x] validate-accessibility — h1 ✓ fieldset ✓ labels ✓ skip-link ✓
 * LISTO
 * ```
 *
 * La evidencia se valida por **forma**, no por contenido: el grader no tiene el
 * stdout crudo y no puede comprobar que la tabla exista. Lo que sí comprueba es
 * que el skill del paso se invocó (cruce con el transcript) y que la evidencia
 * tiene la forma pedida; mentir sigue siendo posible, pero más caro.
 */

/** Un paso tal como lo escribió el SUT. */
export interface PasoDelPlan {
  paso: string;
  hecho: boolean;
  evidencia?: string;
  desviacion?: string;
}

/** El plan leído, antes de cruzarlo con el Flujo canónico. */
export interface PlanDePagina {
  pasos: PasoDelPlan[];
  listo: boolean;
}

/** Un paso canónico evaluado contra el plan y el transcript. */
export interface PasoEvaluado {
  /** El paso que espera el Flujo canónico (`preflight-check`, `implement-*`…). */
  esperado: string;
  /** El nombre que escribió el SUT, si lo escribió. */
  escrito?: string;
  hecho: boolean;
  evidencia?: string;
  desviacion?: string;
  /** ¿El transcript contiene la invocación del skill de este paso? */
  invocado: boolean;
  /** Hecho, con evidencia válida, invocado y sin desviación. */
  ok: boolean;
}

export interface ResultadoPlan {
  pasos: PasoEvaluado[];
  /** Pasos cerrados con evidencia (sin contar desviaciones). */
  ok: number;
  /** Pasos que espera el Flujo canónico. */
  total: number;
  /** Pasos que el SUT declaró como desviación. */
  desviaciones: number;
  /** Todos los pasos ok, sin desviaciones. */
  completo: boolean;
  /** Todos los pasos ok o declarados como desviación. */
  aceptable: boolean;
  /** El plan dice `LISTO` y además es aceptable. */
  listo: boolean;
  /** No había plan que leer (una Ejecución anterior al issue 45, o ninguna). */
  sinPlan: boolean;
}

const LINEA_PASO = /^\s*[-*]\s+\[([ xX])\]\s+(\S+)(.*)$/;
/**
 * Un testigo de la sección `## Testigos`: `- design-match: tabla: 4 filas, 0
 * bloqueantes`. El SUT separa los pasos (checkboxes) de sus testigos (una lista
 * con dos puntos), y las dos formas son el mismo plan. El nombre del paso puede
 * llevar guiones y el comodín (`implement-*`).
 */
const LINEA_TESTIGO = /^\s*[-*]\s+([a-z][\w*-]*)\s*:\s*(.+?)\s*$/i;
const LINEA_DESVIACION = /^\s*desviaci[oó]n\s*:\s*(\S+)\s*[—–-]\s*(.+?)\s*$/i;
const LINEA_LISTO = /^\s*LISTO\b/i;
/**
 * El separador entre el paso y su evidencia: un guion rodeado de espacios. No
 * vale cualquier guion: los nombres de skill llevan guiones (`preflight-check`)
 * y el plan no puede partirse por ellos.
 */
const SEPARADOR_DE_EVIDENCIA = /\s[—–-]\s/;

/**
 * El nombre del paso, sin el prefijo `desy-` y en minúsculas: el SUT puede
 * escribir `desy-implement-pattern` o `implement-pattern`, y el Flujo canónico
 * usa la segunda forma. Comparar las dos es comparar el mismo paso.
 */
function normalizarPaso(paso: string): string {
  return paso.replace(/^desy-/, "").toLowerCase();
}

/** El paso del plan con ese nombre, si ya se escribió en otra sección. */
function buscarPaso(pasos: readonly PasoDelPlan[], nombre: string): PasoDelPlan | undefined {
  return pasos.find((p) => normalizarPaso(p.paso) === normalizarPaso(nombre));
}

/** Lee el plan. No lo valida: eso es `evaluarPlan`, que conoce el Flujo. */
export function parsePlan(texto: string): PlanDePagina {
  const pasos: PasoDelPlan[] = [];
  let listo = false;

  for (const linea of texto.split(/\r?\n/)) {
    if (LINEA_LISTO.test(linea)) {
      listo = true;
      continue;
    }

    const lineaDesviacion = LINEA_DESVIACION.exec(linea);
    if (lineaDesviacion !== null) {
      const [, paso, motivo] = lineaDesviacion;
      const existente = pasos.find(
        (p) => normalizarPaso(p.paso) === normalizarPaso(paso!),
      );
      if (existente !== undefined) existente.desviacion = motivo!.trim();
      else pasos.push({ paso: paso!, hecho: false, desviacion: motivo!.trim() });
      continue;
    }

    const match = LINEA_PASO.exec(linea);
    if (match !== null) {
      const [, marca, paso, resto] = match;
      // La evidencia empieza en el primer guion rodeado de espacios, no
      // necesariamente pegado al nombre del paso: el SUT escribe cosas como
      // `implement-component + implement-layout-patterns — fichero: ...` y el
      // nombre canónico (`implement-*`) sigue siendo el mismo paso.
      const textoResto = resto ?? "";
      const corte = textoResto.search(SEPARADOR_DE_EVIDENCIA);
      const evidencia =
        corte === -1
          ? undefined
          : textoResto
              .slice(corte)
              .replace(/^\s*[—–-]\s*/, "")
              .trim();
      const esDesviacion =
        evidencia !== undefined && /^desviaci[oó]n\s*:/i.test(evidencia);
      const hecho = marca!.toLowerCase() === "x";
      const desviacion = esDesviacion
        ? evidencia!.replace(/^desviaci[oó]n\s*:\s*/i, "").trim()
        : undefined;
      const existente = buscarPaso(pasos, paso!);
      if (existente !== undefined) {
        existente.hecho = hecho;
        if (evidencia !== undefined) {
          existente.evidencia = evidencia;
          if (desviacion !== undefined) existente.desviacion = desviacion;
        }
      } else {
        pasos.push({
          paso: paso!,
          hecho,
          ...(evidencia === undefined || evidencia.length === 0 ? {} : { evidencia }),
          ...(desviacion === undefined ? {} : { desviacion }),
        });
      }
      continue;
    }

    const testigo = LINEA_TESTIGO.exec(linea);
    if (testigo === null) continue;
    const [, paso, evidencia] = testigo;
    const esDesviacion = /^desviaci[oó]n\s*:/i.test(evidencia!);
    const desviacion = esDesviacion
      ? evidencia!.replace(/^desviaci[oó]n\s*:\s*/i, "").trim()
      : undefined;
    const existente = buscarPaso(pasos, paso!);
    if (existente !== undefined) {
      existente.evidencia = evidencia!.trim();
      if (desviacion !== undefined) existente.desviacion = desviacion;
    } else {
      pasos.push({
        paso: paso!,
        hecho: false,
        evidencia: evidencia!.trim(),
        ...(desviacion === undefined ? {} : { desviacion }),
      });
    }
  }

  return { pasos, listo };
}

/**
 * La forma que el protocolo pide para cada paso. Un paso desconocido no se
 * inventa: se acepta cualquier evidencia no vacía. Los pasos conocidos son los
 * cinco del Flujo canónico de una página.
 */
function evidenciaValida(esperado: string, evidencia: string | undefined): boolean {
  if (evidencia === undefined || evidencia.trim().length === 0) return false;
  const texto = evidencia.trim();
  if (esperado === "preflight-check") return true;
  if (esperado === "choose-page-template") {
    return /plantilla\s*:\s*\S+/i.test(texto) || /_template\.[\w.-]+\.njk/i.test(texto);
  }
  if (esperado === "implement-*") return /fichero\s*:\s*\S+\.html?/i.test(texto);
  if (esperado === "design-match") {
    // `design-match` es un bucle: la última vuelta es la que cierra. Se exige
    // 0 bloqueantes; si quedan, el paso se declara como desviación, no se marca.
    const tabla = /tabla\s*:\s*\d+\s+filas?\s*,\s*(\d+)\s+bloqueantes?/i.exec(texto);
    return tabla !== null && Number(tabla[1]) === 0;
  }
  if (esperado === "validate-accessibility") {
    return (
      /\bh1\b/i.test(texto) &&
      /\bfieldset\b/i.test(texto) &&
      /\blabels?\b/i.test(texto) &&
      /\bskip[- ]?link\b/i.test(texto)
    );
  }
  return true;
}

/**
 * Elige la línea que representa el paso cuando el SUT lo escribió varias veces.
 *
 * - `design-match` y `validate-accessibility` son **iterativos**: la última
 *   vuelta es la que cuenta, aunque la anterior estuviera mejor. Se toma la
 *   última línea, no la última válida: si la página empeoró, el plan no puede
 *   quedarse con la foto buena de antes.
 * - Los demás pasos pueden aparecer en varias líneas (`implement-layout-patterns`,
 *   `implement-component`, `implement-*`): vale la última que trae la evidencia
 *   pedida; si ninguna la trae, la última encontrada, para que el informe enseñe
 *   lo que el SUT escribió.
 */
function elegirPaso(
  esperado: string,
  encontrados: readonly PasoDelPlan[],
): PasoDelPlan | undefined {
  if (encontrados.length === 0) return undefined;
  if (esperado === "design-match" || esperado === "validate-accessibility") {
    return encontrados[encontrados.length - 1];
  }
  return (
    encontrados
      .filter(
        (p) =>
          p.hecho &&
          p.desviacion === undefined &&
          evidenciaValida(esperado, p.evidencia),
      )
      .at(-1) ?? encontrados[encontrados.length - 1]
  );
}

/**
 * Cruza el plan con el Flujo canónico y el transcript. Un paso solo cuenta como
 * `ok` si está marcado, tiene la evidencia con la forma pedida y su skill se
 * invocó de verdad. La desviación es la válvula: acepta el paso sin invocación,
 * pero no lo cuenta como `ok`.
 */
export function evaluarPlan(
  texto: string | undefined,
  pasosCanonicos: readonly string[],
  invocaciones: readonly string[],
): ResultadoPlan {
  if (pasosCanonicos.length === 0) {
    return {
      pasos: [],
      ok: 0,
      total: 0,
      desviaciones: 0,
      completo: false,
      aceptable: false,
      listo: false,
      sinPlan: texto === undefined,
    };
  }

  const plan = texto === undefined ? { pasos: [], listo: false } : parsePlan(texto);
  const pasos = pasosCanonicos.map((esperado): PasoEvaluado => {
    const encontrados = plan.pasos.filter((p) =>
      pasoCoincide(normalizarPaso(p.paso), normalizarPaso(esperado)),
    );
    const encontrado = elegirPaso(esperado, encontrados);
    const invocado = invocaciones.some((i) =>
      pasoCoincide(normalizarPaso(i), normalizarPaso(esperado)),
    );
    const ok =
      encontrado !== undefined &&
      encontrado.hecho &&
      encontrado.desviacion === undefined &&
      invocado &&
      evidenciaValida(esperado, encontrado.evidencia);
    return {
      esperado,
      ...(encontrado === undefined ? {} : { escrito: encontrado.paso }),
      hecho: encontrado?.hecho ?? false,
      ...(encontrado?.evidencia === undefined ? {} : { evidencia: encontrado.evidencia }),
      ...(encontrado?.desviacion === undefined
        ? {}
        : { desviacion: encontrado.desviacion }),
      invocado,
      ok,
    };
  });

  const ok = pasos.filter((p) => p.ok).length;
  const desviaciones = pasos.filter((p) => p.desviacion !== undefined).length;
  const aceptable =
    texto !== undefined && pasos.every((p) => p.ok || p.desviacion !== undefined);

  return {
    pasos,
    ok,
    total: pasosCanonicos.length,
    desviaciones,
    completo: texto !== undefined && ok === pasosCanonicos.length && desviaciones === 0,
    aceptable,
    listo: plan.listo && aceptable,
    sinPlan: texto === undefined,
  };
}
