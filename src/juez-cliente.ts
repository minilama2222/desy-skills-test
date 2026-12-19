import { authDelUsuario, clavesDeProveedores } from "./runner.js";

/**
 * Cliente de chat compartido por los jueces ayudantes (tickets 08 y 09).
 * Habla con el endpoint OpenAI-compatible de DeepInfra y devuelve el texto de la
 * respuesta. El modelo y el prompt los decide cada juez; aquí sólo vive el
 * transporte, la clave y la extracción del contenido.
 */

export interface ImagenParaElJuez {
  /** Etiqueta visible para el modelo (`A (Gold)`, `B (generada)`). */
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

type ParteDeContenido =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

interface MensajeDeChat {
  role: "system" | "user";
  content: string | ParteDeContenido[];
}

/** La clave del juez: opción explícita, entorno o `auth.json` del usuario. */
function resolverClave(clave?: string): string {
  if (clave !== undefined && clave.length > 0) return clave;
  const delEntorno = process.env.DEEPINFRA_API_KEY;
  if (delEntorno !== undefined && delEntorno.length > 0) return delEntorno;
  const delAuth = clavesDeProveedores(authDelUsuario())["DEEPINFRA_API_KEY"];
  if (delAuth !== undefined && delAuth.length > 0) return delAuth;
  throw new Error(
    "No hay clave de DeepInfra para el juez: define DEEPINFRA_API_KEY en el " +
      "entorno o conecta el proveedor con `opencode auth login`.",
  );
}

/** Texto de `choices[0].message.content`, que puede ser string o lista de partes. */
function extraerTexto(cuerpo: unknown): string {
  const choices = (cuerpo as { choices?: unknown } | null)?.choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new Error("DeepInfra respondió sin contenido en choices[0].message.content.");
  }
  const message = (choices[0] as { message?: { content?: unknown } } | undefined)?.message;
  const content = message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    const texto = content
      .map((parte) => {
        if (typeof parte === "string") return parte;
        if (typeof parte === "object" && parte !== null && "text" in parte) {
          const valor = (parte as { text?: unknown }).text;
          return typeof valor === "string" ? valor : "";
        }
        return "";
      })
      .join("");
    if (texto.length > 0) return texto;
  }
  throw new Error("DeepInfra respondió sin contenido en choices[0].message.content.");
}

export function crearClienteDeepInfra(opciones: {
  clave?: string;
  fetchImpl?: typeof fetch;
  endpoint?: string;
} = {}): ClienteDeChat {
  const endpoint = opciones.endpoint ?? ENDPOINT_DEEPINFRA;
  const fetchImpl = opciones.fetchImpl ?? fetch;
  return async (peticion) => {
    const clave = resolverClave(opciones.clave);
    const mensajes: MensajeDeChat[] = [
      { role: "system", content: peticion.sistema },
    ];
    if (peticion.imagenes !== undefined && peticion.imagenes.length > 0) {
      const partes: ParteDeContenido[] = [{ type: "text", text: peticion.usuario }];
      for (const imagen of peticion.imagenes) {
        partes.push({ type: "text", text: imagen.etiqueta });
        partes.push({ type: "image_url", image_url: { url: imagen.dataUrl } });
      }
      mensajes.push({ role: "user", content: partes });
    } else {
      mensajes.push({ role: "user", content: peticion.usuario });
    }

    let respuesta: Response;
    try {
      respuesta = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${clave}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: peticion.modelo,
          messages: mensajes,
          temperature: 0,
        }),
      });
    } catch (error) {
      const motivo = error instanceof Error ? error.message : String(error);
      throw new Error(`No se pudo contactar con DeepInfra: ${motivo}`);
    }

    if (!respuesta.ok) {
      let cuerpo = "";
      try {
        cuerpo = await respuesta.text();
      } catch {
        cuerpo = "";
      }
      const extracto = cuerpo.replace(/\s+/g, " ").trim().slice(0, 300);
      throw new Error(
        `DeepInfra respondió con error ${respuesta.status}` +
          (extracto.length === 0 ? "." : `: ${extracto}`),
      );
    }

    let cuerpo: unknown;
    try {
      cuerpo = await respuesta.json();
    } catch (error) {
      const motivo = error instanceof Error ? error.message : String(error);
      throw new Error(`DeepInfra devolvió una respuesta que no es JSON: ${motivo}`);
    }
    return extraerTexto(cuerpo);
  };
}
