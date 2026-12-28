// El cliente sube el comprobante de la transferencia de su mensualidad desde su panel (sistema/159).
// POST ?t=<enlace del portal> con el archivo en el cuerpo. Suena el celular del equipo y llega un correo a hola@unmake.studio.
import { anotarComprobanteMiWeb, anotarError, cobroDe, dolaresMes, huellaComprobante, existe, leerMiWeb, PLANES, primerMes, recorridoDe, rutaComprobante, subirSuelto, tokenValido, validarComprobante } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { conNube, traer } from "@/lib/nube";
import { avisarCelulares } from "@/lib/avisos-celular";
import { correoEquipo } from "@/lib/correo-equipo";
import { frenar } from "@/lib/freno";

// Solo las pruebas fijan el día (CUIDADO_AHORA), como en Cuidar.
const hoy = () => (process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());
export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) return resp({ error: "No encontrado." }, 404);
  if (frenar(`comprobante-mes:${id}`, 5)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  const t = new URL(req.url).searchParams.get("t") ?? "";
  await traer(id);
  if (!existe(id) || !tokenValido(id, t)) return resp({ error: "Este enlace ya no es válido. Pide uno nuevo a Jay o a Luna." }, 403);
  const mime = req.headers.get("content-type") ?? "";
  const datos = new Uint8Array(await req.arrayBuffer());
  let ext: string;
  try { ext = validarComprobante(datos, mime); } catch (e) { return resp({ error: (e as Error).message }, 400); }
  const e = leerMiWeb(id);
  const huella = huellaComprobante(datos);
  // Quien arma su web (sistema/243) sube aquí el comprobante de su primer mes: con eso se publica.
  if (e?.autoservicio && !e.activa) {
    if (!recorridoDe(e).puedePagar) return resp({ error: "Antes de pagar, termina los pasos de tu guía." }, 400);
    if (e.comprobante?.huella === huella) return resp({ ok: true });
    try {
      const archivo = rutaComprobante(id, ext);
      await subirSuelto(archivo, datos, mime.split(";")[0]!);
      const { mes, monto } = primerMes(e, hoy());
      await conNube([id], () => anotarComprobanteMiWeb(id, archivo, [mes], huella, "Subió el comprobante de su primer mes"));
      const nombre = e.plantilla?.contenido.nombre ?? e.negocio;
      const enlace = "/estudio/clientes/hoy?paso=cuidar";
      await Promise.all([
        avisarCelulares({ titulo: `${nombre} armó su web y pagó su primer mes`, texto: "Revisa que llegó la transferencia y toca «Aprobar y publicar».", url: enlace }).catch(() => undefined),
        correoEquipo({ asunto: `Primer mes de ${nombre}: armó su web`, texto: `${nombre} armó su web por su cuenta y subió el comprobante de su primer mes (plan ${PLANES[e.plan].nombre}, USD ${dolaresMes(monto)} con IVA). Revisa que llegó a la cuenta y toca «Aprobar y publicar» en Hoy → Cuidar: su web sale en vivo en ese momento.`, enlace, adjunto: { nombre: `comprobante-${id}.${ext}`, datos } }).catch(() => undefined),
      ]);
      return resp({ ok: true });
    } catch (x) {
      await anotarError("Comprobante", (x as Error).message);
      return resp({ error: "No se pudo subir. Vuelve a intentarlo o mándanos la foto por WhatsApp." }, 500);
    }
  }
  const cobro = e ? cobroDe(e, hoy(), 40) : undefined;
  if (!e || !cobro) return resp({ error: "No tienes mensualidades pendientes." }, 400);
  if (e.comprobante?.huella === huella) return resp({ ok: true });
  try {
    const archivo = rutaComprobante(id, ext);
    await subirSuelto(archivo, datos, mime.split(";")[0]!);
    // Cubre lo que ya venció; si está al día, el próximo pago.
    const vencidos = cobroDe(e, hoy(), 0)?.meses;
    await conNube([id], () => anotarComprobanteMiWeb(id, archivo, vencidos?.length ? vencidos : cobro.meses.slice(0, 1), huella));
    const nombre = e.plantilla?.contenido.nombre ?? e.negocio;
    const enlace = "/estudio/clientes/hoy?paso=cuidar";
    await Promise.all([
      avisarCelulares({ titulo: `${nombre} subió el comprobante de su mensualidad`, texto: "Revisa que llegó la transferencia y toca «Aprobar pago».", url: enlace }).catch(() => undefined),
      correoEquipo({ asunto: `Comprobante de mensualidad: ${nombre}`, texto: `${nombre} subió el comprobante de la transferencia de su mensualidad. Revisa que llegó a la cuenta y apruébalo en Hoy → Cuidar.`, enlace, adjunto: { nombre: `comprobante-${id}.${ext}`, datos } }),
    ]);
    return resp({ ok: true });
  } catch (x) {
    await anotarError("Comprobante", (x as Error).message);
    return resp({ error: "No se pudo subir. Vuelve a intentarlo o mándanos la foto por WhatsApp." }, 500);
  }
}
