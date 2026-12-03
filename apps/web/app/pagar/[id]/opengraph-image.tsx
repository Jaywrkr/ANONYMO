// La tarjeta del enlace de pago en WhatsApp (sistema/172): de quién es la web y cuánto transferir. Se ve seria antes de abrirla.
import { buscarPorMuestra, cuentaWeb, idMuestraValido, leerProspectos, nombreDe } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { tarjeta, UNMAKE, usdTexto } from "@/lib/og-tarjeta";
import { tamano, tipo } from "@/lib/og";

export const size = tamano;
export const contentType = tipo;
export const alt = "Pago de la web, por transferencia";

export default async function Imagen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let nombre = "tu negocio", linea = "Por transferencia";
  try {
    if (portalActivo() && idMuestraValido(id)) {
      const p = buscarPorMuestra((await leerProspectos()).prospectos, id);
      if (p && p.estado !== "descartado") {
        nombre = nombreDe(p);
        const k = cuentaWeb(p);
        linea = p.pago ? (k.faltaSaldo > 0.009 ? `Saldo: ${usdTexto(k.faltaSaldo)} con IVA` : "Pagada completa. Gracias.") : `Primer pago: ${usdTexto(k.faltaAnticipo || k.anticipo)} con IVA`;
      }
    }
  } catch { /* va la genérica */ }
  return tarjeta({ ...UNMAKE, marca: true, arriba: "La web de", nombre, linea, abajo: "Por transferencia · subes el comprobante y listo" });
}
