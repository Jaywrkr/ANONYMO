// Hoy (sistema/144): qué hay en cada paso. Sin nada del servidor: lo usan la página (para abrir el paso correcto) y el navegador.
import type { VistaProspecto } from "@/lib/clientes";
import { armarTanda, calientes } from "@/lib/tanda";

export type Paso = "revisar" | "enviar" | "cobrar" | "publicar";
export interface WebDe { activa: boolean; url: string; editar: string; vista: string; calidad?: { nota: number; faltan: { texto: string; grave: boolean }[]; graves: boolean } }

/** Lo que hay en cada paso, calculado igual en el servidor (para abrir el paso correcto) y en el navegador. */
export function colas(lista: VistaProspecto[], tope: number, webs: Record<string, WebDe>, publicados: Set<string> = new Set()) {
  const t = armarTanda(lista, tope);
  // Solo se revisa lo que hace falta para hoy: las pruebas y lo que entra en el tope que queda.
  const faltan = Math.max(0, t.quedan - t.propuestos.filter((p) => !p.prueba).length);
  const revisar = [...t.porAprobar.filter((p) => p.prueba), ...t.porAprobar.filter((p) => !p.prueba).slice(0, faltan)];
  const enviar = [...t.seguimientos, ...(t.quedan > 0 ? t.propuestos : t.propuestos.filter((p) => p.prueba))];
  // Los que ya subieron su comprobante, primero (sistema/159): solo falta aprobarlos.
  // Quien arma su web por su cuenta (sistema/243) no paga la web: sale en Cuidar, con su guía y su primer mes.
  const cobrar = calientes(lista).filter((p) => !p.pago && !p.sola).sort((a, b) => Number(!!b.comprobante) - Number(!!a.comprobante));
  const publicar = lista.filter((p) => p.pago && p.proyectoId && !publicados.has(p.id) && !webs[p.proyectoId]?.activa);
  return { revisar, enviar, cobrar, publicar, t };
}

/** El primer paso con algo, empezando por la plata: cobrar y publicar antes que mandar más mensajes. */
export const pasoInicial = (c: ReturnType<typeof colas>): Paso =>
  c.cobrar.length ? "cobrar" : c.publicar.length ? "publicar" : c.revisar.length ? "revisar" : "enviar";

