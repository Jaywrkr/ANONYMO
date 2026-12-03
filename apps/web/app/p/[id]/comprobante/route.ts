// El negocio sube el comprobante de su transferencia desde su propuesta (sistema/159).
// Se guarda aparte, se anota en su ficha y suena el celular de Jay y Luna; también llega un correo a hola@unmake.studio.
// Lo aprueban en Hoy → Cobrar con «Aprobar pago», que crea su web desde la muestra.
import { anotarError, buscarPorMuestra, huellaComprobante, cambiarProspectos, idMuestraValido, leerProspectos, nombreDe, rutaComprobante, subirSuelto, validarComprobante } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { avisarCelulares } from "@/lib/avisos-celular";
import { correoEquipo } from "@/lib/correo-equipo";
import { frenar } from "@/lib/freno";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!portalActivo() || !idMuestraValido(id)) return resp({ error: "No encontrado." }, 404);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (frenar(`comprobante:${id}`, 5) || frenar(`ip:${ip}`, 30)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  const mime = req.headers.get("content-type") ?? "";
  const datos = new Uint8Array(await req.arrayBuffer());
  let ext: string;
  try { ext = validarComprobante(datos, mime); } catch (e) { return resp({ error: (e as Error).message }, 400); }
  const huella = huellaComprobante(datos);
  try {
    // El mismo archivo otra vez (doble toque, reintento): ya está, no se sube ni se avisa de nuevo.
    const ya = buscarPorMuestra((await leerProspectos()).prospectos, id);
    if (ya?.comprobante?.huella === huella) return resp({ ok: true });
    const archivo = rutaComprobante(id, ext);
    await subirSuelto(archivo, datos, mime.split(";")[0]!);
    const { valor } = await cambiarProspectos((l) => {
      const p = buscarPorMuestra(l.prospectos, id);
      if (!p || p.estado === "descartado") return undefined;
      if (p.pago) return { yaPago: true, nombre: nombreDe(p) };
      const ahora = new Date().toISOString();
      p.comprobante = { cuando: ahora, archivo, huella };
      (p.historial ??= []).push({ cuando: ahora, que: "Subió el comprobante de la transferencia", por: "cliente" });
      return { yaPago: false, nombre: nombreDe(p) };
    });
    if (!valor) return resp({ error: "No encontramos esta propuesta." }, 404);
    if (valor.yaPago) return resp({ ok: true, yaPago: true });
    const enlace = "/estudio/clientes/hoy?paso=cobrar";
    await Promise.all([
      avisarCelulares({ titulo: `${valor.nombre} subió su comprobante`, texto: "Revisa que llegó la transferencia y toca «Aprobar pago».", url: enlace }).catch(() => undefined),
      correoEquipo({ asunto: `Comprobante de ${valor.nombre}`, texto: `${valor.nombre} subió el comprobante de su transferencia (anticipo de su web). Revisa que llegó a la cuenta y apruébalo en Hoy → Cobrar.`, enlace, adjunto: { nombre: `comprobante-${id}.${ext}`, datos } }),
    ]);
    return resp({ ok: true });
  } catch (e) {
    await anotarError("Comprobante", (e as Error).message);
    return resp({ error: "No se pudo subir. Vuelve a intentarlo o mándanos la foto por WhatsApp." }, 500);
  }
}
