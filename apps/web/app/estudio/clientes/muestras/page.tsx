// Revisar las muestras antes de mandarlas (sistema/136): Jay y Luna ven juntos la web de cada negocio de la próxima tanda.
// Es el paso entre «Nuevos» (Imán los encuentra) y «La tanda» (se mandan): solo lo aprobado aquí se escribe.
import Link from "next/link";
import { leerProspectos, TANDA_DIARIA } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { listaVacia, vistaLista, type VistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { armarTanda } from "@/lib/tanda";
import { Cara } from "@/components/estudio/piezas";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";
import { RevisarMuestras } from "@/components/estudio/clientes/RevisarMuestras";

export const dynamic = "force-dynamic";
export const metadata = { title: "Revisar muestras — Estudio", robots: { index: false } };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { ver } = await searchParams;
  await exigirEstudio();
  let lista: VistaLista = listaVacia();
  let falla = "";
  try { lista = vistaLista(await leerProspectos(), await baseUrl()); } catch (e) { falla = (e as Error).message; }
  const t = armarTanda(lista.prospectos, TANDA_DIARIA);
  const aprobadas = lista.prospectos.filter((p) => p.estado === "nuevo" && p.aprobada).sort((a, b) => b.puntaje - a.puntaje);
  const nombres = Object.fromEntries(lista.plantillas);
  return (
    <div className="px-5 pb-20 pt-7 md:px-10">
      <div className="flex items-center gap-4">
        <Cara id="iman" tam={56} flota />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-suave">Ventas · Imán</p>
          <h1 className={`${titulo}`}>Revisar muestras.</h1>
        </div>
        <Link href="/estudio/clientes/hoy?paso=enviar" className="hidden min-h-11 items-center rounded-full bg-[#25d366] px-5 text-[14px] font-medium text-black md:inline-flex">Ir a la tanda</Link>
      </div>
      <PestanasClientes actual="muestras" nuevos={lista.prospectos.length} porRevisar={t.porAprobar.length} />
      {falla && <p role="alert" className="mt-4 rounded-2xl bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">No se pudo leer la lista: {falla}</p>}
      <RevisarMuestras porRevisar={t.porAprobar} aprobadas={aprobadas} quedanHoy={t.quedan} nombres={nombres} ver={ver === "aprobadas" ? "aprobadas" : "revisar"} />
    </div>
  );
}
