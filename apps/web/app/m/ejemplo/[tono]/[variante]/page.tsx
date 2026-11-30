// Una plantilla con un negocio de ejemplo (sistema/79): para verla en el estudio y para mostrarla sin datos reales.
import { notFound } from "next/navigation";
import { fotosDeRubro, FOTOS_RUBRO, type PlantillaMuestra, type Tono } from "@anonymo/pipeline";
import { MuestraVariante } from "@/components/muestra/MuestraVariante";
import { Asistente } from "@/components/muestra/Asistente";
import { ejemploMuestra, TONOS, VARIANTES } from "@/lib/ejemplos-muestra";

export const metadata = { title: "Plantilla de ejemplo — Unmake", robots: { index: false, follow: false } };

export default async function Ejemplo({ params, searchParams }: { params: Promise<{ tono: string; variante: string }>; searchParams: Promise<{ fotos?: string }> }) {
  const { tono, variante } = await params;
  if (!TONOS.includes(tono as Tono) || !VARIANTES.includes(variante as PlantillaMuestra)) notFound();
  const c = ejemploMuestra(tono as Tono, variante as PlantillaMuestra);
  // Con «?fotos=odontologia» (o psicologia, pediatria…) se ve con las fotos elegidas de ese rubro (sistema/131).
  const grupo = (await searchParams).fotos;
  const libres = grupo && grupo in FOTOS_RUBRO ? fotosDeRubro(grupo).slice(0, 4) : [];
  const creditos = libres.length ? [{ fuente: "Unsplash", enlace: "https://unsplash.com/?utm_source=unmake&utm_medium=referral", autores: [...new Set(libres.map((x) => x.autor))] }] : [];
  // El asistente de demostración también se puede probar en los ejemplos (sistema/87).
  return <><MuestraVariante c={c} fotos={libres.map((x) => x.url)} creditos={creditos} portada /><Asistente c={c} /></>;
}
