// Proyectos (sistema/257): todo lo que Unmake está haciendo, en una lista, por tipo. Una web tiene final (sale en línea);
// el contenido es un ciclo que se repite cada mes. Aquí se ve en qué va cada uno y se entra a trabajarlo.
import Link from "next/link";
import { botonLleno, exigirEstudio, titulo } from "@/lib/estudio";
import { NOMBRE_TIPO, trabajos, type TipoTrabajo, type Trabajo } from "@/lib/trabajos";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const metadata = { title: "Proyectos — Estudio", robots: { index: false } };

const TIPOS: TipoTrabajo[] = ["web", "contenido", "otro"];
const QUE_ES: Record<TipoTrabajo, string> = {
  web: "Hasta que sale en línea; después, su mensualidad.",
  contenido: "Un ciclo que se repite cada mes: plan, piezas, aprobación.",
  otro: "Marca, fotos, video y lo que es a medida.",
};
const TONO: Record<Trabajo["tono"], { punto: string; texto: string; nombre: string }> = {
  toca: { punto: "bg-urgente", texto: "text-tinta", nombre: "Espera al estudio" },
  marcha: { punto: "bg-vivo", texto: "text-medio", nombre: "En marcha" },
  listo: { punto: "bg-[#b9b2a7]", texto: "text-medio", nombre: "Al día" },
};

function Fila({ t }: { t: Trabajo }) {
  const tono = TONO[t.tono];
  return (
    <li>
      <Link href={t.href} data-trabajo={t.clave} data-tipo-trabajo={t.tipo}
        className="grid items-center gap-x-5 gap-y-1.5 bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.22)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto]">
        <span className="flex min-w-0 items-center gap-3">
          <i aria-hidden className="h-3 w-3 shrink-0" style={{ background: t.punto ?? "#1a1816" }} />
          <span className="min-w-0"><span className="block truncate text-[16.5px] font-medium">{t.cliente}</span><span className="block truncate text-[13px] text-medio">{t.que}</span></span>
        </span>
        <span className="min-w-0">
          <span className={`flex items-start gap-2 text-[14px] ${tono.texto}`}><i aria-hidden className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${tono.punto}`} /><span className="line-clamp-2"><span className="sr-only">{tono.nombre}: </span>{t.etapa}</span></span>
          {t.avance !== undefined && <span aria-hidden className="mt-2 block h-1 bg-[#efeae2]"><span className={`block h-full ${t.avance >= 1 ? "bg-[#17714a]" : "bg-tinta"}`} style={{ width: `${Math.round(Math.min(1, t.avance) * 100)}%` }} /></span>}
        </span>
        <span className="hidden min-h-10 items-center justify-center bg-hueso px-4 text-[13px] font-medium md:inline-flex">Abrir</span>
      </Link>
    </li>
  );
}

export default async function Proyectos({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const yo = await exigirEstudio();
  const { tipo } = await searchParams;
  const activo = TIPOS.includes(tipo as TipoTrabajo) ? (tipo as TipoTrabajo) : undefined;
  const todos = await trabajos(yo);
  const cuenta = (t: TipoTrabajo) => todos.filter((x) => x.tipo === t).length;
  const tocan = todos.filter((x) => x.tono === "toca").length;
  const chip = (on: boolean, href: string, nombre: string, n: number, id: string) => (
    <Link href={href} aria-current={on ? "page" : undefined} data-tipo={id}
      className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap px-4 text-[13.5px] transition ${on ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_rgba(26,24,22,.12)] hover:text-tinta"}`}>
      {nombre}<span className={`tabular-nums text-[12px] ${on ? "text-white/70" : "text-suave"}`}>{n}</span>
    </Link>
  );
  return (
    <div data-proyectos-estudio>
      <Seccion de="proyectos" actual="proyectos" />
      <div className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
        <div className="max-w-[1080px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className={titulo}>Proyectos.</h1>
              <p className="mt-1 text-[15px] text-medio" data-resumen-proyectos>{todos.length ? `${todos.length} en total${tocan ? ` · ${tocan} ${tocan === 1 ? "espera" : "esperan"} al estudio` : " · ninguno espera al estudio"}.` : "Todavía no hay proyectos."}</p>
            </div>
          </div>
          <nav aria-label="Por tipo" className="mt-6 flex flex-wrap gap-1.5">
            {chip(!activo, "/estudio/proyectos", "Todos", todos.length, "todos")}
            {TIPOS.map((t) => chip(activo === t, `/estudio/proyectos?tipo=${t}`, NOMBRE_TIPO[t], cuenta(t), t))}
          </nav>
          {(activo ? [activo] : TIPOS).map((t) => {
            const lista = todos.filter((x) => x.tipo === t);
            if (!lista.length && !activo) return null;
            return (
              <section key={t} data-grupo-proyectos={t} className="mt-8">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="text-[19px] font-medium">{NOMBRE_TIPO[t]} <span className="text-[14px] font-normal tabular-nums text-suave">{lista.length}</span></h2>
                  <p className="text-[13px] text-suave">{QUE_ES[t]}</p>
                </div>
                {lista.length ? <ul className="grid gap-1.5">{lista.map((x) => <Fila key={x.clave} t={x} />)}</ul> : (
                  <div className="bg-white p-6 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
                    <p className="text-[16px] font-medium">Nada de {NOMBRE_TIPO[t].toLowerCase()} todavía</p>
                    <Link href={t === "contenido" ? "/estudio/contenido" : t === "web" ? "/estudio/clientes/hoy" : "/estudio/ventas/nueva"} className={`${botonLleno} mt-4`}>{t === "contenido" ? "Armar un mes de contenido" : t === "web" ? "Vender una web" : "Vender un servicio"}</Link>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
