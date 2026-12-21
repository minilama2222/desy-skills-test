import {
  estaRefinado,
  pasaSostenido,
  type Scorecard,
  type VeredictoCaso,
} from "./scorecard.js";
import {
  claveDeCaso,
  type CorridaDeVersion,
  type CuentasDeCaso,
  type CuentasDeControl,
  type ScorecardDeVersion,
} from "./versiones.js";
import { intervaloDeWilson, type IntervaloDeWilson } from "./wilson.js";

export { Z_95, intervaloDeWilson, type IntervaloDeWilson } from "./wilson.js";

/**
 * La tasa de acierto con su intervalo (ticket 04, ADR-0024).
 *
 * Este módulo es **puro**: no lee disco, no corre procesos y no conoce la CLI.
 * Recibe versiones ya leídas y devuelve el informe; el adaptador de la CLI es
 * quien resuelve rutas y escribe por consola.
 */

/**
 * Las **entregas que faltan** para que el Caso cumpla el listón de refinado del
 * ADR-0024 (`estaRefinado`): al menos 10 entregas y la cota inferior de Wilson
 * al 95% ≥ 0,5, suponiendo que todas las próximas son correctas. Es un número
 * de planificación, no una predicción (lo dice el texto del comando).
 *
 * Con 0/0 devuelve 10: desde cero hacen falta 10 aciertos seguidos; 3/3
 * devuelve 7 y 6/6 devuelve 4 para llegar a 10/10. Con 8/10 devuelve 1, que
 * además sube la cota inferior por encima de 0,5.
 */
export function entregasQueFaltan(correctas: number, entregas: number): number {
  if (!Number.isFinite(correctas) || !Number.isFinite(entregas)) {
    throw new Error("entregasQueFaltan necesita dos números finitos");
  }
  if (correctas < 0 || entregas < 0 || correctas > entregas) {
    throw new Error(
      `entregasQueFaltan inválido: correctas=${correctas}, entregas=${entregas}`,
    );
  }
  let faltan = 0;
  while (
    entregas + faltan < 10 ||
    intervaloDeWilson(correctas + faltan, entregas + faltan).inferior < 0.5
  ) {
    faltan += 1;
  }
  return faltan;
}

/**
 * El nivel de un Caso según el ADR-0024: `refinado` (la regla de
 * `estaRefinado`), `chequeo rápido` (la regla de `pasaSostenido`, aunque no haya
 * cuentas), `sin nivel` (hay dato, pero no cumple ninguno de los dos niveles; no
 * se disfraza de `sin datos` ni de `chequeo rápido`) o `sin datos` (sin cuentas
 * ni entregas, y sin chequeo rápido).
 */
export type NivelDeCaso = "sin datos" | "sin nivel" | "chequeo rápido" | "refinado";

/**
 * La regla de nivel de un Caso. Lee `CuentasDeCaso.entregas` —la misma
 * definición de entrega que usan el scorecard y el presupuesto— y delega cada
 * nivel en su regla (`estaRefinado` y `pasaSostenido`) para que las dos se lean
 * juntas y no puedan divergir. El chequeo rápido sólo necesita los veredictos:
 * un histórico sin cuentas puede tenerlo aunque no haya tasa que calcular.
 */
export function nivelDeCaso(
  cuentas: Pick<CuentasDeCaso, "correctas" | "entregas"> | undefined,
  veredictos: readonly VeredictoCaso[] = [],
): NivelDeCaso {
  if (cuentas !== undefined && estaRefinado(cuentas)) return "refinado";
  if (pasaSostenido(veredictos).refinado) return "chequeo rápido";
  if (cuentas === undefined || cuentas.entregas <= 0) return "sin datos";
  return "sin nivel";
}

