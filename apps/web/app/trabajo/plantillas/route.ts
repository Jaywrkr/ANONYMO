// Califica una plantilla con el Jurado (sistema/195): capturas de su página de ejemplo y la misma revisión que las entregas.
// Una por pedido, para no pasar el tiempo de una función; «Calificar todas» las pide de a una desde el navegador.
// Vive bajo /trabajo (sistema/200): solo esas funciones llevan el navegador completo del servidor (next.config.ts).
import { calificarPlantilla, PLANTILLAS_JURADO, type PlantillaMuestra } from "@anonymo/pipeline";
import { mal, permiso } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { conNube } from "@/lib/nube";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  const p = await permiso();
  if (p.error) return p.error;
  const { plantilla } = (await req.json().catch(() => ({}))) as { plantilla?: string };
  if (!plantilla || !(PLANTILLAS_JURADO as string[]).includes(plantilla)) return mal("Esa plantilla no se califica.", 400);
  try {
    const base = await baseUrl();
    const n = await conNube(["_plantillas"], () => calificarPlantilla(plantilla as PlantillaMuestra, base));
    return Response.json({ plantilla, ...n }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const m = (e as Error).message;
    return mal(/api.?key|clave|ANTHROPIC/i.test(m) ? "El Jurado no tiene la clave de IA en este servidor." : `No se pudo calificar: ${m.slice(0, 200)}`, 502);
  }
}
