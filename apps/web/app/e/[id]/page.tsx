// El adelanto de estrategia de un prospecto (sistema/232): las tres primeras partes de su estrategia, hechas con lo que
// su negocio ya muestra en Google, con la marca de Unmake. Es pública (llega por WhatsApp junto a su muestra), no se
// indexa, no cuesta IA (sale de la base de su rubro) y no muestra nada interno. Usa la misma dirección que su muestra.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorMuestra, contenidoMuestra, estrategiaBase, idMuestraValido, leerProspectos, numeroInternacional, precioServicio, servicioOferta } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { DocumentoEstrategia } from "@/components/estrategia/DocumentoEstrategia";
import { VistoAdelanto } from "@/components/estrategia/VistoAdelanto";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

async function cargar(id: string) {
  if (!portalActivo() || !idMuestraValido(id)) return undefined;
  const l = await leerProspectos();
  const p = buscarPorMuestra(l.prospectos, id);
  if (!p || p.estado === "descartado") return undefined;
  return { e: estrategiaBase(contenidoMuestra(p)), numero: numeroInternacional(l.numero) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await cargar((await params).id).catch(() => undefined);
  return { title: d ? `${d.e.negocio} · un adelanto de tu estrategia` : "Estrategia", description: d ? "Lo que vendes de verdad, a quién le hablas y tus tres mensajes. Hecho por Unmake." : undefined, robots: { index: false, follow: false } };
}

export default async function AdelantoEstrategia({ params }: Props) {
  const { id } = await params;
  const d = await cargar(id);
  if (!d) notFound();
  const s = servicioOferta("estrategia")!;
  const texto = encodeURIComponent(`Hola, vi el adelanto de la estrategia de ${d.e.negocio} y quiero la completa.`);
  return (<>
    <DocumentoEstrategia e={d.e} corta precio={precioServicio(s)} contacto={d.numero ? `https://wa.me/${d.numero.replace(/\D/g, "")}?text=${texto}` : undefined} />
    <VistoAdelanto id={id} />
  </>);
}
