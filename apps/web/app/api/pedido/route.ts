// El formulario de la portada (web/179): manda lo mismo que /contacto, sin salir de la página.
// Solo del mismo sitio; la validación, el freno por IP y el aviso son los de enviarPedido.
import { enviarPedido } from "@/app/contacto/acciones";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const origen = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origen && host && new URL(origen).host !== host) return new Response(null, { status: 403 });
  let f: FormData;
  try { f = await req.formData(); } catch { return Response.json({ ok: false, mensaje: "No pudimos leer el formulario." }, { status: 400 }); }
  const r = await enviarPedido(null, f);
  return Response.json({ ok: r.ok, mensaje: r.mensaje });
}
