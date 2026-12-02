"use server";
import { agregarEnVercel, quitarDeVercel } from "@/lib/vercel-dominios";
// La web en vivo del cliente (sistema/98): solo Jay o Luna la ponen en vivo, cambian su plan o la sacan de línea.
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import { activarMiWeb, apagarMiWeb, contenidoMuestra, crearWebDePlantilla, limpiarDominio, ponerDominio, unirDominio, esPlan, leerProspectos, PLANES, tokenPortal, usarVersionNueva } from "@anonymo/pipeline";
import { estadoWeb, fotosDeMuestra } from "@/lib/web-unmake";
import { exigirEstudio } from "@/lib/estudio";
import { conNube } from "@/lib/nube";

export async function accionWebEnVivo(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const accion = String(f.get("accion") ?? "");
  let aviso = "";
  try {
    aviso = await conNube([id], () => {
      if (accion === "activar" || accion === "plan") {
        const plan = String(f.get("plan") ?? "cuidado");
        if (!esPlan(plan)) throw new Error("Ese plan no existe.");
        tokenPortal(id);
        activarMiWeb(id, yo, plan);
        return accion === "activar" ? `Su web está en vivo con el plan ${PLANES[plan].nombre}.` : `Plan cambiado a ${PLANES[plan].nombre}.`;
      }
      if (accion === "nueva") { const r = usarVersionNueva(id, yo); return `En vivo con la versión ${r.estado.base}.${r.sinEncajar ? ` ${r.sinEncajar} cambios del cliente ya no encajan con lo nuevo: revísalos con él.` : ""}`; }
      if (accion === "apagar") { apagarMiWeb(id, yo); return "Su web ya no está en línea. Los cambios del cliente se guardan."; }
      throw new Error("Esa acción no existe.");
    });
  } catch (e) {
    redirect(`/estudio/${id}/web?error=${encodeURIComponent((e as Error).message)}#en-vivo`, RedirectType.replace);
  }
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent(aviso)}#en-vivo`, RedirectType.replace);
}

/** La web Unmake desde su muestra (sistema/138): la misma plantilla que vio el cliente, con sus datos. Queda en borrador. */
export async function accionWebDeMuestra(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  try {
    const p = Object.values((await leerProspectos()).prospectos).find((x) => x.proyecto === id);
    if (!p) throw new Error("Este proyecto no viene de una muestra de Imán.");
    const { fotos, creditos } = await fotosDeMuestra(p);
    await conNube([id], () => { crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos, creditos }, yo); });
  } catch (e) {
    redirect(`/estudio/${id}/web?error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace);
  }
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent("Su web está lista como borrador. Revísala y ponla en vivo.")}#en-vivo`, RedirectType.replace);
}

/** Su dominio propio (sistema/141): lo anota en su web y en el índice que usa el primer filtro. «Quitar» lo suelta. */
export async function accionDominio(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const quitar = f.get("accion") === "quitar";
  let aviso = "";
  try {
    const d = quitar ? undefined : limpiarDominio(String(f.get("dominio") ?? ""));
    if (!quitar && !d) throw new Error("Escribe el dominio así: clinicasol.com (sin https ni www).");
    // El que tenía antes sale de Vercel; el nuevo entra solo (sistema/157).
    const antes = (await estadoWeb(id).catch(() => undefined))?.dominio;
    const enVercel = d ? await agregarEnVercel(d) : false;
    if (antes && antes !== d) await quitarDeVercel(antes).catch(() => undefined);
    await unirDominio(id, d ?? null);
    await conNube([id], () => { ponerDominio(id, d, yo); });
    aviso = d ? (enVercel ? `Listo: ${d} ya está en Unmake. Falta que apunte aquí (los pasos de abajo).` : `Listo: ${d} es de esta web. Sigue los pasos para conectarlo.`) : "Su web ya no usa su dominio propio.";
  } catch (e) {
    redirect(`/estudio/${id}/web?error=${encodeURIComponent((e as Error).message)}#dominio`, RedirectType.replace);
  }
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent(aviso)}#dominio`, RedirectType.replace);
}
