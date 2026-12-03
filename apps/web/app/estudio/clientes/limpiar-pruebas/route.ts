// Borrar todos los negocios de prueba (sistema/168): salen de las listas, su web se saca de línea y su proyecto va a
// la papelera (se puede recuperar 30 días). Solo los marcados como prueba: nunca toca un negocio real.
import { apagarMiWeb, cambiarProspectos, leerMiWeb, leerProspectos, mandarAPapelera } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";
import { conNube } from "@/lib/nube";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const yo = await quienEsta().catch(() => undefined);
  if (!yo) return Response.json({ error: "Entra al estudio." }, { status: 401 });
  try {
    const l = await leerProspectos();
    const pruebas = Object.values(l.prospectos).filter((p) => p.prueba);
    let webs = 0;
    for (const p of pruebas.filter((x) => x.proyecto)) {
      const id = p.proyecto!;
      await conNube([id], () => {
        if (leerMiWeb(id)?.activa) { apagarMiWeb(id, yo); webs++; }
        try { mandarAPapelera(id, yo); } catch { /* sin proyecto guardado: nada que mandar */ }
      }).catch(() => undefined);
    }
    const ids = new Set(pruebas.map((p) => p.id));
    await cambiarProspectos((x) => { for (const id of ids) if (x.prospectos[id]?.prueba) delete x.prospectos[id]; });
    return Response.json({ borrados: ids.size, webs }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return Response.json({ error: `No se pudo borrar: ${(e as Error).message}` }, { status: 500 });
  }
}
