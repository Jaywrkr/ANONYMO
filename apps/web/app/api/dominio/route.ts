// Qué web Unmake corresponde a un dominio propio (sistema/141). Lo pregunta el primer filtro (proxy.ts).
import { leerDominios, limpiarDominio } from "@anonymo/pipeline";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const d = limpiarDominio(new URL(req.url).searchParams.get("h") ?? "");
  const id = d ? (await leerDominios())[d] : undefined;
  return Response.json({ id: id ?? null }, { headers: { "cache-control": "no-store" } });
}
