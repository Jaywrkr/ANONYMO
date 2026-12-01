// El escritorio de Imán (sistema/66): negocios con buena fama y mala web, listos para escribirles.
import { clavePlaces, GRUPOS_RUBRO, CIUDADES, leerProspectos, TANDA_DIARIA } from "@anonymo/pipeline";
import { exigirEstudio, serif, titulo } from "@/lib/estudio";
import { listaVacia, vistaLista, type VistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { armarTanda } from "@/lib/tanda";
import { clavePublicaAvisos } from "@/lib/avisos-celular";
import { Cara } from "@/components/estudio/piezas";
import { ClientesNuevos } from "@/components/estudio/clientes/ClientesNuevos";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes nuevos — Estudio", robots: { index: false } };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q ?? "").slice(0, 80);
  await exigirEstudio();
  let inicial: VistaLista = listaVacia();
  let falla = "";
  try { inicial = vistaLista(await leerProspectos(), await baseUrl()); } catch (e) { falla = (e as Error).message; }
  return (
    <div className="px-5 pb-20 pt-7 md:px-10">
      <div className="flex items-center gap-4">
        <Cara id="iman" tam={56} flota />
        <div>
          <p className="text-[13px] text-suave">Ventas · Imán</p>
          <h1 className={`${titulo}`}>Lista de Imán.</h1>
        </div>
      </div>
      <PestanasClientes actual="nuevos" nuevos={inicial.prospectos.length} porRevisar={armarTanda(inicial.prospectos, TANDA_DIARIA).porAprobar.length} />
      <p className="mt-5 hidden text-[14px] text-medio md:block">Negocios con buena fama y mala web, ordenados por oportunidad.</p>
      {falla && <p role="alert" className="mt-4 rounded-2xl bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">No se pudo leer la lista: {falla}</p>}
      <ClientesNuevos
        inicial={inicial}
        hayClave={!!clavePlaces()}
        grupos={GRUPOS_RUBRO.map((g) => ({ id: g.id, nombre: g.nombre, busquedas: [...g.busquedas] }))}
        ciudades={Object.keys(CIUDADES)}
        tope={TANDA_DIARIA}
        clavePublica={clavePublicaAvisos()}
        buscar={q}
      />
    </div>
  );
}
