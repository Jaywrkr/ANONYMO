"use server";
import { agregarEnVercel, quitarDeVercel } from "@/lib/vercel-dominios";
// La web en vivo del cliente (sistema/98): solo Jay o Luna la ponen en vivo, cambian su plan o la sacan de línea.
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import { armarContenido, editarPieza, mostrarContenido, quitarPieza, armarEstrategia, editarEstrategia, mostrarEstrategia, guardarEstadoMiWeb, leerMiWeb, activarMiWeb, apagarMiWeb, contenidoMuestra, crearWebDePlantilla, limpiarDominio, ponerDominio, unirDominio, esPlan, leerProspectos, PLANES, resolverPendiente, tokenPortal, usarVersionNueva } from "@anonymo/pipeline";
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
        const plan = String(f.get("plan") ?? "presencia");
        if (!esPlan(plan)) throw new Error("Ese plan no existe.");
        if (!PLANES[plan].disponible) throw new Error(`El plan ${PLANES[plan].nombre} todavía no se puede contratar: falta el cobro en línea.`);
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

/** La etiqueta de Google Search Console para su dominio propio (sistema/161): se pega el código o la etiqueta entera. */
export async function accionGoogle(f: FormData) {
  await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const crudo = String(f.get("codigo") ?? "").trim();
  // Acepta `<meta name="google-site-verification" content="XYZ" />` o solo `XYZ`.
  const codigo = (crudo.match(/content=["']([^"']+)["']/)?.[1] ?? crudo).trim();
  if (codigo && !/^[A-Za-z0-9_-]{10,100}$/.test(codigo)) redirect(`/estudio/${id}/web?error=${encodeURIComponent("Ese código no parece de Google. Copia la etiqueta HTML que da Search Console.")}#google`, RedirectType.replace);
  await conNube([id], () => {
    const e = leerMiWeb(id);
    if (!e) throw new Error("Esta web no existe.");
    if (codigo) e.googleVerificacion = codigo; else delete e.googleVerificacion;
    guardarEstadoMiWeb(id, e);
  });
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent(codigo ? "Listo: la etiqueta ya está en su web. Vuelve a Search Console y toca «Verificar»." : "Etiqueta quitada.")}#google`, RedirectType.replace);
}

/** Un enlace nuevo para su panel (sistema/164): el anterior deja de servir. Por si lo perdió o lo reenvió a quien no debía. */
export async function accionNuevoEnlace(f: FormData) {
  await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  await conNube([id], () => { tokenPortal(id, true); });
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent("Listo: su panel tiene un enlace nuevo y el anterior ya no sirve. Mándale el nuevo por WhatsApp.")}#panel`, RedirectType.replace);
}

/** Un mensaje que el cliente dejó en su panel (sistema/176): «Ya lo resolví» lo saca de la lista. Queda en el historial. */
export async function accionMensajeResuelto(f: FormData) {
  await exigirEstudio();
  const id = String(f.get("id") ?? "");
  const fecha = String(f.get("fecha") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id) || !fecha) return;
  await conNube([id], () => resolverPendiente(id, fecha));
  revalidatePath(`/estudio/${id}/web`);
  redirect(`/estudio/${id}/web?ok=${encodeURIComponent("Listo: quedó como resuelto.")}#cliente`, RedirectType.replace);
}

/** La estrategia del cliente (sistema/227): armarla, corregirla y decidir si la ve en su panel. */
export async function accionEstrategia(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const accion = String(f.get("accion") ?? "");
  const campo = (k: string) => (f.has(k) ? String(f.get(k) ?? "") : undefined);
  let aviso = "";
  try {
    aviso = await conNube([id], async () => {
      if (accion === "armar") { const e = await armarEstrategia(id, yo); return e.origen === "ia" ? `Estrategia armada a su medida (versión ${e.version}). Revísala antes de mostrársela.` : `Estrategia armada con la base de su rubro (versión ${e.version}). Revísala y corrige lo que no sea suyo.`; }
      if (accion === "guardar") { const e = editarEstrategia(id, { esencia: campo("esencia"), promesa: campo("promesa"), mensajes: campo("mensajes"), si: campo("si"), no: campo("no"), publico: campo("publico"), canales: campo("canales"), temas: campo("temas"), primeros: campo("primeros"), medir: campo("medir") }, yo); return e.visible ? "Guardada. El cliente ya ve los cambios en su panel." : "Guardada."; }
      if (accion === "mostrar") { mostrarEstrategia(id, true, yo); return "Listo: el cliente ya la ve en su panel, en «Estrategia»."; }
      if (accion === "ocultar") { mostrarEstrategia(id, false, yo); return "El cliente ya no la ve en su panel."; }
      throw new Error("Esa acción no existe.");
    });
  } catch (e) {
    redirect(`/estudio/${id}/web/estrategia?error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace);
  }
  revalidatePath(`/estudio/${id}/web/estrategia`);
  redirect(`/estudio/${id}/web/estrategia?ok=${encodeURIComponent(aviso)}`, RedirectType.replace);
}

/** El contenido del cliente (sistema/228): armar su banco, corregir o quitar una pieza y decidir si lo ve en su panel. */
export async function accionContenido(f: FormData) {
  const yo = await exigirEstudio();
  const id = String(f.get("id") ?? "");
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const accion = String(f.get("accion") ?? "");
  const pieza = String(f.get("pieza") ?? "");
  const campo = (k: string) => (f.has(k) ? String(f.get(k) ?? "") : undefined);
  let aviso = "";
  try {
    aviso = await conNube([id], async () => {
      if (accion === "armar") { const b = await armarContenido(id, yo); return b.origen === "ia" ? `Banco armado: ${b.piezas.length} piezas, las de sus temas escritas a su medida. Revísalas antes de mostrárselas.` : `Banco armado: ${b.piezas.length} piezas, con las de su rubro. Revísalas y corrige lo que no sea suyo.`; }
      if (accion === "guardar") { const b = editarPieza(id, pieza, { tema: campo("tema"), formato: campo("formato"), titular: campo("titular"), lineas: campo("lineas"), texto: campo("texto"), guia: campo("guia"), piel: campo("piel"), foto: campo("foto") }, yo); return b.visible ? "Pieza guardada. El cliente ya ve el cambio." : "Pieza guardada."; }
      if (accion === "quitar") { const b = quitarPieza(id, pieza, yo); return `Pieza quitada. Quedan ${b.piezas.length}.`; }
      if (accion === "mostrar") { mostrarContenido(id, true, yo); return "Listo: el cliente ya lo ve en su panel, en «Contenido»."; }
      if (accion === "ocultar") { mostrarContenido(id, false, yo); return "El cliente ya no lo ve en su panel."; }
      throw new Error("Esa acción no existe.");
    });
  } catch (e) {
    redirect(`/estudio/${id}/web/contenido?${accion === "guardar" && pieza ? `pieza=${encodeURIComponent(pieza)}&` : ""}error=${encodeURIComponent((e as Error).message)}`, RedirectType.replace);
  }
  revalidatePath(`/estudio/${id}/web/contenido`);
  redirect(`/estudio/${id}/web/contenido?ok=${encodeURIComponent(aviso)}`, RedirectType.replace);
}