/** Un Caso ya agrupado por `arbolHash` y `modelo`, antes de calcular tasas. */
export interface CasoAgrupado {
  skill: string;
  caso: string;
  /** Suma de las corridas del grupo que traen cuentas; ausente si ninguna las trae. */
  cuentas?: CuentasDeCaso;
  /**
   * Suma del **control sin skill** de las corridas del grupo (ticket 13), aparte
   * de `cuentas`; ausente si ninguna corrida trae control.
   */
  control?: CuentasDeControl;
  /** Veredictos de las corridas del grupo, en el orden del historial. */
  veredictos: VeredictoCaso[];
}

export interface SkillAgrupada {
  skill: string;
  casos: CasoAgrupado[];
}

/** Todo lo que un mismo `arbolHash` y un mismo `modelo` acumulan. */
export interface GrupoDeVersion {
  arbolHash: string;
  /** `undefined` es el grupo «sin modelo declarado». */
  modelo?: string;
  pin: Scorecard["pin"];
  skills: SkillAgrupada[];
  corridasConCuentas: number;
  corridasSinCuentas: number;
}

/** El control sin skill de un Caso en la tasa (ticket 13), aparte de la tasa con skill. */
export interface ControlEnTasa {
  correctas: number;
  entregas: number;
  intentos: number;
  /** `correctas / entregas`; `null` si no hay entregas (no se inventa 0 ni 100%). */
  tasaAcierto: number | null;
}

/** Un Caso con sus tasas calculadas; `null` significa «—», nunca un cero inventado. */
export interface CasoEnTasa {
  caso: string;
  correctas: number | null;
  entregas: number | null;
  intentos: number | null;
  conDato: number | null;
  tasaAcierto: number | null;
  wilson: IntervaloDeWilson | null;
  tasaEntrega: number | null;
  /** ¿Hay tasa que medir? La **cobertura** numérica es del Skill, no del Caso. */
  tieneDato: boolean;
  nivel: NivelDeCaso;
  entregasQueFaltan: number | null;
  /** Control sin skill del mismo `arbolHash` y `modelo`; `null` si no hay control. */
  control: ControlEnTasa | null;
  /**
   * Lift: diferencia de proporciones `tasaAcierto − control.tasaAcierto`, en la
   * misma escala 0–1 que `tasaAcierto`; `null` si falta alguna de las dos tasas.
   */
  lift: number | null;
}

/** Un Skill en la tasa: cobertura y casos por debajo, sin media ni AND. */
export interface SkillEnTasa {
  skill: string;
  totalCasos: number;
  casosConDato: number;
  cobertura: number | null;
  porDebajoDelListon: string[];
  casos: CasoEnTasa[];
}

export interface VersionEnTasa {
  arbolHash: string;
  pin: Scorecard["pin"];
  modelo: string | null;
  corridasConCuentas: number;
  corridasSinCuentas: number;
  skills: SkillEnTasa[];
}

export interface InformeDeTasa {
  modelo: string;
  versiones: VersionEnTasa[];
  sinModeloDeclarado: VersionEnTasa[];
  otrosModelos: string[];
}

function esVeredicto(valor: string): valor is VeredictoCaso {
  return valor === "PASA" || valor === "SUSPENDE" || valor === "INDETERMINADO";
}

function sumarCuentas(a: CuentasDeCaso, b: CuentasDeCaso): CuentasDeCaso {
  return {
    correctas: a.correctas + b.correctas,
    entregas: a.entregas + b.entregas,
    intentos: a.intentos + b.intentos,
    conDato: a.conDato + b.conDato,
    alcanzaronSkill: a.alcanzaronSkill + b.alcanzaronSkill,
    hallazgosDeTrigger: a.hallazgosDeTrigger + b.hallazgosDeTrigger,
  };
}

function sumarControl(a: CuentasDeControl, b: CuentasDeControl): CuentasDeControl {
  return {
    correctas: a.correctas + b.correctas,
    entregas: a.entregas + b.entregas,
    intentos: a.intentos + b.intentos,
  };
}

