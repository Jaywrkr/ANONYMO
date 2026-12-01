// Negocios de prueba (sistema/142): para recorrer todo el producto como si fuera un cliente, con el WhatsApp de Jay o Luna.
// POST { nombre, rubro, telefono } lo crea; DELETE { id } lo borra (solo si es de prueba).
import { cambiarProspectos, negocioDePrueba } from "@anonymo/pipeline";
import { mal, permiso, vistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const p = await permiso();
  if (p.error) return p.error;
  let c: Record<string, unknown>;
  try { c = await req.json(); } catch { return mal("Pedido no válido."); }
  try {
    const nuevo = negocioDePrueba({ nombre: String(c.nombre ?? ""), rubro: String(c.rubro ?? ""), telefono: String(c.telefono ?? "") }, p.yo!);
    const { lista } = await cambiarProspectos((l) => { l.prospectos[nuevo.id] = nuevo; });
    return Response.json({ id: nuevo.id, ...vistaLista(lista, await baseUrl()) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return mal((e as Error).message);
  }
}

export async function DELETE(req: Request) {
  const p = await permiso();
  if (p.error) return p.error;
  let c: Record<string, unknown>;
  try { c = await req.json(); } catch { return mal("Pedido no válido."); }
  const id = String(c.id ?? "");
  try {
    const { lista, valor } = await cambiarProspectos((l) => {
      const x = l.prospectos[id];
      if (!x?.prueba) return false;
      delete l.prospectos[id];
      return true;
    });
    if (!valor) return mal("Solo se pueden borrar los negocios de prueba.", 404);
    return Response.json(vistaLista(lista, await baseUrl()), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return mal((e as Error).message, 502);
  }
}
