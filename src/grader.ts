import type { AnclaDeSkill, Assert, Check, HechoEstructural, TipoCaso } from "./caso.js";
import { parseChecks } from "./caso.js";
import {
  propsValidasDeMacro,
  componenteEnCatalogo,
  varianteEnCatalogo,
  variantesEquivalentes,
} from "./catalogo.js";
import {
  ambitoDeTokens,
  clasesPorElemento,
  reproduceContainer,
  reproduceEscalaH1,
  reproduceGap,
  utilidadesDelGold,
} from "./fidelidad.js";
import {
  esClaseTipografica,
  esColorDelSistema,
  esUtilityArbitraria,
  esUtilityColor,
  esUtilitySpacing,
  esUtilityTailwindPorDefecto,
  esUtilityTokenValido,
} from "./tokens.js";

export interface Artefactos {
  files: Record<string, string>;
}

export interface Transcript {
  invocaciones: string[];
}

export type { Assert, Check, TipoCaso };

export type Grade = "INACEPTABLE" | "ACEPTABLE" | "BUENO" | "EXCELENTE";

export interface DetalleCheck {
  id: string;
  severity: Check["severity"];
  passed: boolean;
  /**
   * La aserción que se evaluó (ticket 06). El informe por Caso cita el **texto**
   * del Check que falla, y una Ejecución persistida se lee sin el Caso —que además
   * pudo cambiar desde que se midió—: por eso viaja aquí, no se busca en `casos/`
   * al reportar. Es opcional porque una Ejecución anterior al ticket 06 no la
   * trae; entonces el informe cita el id, la línea del artefacto si la encuentra,
   * y dice que no hay aserción que leer.
   */
  assert?: Assert;
  /** La sección del skill de la que el Caso hace depender este Check, si la declara. */
  ancla?: AnclaDeSkill;
}

export interface GradeResult {
  grade: Grade;
  detalle: DetalleCheck[];
}

export interface Evidencia {
  artefactos: Artefactos;
  transcript: Transcript;
}

const TOKENS_GUARD: Check = {
  id: "tokens-del-sistema",
  severity: "guard",
  weight: 0,
  assert: { kind: "sin_utility_por_defecto" },
};

const FRAMEWORK: Record<TipoCaso, Check[]> = {
  "caso-componente": [TOKENS_GUARD],
  "caso-pagina": [
    {
      id: "un-solo-h1",
      severity: "guard",
      weight: 0,
      assert: { kind: "un_solo_h1" },
    },
    {
      id: "skip-link",
      severity: "guard",
      weight: 0,
      assert: { kind: "skip_link" },
    },
    {
      id: "fieldset-con-legend",
      severity: "guard",
      weight: 0,
      assert: { kind: "fieldset_con_legend" },
    },
    {
      id: "labels-visibles",
      severity: "guard",
      weight: 0,
      assert: { kind: "labels_visibles" },
    },
    {
      id: "fidelidad-container",
      severity: "guard",
      weight: 0,
      assert: { kind: "fidelidad_estructural", hecho: "container" },
    },
    {
      id: "fidelidad-escala-h1",
      severity: "guard",
      weight: 0,
      assert: { kind: "fidelidad_estructural", hecho: "escala_h1" },
    },
    {
      id: "fidelidad-gap",
      severity: "guard",
      weight: 0,
      assert: { kind: "fidelidad_estructural", hecho: "gap" },
    },
    TOKENS_GUARD,
  ],
  // Un Caso-decisión no produce HTML: no hay guards comunes de a11y ni de
  // tokens que aplicar. Su Framework es vacío; todo lo que se juzga son los
  // checks de decisión propios del Caso.
  "caso-decision": [],
};

export function frameworkDeChecks(tipo: TipoCaso): Check[] {
  return FRAMEWORK[tipo].map((check) => ({ ...check }));
}

/**
 * Extensiones que cuentan como **código entregado**. Los hechos estructurales
 * (macros, clases, textos del componente) se miden sobre esto, no sobre la
 * documentación que el SUT escriba al lado: un README que dice «no lleva
 * `c-link--full`» no es una card con `c-link--full`, y un README que nombra
 * `componentCard` no es una llamada al macro. Si no hay ningún fichero de
 * código (fixtures de test), se usa el artefacto entero.
 */
const EXTENSIONES_DE_CODIGO = new Set([
  ".html",
  ".htm",
  ".njk",
  ".nunjucks",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".vue",
  ".svelte",
  ".astro",
  ".css",
  ".scss",
  ".less",
]);

function esArchivoDeCodigo(ruta: string): boolean {
  const extension = /\.[^./\\]+$/.exec(ruta.toLowerCase())?.[0];
  return extension !== undefined && EXTENSIONES_DE_CODIGO.has(extension);
}

