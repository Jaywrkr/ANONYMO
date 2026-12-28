// Crea el negocio que llega por «Empieza tu web» y lo manda a su guía (sistema/248). Vale solo con el código vigente.
// Nada sale en línea aquí: su web se publica cuando paga su primer mes y Jay o Luna aprueban.
import { anotarError, cambiarProspectos, negocioPropio, propiosDeHoy } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { baseUrl } from "@/lib/base";
import { BOT, frenar } from "@/lib/freno";
import { empezarSola } from "@/lib/venta";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });
/** Más de esto en un día no es un negocio: es alguien llenando la lista. Jay o Luna lo ven y cambian el enlace. */
const TOPE_DIA = 25;

export async function POST(req: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  if (!portalActivo()) return resp({ error: "No disponible." }, 404);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (BOT.test(req.headers.get("user-agent") ?? "") || frenar(`empezar-solo:${ip}`, 2) || frenar("empezar-solo", 10)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  let c: Record<string, unknown>;
  try { const t = await req.text(); if (t.length > 600) return resp({ error: "Pedido no válido." }, 400); c = JSON.parse(t) as Record<string, unknown>; } catch { return resp({ error: "Pedido no válido." }, 400); }
  let pid = "", nombre = "";
  try {
    await cambiarProspectos((l) => {
      if (!l.empezar?.activo || l.empezar.codigo !== codigo) throw new Error("Este enlace ya no está disponible.");
      if (propiosDeHoy(l) >= TOPE_DIA) throw new Error("Hoy ya no podemos recibir más. Vuelve mañana o escríbenos.");
      const nuevo = negocioPropio({ nombre: String(c.nombre ?? ""), rubro: String(c.rubro ?? ""), telefono: String(c.telefono ?? ""), ciudad: String(c.ciudad ?? "") });
      l.prospectos[nuevo.id] = nuevo; pid = nuevo.id; nombre = nuevo.nombre;
    });
  } catch (e) { return resp({ error: (e as Error).message }, 400); }
  try {
    const r = await empezarSola(pid, await baseUrl());
    if ("motivo" in r) return resp({ error: "No se pudo empezar. Escríbenos." }, 409);
    await avisarCelulares({ titulo: `${nombre} empezó a armar su web`, texto: "Llegó solo, por el enlace «Empieza tu web». Mira cómo va en Hoy → Cuidar.", url: "/estudio/clientes/hoy?paso=cuidar" }).catch(() => undefined);
    return resp({ panel: r.panel });
  } catch (e) {
    await anotarError("Empezar su web sin muestra", (e as Error).message);
    return resp({ error: "No se pudo empezar. Vuelve a intentarlo en un momento." }, 500);
  }
}
