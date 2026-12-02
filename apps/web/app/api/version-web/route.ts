// Qué versión de su web está publicada (sistema/156). Lo preguntan cada pocos segundos el editor, «Su web» y el panel
// del cliente: si alguien publicó desde otro lado, se actualizan solos sin recargar la app.
import { NextResponse } from "next/server";
import { tokenValido } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";
import { estadoWeb } from "@/lib/web-unmake";
import { traer } from "@/lib/nube";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") ?? "";
  const t = u.searchParams.get("t") ?? undefined;
  if (!/^[a-z0-9-]+$/.test(id)) return NextResponse.json({ error: "Sin id" }, { status: 400 });
  const e = await estadoWeb(id).catch(() => undefined);
  if (!e) return NextResponse.json({ error: "No existe" }, { status: 404 });
  const dentro = (await quienEsta().catch(() => undefined)) || (t && (await traer(id).then(() => tokenValido(id, t), () => false)));
  if (!dentro) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  return NextResponse.json({ v: e.actualizado }, { headers: { "cache-control": "no-store" } });
}
