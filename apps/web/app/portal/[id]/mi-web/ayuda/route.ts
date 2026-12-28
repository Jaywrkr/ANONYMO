// La ayuda del panel del cliente (sistema/244). Lo que calza con un tema se responde en su navegador, sin pasar por aquí;
// aquí llega lo que no calzó (se responde con IA si hay, y queda anotado) y el pedido de escribirnos por WhatsApp.
// POST JSON: { t, q } → { respuesta?, tema?, sin?, wa? } · { t, contacto: true, q? } → { wa }
import { existe, leerMiWeb, leerProspectos, limpiarPregunta, numeroInternacional, responderAyuda, tokenValido } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { frenar } from "@/lib/freno";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) return resp({ error: "No encontrado." }, 404);
  if (frenar(`ayuda:${id}`, 12)) return resp({ error: "Espera un momento y vuelve a preguntar." }, 429);
  let c: { t?: unknown; q?: unknown; contacto?: unknown };
  try { c = await req.json(); } catch { return resp({ error: "Pedido no válido." }, 400); }
  await traer(id);
  if (!existe(id) || !tokenValido(id, typeof c.t === "string" ? c.t : undefined)) return resp({ error: "Este enlace ya no es válido." }, 403);
  const e = leerMiWeb(id);
  if (!e || (!e.activa && !e.autoservicio)) return resp({ error: "No encontrado." }, 404);
  const q = limpiarPregunta(typeof c.q === "string" ? c.q : "");
  const negocio = e.plantilla?.contenido.nombre ?? e.negocio;
  // Nuestro WhatsApp, con el mensaje ya escrito: quién es y qué necesita.
  const wa = async () => {
    const n = await leerProspectos().then((l) => numeroInternacional(l.numero), () => undefined);
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(`Hola, les escribo de ${negocio}.${q ? ` ${q}` : " Necesito ayuda con mi web."}`)}` : undefined;
  };
  if (c.contacto === true) return resp({ wa: await wa() });
  if (q.length < 3) return resp({ error: "Escribe qué quieres hacer." }, 400);
  const r = await responderAyuda(id, e, q);
  return resp({ ...r, ...(r.sin ? { wa: await wa() } : {}) });
}
