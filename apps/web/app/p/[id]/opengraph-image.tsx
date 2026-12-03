// La tarjeta de la propuesta en WhatsApp (sistema/172): para quién es, cuánto cuesta y que incluye 3 meses.
import { buscarPorMuestra, idMuestraValido, leerProspectos, nombreDe, OFERTA, precioDe } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { tarjeta, UNMAKE } from "@/lib/og-tarjeta";
import { tamano, tipo } from "@/lib/og";

export const size = tamano;
export const contentType = tipo;
export const alt = "Propuesta de web de Unmake";

export default async function Imagen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let nombre = "tu negocio", monto: number | undefined;
  try {
    if (portalActivo() && idMuestraValido(id)) {
      const p = buscarPorMuestra((await leerProspectos()).prospectos, id);
      if (p && p.estado !== "descartado") { nombre = nombreDe(p); monto = precioDe(p, OFERTA.web.precio); }
    }
  } catch { /* va la genérica */ }
  return tarjeta({
    ...UNMAKE,
    marca: true,
    arriba: "Propuesta de web para",
    nombre,
    linea: monto ? `USD ${monto} + IVA · lista en ${OFERTA.web.dias} días hábiles` : `Lista en ${OFERTA.web.dias} días hábiles`,
    abajo: `Con ${OFERTA.plan.mesesIncluidos} meses de plan incluidos · sin letra pequeña`,
  });
}
