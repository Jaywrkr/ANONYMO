// «Probar que la copia sirve» (sistema/170): restaura la última copia en una carpeta aparte y la revisa. No toca nada real.
import { anotarError, leerEstado, probarRestauracion } from "@anonymo/pipeline";
import { mal, permiso } from "@/lib/clientes";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const p = await permiso();
  if (p.error) return p.error;
  try {
    const ranura = (await leerEstado()).respaldo?.ranura;
    if (!ranura) return mal("Todavía no hay ninguna copia. Haz una primero.");
    return Response.json(await probarRestauracion(ranura), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    await anotarError("Probar copia", (e as Error).message);
    return mal((e as Error).message, 502);
  }
}
