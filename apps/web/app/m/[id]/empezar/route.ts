// «La armo yo» (sistema/243): el negocio toca ese botón en su muestra y empieza su web por su cuenta. Se crea su proyecto con
// la web en borrador y se le manda a su guía. Su muestra es el permiso: solo la tiene quien la recibió de Jay o de Luna.
// Nada sale en vivo aquí: su web se publica cuando paga su primer mes.
import { anotarError, buscarPorMuestra, idMuestraValido, leerProspectos } from "@anonymo/pipeline";
import { portalActivo, quienEsta } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { baseUrl } from "@/lib/base";
import { BOT, frenar } from "@/lib/freno";
import { empezarSola } from "@/lib/venta";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!portalActivo() || !idMuestraValido(id)) return resp({ error: "No encontrado." }, 404);
  const quien = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (BOT.test(req.headers.get("user-agent") ?? "") || frenar(`empezar:${id}`, 4) || frenar(`empezar-ip:${quien}`, 8)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  try {
    const l = await leerProspectos();
    // Con el autoservicio apagado (sistema/255) nadie arma su web solo: primero conversa con el equipo.
    if (!l.autoservicio) return resp({ error: "Escríbenos por WhatsApp y la armamos contigo." }, 403);
    const p = buscarPorMuestra(l.prospectos, id);
    if (!p || p.estado === "descartado") return resp({ error: "Esta muestra ya no está disponible." }, 404);
    // Jay o Luna con sesión no crean webs de clientes por aquí, salvo en un negocio de prueba (ahí hacen de cliente).
    if (!p.prueba && (await quienEsta().catch(() => undefined))) return resp({ error: "Con tu sesión del estudio esto solo se prueba en un negocio de prueba." }, 403);
    const r = await empezarSola(p.id, await baseUrl());
    if ("motivo" in r) {
      return resp({ error: r.motivo === "publicada" ? `Tu web ya está en línea. Entra desde el enlace de tu panel; si lo perdiste, pídelo en ${(await baseUrl()).replace(/^https?:\/\//, "")}/mi-panel` : "Ya estamos armando tu web. Te escribimos apenas esté lista." }, 409);
    }
    if (r.nueva) await avisarCelulares({ titulo: `${r.nombre} empezó a armar su web`, texto: "Eligió hacerla por su cuenta. Mira cómo va en Hoy → Cuidar.", url: "/estudio/clientes/hoy?paso=cuidar" }).catch(() => undefined);
    return resp({ panel: r.panel });
  } catch (e) {
    await anotarError("Empezar su web", (e as Error).message);
    return resp({ error: "No se pudo empezar. Vuelve a intentarlo en un momento." }, 500);
  }
}
