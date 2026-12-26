// El cliente aceptó su propuesta (sistema/234): la venta pasa a trabajo con sus pasos y suena el celular de Jay y Luna.
import { aceptarVenta, anotarError, cambiarVentas, ventaPorToken } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { BOT, frenar, nada } from "@/lib/freno";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const quien = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (!portalActivo() || BOT.test(req.headers.get("user-agent") ?? "") || frenar(`v:${token}`, 6) || frenar(`ipv:${quien}`, 20)) return nada();
  try {
    const { valor } = await cambiarVentas((l) => {
      const v = ventaPorToken(l, token);
      if (!v || v.estado === "perdida") return undefined;
      const nueva = v.estado === "propuesta";
      aceptarVenta(v, "cliente");
      return { nueva, id: v.id, cliente: v.cliente, que: v.lineas.map((x) => x.nombre).join(", ") };
    });
    if (!valor) return new Response(null, { status: 404 });
    if (valor.nueva) await avisarCelulares({ titulo: `${valor.cliente} aceptó la propuesta`, texto: `${valor.que}. Ya tiene sus pasos: coordina el primero y cobra el anticipo.`, url: `/estudio/ventas/${valor.id}` });
    return Response.json({ ok: true });
  } catch (e) { await anotarError("Venta", (e as Error).message); return new Response(null, { status: 502 }); }
}
