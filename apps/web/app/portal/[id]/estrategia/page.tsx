// La estrategia completa de un cliente como documento de Unmake (sistema/232): para leerla en el celular, mandarla por
// enlace o imprimirla en PDF. El cliente entra con el enlace de su portal y solo la ve cuando Jay o Luna la mostraron;
// ellos la ven siempre, con su sesión.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { estrategiaCompleta, existe, leerEstrategia, tokenValido } from "@anonymo/pipeline";
import { portalActivo, quienEsta } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { DocumentoEstrategia } from "@/components/estrategia/DocumentoEstrategia";
import { ImprimirDocumento } from "@/components/estrategia/ImprimirDocumento";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Estrategia", robots: { index: false, follow: false } };

export default async function EstrategiaDocumento({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!/^[a-z0-9_-]+$/.test(id) || !portalActivo()) notFound();
  await traer(id);
  if (!existe(id)) notFound();
  const socio = tokenValido(id, t) ? undefined : await quienEsta().catch(() => undefined);
  if (!socio && !tokenValido(id, t)) notFound();
  const e = leerEstrategia(id);
  if (!e || !estrategiaCompleta(e) || (!socio && !e.visible)) notFound();
  const fecha = new Date(e.actualizada).toLocaleDateString("es-EC", { month: "long", year: "numeric", timeZone: "America/Guayaquil" });
  return (<>
    <DocumentoEstrategia e={e} fecha={fecha} />
    <div className="fixed bottom-4 right-4 print:hidden" data-imprimir-estrategia><ImprimirDocumento /></div>
  </>);
}
