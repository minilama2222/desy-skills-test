import { authDelUsuario, clavesDeProveedores } from "./runner.js";

/**
 * Cliente de chat para los jueces ayudantes (tickets 08 y 09).
 *
 * La interfaz es la misma para el juez de texto y el de visión: el llamador
 * pasa el modelo, el prompt de sistema, el prompt de usuario y, si los hay, las
 * imágenes etiquetadas. El cliente real habla con DeepInfra por su API
 * compatible con OpenAI; los tests inyectan un `ClienteDeChat` doble y nunca
 * tocan la red.
 */

export interface ImagenParaElJuez {
  /** Etiqueta visible para el modelo, p. ej. "A (Gold)" o "B (generada)". */
  etiqueta: string;
  /** Imagen como data URL (`data:image/png;base64,...`). */
  dataUrl: string;
}

export interface PeticionDeChat {
  modelo: string;
  sistema: string;
  usuario: string;
  imagenes?: ImagenParaElJuez[];
}

export type ClienteDeChat = (peticion: PeticionDeChat) => Promise<string>;

export const ENDPOINT_DEEPINFRA =
  "https://api.deepinfra.com/v1/openai/chat/completions";

/**
 * La clave de DeepInfra: primero la variable de entorno y, si no está, la que
 * el usuario tenga conectada en su `auth.json` (`opencode auth login`).
 */
function claveDeepInfra(): string | undefined {
  const entorno = process.env.DEEPINFRA_API_KEY;
  if (entorno !== undefined && entorno.length > 0) return entorno;
  const clave = clavesDeProveedores(authDelUsuario())["DEEPINFRA_API_KEY"];
  return clave !== undefined && clave.length > 0 ? clave : undefined;
}

/**
 * Cliente real contra el endpoint OpenAI-compatible de DeepInfra.
 *
 * La clave se resuelve al llamar al cliente, no al construirlo: el CLI puede
 * crear el cliente antes de validar el Caso y un Caso no admitido no debe
 * fallar por falta de clave. Sin clave lanza un error que dice cómo conseguirla.
 */
export function crearClienteDeepInfra(opciones: {
  clave?: string;
  fetchImpl?: typeof fetch;
  endpoint?: string;
} = {}): ClienteDeChat {
  const fetchImpl = opciones.fetchImpl ?? fetch;
  const endpoint = opciones.endpoint ?? ENDPOINT_DEEPINFRA;

  return async (peticion: PeticionDeChat): Promise<string> => {
    const clave = opciones.clave ?? claveDeepInfra();
    if (clave === undefined || clave.length === 0) {
      throw new Error(
        "No hay clave de DeepInfra para el juez: exporta DEEPINFRA_API_KEY o " +
          "conecta la cuenta con `opencode auth login`.",
      );
    }

    const partesUsuario: unknown[] = [{ type: "text", text: peticion.usuario }];
    for (const imagen of peticion.imagenes ?? []) {
      partesUsuario.push({ type: "text", text: imagen.etiqueta });
      partesUsuario.push({
        type: "image_url",
        image_url: { url: imagen.dataUrl },
      });
    }

    const cuerpo = {
      model: peticion.modelo,
      messages: [
        { role: "system", content: peticion.sistema },
        { role: "user", content: partesUsuario },
      ],
      temperature: 0,
    };

    let res: Response;
    try {
      res = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${clave}`,
        },
        body: JSON.stringify(cuerpo),
      });
    } catch (error) {
      throw new Error(
        `No se pudo llamar a DeepInfra: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const texto = await res.text();
    if (!res.ok) {
      const extracto = texto.replace(/\s+/g, " ").trim().slice(0, 300);
      throw new Error(
        `DeepInfra respondió ${res.status}${res.statusText ? ` ${res.statusText}` : ""} ` +
          `al juez: ${extracto.length > 0 ? extracto : "(sin cuerpo)"}`,
      );
    }

    let json: unknown;
    try {
      json = JSON.parse(texto) as unknown;
    } catch {
      const extracto = texto.replace(/\s+/g, " ").trim().slice(0, 300);
      throw new Error(
        `DeepInfra devolvió una respuesta que no es JSON: ${extracto.length > 0 ? extracto : "(sin cuerpo)"}`,
      );
    }

    const contenido = extraerContenido(json);
    if (contenido === undefined) {
      throw new Error(
        "DeepInfra devolvió una respuesta sin contenido en choices[0].message.content.",
      );
    }
    return contenido;
  };
}

function extraerContenido(json: unknown): string | undefined {
  if (typeof json !== "object" || json === null) return undefined;
  const choices = (json as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return undefined;
  const primera = choices[0];
  if (typeof primera !== "object" || primera === null) return undefined;
  const message = (primera as { message?: unknown }).message;
  if (typeof message !== "object" || message === null) return undefined;
  const content = (message as { content?: unknown }).content;
  if (typeof content === "string") {
    return content.trim().length > 0 ? content : undefined;
  }
  if (Array.isArray(content)) {
    const textos: string[] = [];
    for (const parte of content) {
      if (typeof parte === "string") {
        textos.push(parte);
      } else if (typeof parte === "object" && parte !== null) {
        const texto = (parte as { text?: unknown }).text;
        if (typeof texto === "string") textos.push(texto);
      }
    }
    const unido = textos.join("");
    return unido.trim().length > 0 ? unido : undefined;
  }
  return undefined;
}