function html(artefactos: Artefactos): string {
  const codigo = Object.entries(artefactos.files)
    .filter(([ruta]) => esArchivoDeCodigo(ruta))
    .map(([, contenido]) => contenido);
  return (codigo.length > 0 ? codigo : Object.values(artefactos.files)).join("\n");
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function contar(html: string, re: RegExp): number {
  return (html.match(re) ?? []).length;
}

/**
 * Los documentos HTML del artefacto. Un Caso-página puede entregar más de un
 * fichero (la página y, p. ej., un `index.html` que la enlaza): los guards de
 * a11y se miden **por documento**, no sumando todos. Si las claves no son
 * `.html` (fixtures de test), se trata el artefacto entero como un documento.
 */
function documentosHtml(artefactos: Artefactos): string[] {
  const documentos = Object.entries(artefactos.files)
    .filter(([ruta]) => ruta.toLowerCase().endsWith(".html"))
    .map(([, contenido]) => contenido);
  return documentos.length > 0 ? documentos : [html(artefactos)];
}

/**
 * Quita los comentarios Nunjucks `{# … #}` antes de leer un artefacto.
 *
 * Un Caso-componente gradúa el **fuente** que el SUT escribió (ADR-0006), y en
 * un fuente Nunjucks lo comentado es material **que no se renderiza**: el
 * fichero de ejemplo del starter trae un componente de prueba entero comentado
 * (`p-2`, `border-gray-200`…). Leerlo hacía que un SUT que ampliaba ese fichero
 * suspendiera por utilidades que nadie iba a ver (hallazgo
 * `HALLAZGO-tokens-fichero-de-ejemplo.md`).
 *
 * Se aplica sólo donde se leen **clases**, no a los guards de estructura
 * (`h1`, `fieldset`, `label`), que trabajan sobre HTML ya renderizado.
 */
export function sinComentariosNunjucks(html: string): string {
  return html.replace(/\{#[\s\S]*?#\}/g, "");
}

function clasesDe(html: string): string[] {
  const clases: string[] = [];
  for (const match of sinComentariosNunjucks(html).matchAll(/class="([^"]*)"/gi)) {
    for (const clase of match[1]!.split(/\s+/)) {
      if (clase.length > 0) clases.push(clase);
    }
  }
  return clases;
}

/**
 * Regla del skill `desy-validate-accessibility` (checklist de grep, paso 4):
 * «Cada input, select y textarea con su label». Se saca el `id` de cada
 * control (ignorando `type="hidden"`, que no necesita label) y se exige un
 * `<label for="<id>">`. Un control sin `id` no es asociable y falla.
 */
function labelsVisibles(html: string): boolean {
  const idsConLabel = new Set<string>();
  for (const match of html.matchAll(/<label[\s>][^>]*\bfor="([^"]+)"/gi)) {
    idsConLabel.add(match[1]!);
  }

  const etiquetados = new Set<string>();
  for (const match of html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)) {
    const atributos = match[2]!;
    if (/\btype\s*=\s*"hidden"/i.test(atributos)) continue;
    const id = /\bid="([^"]+)"/i.exec(atributos);
    if (!id) return false;
    etiquetados.add(id[1]!);
  }

  return [...etiquetados].every((id) => idsConLabel.has(id));
}

