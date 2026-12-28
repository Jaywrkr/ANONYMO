// La marca con que se dibujan las piezas de contenido de un cliente (sistema/228): su nombre, su dirección, sus colores y su plantilla.
import { pielesDeContenido, type ContenidoMuestra } from "@anonymo/pipeline";
import type { MarcaBanco } from "@/components/contenido/BancoContenido";

export function marcaBanco(w: ContenidoMuestra, direccion: string): MarcaBanco {
  return { nombre: w.nombre, direccion: direccion.replace(/^https?:\/\//, "").replace(/\/$/, ""), plantilla: w.plantilla, pieles: pielesDeContenido(w) };
}
