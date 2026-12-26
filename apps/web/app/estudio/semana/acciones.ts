"use server";
// Las acciones de la semana (sistema/235): tachar una cosa (una tarea a mano o el paso de una venta), escribir una
// tarea, cambiarla de dueño o de día y quitarla. Vuelven a la pantalla desde donde se hicieron (Inicio o Semana).
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { cambiarTareas, cambiarVentas, crearTarea, editarTarea, marcarPaso, marcarTarea, quitarTarea } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";

const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
/** Solo se vuelve a pantallas del estudio: nunca a una dirección de fuera. */
const volver = (f: FormData) => { const v = texto(f, "volver"); return /^\/estudio(\/[a-z0-9\-/]*)?(\?[a-z0-9=&\-]*)?$/i.test(v) ? v : "/estudio/semana"; };
const con = (ruta: string, k: "ok" | "error", m: string) => `${ruta}${ruta.includes("?") ? "&" : "?"}${k}=${encodeURIComponent(m)}`;

export async function accionSemana(f: FormData) {
  const yo = await exigirEstudio();
  const accion = texto(f, "accion"), ruta = volver(f);
  let aviso = "Guardado.";
  try {
    if (accion === "hecho" || accion === "deshacer") {
      const hecho = accion === "hecho";
      if (texto(f, "venta")) await cambiarVentas((l) => { const v = l.ventas[texto(f, "venta")]; if (!v) throw new Error("Esa venta ya no existe."); marcarPaso(v, texto(f, "paso"), hecho, yo); });
      else await cambiarTareas((l) => marcarTarea(l, texto(f, "tarea"), hecho, yo));
      aviso = hecho ? "Hecho." : "Vuelve a estar pendiente.";
    } else if (accion === "nueva") {
      await cambiarTareas((l) => crearTarea(l, { texto: texto(f, "texto"), quien: texto(f, "quien"), fecha: texto(f, "fecha"), cliente: texto(f, "cliente") }, yo));
      aviso = "Tarea anotada.";
    } else if (accion === "editar") {
      await cambiarTareas((l) => editarTarea(l, texto(f, "tarea"), { quien: f.has("quien") ? texto(f, "quien") : undefined, fecha: f.has("fecha") ? texto(f, "fecha") : undefined }));
    } else if (accion === "quitar") {
      await cambiarTareas((l) => quitarTarea(l, texto(f, "tarea")));
      aviso = "Tarea quitada.";
    } else throw new Error("No entendí qué hacer.");
  } catch (e) {
    redirect(con(ruta, "error", (e as Error).message), RedirectType.replace);
  }
  revalidatePath("/estudio");
  revalidatePath("/estudio/semana");
  redirect(con(ruta, "ok", aviso), RedirectType.replace);
}