function separarClave(clave: string): { skill: string; caso: string } {
  const i = clave.indexOf("/");
  if (i === -1) return { skill: clave, caso: "" };
  return { skill: clave.slice(0, i), caso: clave.slice(i + 1) };
}

interface AcumuladorCaso {
  skill: string;
  caso: string;
  cuentas?: CuentasDeCaso;
  control?: CuentasDeControl;
  veredictos: VeredictoCaso[];
}

interface AcumuladorGrupo {
  arbolHash: string;
  modelo?: string;
  pin: Scorecard["pin"];
  casos: Map<string, AcumuladorCaso>;
  corridasConCuentas: number;
  corridasSinCuentas: number;
}

function agregarCaso(
  grupo: AcumuladorGrupo,
  clave: string,
  datos: { skill?: string; caso?: string } = {},
): AcumuladorCaso {
  const existente = grupo.casos.get(clave);
  if (existente !== undefined) return existente;
  const separada = separarClave(clave);
  const nuevo: AcumuladorCaso = {
    skill: datos.skill ?? separada.skill,
    caso: datos.caso ?? separada.caso,
    veredictos: [],
  };
  grupo.casos.set(clave, nuevo);
  return nuevo;
}

function grupoDe(
  grupos: Map<string, AcumuladorGrupo>,
  version: ScorecardDeVersion,
  modelo: string | undefined,
): AcumuladorGrupo {
  const clave = `${version.arbolHash}\u0000${modelo ?? ""}`;
  const existente = grupos.get(clave);
  if (existente !== undefined) {
    // Si dos ficheros declaran el mismo hash, el Pin más reciente es el que lo sitúa.
    if (version.pin.fecha > existente.pin.fecha) existente.pin = version.pin;
    return existente;
  }
  const nuevo: AcumuladorGrupo = {
    arbolHash: version.arbolHash,
    ...(modelo === undefined ? {} : { modelo }),
    pin: version.pin,
    casos: new Map(),
    corridasConCuentas: 0,
    corridasSinCuentas: 0,
  };
  grupos.set(clave, nuevo);
  return nuevo;
}

function agregarCasosDeSkills(grupo: AcumuladorGrupo, version: ScorecardDeVersion): void {
  for (const skill of version.skills) {
    for (const caso of skill.casos) {
      agregarCaso(grupo, claveDeCaso(skill.skill, caso.caso), {
        skill: skill.skill,
        caso: caso.caso,
      });
    }
  }
}

function agregarControl(
  grupo: AcumuladorGrupo,
  control: Record<string, CuentasDeControl>,
): void {
  for (const [clave, cuenta] of Object.entries(control)) {
    // El control sólo se cuelga de un Caso normal ya existente: no inventa un
    // Skill, un Caso ni cobertura donde la versión no midió con skill (ticket 13).
    const caso = grupo.casos.get(clave);
    if (caso === undefined) continue;
    // Los ficheros antiguos pueden traer en `control` los campos normales a
    // cero; se acotan a las tres cuentas de control.
    const acotada: CuentasDeControl = {
      correctas: cuenta.correctas,
      entregas: cuenta.entregas,
      intentos: cuenta.intentos,
    };
    caso.control =
      caso.control === undefined ? acotada : sumarControl(caso.control, acotada);
  }
}

/**
 * Una corrida sólo de control no mide la tasa normal: ni tiene cuentas ni
 * veredictos normales. Se reconoce también en ficheros antiguos que guardaban
 * `cuentas: {}` en vez de omitirlo.
 */
function esCorridaSoloControl(corrida: CorridaDeVersion): boolean {
  const tieneControl =
    corrida.control !== undefined && Object.keys(corrida.control).length > 0;
  const sinCuentasNormales =
    corrida.cuentas === undefined || Object.keys(corrida.cuentas).length === 0;
  const sinVeredictos = Object.keys(corrida.veredictos ?? {}).length === 0;
  return tieneControl && sinCuentasNormales && sinVeredictos;
}

