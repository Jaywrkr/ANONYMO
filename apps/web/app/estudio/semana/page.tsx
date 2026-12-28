// La semana (sistema/235): todo lo que Jay y Luna tienen que hacer, de donde venga, con dueño y día.
import Link from "next/link";
import { cosasPorHacer, hechasElDia, hoyEcuador, leerTareas, leerVentas, partirSemana } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { cosasDelEstudio } from "@/lib/semana";
import { ListaSemana } from "@/components/semana/ListaSemana";
import { NuevaTarea } from "@/components/semana/NuevaTarea";
import { accionSemana } from "./acciones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Semana — Estudio", robots: { index: false } };

export default async function Semana({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const yo = await exigirEstudio();
  const { de } = await searchParams;
  const quien = de === "jay" || de === "luna" || de === "todos" ? de : yo;
  const [ventas, tareas] = await Promise.all([leerVentas(), leerTareas()]);
  const extras = await cosasDelEstudio(yo, ventas);
  const hoy = hoyEcuador();
  const todas = cosasPorHacer({ ventas, tareas, extras });
  const de_ = (q: string) => (q === "todos" ? todas : todas.filter((c) => c.quien === q));
  const cosas = de_(quien);
  const hechas = hechasElDia({ ventas, tareas }, hoy).filter((c) => quien === "todos" || c.quien === quien);
  const p = partirSemana(cosas, hoy);
  const carga = (q: string) => { const x = partirSemana(de_(q), hoy); return x.atrasadas.length + x.hoy.length; };
  const volver = `/estudio/semana?de=${quien}`;
  return (
    <div data-semana-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="max-w-[860px]">
        <h1 className={titulo}>La semana.</h1>
        <p className="mt-1 text-[15px] text-medio" data-resumen-semana>{p.atrasadas.length + p.hoy.length === 0 ? "Nada para hoy." : `${p.hoy.length} para hoy${p.atrasadas.length ? ` y ${p.atrasadas.length} ${p.atrasadas.length === 1 ? "atrasada" : "atrasadas"}` : ""}.`}{p.semana.length ? ` ${p.semana.length} más en los próximos 7 días.` : ""}{hechas.length ? ` ${hechas.length} ${hechas.length === 1 ? "hecha" : "hechas"} hoy.` : ""}</p>
        <nav aria-label="De quién" className="mt-5 flex gap-2">
          {([["jay", "Jay"], ["luna", "Luna"], ["todos", "Los dos"]] as const).map(([id, n]) => <Link key={id} href={`/estudio/semana?de=${id}`} data-de={id} aria-current={quien === id ? "page" : undefined} className={`inline-flex min-h-10 items-center gap-2 px-4 text-[13.5px] ${quien === id ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_var(--color-borde)]"}`}>{n}{carga(id) > 0 && <span className="tabular-nums opacity-70">{carga(id)}</span>}</Link>)}
        </nav>
        <div className="mt-4"><NuevaTarea accion={accionSemana} volver={volver} yo={quien === "todos" ? yo : quien} hoy={hoy} /></div>
        <div className="mt-4 bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
          <ListaSemana cosas={cosas} hechas={hechas} hoy={hoy} accion={accionSemana} volver={volver} verQuien={quien === "todos"} />
        </div>
      </div>
    </div>
  );
}
