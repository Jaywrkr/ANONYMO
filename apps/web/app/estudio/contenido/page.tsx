// Contenido (sistema/96): los meses que armó Faro y el formulario para pedir uno nuevo.
import Link from "next/link";
import { hoyCuencaISO, listarMeses, mesPorDefecto, nombreMes, resumenMes, textoBanco, textoFrecuencia, type CicloContenido, type MesContenido } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { cartera } from "@/lib/cartera";
import { faltaParaMes } from "@/lib/contenido";
import { ArmarMes } from "@/components/estudio/contenido/ArmarMes";
import { Cara } from "@/components/estudio/piezas";
import { Seccion } from "@/components/estudio/Seccion";
import { ciclos } from "@/lib/ciclo";
import { TiraBanco } from "@/components/estudio/contenido/TiraBanco";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contenido — Estudio", robots: { index: false } };

/** El mes que viene y los dos siguientes; y este mes, si se llega pidiéndolo (sistema/258). */
function mesesParaElegir(pedido?: string) {
  const [a, m] = mesPorDefecto().split("-").map(Number) as [number, number];
  const este = hoyCuencaISO().slice(0, 7);
  return (pedido === este ? [-1, 0, 1, 2] : [0, 1, 2]).map((i) => { const d = new Date(Date.UTC(a, m - 1 + i, 1)); const v = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; return { valor: v, nombre: nombreMes(v) }; });
}

export default async function Pagina({ searchParams }: { searchParams: Promise<{ cliente?: string; pedido?: string; mes?: string }> }) {
  await exigirEstudio();
  const { cliente, pedido, mes } = await searchParams;
  const cuentas: CicloContenido[] = await ciclos().catch(() => []);
  let meses: MesContenido[] = [];
  let falla = "";
  try { meses = await listarMeses(); } catch (e) { falla = (e as Error).message; }
  const { fichas } = await cartera();
  const clientes = fichas.filter((f) => f.guardada).map((f): { id: string; nombre: string; falta: string; enlace?: string } => ({ id: f.id, nombre: f.nombre, falta: faltaParaMes(f) })).concat(fichas.some((f) => (f.id === "anonymo" || f.id === "unmake") && f.guardada) ? [] : [{ id: "unmake", nombre: "Unmake", falta: "Unmake todavía no tiene ficha. Créala en Clientes con el nombre Unmake y toca «Buscar datos»: ya trae lo que sabe el estudio.", enlace: "/estudio/clientes" }])
    .sort((a, b) => Number(!!a.falta) - Number(!!b.falta) || a.nombre.localeCompare(b.nombre, "es"));
  return (
    <>
      <Seccion de="proyectos" actual="contenido" />
    <div className="px-5 py-7 md:px-10">
      <div className="flex items-center gap-4">
        <Cara id="faro" tam={56} flota />
        <div>
          <p className="text-[13px] text-suave">Calendario del mes · Faro</p>
          <h1 className={`${titulo}`}>Contenido.</h1>
        </div>
      </div>
      <p className="mt-3 hidden max-w-2xl text-[14px] text-medio md:block">Faro arma el mes de un cliente; tú apruebas o pides cambios.</p>
      <Link href="/estudio/contenido/faro" data-ir-piezas className="mt-6 flex max-w-3xl items-center justify-between rounded-2xl bg-tinta px-4 py-3 text-[14px] text-white">Piezas de Faro: una publicación de un proyecto real, diseñada y revisada<span aria-hidden>→</span></Link>
      {cuentas.length > 0 && (
        <>
          <h2 className="mt-8 text-[13px] text-suave">Proyectos de contenido</h2>
          <ul className="mt-2 grid max-w-3xl gap-1.5" data-cuentas-contenido>
            {cuentas.map((c) => (
              <li key={c.cliente}>
                <Link href={`/estudio/contenido/cuenta/${c.cliente}`} data-cuenta={c.cliente} className="flex min-h-16 items-center gap-4 bg-white px-4 py-3 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-medium">{c.nombre}</span>
                    <span className={`block text-[13px] ${c.nivel === "bien" ? "text-medio" : "text-[#b8420f]"}`}>{textoBanco(c)} · {textoFrecuencia(c.veces).toLowerCase()}</span>
                  </span>
                  <span className="hidden shrink-0 sm:block"><TiraBanco tira={c.tira} chica /></span>
                  <span className="hidden min-h-10 shrink-0 items-center bg-hueso px-4 text-[13px] font-medium md:inline-flex">Abrir</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 id="armar" className="mt-8 scroll-mt-6 text-[13px] text-suave">Armar un mes</h2>
      <div className="mt-2 max-w-3xl"><ArmarMes clientes={clientes} meses={mesesParaElegir(mes)} inicial={cliente} pedidoInicial={pedido} mesInicial={mes} /></div>
      <h2 className="mt-10 text-[13px] text-suave">Meses</h2>
      {falla && <p role="alert" className="mt-2 text-[14px] text-[#a33a0b]">No se pudo leer la lista: {falla}</p>}
      {!meses.length && !falla && <p className="mt-2 text-[14px] text-medio">Todavía no hay meses armados.</p>}
      <ul className="mt-2 grid max-w-3xl gap-2">
        {meses.map((m) => {
          const r = resumenMes(m);
          return (
            <li key={m.id}>
              <Link href={`/estudio/contenido/${m.id}`} data-mes={m.id} className="flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{m.nombre}</span>
                  <span className="block text-[12px] capitalize text-suave">{nombreMes(m.mes)}</span>
                </span>
                <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] ${r.aprobadas === r.total ? "bg-[#e6f6ee] text-[#17714a]" : "bg-hueso text-medio"}`}>{r.aprobadas} de {r.total} aprobadas</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
    </>
  );
}