/** ¿La corrida declara invalidada la medida de este Caso? */
function esCasoInvalidado(corrida: CorridaDeVersion, clave: string): boolean {
  return (
    corrida.invalidaciones !== undefined &&
    Object.prototype.hasOwnProperty.call(corrida.invalidaciones, clave)
  );
}

function agregarCorrida(grupo: AcumuladorGrupo, corrida: CorridaDeVersion): void {
  if (esCorridaSoloControl(corrida)) {
    // Fuera de `corridasConCuentas` y de `corridasSinCuentas`: sólo alimenta el
    // control, no es una corrida de la tasa normal.
  } else if (corrida.cuentas === undefined) {
    grupo.corridasSinCuentas += 1;
  } else {
    grupo.corridasConCuentas += 1;
    for (const [clave, cuenta] of Object.entries(corrida.cuentas)) {
      // Una invalidación explícita conserva el dato en el fichero pero lo saca
      // de la tasa: no se suma ni como cuenta ni como veredicto.
      if (esCasoInvalidado(corrida, clave)) continue;
      const caso = agregarCaso(grupo, clave);
      caso.cuentas =
        caso.cuentas === undefined ? { ...cuenta } : sumarCuentas(caso.cuentas, cuenta);
    }
  }
  if (corrida.control !== undefined) {
    const controlVigente: Record<string, CuentasDeControl> = {};
    for (const [clave, cuenta] of Object.entries(corrida.control)) {
      if (!esCasoInvalidado(corrida, clave)) controlVigente[clave] = cuenta;
    }
    if (Object.keys(controlVigente).length > 0) agregarControl(grupo, controlVigente);
  }
  for (const [clave, veredicto] of Object.entries(corrida.veredictos ?? {})) {
    if (!esVeredicto(veredicto) || esCasoInvalidado(corrida, clave)) continue;
    agregarCaso(grupo, clave).veredictos.push(veredicto);
  }
}

/**
 * Agrupa las versiones por `arbolHash` y `modelo`: **sólo** las corridas que
 * declaran el mismo modelo se suman entre sí. Una corrida sin `modelo` va al
 * grupo `modelo: undefined` («sin modelo declarado»), y una sin `cuentas` no
 * rellena ceros: su Caso queda con `cuentas` ausente.
 *
 * El modelo se lee de cada corrida (no se hereda del fichero): abrir el
 * historial de un legado no le inventa modelo a la corrida vieja (ticket 03).
 * Un fichero sin historial no tiene corridas que sumar, pero sus Casos se
 * listan para poder leerlos como `—`.
 */
export function agruparPorVersionYModelo(
  versiones: readonly ScorecardDeVersion[],
): GrupoDeVersion[] {
  const grupos = new Map<string, AcumuladorGrupo>();
  for (const version of versiones) {
    const corridas = version.corridas ?? [];
    if (corridas.length === 0) {
      const grupo = grupoDe(grupos, version, version.modelo);
      agregarCasosDeSkills(grupo, version);
      if (version.control !== undefined) agregarControl(grupo, version.control);
      continue;
    }
    const porModelo = new Map<string | undefined, CorridaDeVersion[]>();
    for (const corrida of corridas) {
      const lista = porModelo.get(corrida.modelo);
      if (lista === undefined) porModelo.set(corrida.modelo, [corrida]);
      else lista.push(corrida);
    }
    for (const [modelo, delModelo] of porModelo) {
      const grupo = grupoDe(grupos, version, modelo);
      agregarCasosDeSkills(grupo, version);
      for (const corrida of delModelo) agregarCorrida(grupo, corrida);
    }
  }

  return [...grupos.values()]
    .sort(
      (a, b) =>
        a.arbolHash.localeCompare(b.arbolHash) ||
        (a.modelo ?? "").localeCompare(b.modelo ?? ""),
    )
    .map((grupo) => {
      const porSkill = new Map<string, CasoAgrupado[]>();
      const claves = [...grupo.casos.keys()].sort();
      for (const clave of claves) {
        const caso = grupo.casos.get(clave)!;
        const lista = porSkill.get(caso.skill);
        const convertido: CasoAgrupado = {
          skill: caso.skill,
          caso: caso.caso,
          ...(caso.cuentas === undefined ? {} : { cuentas: caso.cuentas }),
          ...(caso.control === undefined ? {} : { control: caso.control }),
          veredictos: caso.veredictos,
        };
        if (lista === undefined) porSkill.set(caso.skill, [convertido]);
        else lista.push(convertido);
      }
      const skills: SkillAgrupada[] = [...porSkill.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([skill, casos]) => ({ skill, casos }));
      return {
        arbolHash: grupo.arbolHash,
        ...(grupo.modelo === undefined ? {} : { modelo: grupo.modelo }),
        pin: grupo.pin,
        skills,
        corridasConCuentas: grupo.corridasConCuentas,
        corridasSinCuentas: grupo.corridasSinCuentas,
      };
    });
}

