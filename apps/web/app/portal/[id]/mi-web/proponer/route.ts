// Plan Pro (sistema/162): la IA propone la respuesta a una pregunta que el asistente no supo. El cliente la revisa y la
// guarda con «Guardar el asistente». POST ?t=<enlace del portal> { pregunta }. Jay y Luna también pueden, con su sesión.
import { existe, leerMiWeb, proponerRespuesta, tokenValido } from "@anonymo/pipeline";
import { portalActivo, quienEsta } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { baseUrl } from "@/lib/base";
import { datosNegocio, preguntasFrecuentes, urlWeb } from "@/lib/web-unmake";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });
const POR_QUE = { plan: "Esto viene con el plan Negocio.", tope: "Ya se usaron las propuestas de este mes. Escríbela tú: el mes que viene vuelven.", rapido: "Espera un minuto y vuelve a intentar.", ia: "No pude proponerla ahora. Escríbela tú o vuelve a intentar." } as const;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) return resp({ error: "No encontrado." }, 404);
  const t = new URL(req.url).searchParams.get("t") ?? "";
  await traer(id);
  if (!existe(id) || (!tokenValido(id, t) && !(await quienEsta().catch(() => undefined)))) return resp({ error: "Este enlace ya no es válido. Pide uno nuevo a Jay o a Luna." }, 403);
  const b = (await req.json().catch(() => ({}))) as { pregunta?: unknown };
  const pregunta = typeof b.pregunta === "string" ? b.pregunta.slice(0, 200) : "";
  const e = leerMiWeb(id);
  if (!e) return resp({ error: "Esta web no existe." }, 404);
  // Lo que sabe del negocio: los mismos datos que lee Google (horario, dirección, servicios, preguntas frecuentes).
  const c = e.plantilla?.contenido;
  const info = c ? [datosNegocio(c, urlWeb(e, id, await baseUrl())), preguntasFrecuentes(c).map(([q, a]) => `- ${q} → ${a}`).join("\n")].join("\n\n") : e.negocio;
  const r = await proponerRespuesta(id, e, pregunta, info);
  if ("sin" in r) return resp({ error: POR_QUE[r.sin] }, r.sin === "plan" ? 403 : r.sin === "ia" ? 503 : 429);
  return resp({ respuesta: r.respuesta });
}
