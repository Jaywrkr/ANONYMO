// La muestra de un prospecto (sistema/72): una idea de su web, hecha por Unmake con lo que ya se sabe del negocio.
// Es pública (llega por WhatsApp), no se indexa y no muestra nada interno: ni puntaje, ni notas, ni lo que falla en su web.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorMuestra, contenidoMuestra, fotosDelLugar, fotosLibres, avisarUso, idMuestraValido, leerProspectos, FOTOS_MAX, nombreDe, numeroInternacional, OFERTA, precio, precioDe, rotar } from "@anonymo/pipeline";
import { MuestraVariante } from "@/components/muestra/MuestraVariante";
import { ColorMuestra } from "@/components/muestra/ColorMuestra";
import { portalActivo } from "@/lib/estudio";
import { Visto } from "./Visto";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function cargar(id: string) {
  if (!portalActivo() || !idMuestraValido(id)) return undefined;
  const l = await leerProspectos();
  const p = buscarPorMuestra(l.prospectos, id);
  if (!p || p.estado === "descartado") return undefined;
  // El sello de tiempo hace que el navegador pida la foto nueva cuando el negocio la cambia.
  const sello = encodeURIComponent(p.actualizado.slice(0, 19));
  const propias = Array.from({ length: Math.min(p.fotos ?? 0, FOTOS_MAX) }, (_, i) => `/m/${id}/fotos/${i + 1}?v=${sello}`);
  // Sin fotos suyas (sistema/130): las del negocio en Google Maps y, si son pocas, fotos libres de su rubro.
  let fotos = propias, creditos: string[] = [];
  if (!propias.length) {
    const [google, libres] = await Promise.all([fotosDelLugar(p.id, nombreDe(p)).catch(() => []), fotosLibres(p.rubro).catch(() => [])]);
    const deGoogle = google.slice(0, 4).map((_, i) => `/m/${id}/g/${i + 1}`);
    const extra = google.length >= 3 ? [] : rotar(libres, id).slice(0, 4 - deGoogle.length);
    fotos = [...deGoogle, ...extra.map((x) => x.url)];
    creditos = [
      ...(deGoogle.length ? [`Google Maps${google.slice(0, deGoogle.length).some((g) => g.autor) ? ` (${[...new Set(google.slice(0, deGoogle.length).map((g) => g.autor).filter(Boolean))].slice(0, 3).join(", ")})` : ""}`] : []),
      ...(extra.length ? [`${extra[0]!.fuente} (${[...new Set(extra.map((x) => x.autor))].join(", ")})`] : []),
    ];
    avisarUso(extra);
  }
  return { c: contenidoMuestra(p), numero: numeroInternacional(l.numero), monto: precioDe(p, OFERTA.web.precio), fotos, creditos, propias: propias.length };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await cargar(id).catch(() => undefined);
  if (!d) return { title: "Muestra", robots: { index: false, follow: false } };
  // Es lo que se ve en la vista previa de WhatsApp.
  return {
    title: `Idea de web para ${d.c.nombre}`,
    description: "Una muestra hecha por Unmake. Ábrela para verla en tu celular.",
    robots: { index: false, follow: false },
    openGraph: { title: `Idea de web para ${d.c.nombre}`, description: "Una muestra hecha por Unmake. Ábrela para verla en tu celular.", siteName: "Unmake" },
  };
}

export default async function Muestra({ params }: Props) {
  const { id } = await params;
  const d = await cargar(id);
  if (!d) notFound();
  const { c, numero, monto, fotos, creditos, propias } = d;
  return (
    <>
      <MuestraVariante c={c} fotos={fotos} creditos={creditos} portada saludo barra={<ColorMuestra id={id} plantilla={c.plantilla} tono={c.tono} inicial={c.color} />} />
      <Visto id={id} nombre={c.nombre} c={c} fotos={propias} fotosMax={FOTOS_MAX} numero={numero} oferta={{ dias: OFERTA.web.dias, precio: precio(monto) }} />
    </>
  );
}