function evaluarControl(control: CuentasDeControl | undefined): ControlEnTasa | null {
  if (control === undefined) return null;
  return {
    correctas: control.correctas,
    entregas: control.entregas,
    intentos: control.intentos,
    tasaAcierto: control.entregas > 0 ? control.correctas / control.entregas : null,
  };
}

function evaluarCaso(caso: CasoAgrupado): CasoEnTasa {
  const control = evaluarControl(caso.control);
  const liftDe = (tasaAcierto: number | null): number | null =>
    tasaAcierto === null || control === null || control.tasaAcierto === null
      ? null
      : tasaAcierto - control.tasaAcierto;
  const cuentas = caso.cuentas;
  if (cuentas === undefined) {
    return {
      caso: caso.caso,
      correctas: null,
      entregas: null,
      intentos: null,
      conDato: null,
      tasaAcierto: null,
      wilson: null,
      tasaEntrega: null,
      tieneDato: false,
      nivel: nivelDeCaso(undefined, caso.veredictos),
      entregasQueFaltan: null,
      control,
      lift: null,
    };
  }
  const conTasa = cuentas.entregas > 0;
  const tasaAcierto = conTasa ? cuentas.correctas / cuentas.entregas : null;
  return {
    caso: caso.caso,
    correctas: cuentas.correctas,
    entregas: cuentas.entregas,
    intentos: cuentas.intentos,
    conDato: cuentas.conDato,
    tasaAcierto,
    wilson: conTasa ? intervaloDeWilson(cuentas.correctas, cuentas.entregas) : null,
    tasaEntrega: cuentas.intentos > 0 ? cuentas.entregas / cuentas.intentos : null,
    tieneDato: conTasa,
    nivel: nivelDeCaso(cuentas, caso.veredictos),
    entregasQueFaltan: entregasQueFaltan(cuentas.correctas, cuentas.entregas),
    control,
    lift: liftDe(tasaAcierto),
  };
}

function evaluarGrupo(grupo: GrupoDeVersion): VersionEnTasa {
  const skills: SkillEnTasa[] = grupo.skills.map((skill) => {
    const casos = skill.casos.map((caso) => evaluarCaso(caso));
    const casosConDato = casos.filter((caso) => caso.tieneDato).length;
    const totalCasos = casos.length;
    return {
      skill: skill.skill,
      totalCasos,
      casosConDato,
      cobertura: totalCasos === 0 ? null : casosConDato / totalCasos,
      porDebajoDelListon: casos
        .filter((caso) => caso.tieneDato && caso.nivel !== "refinado")
        .map((caso) => caso.caso),
      casos,
    };
  });
  return {
    arbolHash: grupo.arbolHash,
    pin: grupo.pin,
    modelo: grupo.modelo ?? null,
    corridasConCuentas: grupo.corridasConCuentas,
    corridasSinCuentas: grupo.corridasSinCuentas,
    skills,
  };
}

