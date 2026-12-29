// Cambiar cada cuánto publica un cliente (sistema/258). Se guarda en su ficha («Cada cuánto publica»): vale para los
// meses que se armen desde ahora; los ya armados no se mueven.
import { guardarFicha, leerFichas, ocultarClaves, textoFrecuencia } from "@anonymo/pipeline";
import { mal, permisoMes } from "@/lib/contenido";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ cliente: string }> }) {
  const p = await permisoMes();
  if (p.error) return p.error;
  const { cliente } = await params;
  let c: { veces?: unknown };
  try { c = await req.json(); } catch { return mal("Pedido no válido."); }
  const veces = Number(c.veces);
  if (!Number.isInteger(veces) || veces < 1 || veces > 7) return mal("Elige de 1 a 7 veces por semana.");
  const f = (await leerFichas()).fichas[cliente];
  if (!f) return mal("Ese cliente todavía no tiene ficha.", 404);
  try {
    await guardarFicha(cliente, { nombre: f.nombre, saber: { frecuencia: textoFrecuencia(veces) } }, p.yo!);
    return Response.json({ frecuencia: textoFrecuencia(veces) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return mal(ocultarClaves((e as Error).message), 502);
  }
}
