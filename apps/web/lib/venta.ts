// Desde sistema/243 hay un segundo camino: el negocio arma su web él mismo (empezarSola) y sale en vivo al confirmarse su
// primer mes (publicarSola). Lo de abajo es el camino en que la armamos nosotros.
// La venta de una web en dos pasos (sistema/144). Sin formulario de pedido ni plan de Atlas: la web ya existe, es su muestra.
// 1. «Ya pagó»: se crea su proyecto con su web en borrador, desde la muestra que vio, y el negocio pasa a cliente.
// 2. «Publicar»: su web sale en vivo y queda listo el mensaje con su web y su panel para mandárselo por WhatsApp.
import {
  PLANES, guardarEstadoMiWeb, activarMiWeb, aplicarCambio, bitacora, cambiarProspectos, contenidoMuestra, crear, crearWebDePlantilla, existe, idFicha,
  leerMiWeb, leerProspectos, nombreDe, nubeActiva, pedidoDesdeProspecto, planificar, proyectosEnNube, publicarAutoservicio, slug, tokenPortal, type Pedido, type Prospecto, type QuienMiWeb,
} from "@anonymo/pipeline";
import { conNube, traer } from "@/lib/nube";
import { fotosDeMuestra, SUBDOMINIOS_RESERVADOS, urlWeb } from "@/lib/web-unmake";

/** El mensaje con su web y su panel (el mismo que manda «Su web» en el estudio). */
export const mensajePanel = (direccion: string, panel: string) =>
  `Hola, ya está lista tu web: ${direccion}\n\nDesde aquí la cambias tú mismo desde el celular (fotos, servicios, horario y avisos): ${panel}\n\nGuárdalo en tu pantalla de inicio para tenerlo a mano. Si algún día lo pierdes, pídelo en ${panel.replace(/^https?:\/\//, "").replace(/\/.*$/, "")}/mi-panel`;

/**
 * Crea el proyecto de un negocio con su web en borrador, desde la muestra que vio. Devuelve su id. La usan «Ya pagó»
 * (la arma el equipo) y «La armo yo» en su muestra (sistema/243: la arma él, sin pasar por nadie).
 */
async function proyectoDeMuestra(p: Prospecto, quien: QuienMiWeb, base: string, nota: (cliente: string) => string, autoservicio = false): Promise<string> {
  const { fotos, creditos } = await fotosDeMuestra(p);
  const cliente = nombreDe(p).slice(0, 80);
  // El nombre del proyecto es también su dirección (nombre.unmake.studio): único y sin chocar con lo del estudio.
  const usados = new Set(nubeActiva() ? await proyectosEnNube() : []);
  const raiz = slug(cliente);
  let id = raiz;
  for (let i = 2; usados.has(id) || existe(id) || SUBDOMINIOS_RESERVADOS.has(id); i++) id = `${raiz}-${i}`;
  const pedido: Pedido = { id, cliente, ficha: idFicha(p.nombre), tipo: "web", descripcion: pedidoDesdeProspecto(p, new Date(), base), creado: new Date().toISOString() };
  const nuevo = id;
  await conNube([nuevo], () => {
    crear(pedido, planificar(pedido), "plan");
    bitacora(nuevo, nota(cliente));
    crearWebDePlantilla(nuevo, { prospecto: p.id, contenido: contenidoMuestra(p), fotos, creditos }, quien, autoservicio);
    // Quien la arma solo entra con su enlace desde el primer momento.
    if (autoservicio) tokenPortal(nuevo);
  });
  return nuevo;
}

/** «Ya pagó»: crea su proyecto y su web desde la muestra. Si ya tiene proyecto, solo se asegura de que tenga su web. Devuelve el id del proyecto. */
export async function cerrarVenta(pid: string, yo: "jay" | "luna", base: string): Promise<string> {
  const p = (await leerProspectos()).prospectos[pid];
  if (!p) throw new Error("No encontramos ese negocio. Recarga la página.");
  if (p.estado === "descartado") throw new Error("Este negocio está descartado. Vuélvelo a activar en la lista antes de cobrarle.");
  let id = p.proyecto;
  if (!id) {
    id = await proyectoDeMuestra(p, yo, base, (cliente) => `${yo === "luna" ? "Luna" : "Jay"} confirmó el pago de ${cliente}. Su web sale de la muestra que vio.`);
  } else {
    const ya = id;
    const { fotos, creditos } = await fotosDeMuestra(p);
    await conNube([ya], () => { if (!leerMiWeb(ya)?.plantilla) crearWebDePlantilla(ya, { prospecto: p.id, contenido: contenidoMuestra(p), fotos, creditos }, yo); });
  }
  const proyecto = id;
  // Su web nace con el plan que eligió al conversar (sistema/256); sin elegir, con el de su muestra.
  if (p.plan && PLANES[p.plan].disponible) {
    const plan = p.plan;
    await conNube([proyecto], () => { const e = leerMiWeb(proyecto); if (e && !e.activa && e.plan !== plan) { e.plan = plan; guardarEstadoMiWeb(proyecto, e); } });
  }
  await cambiarProspectos((l) => { const x = l.prospectos[pid]; if (x) aplicarCambio(x, { estado: "cliente", proyecto, pago: true }, yo); });
  return proyecto;
}