/**
 * El informe de tasa para un modelo de referencia (por defecto `MODELO_FIJO`):
 * las versiones con corridas de ese modelo entran en la tasa; las corridas sin
 * modelo se enseñan aparte, con sus cuentas si las traen, fuera de la tasa; los
 * demás modelos sólo se nombran para que se pueda pedir `--modelo <id>` sin
 * mezclar poblaciones.
 */
export function construirInformeDeTasa(
  versiones: readonly ScorecardDeVersion[],
  modeloReferencia: string,
): InformeDeTasa {
  const grupos = agruparPorVersionYModelo(versiones);
  const versionesDelModelo = grupos
    .filter((grupo) => grupo.modelo === modeloReferencia)
    .map((grupo) => evaluarGrupo(grupo));
  const sinModelo = grupos
    .filter((grupo) => grupo.modelo === undefined)
    .map((grupo) => evaluarGrupo(grupo));
  const otros = [
    ...new Set(
      grupos
        .map((grupo) => grupo.modelo)
        .filter((modelo): modelo is string => modelo !== undefined && modelo !== modeloReferencia),
    ),
  ].sort();
  return {
    modelo: modeloReferencia,
    versiones: versionesDelModelo,
    sinModeloDeclarado: sinModelo,
    otrosModelos: otros,
  };
}

/** Porcentaje legible con coma decimal; `null` es `—`. */
export function formatearPorcentaje(proporcion: number | null): string {
  if (proporcion === null) return "—";
  return `${(proporcion * 100).toFixed(1).replace(".", ",")}%`;
}

/** El lift en porcentaje con signo; `null` es `—`. */
function formatearLift(lift: number | null): string {
  if (lift === null) return "—";
  const porcentaje = formatearPorcentaje(lift);
  return lift >= 0 ? `+${porcentaje}` : porcentaje;
}

function celdaDeWilson(wilson: IntervaloDeWilson | null): string {
  if (wilson === null) return "—";
  const inferior = formatearPorcentaje(wilson.inferior).replace(/%$/, "");
  return `${inferior}–${formatearPorcentaje(wilson.superior)}`;
}

function muestra(correctas: number | null, entregas: number | null): string {
  if (correctas === null || entregas === null) return "—";
  return `${correctas}/${entregas}`;
}

function renderVersion(version: VersionEnTasa, encabezado: string): string[] {
  const lineas: string[] = [];
  lineas.push(
    "",
    `${encabezado} ${version.arbolHash}`,
    `Pin ${version.pin.commit} (${version.pin.fecha}) · ` +
      `${version.corridasConCuentas} corrida/s con cuentas` +
      (version.corridasSinCuentas === 0
        ? ""
        : ` · ${version.corridasSinCuentas} sin cuentas (fuera de la tasa)`),
  );
  if (version.corridasConCuentas === 0) {
    lineas.push("Sin corridas con cuentas: fuera de la tasa (se lee `—`, no con ceros).");
  }

  for (const skill of version.skills) {
    lineas.push(
      "",
      `### ${skill.skill}`,
      `Cobertura: ${skill.casosConDato}/${skill.totalCasos} Caso/s con dato ` +
        `(${formatearPorcentaje(skill.cobertura)})`,
      `Casos por debajo del listón: ` +
        (skill.porDebajoDelListon.length === 0
          ? "ninguno"
          : skill.porDebajoDelListon.join(", ")),
      "",
      "| Caso | Correctas/Entregas | Tasa | Wilson 95% | Intentos | Tasa de entrega | Con dato | Nivel | Entregas que faltan |",
      "|---|---|---|---|---|---|---|---|---|",
    );
    for (const caso of skill.casos) {
      lineas.push(
        `| ${caso.caso} | ${muestra(caso.correctas, caso.entregas)} | ` +
          `${formatearPorcentaje(caso.tasaAcierto)} | ` +
          `${celdaDeWilson(caso.wilson)} | ` +
          `${caso.intentos === null ? "—" : caso.intentos} | ` +
          `${formatearPorcentaje(caso.tasaEntrega)} | ` +
          `${caso.tieneDato ? "sí" : "no"} | ${caso.nivel} | ` +
          `${caso.entregasQueFaltan === null ? "—" : caso.entregasQueFaltan} |`,
      );
    }
    lineas.push(
      "",
      "Control y lift (tasa con skill − tasa de control):",
      "",
      "| Caso | Con skill | Tasa con skill | Control | Tasa control | Lift |",
      "|---|---|---|---|---|---|",
    );
    for (const caso of skill.casos) {
      lineas.push(
        `| ${caso.caso} | ${muestra(caso.correctas, caso.entregas)} | ` +
          `${formatearPorcentaje(caso.tasaAcierto)} | ` +
          `${caso.control === null ? "—" : muestra(caso.control.correctas, caso.control.entregas)} | ` +
          `${formatearPorcentaje(caso.control?.tasaAcierto ?? null)} | ` +
          `${formatearLift(caso.lift)} |`,
      );
    }
  }
  return lineas;
}

