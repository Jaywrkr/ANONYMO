// Cambia el estado, las notas o el mensaje de un negocio (sistema/66).
import { leerProspectos, aplicarCambio, esColorDeMarca, esPlantilla, cambiarProspectos, ESTADOS_PROSPECTO, PRECIO_MAX, PRECIO_MIN, precioValido, type CambioProspecto, type EstadoProspecto } from "@anonymo/pipeline";
import { mal, permiso, vistaProspecto } from "@/lib/clientes";
import { estadoWeb, urlWeb } from "@/lib/web-unmake";
import { baseUrl } from "@/lib/base";

export const dynamic = "force-dynamic";

/** Cómo va un negocio (sistema/146), para el paso a paso: su vista y si su web ya está en vivo. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = await permiso();
  if (p.error) return p.error;
  const { id } = await params;
  try {
    const l = await leerProspectos();
    const x = l.prospectos[id];
    if (!x) return mal("No encontramos ese negocio. Puede que ya lo hayan borrado.", 404);
    const base = await baseUrl();
    const e = x.proyecto ? await estadoWeb(x.proyecto).catch(() => undefined) : undefined;
    return Response.json({ prospecto: vistaProspecto(x, l.firma, base, p.yo), web: x.proyecto ? { activa: !!e?.activa, hay: !!e?.plantilla, url: e ? urlWeb(e, x.proyecto, base) : undefined } : undefined }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return mal((e as Error).message, 502);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = await permiso();
  if (p.error) return p.error;
  const { id } = await params;
  let c: Record<string, unknown>;
  try { c = await req.json(); } catch { return mal("Pedido no válido."); }
  const cambio: CambioProspecto = {};
  if (typeof c.estado === "string") {
    if (!(c.estado in ESTADOS_PROSPECTO)) return mal("Ese estado no existe.");
    cambio.estado = c.estado as EstadoProspecto;
  }
  if (typeof c.notas === "string") cambio.notas = c.notas;
  if (c.seguimiento === true) cambio.seguimiento = true;
  // El plan que eligió al conversar (sistema/256).
  if (typeof c.plan === "string") cambio.plan = c.plan;
  if (typeof c.precio === "number" || c.precio === null) {
    if (c.precio !== null && !precioValido(c.precio)) return mal(`El precio va entre ${PRECIO_MIN} y ${PRECIO_MAX} dólares, sin centavos.`);
    cambio.precio = c.precio as number | null;
  }
  if (c.quitarFotos === true) cambio.quitarFotos = true;
  if (typeof c.alias === "string") cambio.alias = c.alias;
  if (esPlantilla(c.plantilla)) cambio.plantilla = c.plantilla;
  if (c.color === null || typeof c.color === "string") {
    if (c.color !== null && !esColorDeMarca(c.color)) return mal("Ese color no sirve de marca: elige uno con color (ni blanco, ni negro, ni gris).");
    cambio.color = c.color;
  }
  if (c.color2 === null || typeof c.color2 === "string") {
    if (c.color2 !== null && !/^#[0-9a-f]{6}$/i.test(c.color2)) return mal("Ese color de acento no es válido.");
    cambio.color2 = c.color2;
  }
  if (typeof c.aprobar === "boolean") cambio.aprobar = c.aprobar;
  // Cobro directo (sistema/144): «Le escribí para el pago» y deshacerlo. «Ya pagó» va por /venta, que crea su web.
  if (typeof c.cobro === "boolean") cambio.cobro = c.cobro;
  // «No llegó» (sistema/159): el comprobante que subió no coincide con lo recibido; se quita y sigue en Cobrar.
  if (c.quitarComprobante === true) cambio.quitarComprobante = true;
  if (c.quiereAMano === true) cambio.quiereAMano = true;
  if (typeof c.mensaje === "string" || c.mensaje === null) cambio.mensaje = c.mensaje as string | null;
  try {
    const { lista, valor: x } = await cambiarProspectos((l) => {
      const x = l.prospectos[id];
      if (x) aplicarCambio(x, cambio, p.yo!);
      return x;
    });
    if (!x) return mal("No encontramos ese negocio. Recarga la página.", 404);
    return Response.json({ prospecto: vistaProspecto(x, lista.firma, await baseUrl()) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return mal((e as Error).message, 502);
  }
}
