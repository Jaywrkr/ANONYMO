import { nubeActiva, registrar, subirRuta } from "@anonymo/pipeline";
import { frenar } from "@/lib/freno";

// Recibe eventos anónimos de la web (web/19). Si no hay disco (hosting estático), se descarta en silencio.
export async function POST(req: Request) {
  // Freno (sistema/170): cada evento es un archivo en la nube; nadie puede llenarla mandando miles.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (frenar(`medir:${ip}`, 30)) return new Response(null, { status: 204 });
  try {
    const t = await req.text();
    if (t.length > 2000) return new Response(null, { status: 204 });
    const d = JSON.parse(t);
    // En línea cada evento va en su propio archivo y sube a la nube privada.
    const rel = registrar({ e: String(d.e), ruta: String(d.ruta), idioma: d.idioma, equipo: d.equipo, origen: d.origen, valor: d.valor }, nubeActiva());
    if (rel && nubeActiva()) await subirRuta(rel);
  } catch {}
  return new Response(null, { status: 204 });
}
