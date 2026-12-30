// El orden del Inicio según quién entra (sistema/259). Todos ven todo; cambia qué va primero. Arriba queda fijo lo que
// no espera («Ahora mismo») y lo propio («Tu día»); después van los dos productos del estudio, en el orden de cada uno.
// No se mueve a mano: es una decisión del estudio, y se cambia aquí.
import type { Socio } from "./sesion";

export type BloqueInicio = "webs" | "contenido";
export const ORDEN_INICIO: Record<Socio, [BloqueInicio, BloqueInicio]> = {
  jay: ["webs", "contenido"],
  luna: ["contenido", "webs"],
};
export const ordenInicio = (yo: Socio) => ORDEN_INICIO[yo] ?? ORDEN_INICIO.jay;
