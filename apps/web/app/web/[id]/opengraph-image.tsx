// La tarjeta de su web al compartirla por WhatsApp (sistema/172): su nombre, su rubro y ciudad, con sus colores. Sin Unmake.
import { estadoWeb } from "@/lib/web-unmake";
import { tarjeta } from "@/lib/og-tarjeta";
import { tamano, tipo } from "@/lib/og";

export const size = tamano;
export const contentType = tipo;
export const alt = "Su web";

export default async function Imagen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await estadoWeb(id).catch(() => undefined);
  const c = e?.activa ? e.plantilla?.contenido : undefined;
  const k = c?.paleta;
  const rubro = c ? `${c.rubro.charAt(0).toUpperCase()}${c.rubro.slice(1)} en ${c.ciudad}` : "";
  return tarjeta({
    fondo: k?.bloque ?? "#141414",
    tinta: k?.sobreBloque ?? "#F4F4F2",
    acento: k && k.acento !== k.bloque ? k.acento : (k?.sobreBloque ?? "#F4F4F2"),
    nombre: c?.nombre ?? "Web",
    linea: c?.estrellas ? `${String(c.estrellas).replace(".", ",")} en Google · ${c.resenas} reseñas` : rubro,
    estrella: !!c?.estrellas,
    abajo: c?.estrellas ? rubro : c?.telefono ? `Escríbenos por WhatsApp · ${c.telefono}` : "",
  });
}
