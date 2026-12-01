// El ícono de su web (sistema/141): su inicial con el color de su marca. Así la pestaña no muestra el de Unmake.
import { ImageResponse } from "next/og";
import { estadoWeb } from "@/lib/web-unmake";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function Icono({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await estadoWeb(id).catch(() => undefined);
  const k = e?.plantilla?.contenido.paleta;
  const letra = ((e?.plantilla?.contenido.nombre ?? "·").match(/[A-Za-zÁÉÍÓÚÑáéíóúñ0-9]/)?.[0] ?? "·").toUpperCase();
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 0, background: k?.bloque ?? "#1a1816", color: k?.sobreBloque ?? "#fff", fontSize: 110, fontWeight: 700 }}>{letra}</div>,
    size,
  );
}