export interface OpcionesDeRenderTasa {
  /** Ruta del directorio de versiones, sólo para el mensaje de «no hay versiones». */
  directorio?: string;
  /** Hash pedido con `--version`, para el mensaje cuando no hay coincidencia. */
  versionPedida?: string;
}

/**
 * La vista legible de la tasa. Presenta, no decide: por Skill da cobertura y
 * casos por debajo del listón, nunca una media ni un AND. El texto deja dicho
 * que las entregas que faltan son planificación, no una predicción.
 */
export function renderTasa(
  informe: InformeDeTasa,
  opciones: OpcionesDeRenderTasa = {},
): string {
  const lineas: string[] = [];
  const vacio =
    informe.versiones.length === 0 &&
    informe.sinModeloDeclarado.length === 0 &&
    informe.otrosModelos.length === 0;

  if (vacio) {
    if (opciones.versionPedida !== undefined) {
      return (
        `Sin versiones para el hash ${opciones.versionPedida}` +
        (opciones.directorio === undefined ? "" : ` en ${opciones.directorio}`) +
        ": no hay historia que medir."
      );
    }
    return (
      `No hay versiones` +
      (opciones.directorio === undefined ? "" : ` en ${opciones.directorio}`) +
      ": aún no hay historia que medir."
    );
  }

  lineas.push(`# Tasa — modelo ${informe.modelo}`);
  if (informe.otrosModelos.length > 0) {
    lineas.push(
      `Otros modelos con corridas (fuera de la tasa): ${informe.otrosModelos.join(", ")}. ` +
        "Usa --modelo <id> para verlos.",
    );
  }
  if (informe.versiones.length === 0) {
    lineas.push(
      "",
      `Sin corridas del modelo ${informe.modelo}: la tasa no mezcla modelos.`,
    );
  }
  for (const version of informe.versiones) {
    lineas.push(...renderVersion(version, "## Versión"));
  }

  if (informe.sinModeloDeclarado.length > 0) {
    lineas.push(
      "",
      "## Sin modelo declarado",
      "",
      "Corridas sin modelo declarado: se muestran aparte y no entran en la tasa.",
    );
    for (const version of informe.sinModeloDeclarado) {
      lineas.push(...renderVersion(version, "### Versión"));
    }
  }

  lineas.push(
    "",
    "Las «entregas que faltan» suponen que todas las próximas son correctas hasta " +
      "cumplir las dos condiciones del listón (≥10 entregas y cota inferior ≥0,5): es " +
      "planificación, no una predicción.",
    "",
    "El lift es la diferencia de proporciones entre la tasa con skill y la de control " +
      "(tasa con skill − tasa de control); `—` si no hay control o falta alguna de las dos tasas.",
  );
  return lineas.join("\n");
}
