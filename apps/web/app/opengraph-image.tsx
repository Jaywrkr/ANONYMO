import { imagen, tamano, tipo } from "@/lib/og";

export const size = tamano;
export const contentType = tipo;
export const alt = "Unmake";

export default function Imagen() {
  return imagen({ etiqueta: "unmake.studio", titulo: "Agencia creativa.", bajada: "Estrategia, marca, web y contenido para negocios que quieren verse como lo que son." });
}