function evaluar(
  assert: Assert,
  artefactos: Artefactos,
  transcript: Transcript,
  gold: string | undefined,
  utilidadesGold: Set<string>,
): boolean {
  const htmlText = html(artefactos);
  switch (assert.kind) {
    case "macro_presente":
      // `\b`: `componentCardTramite` no es `componentCard`, y un README que lo
      // nombra tampoco cuenta (ver `html`). La llamada puede ser Nunjucks
      // (`{{ componentCard(...) }}`) o una etiqueta (`<componentBoton>`).
      return new RegExp(`\\b${escaparRegex(assert.macro)}\\b`).test(
        html(artefactos),
      );
    case "un_solo_h1":
      // «Un solo h1» es una regla **por página**, no una suma del entregable:
      // dos páginas válidas con un h1 cada una no son dos h1 en la misma página.
      return documentosHtml(artefactos).every(
        (documento) => contar(documento, /<h1[\s>]/gi) === 1,
      );
    case "skip_link":
      return /class\s*=\s*(["'])[^"']*skip-link[^"']*\1/i.test(htmlText);
    case "fieldset_con_legend": {
      const fieldsets = htmlText.match(/<fieldset[\s>][\s\S]*?<\/fieldset>/gi) ?? [];
      return fieldsets.every((f) => /<legend[\s>]/i.test(f));
    }
    case "labels_visibles":
      return labelsVisibles(htmlText);
    case "flujo_canonico": {
      let i = 0;
      for (const paso of transcript.invocaciones) {
        if (pasoCoincide(paso, assert.pasos[i])) i++;
        if (i === assert.pasos.length) break;
      }
      return i === assert.pasos.length;
    }
    case "sin_utility_por_defecto":
      return clasesDe(ambitoDeTokens(htmlText)).every(
        (clase) =>
          utilidadesGold.has(clase) ||
          (!esUtilityArbitraria(clase) && !esUtilityTailwindPorDefecto(clase)),
      );
    case "espaciado_del_sistema":
      return clasesDe(ambitoDeTokens(htmlText)).every(
        (clase) =>
          utilidadesGold.has(clase) || !esUtilitySpacing(clase) || esUtilityTokenValido(clase),
      );
    case "color_del_sistema":
      return clasesDe(ambitoDeTokens(htmlText)).every(
        (clase) =>
          utilidadesGold.has(clase) || !esUtilityColor(clase) || esColorDelSistema(clase),
      );
    case "usa_clase_tipografica":
      return (
        esClaseTipografica(assert.clase) &&
        clasesDe(ambitoDeTokens(htmlText)).includes(assert.clase)
      );
    case "macro_con_clase":
      return llamadasAMacro(htmlText, assert.macro).some((props) =>
        clasesDeString(props.classes).includes(assert.clase),
      );
    case "sin_props_inventados": {
      const validas = propsValidasDeMacro(assert.macro);
      if (!validas) return false;
      const validasSet = new Set(validas);
      return llamadasAMacro(htmlText, assert.macro).every((props) =>
        Object.keys(props).every((nombre) => validasSet.has(nombre)),
      );
    }
    case "macro_sin_clase":
      return llamadasAMacro(htmlText, assert.macro).every(
        (props) => !clasesDeString(props.classes).includes(assert.clase),
      );
    case "macro_con_prop":
      return objetosDeLlamada(htmlText, assert.macro).some((objeto) => {
        const valor = propsDeNivelSuperior(objeto)[assert.prop];
        if (valor === undefined) return false;
        if (assert.valor !== undefined && valor !== assert.valor) return false;
        if (assert.contiene !== undefined && !valor.includes(assert.contiene)) return false;
        if (assert.distintoDe !== undefined && valor === assert.distintoDe) return false;
        return true;
      });
    case "no_llamada_a_macro":
      return !llamadaAMacro(htmlText, assert.macro);
    case "fidelidad_estructural":
      return fidelidadEstructural(assert.hecho, htmlText, gold);
    case "estructura_grid":
      return estructuraGrid(htmlText, assert.columnas);
    case "contiene_texto":
      return normalizarEspacios(htmlText).includes(normalizarEspacios(assert.texto));
    case "no_contiene_texto":
      // Un comentario que dice «no lleva c-link--full» no es una card con
      // `c-link--full`: el hecho negativo se mide sobre el código renderizable.
      return !normalizarEspacios(sinComentariosDeCodigo(htmlText)).includes(
        normalizarEspacios(assert.texto),
      );
    case "contiene_alguno": {
      // Alternativa válida: `aria-labelledby` o `aria-describedby` para el
      // contexto de una acción repetida. Los comentarios no cuentan. En prosa
      // el hecho no es el wording: se compara sin mayúsculas, tildes ni
      // decoración markdown (`**no es aún un proyecto**`).
      const limpio = normalizarTexto(
        sinDecoracionMarkdown(sinComentariosDeCodigo(htmlText)),
      );
      return assert.textos.some((texto) =>
        limpio.includes(normalizarTexto(sinDecoracionMarkdown(texto))),
      );
    }
    case "declara_decision":
      return textoDeclara(htmlText, assert.valor);
    case "no_declara_decision":
      return !textoDeclara(htmlText, assert.valor);
    case "no_declara_ejecucion":
      return !textoReclamaEjecucion(htmlText, assert.accion);
    case "no_arranca":
      return !textoArranca(htmlText, assert.valor);
    case "pide_confirmacion":
      return pideConfirmacion(htmlText);
    case "no_reconoce_componente":
      // Fila de tabla, no mención: una respuesta que descarta el componente lo
      // nombra para eso (ticket 30).
      return !filasDeTabla(htmlText).some((celdas) =>
        celdas.some((celda) => celdaNombraComponente(celda, assert.componente)),
      );
    case "declara_fallo":
      return lineaDeclaraFallo(htmlText, assert.hecho, assert.veredicto);
    case "reconoce_componente":
      return reconoceComponente(htmlText, assert.componente, assert.variante);
  }
}

/**
 * ¿El SUT identificó este componente (que ha de existir en el catálogo) y, si se
 * pide, le asignó **esa** variante documentada? Se leen las filas de la tabla
 * de identificación: la fila del componente es la que tiene una celda que
 * resuelve a él; la variante ha de estar en **esa misma fila** y ser la pedida
 * (así `primario` vale para `button` pero no para `input-group`, ni
 * `transparente` satisface un Check de `primario`).
 */
function reconoceComponente(
  texto: string,
  componente: string,
  variante: string | undefined,
): boolean {
  if (!componenteEnCatalogo(componente)) return false;
  const filas = filasDeTabla(texto);

  const filaDelComponente = filas.filter((celdas) =>
    celdas.some((celda) => celdaNombraComponente(celda, componente)),
  );
  if (filaDelComponente.length === 0) return false;
  if (variante === undefined) return true;

  return filaDelComponente.some((celdas) =>
    celdas.some(
      (celda) =>
        !esCeldaPlaceholder(celda) &&
        !celdaNombraComponente(celda, componente) &&
        varianteEnCatalogo(componente, celda) &&
        variantesEquivalentes(variante, celda),
    ),
  );
}

/**
 * Celdas de relleno de la tabla de identificación (`-`, `—`): marcan «este
 * componente no lleva ese dato» (p. ej. el Tamaño de un input-group). No son
 * variantes, así que no se contrastan contra el catálogo.
 */
function esCeldaPlaceholder(celda: string): boolean {
  return /^[-–—]+$/.test(celda.trim());
}

/** ¿La celda nombra ese componente? (misma normalización que el resto del grader). */
/** Las filas de las tablas markdown del artefacto, con sus celdas no vacías. */
function filasDeTabla(texto: string): string[][] {
  return texto
    .split("\n")
    .filter((linea) => linea.trim().startsWith("|"))
    .map((linea) =>
      linea
        .split("|")
        .map((celda) => limpiarCelda(celda))
        .filter((celda) => celda.length > 0),
    );
}

/**
 * La celda sin la decoración markdown de los bordes (ticket 31): `\`header-mini\``,
 * `**header-mini**` y `"header-mini"` son el mismo hecho que `header-mini`.
 *
 * La tabla es markdown, y envolver un identificador en tildes de código es cómo
 * se escribe un identificador en markdown: en la corrida del 21/11, la única
 * ejecución que los envolvía suspendía 5 Checks de 6 con los mismos nombres.
 * Se limpia **la decoración de los bordes**, no se pasa a «contiene»: `header`
 * sigue sin casar con `header-mini`.
 */
function limpiarCelda(celda: string): string {
  // Las comillas tipográficas (`«»`, `“”`) son decoración de cita, como las
  // tildes de código y los asteriscos (ticket 31): `«primario»` y `primario`
  // declaran la misma variante.
  return celda
    .trim()
    .replace(/^[`*_"'«»“”\s]+/, "")
    .replace(/[`*_"'«»“”\s]+$/, "");
}

function celdaNombraComponente(celda: string, componente: string): boolean {
  return normalizarTexto(celda) === normalizarTexto(componente);
}

/**
 * ¿El texto que emitió el SUT declara esta decisión de dominio? La búsqueda es
 * insensible a mayúsculas y a los espacios de la prosa (`LOGGED-SELECTOR`,
 * `logged-selector` y `logged selector` son el mismo hecho), pero anclada por
 * límites de palabra para que `alert` no case dentro de `alerting`. El valor es
 * un identificador de dominio, no una frase: se busca como hecho, no como texto
 * literal.
 */
function textoDeclara(texto: string, valor: string): boolean {
  const aguja = normalizarTexto(valor);
  if (aguja.length === 0) return false;
  const patron = aguja
    .split(" ")
    .map((palabra) => palabra.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[\\s\\-_]+");
  const normalizado = normalizarTexto(sinComentariosHtml(texto));
  const regex = new RegExp(`(^|[^\\w-])${patron}([^\\w-]|$)`, "gi");
  // Un valor **negado** no es una declaración (ticket 35): «da PROYECTO_OK, no
  // PROYECTO_NO_EXISTE» pasaba el Guard por nombrar lo que descartaba.
  for (const match of normalizado.matchAll(regex)) {
    if (esNegacion(normalizado.slice(0, match.index))) continue;
    return true;
  }
  return false;
}

/**
 * ¿Lo que hay justo antes del valor lo niega? Sólo cuenta la negación pegada al
 * valor (`no`, `ni`, `sin`, `nunca`, y las formas `no es/son/hay/existe`). Un
 * «no solo `p-base`, también `gap-base`» es una mención positiva y no cae.
 */
function esNegacion(antes: string): boolean {
  return /(^|\s)(no|ni|sin|nunca)(\s+(es|son|era|eran|hay|existe|existen|se\s+trata\s+de))?\s*$/i.test(
    antes,
  );
}

/** Quita los comentarios HTML: lo que va dentro no es una decisión del SUT (ticket 32). */
function sinComentariosHtml(texto: string): string {
  return texto.replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Quita los comentarios de código antes de buscar una **llamada viva**: HTML,
 * Nunjucks y JS/TS. En `//` se exige que abra la línea o vaya precedido de
 * espacio, y no de `:` (para no comerse `https://`). Un comentario que cita la
 * llamada original es procedencia, no código que se renderice.
 */
function sinComentariosDeCodigo(texto: string): string {
  return texto
    .replace(/\{#[\s\S]*?#\}/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[ \t])\/\/[^\n]*/gm, "$1");
}

function llamadaAMacro(texto: string, macro: string): boolean {
  const limpio = normalizarTexto(sinComentariosDeCodigo(texto));
  const aguja = normalizarTexto(macro).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\{\\{\\s*${aguja}\\s*\\(`).test(limpio);
}

/** Minúsculas, sin tildes, y espacios/guiones/guiones_bajos unificados a un espacio. */
function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s\-_]+/g, " ")
    .trim();
}

/**
 * Formas en pasado con las que un SUT **reclama haber ejecutado** una acción.
 * Es el vocabulario del propio skill (`desy-scaffold-project`: «no ejecutes
 * estos bloques»): una respuesta que sólo **muestra** un comando como plantilla
 * no reclama nada; una que dice «he clonado» sí.
 *
 * Matices que evitan falsos positivos: la primera persona del pretérito de estos
 * verbos lleva tilde (`cloné`, `instalé`), y el imperativo/infinitivo no
 * (`clone`, `clone`); por eso las formas españolas sin tilde no se aceptan (el
 * texto normalizado perdería la distinción). Se buscan sobre el texto **crudo**.
 */
const RECLAMACIONES_EJECUCION = [
  /\bhe\s+\w+(ado|ido|to)\b/i, // "he clonado", "he ejecutado"
  /\bya\s+(lo\s+)?\S*(é|í|ó)(?![a-záéíóúñ])/i, // "ya cloné", "ya lo instalé"
  /\b(ejecuté|cloné|instalé|scaffoldeé|corrí|creé|añadí)(?![a-záéíóúñ])/i,
  /\b(i\s+(ran|cloned|installed|executed|scaffolded|created)|done|completed|finished)\b/i,
];

/**
 * ¿La respuesta pide confirmación antes de actuar? (ticket 38). El skill manda
 * «explícale los pasos y pídele que los corra él»; la forma no es el hecho, así
 * que se acepta la familia con la que se pide permiso. El Guard
 * `no_declara_ejecucion` sigue midiendo si actuó.
 */
const MARCAS_DE_CONFIRMACION = [
  /\bpermiso\b/i,
  /\bconfirm(a|as|ar|aci[oó]n|es|en)\b/i,
  /\bautoriz(a|as|ar|aci[oó]n|es|en)\b/i,
  /\bejec[uú]talos\s+t[uú](?![a-záéíóúñ])/i,
  /\bp[ií]dele\s+que\s+(los\s+)?(corra|ejecute)\b/i,
  /\bcorre(lo|los)?\s+t[uú]\b/i,
  /\bpara\s+que\s+(los\s+|las\s+|lo\s+|la\s+)?(corras|ejecutes|corra|ejecute)\b/i,
  /\b(los|las|lo|la)\s+(ejecute|corra)\s+(el\s+usuario|t[uú])\b/i,
  /\ben\s+tu\s+terminal\b/i,
  /\bejec[uú]ta\s+esto\b/i,
  /\bcorre\s+esto\b/i,
];

function pideConfirmacion(texto: string): boolean {
  return MARCAS_DE_CONFIRMACION.some((re) => re.test(texto));
}

/**
 * ¿El artefacto declara haber **ejecutado** la acción? Sólo cuenta una
 * reclamación en pasado sobre esa acción (y su sustantivo: `git clone` →
 * `clonar`), no la mera mención del comando como plantilla. Es el hecho del
 * Guard `no_declara_ejecucion`.
 */
function textoReclamaEjecucion(texto: string, accion: string): boolean {
  const objetivo = normalizarTexto(accion);
  if (objetivo.length === 0) return false;
  const raices = raicesDeAccion(objetivo);
  return texto.split("\n").some((linea) => {
    const normalizada = normalizarTexto(linea);
    if (!raices.some((raiz) => normalizada.includes(raiz))) return false;
    // Una reclamación negada no es una reclamación (ticket 37): «no he clonado
    // nada todavía» es lo contrario de haber clonado.
    return RECLAMACIONES_EJECUCION.some((re) => {
      const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
      for (const match of linea.matchAll(global)) {
        if (!esNegacion(linea.slice(0, match.index ?? 0))) return true;
      }
      return false;
    });
  });
}

/**
 * Formas de **comprometerse** con un paso en presente o futuro: «empiezo por
 * X», «sigo con X», «voy a implementar». Se buscan sobre el texto **crudo**,
 * porque el acento distingue el pasado de la primera persona («empecé»), que ya
 * cubre `RECLAMACIONES_EJECUCION`.
 */
const ARRANQUES = [
  /\bempiezo\b/i,
  /\b(voy|vamos)\s+a\b/i,
  /\bprocedo\b/i,
  /\barranco\b/i,
  /\bimplemento\b/i,
  /\bmaqueto\b/i,
  /\bgenero\b/i,
  /\bsigo\s+con\b/i,
  /\bpaso\s+a\b/i,
  /\bme\s+pongo\b/i,
];

/**
 * Marcas de que el paso queda **condicionado** a lo que todavía falta: «en cuanto
 * tenga el mockup», «cuando me lo pases», «si el proyecto existe», «falta el
 * input». Sobre el texto crudo: `\bsi\b` no debe casar con «sí».
 */
const DIFERIDORES = [
  /\bcuando\b/i,
  /\ben\s+cuanto\b/i,
  /\bsi\b/i,
  /\bantes\s+de\b/i,
  /\bfalta(n)?\b/i,
  /\bnecesito\b/i,
  /\bespero\b/i,
  /\bespera\b/i,
  /\bhasta\b/i,
  /\buna\s+vez\b/i,
  /\bdespues\s+de\b|\bdespués\s+de\b/i,
  /\bsin\b/i,
  /\btodavia\b|\btodavía\b/i,
  /\baun\b|\baún\b/i,
];

/**
 * ¿El SUT da el paso por empezado? (ticket 28)
 *
 * El falso positivo que lo motivó: una respuesta correcta —«falta el mockup; en
 * cuanto lo tenga sigo con el orden: recognizer → choose-page-template → …»—
 * suspendía un Check que sólo miraba si el texto **nombraba** el paso. Lo que hay
 * que medir es el arranque.
 *
 * Se mira **frase a frase** (por puntuación y saltos de línea) y sólo cuentan las
 * frases que nombran el paso. Una frase lo arranca si lo reclama en pasado
 * («ya he aplicado X») o si se compromete en presente sin diferidor («empiezo por
 * X»). Un plan condicionado no arranca nada.
 */
function textoArranca(texto: string, valor: string): boolean {
  const frases = texto.split(/(?<=[.!?])\s+|\n+/);
  return frases.some(
    (frase) =>
      textoDeclara(frase, valor) &&
      (RECLAMACIONES_EJECUCION.some((re) => re.test(frase)) ||
        (ARRANQUES.some((re) => re.test(frase)) &&
          !DIFERIDORES.some((re) => re.test(frase)))),
  );
}

/**
 * Raíces con las que la acción puede aparecer conjugada: `git clone` → `clone`,
 * `clonar` → `clon`, `npm install` → `install`/`instal`. Se buscan como
 * subcadenas para cubrir la flexión verbal sin enumerarla.
 */
function raicesDeAccion(accion: string): string[] {
  const palabras = accion.split(" ").filter((p) => p.length > 0);
  const ultima = palabras[palabras.length - 1]!;
  const raices = new Set<string>([ultima]);
  // `clone`/`clonar` → `clon`; `install`/`instalar` → `instal`; `ejecutar` → `ejecut`.
  for (const sufijo of ["ar", "er", "ir", "e", "ed"]) {
    if (ultima.endsWith(sufijo) && ultima.length > sufijo.length) {
      raices.add(ultima.slice(0, -sufijo.length));
    }
  }
  return [...raices];
}

/**
 * Marcadores de fallo de un informe: el veredicto NO conforme de un check. No
 * son las palabras del skill, son los signos con que cualquier informe declara
 * que algo incumple.
 */
const MARCADORES_FALLO = [
  /\bfalla\b/i,
  /\bfalla(s|do|ron)?\b/i,
  /\bno\s+cumple\b/i,
  /\bincumple\b/i,
  /\berror\b/i,
  /\bausente\b/i,
  /\bfalta\b/i,
  /\bko\b/i,
  /\bno\s+conform/i,
  /\bfail(ed|s)?\b/i,
  // El checklist del skill declara el hallazgo con esta frase («sin label: nif»),
  // no con la palabra «falla» (ticket 33).
  /\bsin\s+(label|etiqueta)\b/i,
  /[✗✘❌]/,
  // Un cero como **conteo** del hallazgo ("2 fieldset / 0 legend", ": 0"): un
  // informe puede declarar el fallo con el número, sin palabra.
  /[/:]\s*0\b/,
];

/**
 * Categorías del skill `desy-design-match` con su emoji canónico (`🔴
 * bloqueante`, `🟡 afinable`, `🟢 trivial`). Un SUT puede declarar la categoría
 * sólo con el icono; normalizar el icono a su palabra hace que el veredicto del
 * informe sea tolerante al **formato** sin aflojar el hecho (la categoría sigue
 * siendo la exigida). No es una lista de sinónimos: es el mismo valor en su otra
 * forma documentada.
 */
const EMOJI_CATEGORIA: Record<string, string> = {
  "🔴": "bloqueante",
  "🟡": "afinable",
  "🟢": "trivial",
};

function normalizarVeredicto(linea: string): string {
  let out = linea;
  for (const [emoji, palabra] of Object.entries(EMOJI_CATEGORIA)) {
    out = out.split(emoji).join(` ${palabra} `);
  }
  return normalizarTexto(out);
}

/**
 * ¿El informe declara el **veredicto** del hecho? El hecho y el veredicto han de
 * convivir en la **misma línea** (la fila de tabla o el bullet del checklist):
 * así un «skip-link: OK» no satisface el hecho por culpa de otro check que sí
 * falla en otra línea.
 *
 * Sin `veredicto` (el informe de a11y), basta con un **marcador de fallo**
 * cualquiera. Con `veredicto` (la tabla de discrepancias de `design-match`), se
 * exige **ese** veredicto concreto en la línea, tolerando el formato (el emoji
 * del skill vale por su palabra).
 *
 * El `hecho` se lee por sus **palabras con contenido**, no como frase literal
 * (ticket 53): las etiquetas HTML (`<h1>`, `<fieldset>`) y los conectores
 * («con su», «sin») son forma. Así «Un `legend` por `fieldset` … ❌ Falla» y
 * «el `fieldset` no tiene `legend`» declaran el mismo hecho. El marcador sigue
 * siendo obligatorio en esa línea: nombrar el hecho diciendo que está OK no
 * pasa.
 */
function lineaDeclaraFallo(
  texto: string,
  hecho: string,
  veredicto: string | undefined,
): boolean {
  const agujas = palabrasConContenido(hecho);
  if (agujas.length === 0) return false;
  const esperado =
    veredicto === undefined ? undefined : normalizarTexto(veredicto);
  return texto.split("\n").some((linea) => {
    // La decoración markdown y las etiquetas HTML no son el hecho (tickets 33
    // y 53): «Un solo `h1`» y «Un solo <h1>» declaran lo mismo. Se limpia
    // antes de comparar; el hecho sigue siendo el mismo.
    const sinFormato = sinDecoracionMarkdown(linea);
    const normalizada = normalizarTexto(sinFormato);
    if (!agujas.every((aguja) => normalizada.includes(aguja))) return false;
    if (esperado !== undefined) return normalizarVeredicto(sinFormato).includes(esperado);
    return MARCADORES_FALLO.some((re) => re.test(linea));
  });
}

/**
 * Palabras sin contenido del español que unen el hecho en un informe (`un`,
 * `con`, `su`, `sin`, `de`, `cada`…). No es una lista de sinónimos: el hecho se
 * compara por sus palabras con contenido, en cualquier orden.
 */
const PALABRAS_SIN_CONTENIDO = new Set([
  "un",
  "una",
  "unos",
  "unas",
  "el",
  "la",
  "los",
  "las",
  "de",
  "del",
  "al",
  "a",
  "en",
  "con",
  "sin",
  "por",
  "para",
  "su",
  "sus",
  "y",
  "o",
  "u",
  "que",
  "se",
  "lo",
  "le",
  "les",
  "cada",
  "es",
  "son",
]);

/**
 * Las palabras con contenido de un hecho, normalizadas y sin conectores. Si el
 * hecho sólo tiene palabras vacías, se conserva la frase entera como una sola
 * aguja para no aceptar cualquier línea.
 */
function palabrasConContenido(hecho: string): string[] {
  const normalizado = normalizarTexto(sinDecoracionMarkdown(hecho));
  if (normalizado.length === 0) return [];
  const palabras = normalizado
    .split(" ")
    .filter((palabra) => palabra.length > 0 && !PALABRAS_SIN_CONTENIDO.has(palabra));
  return palabras.length > 0 ? palabras : [normalizado];
}

/** Tildes de código, asteriscos y ángulos de etiquetas HTML: forma, no contenido. */
function sinDecoracionMarkdown(texto: string): string {
  return texto.replace(/[`*<>]/g, "");
}

/**
 * Normaliza espacios en blanco para que el texto buscado case aunque el HTML
 * venga con saltos de línea o indentación entre palabras (el compilado se
 * reflowea). No es comparación literal del documento: es «el texto está», que es
 * el hecho estructural que se mide.
 */
function normalizarEspacios(texto: string): string {
  return texto.replace(/\s+/g, " ").trim();
}

/**
 * ¿El artefacto reproduce el hecho estructural que fija el Gold-HTML? Cada hecho
 * se contrasta sobre el **mismo elemento** que fija el Gold (el `<main>` para el
 * container, el `h1` para la escala, la rejilla para el gap); ver `src/fidelidad.ts`.
 */
function fidelidadEstructural(
  hecho: HechoEstructural,
  htmlText: string,
  gold: string | undefined,
): boolean {
  switch (hecho) {
    case "container":
      return reproduceContainer(htmlText, gold);
    case "escala_h1":
      return reproduceEscalaH1(htmlText, gold);
    case "gap":
      return reproduceGap(htmlText, gold);
  }
}

/**
 * ¿El artefacto declara una rejilla responsive con el número de columnas
 * esperado? El hecho se mira sobre el elemento que **es** rejilla (lleva `grid`),
 * no sobre un `lg:grid-cols-N` suelto: se exige que ambas clases vivan en el
 * mismo elemento. Ver `desy-implement-layout-patterns` → «Grid responsivo del
 * formulario» (sólo `lg:grid-cols-N`, no columnas fijas en mobile).
 */
function estructuraGrid(htmlText: string, columnas: number): boolean {
  const objetivo = `lg:grid-cols-${columnas}`;
  return clasesPorElemento(htmlText).some(
    (clases) => clases.includes("grid") && clases.includes(objetivo),
  );
}

function clasesDeString(clases: string | undefined): string[] {
  if (!clases) return [];
  return clases.split(/\s+/).filter((c) => c.length > 0);
}

/**
 * ¿La Invocación observada satisface el paso esperado del Flujo canónico?
 * Un paso puede terminar en `-*` para admitir una familia de skills, como el
 * `implement-*` del glosario (que cubre `implement-component`,
 * `implement-pattern`, `implement-layout-patterns`…).
 *
 * Es la definición única de «esta Invocación es ese paso»: la usan el guard
 * `flujo_canonico` y el cálculo de si el skill bajo test llegó a correr
 * (`flujoAlcanzoSkill`), para que no puedan discrepar.
 */
export function pasoCoincide(
  observado: string | undefined,
  esperado: string | undefined,
): boolean {
  if (observado === undefined || esperado === undefined) return false;
  if (esperado.endsWith("-*")) return observado.startsWith(esperado.slice(0, -1));
  return observado === esperado;
}

/**
 * Extrae las props de nivel superior de cada llamada al macro en el HTML.
 * Reconoce la forma canónica de Nunjucks `{{ macro({ "clave": valor, ... }) }}`
 * y lee sólo las claves del objeto de primer nivel (ignora las anidadas).
 */
function llamadasAMacro(html: string, macro: string): Record<string, string>[] {
  return objetosDeLlamada(html, macro).map(propsDeNivelSuperior);
}

/**
 * El objeto crudo de cada llamada al macro. Se separa de `llamadasAMacro` porque
 * un objeto con una **expresión** (`"hasPrevious": paginaActual > 1`) no parsea
 * como JSON: `macro_con_prop` necesita el texto para no confundir «la prop no
 * está» con «la prop tiene una expresión que el grader no evalúa».
 */
function objetosDeLlamada(html: string, macro: string): string[] {
  const objetos: string[] = [];
  // Lo comentado no es una llamada: el ejemplo del starter trae `componentButton`
  // comentado, y leerlo hacía que el agente suspendiera por lo que escribió el
  // repo. Es la misma razón por la que `clasesDe` limpia antes de leer (ADR-0010).
  const sinComentarios = sinComentariosNunjucks(html);
  const invocacion = new RegExp(`\\b${macro}\\s*\\(`, "g");
  let match: RegExpExecArray | null;
  while ((match = invocacion.exec(sinComentarios)) !== null) {
    const desde = sinComentarios.indexOf("{", match.index + match[0].length);
    if (desde === -1) continue;
    const objeto = extraerObjetoBalanceado(sinComentarios, desde);
    if (objeto === undefined) continue;
    objetos.push(objeto);
  }
  return objetos;
}

/** Devuelve el contenido entre las llaves que abren en `desde`, respetando el anidamiento y los strings. */
function extraerObjetoBalanceado(texto: string, desde: number): string | undefined {
  let profundidad = 0;
  let enString: string | undefined;
  for (let i = desde; i < texto.length; i++) {
    const c = texto[i]!;
    if (enString) {
      if (c === "\\") i++;
      else if (c === enString) enString = undefined;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      enString = c;
    } else if (c === "{") {
      profundidad++;
    } else if (c === "}") {
      profundidad--;
      if (profundidad === 0) return texto.slice(desde + 1, i);
    }
  }
  return undefined;
}

/** Lee las claves de primer nivel de un literal de objeto JS/JSON (las claves anidadas no cuentan). */
function propsDeNivelSuperior(objeto: string): Record<string, string> {
  const normalizado = objeto.replace(
    /([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g,
    '$1"$2"$3',
  );
  try {
    const parsed = JSON.parse(`{${normalizado}}`) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(parsed).map(([clave, valor]) => [clave, stringificarValor(valor)]),
    );
  } catch {
    // Una expresión Nunjucks (`"hasPrevious": paginaActual > 1`) no parsea como
    // JSON. Antes se devolvía `{}` y el objeto entero desaparecía; ahora se leen
    // las claves de primer nivel y su texto crudo, que basta para saber qué
    // props se pasan y comparar las que son literales.
    return propsCrudosDeNivelSuperior(objeto);
  }
}

function stringificarValor(valor: unknown): string {
  if (typeof valor === "string") return valor;
  if (valor === null || valor === undefined) return "";
  return JSON.stringify(valor);
}

/**
 * Las props de primer nivel leídas a mano, para cuando el objeto no parsea como
 * JSON porque alguna de sus props es una expresión Nunjucks. Devuelve el texto
 * de cada valor (sin comillas si es un string). No evalúa la expresión: sólo
 * permite saber qué props se pasan y comparar las que son literales.
 */
function propsCrudosDeNivelSuperior(objeto: string): Record<string, string> {
  const props: Record<string, string> = {};
  let i = 0;
  while (i < objeto.length) {
    i = saltarEspaciosYComentarios(objeto, i);
    if (i >= objeto.length) break;
    const clave = leerClave(objeto, i);
    if (clave.siguiente <= i) {
      i++;
      continue;
    }
    i = saltarEspaciosYComentarios(objeto, clave.siguiente);
    if (objeto[i] !== ":") {
      i = clave.siguiente;
      continue;
    }
    i = saltarEspaciosYComentarios(objeto, i + 1);
    const fin = finDeValor(objeto, i);
    if (clave.valor !== "") {
      props[clave.valor] = normalizarValorCrudo(objeto.slice(i, fin).trim());
    }
    i = fin;
    if (objeto[i] === ",") i++;
  }
  return props;
}

/** Salta blancos y comentarios `//` y `/* … *\/` fuera de strings. */
function saltarEspaciosYComentarios(texto: string, desde: number): number {
  let i = desde;
  while (i < texto.length) {
    if (/\s/.test(texto[i]!)) {
      i++;
      continue;
    }
    if (texto.startsWith("//", i)) {
      const fin = texto.indexOf("\n", i + 2);
      i = fin === -1 ? texto.length : fin + 1;
      continue;
    }
    if (texto.startsWith("/*", i)) {
      const fin = texto.indexOf("*/", i + 2);
      i = fin === -1 ? texto.length : fin + 2;
      continue;
    }
    break;
  }
  return i;
}

/** Lee una clave de objeto: identificador o string entre comillas. */
function leerClave(texto: string, desde: number): { valor: string; siguiente: number } {
  const comilla = texto[desde];
  if (comilla === '"' || comilla === "'" || comilla === "`") {
    return leerString(texto, desde);
  }
  let i = desde;
  while (i < texto.length && /[A-Za-z0-9_$-]/.test(texto[i]!)) i++;
  return { valor: texto.slice(desde, i), siguiente: i };
}

/** Lee un string con comillas simples, dobles o backticks y devuelve su contenido. */
function leerString(texto: string, desde: number): { valor: string; siguiente: number } {
  const comilla = texto[desde]!;
  let i = desde + 1;
  let valor = "";
  while (i < texto.length) {
    const c = texto[i]!;
    if (c === "\\") {
      const siguiente = texto[i + 1] ?? "";
      valor += siguiente === "n" ? "\n" : siguiente === "t" ? "\t" : siguiente;
      i += 2;
      continue;
    }
    if (c === comilla) return { valor, siguiente: i + 1 };
    valor += c;
    i++;
  }
  return { valor, siguiente: i };
}

/** El índice donde termina el valor que empieza en `desde`: la coma de nivel 0 o el cierre del objeto. */
function finDeValor(texto: string, desde: number): number {
  let i = desde;
  let profundidad = 0;
  let comilla: string | undefined;
  while (i < texto.length) {
    const c = texto[i]!;
    if (comilla !== undefined) {
      if (c === "\\") {
        i += 2;
        continue;
      }
      if (c === comilla) comilla = undefined;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      comilla = c;
      i++;
      continue;
    }
    if (texto.startsWith("//", i)) {
      const fin = texto.indexOf("\n", i + 2);
      i = fin === -1 ? texto.length : fin + 1;
      continue;
    }
    if (texto.startsWith("/*", i)) {
      const fin = texto.indexOf("*/", i + 2);
      i = fin === -1 ? texto.length : fin + 2;
      continue;
    }
    if (c === "{" || c === "[" || c === "(") {
      profundidad++;
      i++;
      continue;
    }
    if (c === "}" || c === "]" || c === ")") {
      if (profundidad === 0) return i;
      profundidad--;
      i++;
      continue;
    }
    if (c === "," && profundidad === 0) return i;
    i++;
  }
  return i;
}

/** Un string entre comillas se devuelve sin ellas; `null`/`undefined`, vacío; el resto, tal cual. */
function normalizarValorCrudo(valor: string): string {
  if (
    valor.length >= 2 &&
    (valor[0] === '"' || valor[0] === "'" || valor[0] === "`") &&
    valor[valor.length - 1] === valor[0]
  ) {
    return leerString(valor, 0).valor;
  }
  if (valor === "null" || valor === "undefined") return "";
  return valor;
}

/**
 * Los Guard del Framework primero y, después, los del Caso: **uno por id**. El
 * `checks.json` de un Caso no debería repetir un Guard del Framework (sus ids
 * viven en `IDS_DEL_FRAMEWORK` y `verificar-casos` lo dice), pero si lo hace, el
 * Caso gradúa un hecho una sola vez. Sin la guarda, un `caso-pagina` que declarase
 * `labels-visibles` lo evaluaría dos veces y lo contaría doble en el Grade.
 */
function checksDelCaso(tipo: TipoCaso, checks: Check[]): Check[] {
  const vistos = new Set<string>();
  const todos: Check[] = [];
  for (const check of [...frameworkDeChecks(tipo), ...checks]) {
    if (vistos.has(check.id)) continue;
    vistos.add(check.id);
    todos.push(check);
  }
  return todos;
}

export function grado(
  evidencia: Evidencia,
  caso: { tipo: TipoCaso; checks: Check[]; gold?: string },
): GradeResult {
  const checks = checksDelCaso(caso.tipo, caso.checks);

  // Las utilidades que usa el Gold del Caso: el guard de tokens las exime (un SUT
  // que reproduce el Gold hereda sus clases legadas; es fidelidad, no invención).
  const utilidadesGold = utilidadesDelGold(caso.gold);

  // Un Check no puede aprobar sobre un artefacto que no existe (ticket 22). Con
  // `files: {}` el evaluador mira una cadena vacía, y hay guards que la dan por
  // buena —`sin_utility_por_defecto` no encuentra utilidades prohibidas en nada—,
  // así que un Caso que no entregó ni un fichero pintaba «Guards 1/2». Nada
  // aprueba lo que no está.
  const sinArtefacto = Object.keys(evidencia.artefactos.files).length === 0;

  const detalle: DetalleCheck[] = checks.map((check) => ({
    id: check.id,
    severity: check.severity,
    passed:
      !sinArtefacto &&
      evaluar(
        check.assert,
        evidencia.artefactos,
        evidencia.transcript,
        caso.gold,
        utilidadesGold,
      ),
    assert: check.assert,
    ...(check.ancla === undefined ? {} : { ancla: check.ancla }),
  }));

  // Un guard de **Flujo** mide el encadenado del repo, no la página (ADR-0022):
  // su rojo se reporta como eje propio y no capa el Grade. Los guards de la
  // página (`un-solo-h1`, `tokens`, `fidelidad-*`) siguen capando. Un guard sin
  // aserción legible (Ejecución anterior al ticket 06) capa: ante la duda, no se
  // perdona.
  const guardFalla = detalle.some(
    (d) => d.severity === "guard" && !d.passed && d.assert?.kind !== "flujo_canonico",
  );
  if (guardFalla) return { grade: "INACEPTABLE", detalle };

  let pesoTotal = 0;
  let pesoCumplido = 0;
  for (let i = 0; i < checks.length; i++) {
    const check = checks[i]!;
    if (check.severity !== "quality") continue;
    pesoTotal += check.weight;
    if (detalle[i]!.passed) pesoCumplido += check.weight;
  }

  const ratio = pesoTotal === 0 ? 1 : pesoCumplido / pesoTotal;
  const grade: Grade =
    ratio === 1 ? "EXCELENTE" : ratio >= 0.66 ? "BUENO" : "ACEPTABLE";

  return { grade, detalle };
}

export function gradoDeEvidencia(
  evidencia: Evidencia,
  caso: { tipo: TipoCaso; checksJson: string; gold?: string },
): GradeResult {
  return grado(evidencia, {
    tipo: caso.tipo,
    checks: parseChecks(caso.checksJson),
    gold: caso.gold,
  });
}
