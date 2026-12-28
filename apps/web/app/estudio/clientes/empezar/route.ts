// El enlace «Empieza tu web» (sistema/248): Jay o Luna lo encienden, lo apagan o le cambian el código (el anterior deja de servir).
import { randomBytes } from "node:crypto";
import { cambiarProspectos } from "@anonymo/pipeline";
import { mal, permiso } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const p = await permiso();
  if (p.error) return p.error;
  let c: { activo?: unknown; nuevo?: unknown };
  try { c = await req.json(); } catch { return mal("Pedido no válido."); }
  const { lista } = await cambiarProspectos((l) => {
    const codigo = () => randomBytes(12).toString("base64url");
    const e = (l.empezar ??= { codigo: codigo(), activo: false });
    if (c.nuevo === true) e.codigo = codigo();
    if (typeof c.activo === "boolean") e.activo = c.activo;
  });
  return Response.json({ activo: lista.empezar!.activo, enlace: `${await baseUrl()}/empezar/${lista.empezar!.codigo}` }, { headers: { "cache-control": "no-store" } });
}
