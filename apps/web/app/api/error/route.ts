// Recibe los errores que ven las personas en pantalla (sistema/169) y los anota para la página de estado.
// Abierto (también lo usan las webs de clientes), así que se cuida: solo del mismo sitio, textos cortos y con freno
// para que nadie pueda llenar el registro ni gastar escrituras.
import { anotarError } from "@anonymo/pipeline";

export const runtime = "nodejs";

let ventana = 0, enVentana = 0;
const recientes = new Map<string, number>();

export async function POST(req: Request) {
  const origen = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origen && host && new URL(origen).host !== host) return new Response(null, { status: 403 });
  let c: { donde?: unknown; que?: unknown } = {};
  try { c = JSON.parse((await req.text()).slice(0, 2000)) as typeof c; } catch { return new Response(null, { status: 400 }); }
  const donde = typeof c.donde === "string" ? c.donde.slice(0, 120) : "";
  const que = typeof c.que === "string" ? c.que.slice(0, 300) : "";
  if (!donde || !que) return new Response(null, { status: 400 });
  // Freno: máximo 10 por hora en esta instancia, y el mismo error una sola vez cada 10 minutos.
  const ahora = Date.now();
  if (ahora - ventana > 3_600_000) { ventana = ahora; enVentana = 0; }
  const clave = `${donde}|${que}`;
  if (enVentana >= 10 || ahora - (recientes.get(clave) ?? 0) < 600_000) return new Response(null, { status: 204 });
  enVentana++;
  recientes.set(clave, ahora);
  if (recientes.size > 200) recientes.clear();
  await anotarError(`pantalla: ${donde}`, que);
  return new Response(null, { status: 204 });
}