/**
 * «La armo yo» en su muestra (sistema/243): el negocio empieza su web por su cuenta. Se crea su proyecto con la web en
 * borrador y se le devuelve la dirección de su guía. Si ya la había empezado, vuelve a la misma guía; si su web ya está
 * en línea o la estamos haciendo nosotros, no se toca nada y se le dice.
 */
export async function empezarSola(pid: string, base: string): Promise<{ panel: string; nueva: boolean; nombre: string } | { motivo: "publicada" | "equipo"; nombre: string }> {
  const p = (await leerProspectos()).prospectos[pid];
  if (!p || p.estado === "descartado") throw new Error("Esta muestra ya no está disponible.");
  const nombre = nombreDe(p);
  const guia = (id: string, token: string) => `${base}/portal/${id}/mi-web?t=${token}`;
  if (p.proyecto) {
    const id = p.proyecto;
    await traer(id);
    const e = existe(id) ? leerMiWeb(id) : undefined;
    // Con la web ya en línea, su muestra deja de abrir su panel: ese enlace lo tiene él.
    if (e?.activa || e?.publicada) return { motivo: "publicada", nombre };
    if (!e?.autoservicio) return { motivo: "equipo", nombre };
    return { panel: guia(id, await conNube([id], () => tokenPortal(id))), nueva: false, nombre };
  }
  const id = await proyectoDeMuestra(p, "cliente", base, (cliente) => `${cliente} empezó a armar su web por su cuenta, desde su muestra.`, true);
  await cambiarProspectos((l) => {
    const x = l.prospectos[pid];
    if (!x) return;
    // Un negocio que arma su web ya respondió, aunque no haya escrito.
    aplicarCambio(x, { proyecto: id, ...(x.estado === "nuevo" || x.estado === "contactado" ? { estado: "respondio" as const } : {}) }, "cliente");
    x.sola = new Date().toISOString();
    (x.historial ??= []).push({ cuando: x.sola, que: "Empezó a armar su web por su cuenta", por: "cliente" });
  });
  await traer(id);
  return { panel: guia(id, tokenPortal(id)), nueva: true, nombre };
}

/**
 * «Aprobar y publicar» (sistema/243): llegó el primer mes de un negocio que armó su web. Su web sale en vivo, queda como
 * cliente y se devuelve el mensaje con su web y su panel para mandárselo.
 */
export async function publicarSola(id: string, yo: "jay" | "luna", base: string, recibido?: { monto?: number; fecha?: string; nota?: string }) {
  const r = await conNube([id], () => {
    const e = publicarAutoservicio(id, yo, recibido);
    const direccion = urlWeb(e, id, base);
    const panel = `${base}/portal/${id}/mi-web?t=${tokenPortal(id)}`;
    return { direccion, panel, mensaje: mensajePanel(direccion, panel), prospecto: e.plantilla!.prospecto };
  });
  await cambiarProspectos((l) => { const x = l.prospectos[r.prospecto]; if (x) aplicarCambio(x, { estado: "cliente", proyecto: id, pago: true }, yo); });
  return r;
}

/** «Publicar»: su web en vivo. Devuelve su dirección, su panel y el mensaje para mandárselo. */
export async function publicarVenta(id: string, yo: "jay" | "luna", base: string) {
  return conNube([id], () => {
    const e = leerMiWeb(id);
    if (!e?.plantilla) throw new Error("Este proyecto todavía no tiene su web. Toca «Ya pagó» de nuevo.");
    const token = tokenPortal(id);
    const vivo = e.activa ? e : activarMiWeb(id, yo, e.plan);
    // Al publicar por primera vez, su asistente sale encendido (sistema/167): ya sabe su horario, dirección y servicios.
    if (!e.activa && !e.publicada && PLANES[vivo.plan].asistente && !vivo.asistente.activo) {
      vivo.asistente.activo = true;
      guardarEstadoMiWeb(id, vivo);
    }
    const direccion = urlWeb(vivo, id, base);
    const panel = `${base}/portal/${id}/mi-web?t=${token}`;
    return { direccion, panel, mensaje: mensajePanel(direccion, panel) };
  });
}
