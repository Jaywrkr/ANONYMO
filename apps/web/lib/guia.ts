// El paso a paso de una venta (sistema/146): en qué paso va un negocio, sacado de lo que de verdad pasó.
// Sirve igual para un negocio de prueba y para un cliente real. Sin nada del servidor.
import type { VistaProspecto } from "@/lib/clientes";

export type PasoGuia = "crear" | "revisar" | "enviar" | "esperar" | "cobrar" | "publicar" | "listo";
export interface WebGuia { activa: boolean; hay: boolean; url?: string }

export const PASOS_GUIA: { id: PasoGuia; nombre: string }[] = [
  { id: "crear", nombre: "Crear el negocio de prueba" },
  { id: "revisar", nombre: "Revisar su muestra" },
  { id: "enviar", nombre: "Mandarle el WhatsApp" },
  { id: "esperar", nombre: "Esperar su «La quiero»" },
  { id: "cobrar", nombre: "Cobrarle" },
  { id: "publicar", nombre: "Publicar su web" },
  { id: "listo", nombre: "Entregada" },
];

export function pasoGuia(p: VistaProspecto | undefined, web?: WebGuia): PasoGuia {
  if (!p) return "crear";
  if (web?.activa) return "listo";
  if (p.pago) return "publicar";
  if (p.quiere || p.acepto) return "cobrar";
  if (p.estado !== "nuevo" || p.contactado) return "esperar";
  if (p.aprobada) return "enviar";
  return "revisar";
}
