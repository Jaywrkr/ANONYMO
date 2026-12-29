// El paso a paso de una venta (sistema/146). Sin ?id= empieza creando un negocio de prueba; con ?id= sigue a ese negocio
// (de prueba o real) desde el paso en que va, hasta su web entregada.
import Link from "next/link";
import { LimpiarPruebas } from "@/components/estudio/clientes/LimpiarPruebas";
import { leerProspectos, nombreDe, SECTORES } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { vistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { estadoWeb, urlWeb } from "@/lib/web-unmake";
import { Guia } from "@/components/estudio/clientes/Guia";
import type { WebGuia } from "@/lib/guia";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paso a paso — Clientes", robots: { index: false } };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const yo = await exigirEstudio();
  const id = String((await searchParams).id ?? "");
  const base = await baseUrl();
  const l = await leerProspectos();
  const lista = vistaLista(l, base, yo);
  const p = id ? lista.prospectos.find((x) => x.id === id) : undefined;
  let web: WebGuia | undefined;
  if (p?.proyectoId) {
    const e = await estadoWeb(p.proyectoId).catch(() => undefined);
    web = { activa: !!e?.activa, hay: !!e?.plantilla, url: e ? urlWeb(e, p.proyectoId, base) : undefined };
  }
  return (
    <div className="px-4 pb-24 pt-6 md:px-10 md:pt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] text-suave">Clientes · paso a paso</p>
          <h1 className={`${titulo} mt-1`}>{p ? p.nombreMuestra : "Probar con un negocio de prueba"}.</h1>
        </div>
        <Link href="/estudio/clientes/hoy" className="inline-flex min-h-11 items-center bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]">Volver a Hoy</Link>
      </div>
      {id && !p && <p role="alert" className="mt-5 bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">No encontramos ese negocio. Puede que lo hayan borrado. <Link href="/estudio/clientes/guia" className="underline">Empezar uno de prueba</Link></p>}
      <div className="mt-6">
        {!p && <LimpiarPruebas nombres={Object.values(l.prospectos).filter((x) => x.prueba).map((x) => nombreDe(x))} />}
        <Guia key={p?.id ?? "nuevo"} inicial={p} webInicial={web} sectores={SECTORES.map((s) => ({ rubro: s.rubro, nombre: s.nombre }))} numero={lista.numero} nombres={Object.fromEntries(lista.plantillas)} />
      </div>
    </div>
  );
}
