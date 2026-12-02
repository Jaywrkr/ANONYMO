// La muestra de un prospecto (sistema/72): una idea de su web, hecha por Unmake con lo que ya se sabe del negocio.
// Es pública (llega por WhatsApp), no se indexa y no muestra nada interno: ni puntaje, ni notas, ni lo que falla en su web.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorMuestra, contenidoMuestra, idMuestraValido, leerProspectos, FOTOS_MAX, numeroInternacional, OFERTA, precio, precioDe, PLANES } from "@anonymo/pipeline";
import { fotosDeMuestra } from "@/lib/web-unmake";
import { MuestraVariante } from "@/components/muestra/MuestraVariante";
import { portalActivo } from "@/lib/estudio";
import { Visto } from "./Visto";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams?: Promise<{ previa?: string }> };

async function cargar(id: string) {
  if (!portalActivo() || !idMuestraValido(id)) return undefined;
  const l = await leerProspectos();
  const p = buscarPorMuestra(l.prospectos, id);
  if (!p || p.estado === "descartado") return undefined;
  // Sus fotos o las elegidas para su rubro (sistema/131); lo mismo usa su web final (sistema/138).
  const { fotos, creditos, propias } = await fotosDeMuestra(p);
  return { c: contenidoMuestra(p), numero: numeroInternacional(l.numero), monto: precioDe(p, OFERTA.web.precio), fotos, creditos, propias };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await cargar(id).catch(() => undefined);
  if (!d) return { title: "Muestra", robots: { index: false, follow: false } };
  // Es lo que se ve en la vista previa de WhatsApp.
  return {
    // La tarjeta de WhatsApp (sistema/145): su nombre primero y una razón para abrirla; la imagen la pone opengraph-image.
    title: `${d.c.nombre}: así podría verse su web`,
    description: "Una idea hecha para ustedes, sin compromiso. Ábrela en el celular.",
    robots: { index: false, follow: false },
    openGraph: { title: `${d.c.nombre}: así podría verse su web`, description: "Una idea hecha para ustedes, sin compromiso. Ábrela en el celular.", siteName: "Unmake", type: "website" },
  };
}

export default async function Muestra({ params, searchParams }: Props) {
  // En las vistas previas del estudio (sistema/143) no va la cortina de entrada: se ve la web de una.
  const previa = (await searchParams)?.previa === "1";
  const { id } = await params;
  const d = await cargar(id);
  if (!d) notFound();
  const { c, numero, monto, fotos, creditos, propias } = d;
  return (
    <>
      <MuestraVariante c={c} fotos={fotos} creditos={creditos} portada saludo={!previa} />
      <Visto id={id} nombre={c.nombre} c={c} fotos={propias} fotosMax={FOTOS_MAX} numero={numero} oferta={{ dias: OFERTA.web.dias, precio: precio(monto), mes: { completo: PLANES.pro.precio, sinModulo: PLANES.autonomo.precio } }} />
    </>
  );
}
