// La venta en dos toques (sistema/144): «Ya pagó» crea su proyecto y su web desde la muestra; «Publicar» la pone en vivo.
import { leerProspectos } from "@anonymo/pipeline";
import { mal, permiso, vistaProspecto } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { cerrarVenta, publicarVenta } from "@/lib/venta";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = await permiso();
  if (p.error) return p.error;
  const yo = p.yo as "jay" | "luna";
  const { id } = await params;
  let accion = "";
  try { accion = String(((await req.json()) as { accion?: unknown }).accion ?? ""); } catch { return mal("Pedido no válido."); }
  const base = await baseUrl();
  try {
    if (accion === "pago") {
      await cerrarVenta(id, yo, base);
      const l = await leerProspectos();
      const x = l.prospectos[id];
      if (!x) return mal("No encontramos ese negocio. Recarga la página.", 404);
      return Response.json({ prospecto: vistaProspecto(x, l.firma, base) }, { headers: { "cache-control": "no-store" } });
    }
    if (accion === "publicar") {
      const l = await leerProspectos();
      const x = l.prospectos[id];
      if (!x?.proyecto) return mal("Primero confirma que pagó.");
      const r = await publicarVenta(x.proyecto, yo, base);
      return Response.json({ ...r, prospecto: vistaProspecto(x, l.firma, base) }, { headers: { "cache-control": "no-store" } });
    }
    return mal("Esa acción no existe.");
  } catch (e) {
    return mal((e as Error).message, 502);
  }
}
