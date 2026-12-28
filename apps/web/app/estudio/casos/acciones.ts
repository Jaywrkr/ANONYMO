"use server";
// De proyecto a caso (sistema/231): armar el borrador, corregirlo y dejarlo listo. Publicarlo es una rama web/NN aparte.
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import { armarCaso, editarCaso, leerMiWeb, marcarCasoListo } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";
import { conNube } from "@/lib/nube";
import { baseUrl } from "@/lib/base";
import { urlWeb } from "@/lib/web-unmake";

export async function accionCaso(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const accion = String(f.get("accion") ?? "");
  const campo = (k: string) => (f.has(k) ? String(f.get(k) ?? "") : undefined);
  let aviso = "";
  try {
    const base = await baseUrl();
    aviso = await conNube([id], async () => {
      if (accion === "armar") {
        const w = leerMiWeb(id);
        const c = await armarCaso(id, yo, { dominio: w?.activa ? urlWeb({ dominio: w.dominio }, id, base).replace(/^https?:\/\//, "") : undefined });
        return c.origen === "ia" ? "Borrador armado, con el texto escrito para este trabajo. Revísalo." : "Borrador armado con el texto de base. Corrígelo con lo que hizo distinto a este trabajo.";
      }
      if (accion === "guardar") { editarCaso(id, { nombre: campo("nombre"), slug: campo("slug"), anio: campo("anio"), servicios: campo("servicios"), sector: campo("sector"), texto: campo("texto"), web: campo("web"), permiso: f.get("permiso") === "si" }, yo); return "Caso guardado."; }
      if (accion === "listo") { editarCaso(id, { nombre: campo("nombre"), slug: campo("slug"), anio: campo("anio"), servicios: campo("servicios"), sector: campo("sector"), texto: campo("texto"), web: campo("web"), permiso: f.get("permiso") === "si" }, yo); marcarCasoListo(id, true, yo); return "Listo para publicar: copia el código y pídelo en una rama de la web."; }
      if (accion === "borrador") { marcarCasoListo(id, false, yo); return "Volvió a borrador."; }
      throw new Error("Esa acción no existe.");
    });
  } catch (e) {
    redirect(`/estudio/casos?caso=${id}&error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace);
  }
  revalidatePath("/estudio/casos");
  redirect(`/estudio/casos?caso=${id}&ok=${encodeURIComponent(aviso)}`, RedirectType.replace);
}
