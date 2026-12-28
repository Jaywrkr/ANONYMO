// «Ya lo mandé» y «Ya pagó» del cuidado mensual (sistema/152): anota en su web que el informe o el aviso de temporada ya se hizo.
import { cambiarProspectos, marcarCuidado, marcarPagos, quitarComprobanteMiWeb } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";
import { conNube } from "@/lib/nube";
import { baseUrl } from "@/lib/base";
import { publicarSola } from "@/lib/venta";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quien = await quienEsta().catch(() => undefined);
  if (!quien) return Response.json({ error: "Entra al estudio." }, { status: 401 });
  if (!/^[a-z0-9_-]+$/.test(id)) return Response.json({ error: "No encontrado." }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as { clave?: unknown; monto?: unknown; fecha?: unknown; nota?: unknown };
  try {
    const clave = String(b.clave ?? "");
    // «Aprobar y publicar» (sistema/243): llegó el primer mes de quien armó su web. Sale en vivo y vuelve su mensaje.
    if (clave === "publicar") {
      const r = await publicarSola(id, quien, await baseUrl(), { monto: typeof b.monto === "number" ? b.monto : undefined, fecha: typeof b.fecha === "string" ? b.fecha : undefined, nota: typeof b.nota === "string" ? b.nota : undefined });
      return Response.json({ ok: true, direccion: r.direccion, mensaje: r.mensaje });
    }
    // «Ya lo mandé» del enlace de su panel (sistema/248): deja de pedirlo.
    if (clave === "enlace") {
      await cambiarProspectos((l) => { for (const p of Object.values(l.prospectos)) if (p.proyecto === id && p.pideEnlace) { delete p.pideEnlace; (p.historial ??= []).push({ cuando: new Date().toISOString(), que: "Se le reenvió el enlace de su panel", por: quien }); } });
      return Response.json({ ok: true });
    }
    // «Ya pagó» (sistema/159): «pago:2027-01,2027-02» anota esos meses como pagados.
    await conNube([id], () => clave === "sin-comprobante" ? quitarComprobanteMiWeb(id, quien) : clave.startsWith("pago:") ? marcarPagos(id, clave.slice(5).split(","), quien, { monto: typeof b.monto === "number" ? b.monto : undefined, fecha: typeof b.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.fecha) ? b.fecha : undefined, nota: typeof b.nota === "string" ? b.nota : undefined }) : marcarCuidado(id, clave, quien));
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
