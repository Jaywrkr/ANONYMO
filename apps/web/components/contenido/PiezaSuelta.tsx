"use client";

// Una sola pieza dibujada, para verla al lado del formulario cuando se corrige en el estudio (sistema/228).
import type { PiezaContenido } from "@anonymo/pipeline";
import { Lienzo, useMarcaPieza, type MarcaBanco } from "./BancoContenido";

export function PiezaSuelta({ pieza, marca }: { pieza: PiezaContenido; marca: MarcaBanco }) {
  const { m, lista } = useMarcaPieza(marca);
  return <Lienzo pieza={pieza} m={m} lista={lista} ancho={720} />;
}
