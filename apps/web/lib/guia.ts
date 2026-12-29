// El paso a paso de una venta (sistema/146): en qué paso va un negocio, sacado de lo que de verdad pasó.
// Sirve igual para un negocio de prueba y para un cliente real. Sin nada del servidor.
import type { VistaProspecto } from "@/lib/clientes";

export type PasoGuia = "crear" | "revisar" | "enviar" | "esperar" | "conversar" | "cobrar" | "publicar" | "listo";
export interface WebGuia { activa: boolean; hay: boolean; url?: string }

export const PASOS_GUIA: { id: PasoGuia; nombre: string }[] = [
  { id: "crear", nombre: "Crear el negocio de prueba" },
  { id: "revisar", nombre: "Revisar su muestra" },
  { id: "enviar", nombre: "Mandarle el WhatsApp" },
  { id: "esperar", nombre: "Esperar su «La quiero»" },
  // Desde sistema/256 primero se conversa: el negocio escribe por WhatsApp, se elige su plan y recién se cobra.
  { id: "conversar", nombre: "Conversar y elegir su plan" },
  { id: "cobrar", nombre: "Cobrar para empezar" },
  { id: "publicar", nombre: "Personalizar y publicar" },
  { id: "listo", nombre: "Entregar y enseñarle" },
];

export function pasoGuia(p: VistaProspecto | undefined, web?: WebGuia): PasoGuia {
  if (!p) return "crear";
  if (web?.activa) return "listo";
  if (p.pago) return "publicar";
  // Quien ya recibió el pedido de pago sigue en el cobro aunque no tenga plan anotado (ventas de antes de la 256).
  if (p.quiere || p.acepto) return p.plan || p.cobro ? "cobrar" : "conversar";
  if (p.estado !== "nuevo" || p.contactado) return "esperar";
  if (p.aprobada) return "enviar";
  return "revisar";
}
