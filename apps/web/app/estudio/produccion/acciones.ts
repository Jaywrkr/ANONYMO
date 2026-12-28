"use server";
// Las acciones de la hoja de producción (sistema/237). Los datos (cuándo, dónde, entrega) se guardan con su botón;
// las listas se marcan al toque y responden con la lista nueva, sin recargar: en una sesión no hay tiempo de esperar.
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { cambiarGuionEvento, cambiarProveedor, type CambioGuionEvento, type CambioProveedor, type MomentoGuion, type Proveedor, cambiarItem, cambiarVentas, guardarProduccion, type CambioItem, type IdServicioOferta, type ItemProduccion, type ListaProduccion } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";

const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const pedir = (l: { ventas: Record<string, unknown> }, id: string) => { const v = l.ventas[id]; if (!v) throw new Error("Esa venta ya no existe."); return v as never; };

export async function accionDatosProduccion(f: FormData) {
  const yo = await exigirEstudio();
  const id = texto(f, "venta"), s = texto(f, "servicio") as IdServicioOferta;
  const ruta = `/estudio/produccion/${id}/${s}`;
  try {
    const d: Record<string, string> = {};
    for (const k of ["fecha", "hora", "lugar", "contacto", "notas", "entrega", "presupuesto", "invitados"]) if (f.has(k)) d[k] = String(f.get(k) ?? "");
    await cambiarVentas((l) => guardarProduccion(pedir(l, id), s, d, yo));
  } catch (e) { redirect(`${ruta}?error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace); }
  revalidatePath("/estudio/produccion");
  redirect(`${ruta}?ok=${encodeURIComponent("Guardado.")}`, RedirectType.replace);
}

export async function accionItemProduccion(venta: string, servicio: string, lista: string, c: CambioItem): Promise<{ items?: ItemProduccion[]; error?: string }> {
  await exigirEstudio();
  try {
    const { valor } = await cambiarVentas((l) => cambiarItem(pedir(l, venta), servicio as IdServicioOferta, lista as ListaProduccion, c));
    revalidatePath("/estudio/produccion");
    return { items: valor };
  } catch (e) { return { error: (e as Error).message }; }
}

// Eventos (sistema/238): proveedores y guion del día, también al toque.
export async function accionProveedor(venta: string, c: CambioProveedor): Promise<{ proveedores?: Proveedor[]; error?: string }> {
  await exigirEstudio();
  try { const { valor } = await cambiarVentas((l) => cambiarProveedor(pedir(l, venta), c)); revalidatePath("/estudio/produccion"); return { proveedores: valor }; } catch (e) { return { error: (e as Error).message }; }
}
export async function accionGuion(venta: string, c: CambioGuionEvento): Promise<{ guion?: MomentoGuion[]; error?: string }> {
  await exigirEstudio();
  try { const { valor } = await cambiarVentas((l) => cambiarGuionEvento(pedir(l, venta), c)); revalidatePath("/estudio/produccion"); return { guion: valor }; } catch (e) { return { error: (e as Error).message }; }
}
