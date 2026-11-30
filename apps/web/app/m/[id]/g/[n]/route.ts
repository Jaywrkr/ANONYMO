// Una foto del negocio en Google Maps para su muestra (sistema/130). Google no deja guardar sus fotos: se pide al
// abrirla (con caché corta) y se redirige a la dirección que da Google. Sin la clave de Google en el navegador.
import { buscarPorMuestra, fotosDelLugar, idMuestraValido, leerProspectos, nombreDe, urlFotoGoogle } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  const i = Number(n) - 1;
  if (!portalActivo() || !idMuestraValido(id) || !Number.isInteger(i) || i < 0 || i > 5) return new Response("No existe.", { status: 404 });
  const p = buscarPorMuestra((await leerProspectos()).prospectos, id);
  if (!p || p.estado === "descartado") return new Response("No existe.", { status: 404 });
  const foto = (await fotosDelLugar(p.id, nombreDe(p)))[i];
  const url = foto ? await urlFotoGoogle(foto.nombre) : undefined;
  if (!url) return new Response("No existe.", { status: 404 });
  return new Response(null, { status: 302, headers: { location: url, "cache-control": "public, max-age=3600" } });
}
