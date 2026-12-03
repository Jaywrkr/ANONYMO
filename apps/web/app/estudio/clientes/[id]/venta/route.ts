// La venta en dos toques (sistema/144): «Ya pagó» crea su proyecto y su web desde la muestra; «Publicar» la pone en vivo.
// Desde sistema/159 cada pago se confirma con el monto que llegó: si el anticipo no está completo, queda como abono y no
// arranca el trabajo. «saldo» anota el segundo 50 %.
import { cambiarProspectos, cuentaWeb, fechaValida, leerProspectos, montoValido, registrarCobro } from "@anonymo/pipeline";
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
  let accion = "", c: { accion?: unknown; monto?: unknown; fecha?: unknown; nota?: unknown; ref?: unknown } = {};
  try { c = (await req.json()) as typeof c; accion = String(c.accion ?? ""); } catch { return mal("Pedido no válido."); }
  const base = await baseUrl();
  const ok = (l: Awaited<ReturnType<typeof leerProspectos>>, extra: Record<string, unknown> = {}) => {
    const x = l.prospectos[id];
    if (!x) return mal("No encontramos ese negocio. Recarga la página.", 404);
    return Response.json({ ...extra, prospecto: vistaProspecto(x, l.firma, base) }, { headers: { "cache-control": "no-store" } });
  };
  if (c.monto !== undefined && !montoValido(c.monto)) return mal("Escribe el monto que llegó, en dólares (por ejemplo 230 o 230,50).");
  if (c.fecha !== undefined && !fechaValida(c.fecha)) return mal("La fecha no es válida.");
  const nota = typeof c.nota === "string" ? c.nota : undefined;
  const ref = typeof c.ref === "string" ? c.ref : undefined;
  try {
    if (accion === "pago") {
      const antes = (await leerProspectos()).prospectos[id];
      if (!antes) return mal("No encontramos ese negocio. Recarga la página.", 404);
      // Sin monto (pantallas viejas, la guía): se toma el anticipo completo.
      const monto = (c.monto as number | undefined) ?? cuentaWeb(antes).faltaAnticipo;
      const falta = Math.max(0, Math.round((cuentaWeb(antes).faltaAnticipo - monto) * 100) / 100);
      // El mismo pedido dos veces (doble toque, reintento): ya está anotado, se responde igual sin anotarlo de nuevo.
      if (ref && antes.cobros?.some((x) => x.ref === ref)) return ok(await leerProspectos(), antes.pago ? {} : { abono: true, falta: cuentaWeb(antes).faltaAnticipo });
      if (!antes.pago && falta > 0.009) {
        // Abono: se anota y sigue en Cobrar hasta completar el anticipo.
        await cambiarProspectos((l) => { const x = l.prospectos[id]; if (x) registrarCobro(x, { concepto: "anticipo", monto, fecha: c.fecha as string | undefined, nota, ref }, yo); });
        return ok(await leerProspectos(), { abono: true, falta });
      }
      // Anticipo completo: primero se crea su web; recién ahí se anota el pago (si falla, no queda un cobro a medias).
      if (!antes.pago) {
        await cerrarVenta(id, yo, base);
        if (monto > 0) await cambiarProspectos((l) => { const x = l.prospectos[id]; if (x) registrarCobro(x, { concepto: "anticipo", monto, fecha: c.fecha as string | undefined, nota, ref }, yo); });
      } else await cerrarVenta(id, yo, base);
      const l = await leerProspectos();
      const x = l.prospectos[id];
      if (!x) return mal("No encontramos ese negocio. Recarga la página.", 404);
      return Response.json({ prospecto: vistaProspecto(x, l.firma, base) }, { headers: { "cache-control": "no-store" } });
    }
    if (accion === "saldo") {
      if (!montoValido(c.monto)) return mal("Escribe el monto que llegó, en dólares.");
      await cambiarProspectos((l) => { const x = l.prospectos[id]; if (!x) throw new Error("No encontramos ese negocio."); registrarCobro(x, { concepto: "saldo", monto: c.monto as number, fecha: c.fecha as string | undefined, nota, ref }, yo); });
      return ok(await leerProspectos());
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
