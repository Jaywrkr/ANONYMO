// La copia diaria (sistema/78): Vercel la llama una vez al día (vercel.json → crons) con CRON_SECRET.
// Copia prospectos, fichas, guiones, celulares, dominios y contenido a _respaldos/dia-NN/ (14 ranuras que rotan).
import { cronValido } from "@/lib/cron";
import { anotarError, respaldar } from "@anonymo/pipeline";
import { avisarCelulares } from "@/lib/avisos-celular";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  if (!cronValido(req)) return new Response("No.", { status: 401 });
  try {
    const r = await respaldar();
    // Se vuelve a leer cada copia (sistema/170): si alguna no quedó bien, suena el celular.
    if (r.malos.length) {
      await anotarError("Copia diaria", `No se pudo comprobar: ${r.malos.join(", ")}`);
      await avisarCelulares({ titulo: "La copia diaria no quedó bien", texto: `Revisa: ${r.malos.join(", ")}`, url: "/estudio/estado" });
    }
    return Response.json(r, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const que = (e as Error).message;
    await anotarError("Copia diaria", que);
    await avisarCelulares({ titulo: "La copia diaria falló", texto: que.slice(0, 120), url: "/estudio/estado" });
    return Response.json({ error: que }, { status: 500 });
  }
}
