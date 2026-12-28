// «Perdí el enlace de mi panel» (sistema/248). El negocio pone el WhatsApp de su negocio; si coincide con una web, queda
// anotado y a Jay y a Luna les llega el aviso para mandárselo a mano. Aquí nunca se muestra ni se manda el enlace, y la
// respuesta es la misma haya o no coincidencia: no sirve para averiguar quién es cliente.
import { anotarError, cambiarProspectos, porTelefono } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { BOT, frenar } from "@/lib/freno";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!portalActivo()) return resp({ error: "No disponible." }, 404);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (BOT.test(req.headers.get("user-agent") ?? "") || frenar(`mi-panel:${ip}`, 3) || frenar("mi-panel", 30)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  let telefono = "";
  try { const t = await req.text(); if (t.length > 300) return resp({ error: "Pedido no válido." }, 400); telefono = String((JSON.parse(t) as { telefono?: unknown }).telefono ?? ""); } catch { return resp({ error: "Pedido no válido." }, 400); }
  if (telefono.replace(/\D/g, "").length < 9) return resp({ error: "Pon el WhatsApp de tu negocio, con todos sus números." }, 400);
  try {
    const ahora = new Date().toISOString();
    const { valor } = await cambiarProspectos((l) => {
      const suyos = porTelefono(l, telefono);
      // Uno que ya lo pidió hoy no vuelve a sonar.
      const nuevos = suyos.filter((p) => !p.pideEnlace);
      for (const p of nuevos) { p.pideEnlace = ahora; (p.historial ??= []).push({ cuando: ahora, que: "Pidió que le reenvíen el enlace de su panel", por: "cliente" }); }
      return nuevos.map((p) => p.alias ?? p.nombre);
    });
    for (const nombre of valor ?? []) await avisarCelulares({ titulo: `${nombre} pide el enlace de su panel`, texto: "El mensaje está armado en Hoy → Cuidar: mándaselo tú.", url: "/estudio/clientes/hoy?paso=cuidar" }).catch(() => undefined);
  } catch (e) { await anotarError("Pedir el enlace del panel", (e as Error).message); }
  return resp({ ok: true });
}
