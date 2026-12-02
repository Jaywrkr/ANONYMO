// La vigilancia (sistema/166): Vercel la llama una vez por hora (vercel.json → crons) con CRON_SECRET.
// Revisa que cada web en vivo abra y avisa al celular si no; también avisa los errores nuevos del sistema.
import { anotarError, decidirVigilancia, leerEstado, leerProspectos, leerSuelto, nombreDe, subirSuelto, vigilanciaVacia, type EstadoVigilancia, type Revision } from "@anonymo/pipeline";
import { avisarCelulares } from "@/lib/avisos-celular";
import { baseUrl } from "@/lib/base";
import { estadoWeb, urlWeb } from "@/lib/web-unmake";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const RUTA = "_estado/vigilancia/estado.json";

export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || req.headers.get("authorization") !== `Bearer ${secreto}`) return new Response("No.", { status: 401 });
  try {
    const base = await baseUrl();
    const l = await leerProspectos();
    const conWeb = Object.values(l.prospectos).filter((p) => p.pago && p.proyecto && !p.prueba);
    // Una consulta liviana por web en vivo, todas a la vez, con 10 segundos de espera.
    const revisiones = (await Promise.all(conWeb.map(async (p): Promise<Revision | undefined> => {
      const e = await estadoWeb(p.proyecto!).catch(() => undefined);
      if (!e?.activa) return undefined;
      const ok = await fetch(urlWeb(e, p.proyecto!, base), { signal: AbortSignal.timeout(10_000), cache: "no-store", headers: { "user-agent": "UnmakeVigilancia/1" } }).then((r) => r.ok, () => false);
      return { id: p.proyecto!, nombre: nombreDe(p), ok };
    }))).filter((x): x is Revision => !!x);
    const crudo = await leerSuelto(RUTA).catch(() => undefined);
    const antes: EstadoVigilancia = crudo ? JSON.parse(Buffer.from(crudo).toString("utf8")) : vigilanciaVacia();
    const { errores } = await leerEstado().catch(() => ({ errores: [] }));
    const { estado, avisos } = decidirVigilancia(antes, revisiones, errores);
    await subirSuelto(RUTA, new TextEncoder().encode(JSON.stringify(estado)), "application/json");
    for (const a of avisos) await avisarCelulares(a).catch(() => undefined);
    return Response.json({ revisadas: revisiones.length, caidas: Object.keys(estado.caidas).length, avisos: avisos.length }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    await anotarError("Vigilancia", (e as Error).message);
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
