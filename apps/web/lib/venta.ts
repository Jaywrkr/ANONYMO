// La venta de una web en dos pasos (sistema/144). Sin formulario de pedido ni plan de Atlas: la web ya existe, es su muestra.
// 1. «Ya pagó»: se crea su proyecto con su web en borrador, desde la muestra que vio, y el negocio pasa a cliente.
// 2. «Publicar»: su web sale en vivo y queda listo el mensaje con su web y su panel para mandárselo por WhatsApp.
import {
  PLANES, guardarEstadoMiWeb, activarMiWeb, aplicarCambio, bitacora, cambiarProspectos, contenidoMuestra, crear, crearWebDePlantilla, existe, idFicha,
  leerMiWeb, leerProspectos, nombreDe, nubeActiva, pedidoDesdeProspecto, planificar, proyectosEnNube, slug, tokenPortal, type Pedido,
} from "@anonymo/pipeline";
import { conNube } from "@/lib/nube";
import { fotosDeMuestra, SUBDOMINIOS_RESERVADOS, urlWeb } from "@/lib/web-unmake";

/** El mensaje con su web y su panel (el mismo que manda «Su web» en el estudio). */
export const mensajePanel = (direccion: string, panel: string) =>
  `Hola, ya está lista tu web: ${direccion}\n\nDesde aquí la cambias tú mismo desde el celular (fotos, servicios, horario y avisos): ${panel}\n\nGuárdalo en tu pantalla de inicio para tenerlo a mano.`;

/** «Ya pagó»: crea su proyecto y su web desde la muestra. Si ya tiene proyecto, solo se asegura de que tenga su web. Devuelve el id del proyecto. */
export async function cerrarVenta(pid: string, yo: "jay" | "luna", base: string): Promise<string> {
  const p = (await leerProspectos()).prospectos[pid];
  if (!p) throw new Error("No encontramos ese negocio. Recarga la página.");
  if (p.estado === "descartado") throw new Error("Este negocio está descartado. Vuélvelo a activar en la lista antes de cobrarle.");
  const { fotos, creditos } = await fotosDeMuestra(p);
  let id = p.proyecto;
  if (!id) {
    const cliente = nombreDe(p).slice(0, 80);
    // El nombre del proyecto es también su dirección (nombre.unmake.studio): único y sin chocar con lo del estudio.
    const usados = new Set(nubeActiva() ? await proyectosEnNube() : []);
    const raiz = slug(cliente);
    id = raiz;
    for (let i = 2; usados.has(id) || existe(id) || SUBDOMINIOS_RESERVADOS.has(id); i++) id = `${raiz}-${i}`;
    const pedido: Pedido = { id, cliente, ficha: idFicha(p.nombre), tipo: "web", descripcion: pedidoDesdeProspecto(p, new Date(), base), creado: new Date().toISOString() };
    const nuevo = id;
    await conNube([nuevo], () => {
      crear(pedido, planificar(pedido), "plan");
      bitacora(nuevo, `${yo === "luna" ? "Luna" : "Jay"} confirmó el pago de ${cliente}. Su web sale de la muestra que vio.`);
      crearWebDePlantilla(nuevo, { prospecto: p.id, contenido: contenidoMuestra(p), fotos, creditos }, yo);
    });
  } else {
    const ya = id;
    await conNube([ya], () => { if (!leerMiWeb(ya)?.plantilla) crearWebDePlantilla(ya, { prospecto: p.id, contenido: contenidoMuestra(p), fotos, creditos }, yo); });
  }
  const proyecto = id;
  await cambiarProspectos((l) => { const x = l.prospectos[pid]; if (x) aplicarCambio(x, { estado: "cliente", proyecto, pago: true }, yo); });
  return proyecto;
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
