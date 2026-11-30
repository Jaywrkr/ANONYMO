// La muestra de un prospecto (sistema/72): una idea de su web, hecha por Unmake con lo que ya se sabe del negocio.
// Es pública (llega por WhatsApp), no se indexa y no muestra nada interno: ni puntaje, ni notas, ni lo que falla en su web.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorMuestra, contenidoMuestra, fotosDeRubro, fotosLibres, avisarUso, idMuestraValido, leerProspectos, FOTOS_MAX, numeroInternacional, OFERTA, precio, precioDe, rotar } from "@anonymo/pipeline";
import { MuestraVariante, type Credito } from "@/components/muestra/MuestraVariante";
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
  // Sin fotos suyas: fotos de ejemplo de su rubro, elegidas a mano (sistema/131; las de Google Maps se veían mal).
  // Si su rubro no tiene fotos elegidas, las de la búsqueda de Unsplash.
  let fotos = propias, creditos: Credito[] = [];
  if (!propias.length) {
    const elegidas = fotosDeRubro(p.rubro);
    const extra = rotar(elegidas.length ? elegidas : await fotosLibres(p.rubro).catch(() => []), id).slice(0, 10);
    fotos = extra.map((x) => x.url);
    if (extra.length) creditos = [{ fuente: extra[0]!.fuente, enlace: extra[0]!.fuente === "Unsplash" ? "https://unsplash.com/?utm_source=unmake&utm_medium=referral" : "https://www.pexels.com", autores: [...new Set(extra.map((x) => x.autor))] }];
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
