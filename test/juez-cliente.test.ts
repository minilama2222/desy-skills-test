import { afterEach, describe, expect, it } from "vitest";
import {
  crearClienteDeepInfra,
  ENDPOINT_DEEPINFRA,
  type ClienteDeChat,
} from "../src/juez-cliente.js";

/**
 * Cliente DeepInfra del juez ayudante (ticket 08): se prueba con un `fetch`
 * doble inyectado. Ninguna llamada sale a la red.
 */

interface Llamada {
  url: string;
  init: RequestInit | undefined;
}

function fetchQueResponde(
  cuerpo: unknown,
  opciones: { ok?: boolean; status?: number; texto?: string } = {},
): { fetchImpl: typeof fetch; llamadas: Llamada[] } {
  const llamadas: Llamada[] = [];
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(url), init });
    const ok = opciones.ok ?? true;
    const status = opciones.status ?? (ok ? 200 : 500);
    return {
      ok,
      status,
      json: async () => cuerpo,
      text: async () => opciones.texto ?? JSON.stringify(cuerpo),
    } as Response;
  }) as typeof fetch;
  return { fetchImpl, llamadas };
}

const respuestaConTexto = (content: unknown) => ({
  choices: [{ message: { content } }],
});

describe("crearClienteDeepInfra", () => {
  const entornoOriginal = {
    clave: process.env.DEEPINFRA_API_KEY,
    auth: process.env.OPENCODE_AUTH_JSON,
  };

  afterEach(() => {
    if (entornoOriginal.clave === undefined) delete process.env.DEEPINFRA_API_KEY;
    else process.env.DEEPINFRA_API_KEY = entornoOriginal.clave;
    if (entornoOriginal.auth === undefined) delete process.env.OPENCODE_AUTH_JSON;
    else process.env.OPENCODE_AUTH_JSON = entornoOriginal.auth;
  });

  it("sin clave lanza un error legible que dice cómo conseguirla, sin llamar a fetch", async () => {
    delete process.env.DEEPINFRA_API_KEY;
    process.env.OPENCODE_AUTH_JSON = "/ruta/que/no/existe/auth.json";
    let llamada = false;
    const fetchImpl = (async () => {
      llamada = true;
      throw new Error("no debería llamarse");
    }) as typeof fetch;

    const cliente: ClienteDeChat = crearClienteDeepInfra({ fetchImpl });
    await expect(
      cliente({ modelo: "m", sistema: "s", usuario: "u" }),
    ).rejects.toThrow(/DEEPINFRA_API_KEY/);
    await expect(
      cliente({ modelo: "m", sistema: "s", usuario: "u" }),
    ).rejects.toThrow(/opencode auth login/);
    expect(llamada).toBe(false);
  });

  it("envía el chat de texto al endpoint OpenAI-compatible con Bearer y devuelve el contenido", async () => {
    const { fetchImpl, llamadas } = fetchQueResponde(respuestaConTexto("hola del juez"));
    const cliente = crearClienteDeepInfra({ clave: "clave-de-prueba", fetchImpl });

    const texto = await cliente({
      modelo: "Qwen/Qwen3-235B-A22B-Instruct-2507",
      sistema: "eres un juez",
      usuario: "mira esto",
    });

    expect(texto).toBe("hola del juez");
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.url).toBe(ENDPOINT_DEEPINFRA);
    const headers = llamadas[0]!.init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer clave-de-prueba");
    const cuerpo = JSON.parse(String(llamadas[0]!.init?.body)) as {
      model: string;
      messages: { role: string; content: unknown }[];
    };
    expect(cuerpo.model).toBe("Qwen/Qwen3-235B-A22B-Instruct-2507");
    expect(cuerpo.messages).toEqual([
      { role: "system", content: "eres un juez" },
      { role: "user", content: "mira esto" },
    ]);
  });

  it("manda las imágenes como partes image_url con su etiqueta y respeta el endpoint inyectado", async () => {
    const { fetchImpl, llamadas } = fetchQueResponde(respuestaConTexto("veo dos imágenes"));
    const cliente = crearClienteDeepInfra({
      clave: "k",
      fetchImpl,
      endpoint: "https://ejemplo.test/chat",
    });

    await cliente({
      modelo: "modelo-vision",
      sistema: "s",
      usuario: "compara",
      imagenes: [
        { etiqueta: "A (Gold)", dataUrl: "data:image/png;base64,AAAA" },
        { etiqueta: "B (generada)", dataUrl: "data:image/png;base64,BBBB" },
      ],
    });

    expect(llamadas[0]!.url).toBe("https://ejemplo.test/chat");
    const cuerpo = JSON.parse(String(llamadas[0]!.init?.body)) as {
      messages: { role: string; content: unknown }[];
    };
    const usuario = cuerpo.messages[1]!.content as {
      type: string;
      text?: string;
      image_url?: { url: string };
    }[];
    expect(Array.isArray(usuario)).toBe(true);
    expect(usuario[0]).toEqual({ type: "text", text: "compara" });
    expect(usuario.some((p) => p.type === "text" && p.text?.includes("A (Gold)"))).toBe(true);
    expect(usuario).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAAA" },
    });
    expect(usuario).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,BBBB" },
    });
  });

  it("acepta contenido en lista de partes y une los textos", async () => {
    const { fetchImpl } = fetchQueResponde(
      respuestaConTexto([
        { type: "text", text: "parte uno " },
        { type: "text", text: "parte dos" },
      ]),
    );
    const cliente = crearClienteDeepInfra({ clave: "k", fetchImpl });
    await expect(cliente({ modelo: "m", sistema: "s", usuario: "u" })).resolves.toBe(
      "parte uno parte dos",
    );
  });

  it("si la API responde con error lanza un error legible con status y extracto del cuerpo", async () => {
    const { fetchImpl } = fetchQueResponde(
      { error: "modelo caído" },
      { ok: false, status: 503, texto: "servicio temporalmente no disponible" },
    );
    const cliente = crearClienteDeepInfra({ clave: "k", fetchImpl });
    await expect(
      cliente({ modelo: "m", sistema: "s", usuario: "u" }),
    ).rejects.toThrow(/503/);
    await expect(
      cliente({ modelo: "m", sistema: "s", usuario: "u" }),
    ).rejects.toThrow(/servicio temporalmente no disponible/);
  });

  it("si la respuesta no trae contenido lanza un error legible", async () => {
    const { fetchImpl } = fetchQueResponde({ choices: [] });
    const cliente = crearClienteDeepInfra({ clave: "k", fetchImpl });
    await expect(
      cliente({ modelo: "m", sistema: "s", usuario: "u" }),
    ).rejects.toThrow(/sin contenido/);
  });

  it("usa DEEPINFRA_API_KEY del entorno si no se pasa clave explícita", async () => {
    process.env.DEEPINFRA_API_KEY = "clave-del-entorno";
    const { fetchImpl, llamadas } = fetchQueResponde(respuestaConTexto("ok"));
    const cliente = crearClienteDeepInfra({ fetchImpl });
    await cliente({ modelo: "m", sistema: "s", usuario: "u" });
    const headers = llamadas[0]!.init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer clave-del-entorno");
  });
});
