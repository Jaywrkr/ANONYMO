// El marco del panel del cliente (sistema/155): como una app. En la computadora, una barra a la izquierda con su negocio,
// las cuatro partes y su plan; en el celular, arriba su nombre y abajo las cuatro partes al alcance del pulgar.
// Cada parte es una vista (?ver=): Inicio, Editar, Asistente y Reseñas. Nada de una página larga con todo apilado.
import Link from "next/link";
import type { PideAyuda } from "@anonymo/pipeline";
import { Ayuda } from "./Ayuda";

export type VistaPanel = "inicio" | "editar" | "asistente" | "resenas" | "estrategia" | "contenido" | "plan" | "pedir";

const ICONOS: Record<VistaPanel, React.ReactNode> = {
  inicio: <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  editar: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
  asistente: <path d="M4 5h16v11H9l-5 4z M8 10h8 M8 13h5" />,
  resenas: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.8 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z" />,
  estrategia: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5z" />,
  plan: <path d="M4 18h4v-4H4zM10 18h4V10h-4zM16 18h4V5h-4z" />,
  contenido: <path d="M4 4h7v9H4z M13 4h7v5h-7z M13 11h7v9h-7z M4 15h7v5H4z" />,
  pedir: <path d="M5 8h14l-1.2 11H6.2z M9 8V6a3 3 0 0 1 6 0v2" />,
};
const Icono = ({ v }: { v: VistaPanel }) => (
  <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">{ICONOS[v]}</svg>
);

export function MarcoPanel({ id, t, vista, negocio, direccion, enLinea, plan, partes, ayuda, children }: {
  id: string; t: string; vista: VistaPanel; negocio: string; direccion: string; enLinea: boolean;
  /** La ayuda (sistema/244): lo que trae su plan y desde qué plan viene cada cosa. */
  ayuda: { trae: Record<PideAyuda, boolean>; viene: Record<PideAyuda, string> };
  plan: { nombre: string; precio: number | string };
  partes: { id: VistaPanel; nombre: string; n?: number }[];
  children: React.ReactNode;
}) {
  const href = (v: VistaPanel) => `/portal/${id}/mi-web?t=${encodeURIComponent(t)}${v === "inicio" ? "" : `&ver=${v}`}`;
  const iniciales = negocio.split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || negocio.slice(0, 1).toUpperCase();
  const corta = direccion.replace(/^https?:\/\//, "");
  return (
    <div className="min-h-dvh bg-[#f6f3ee] text-tinta md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      {/* Computadora: la barra de la izquierda. */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-borde bg-[#fbfaf7] md:flex" aria-label="Tu panel">
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tinta text-[13px] font-medium text-white">{iniciales}</span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium leading-tight">{negocio}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-suave"><span aria-hidden className={`h-1.5 w-1.5 rounded-full ${enLinea ? "bg-[#2fb47c]" : "bg-[#c9c2b6]"}`} />{enLinea ? "En línea" : "Sin publicar"}</p>
          </div>
        </div>
        <nav aria-label="Partes de tu panel" className="grid gap-0.5 px-3">
          {partes.map((p) => (
            <Link key={p.id} href={href(p.id)} aria-current={vista === p.id ? "page" : undefined} data-parte-panel={p.id}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[14.5px] transition ${vista === p.id ? "bg-white font-medium shadow-[0_0_0_1px_rgba(26,24,22,.08)]" : "text-medio hover:bg-white/70 hover:text-tinta"}`}>
              <Icono v={p.id} />{p.nombre}
              {!!p.n && <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c2410c] px-1.5 text-[11px] font-medium text-white">{p.n}</span>}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid min-w-0 gap-3 p-5">
          {/* «Ver mi web» con su nombre (sistema/255): antes era solo la dirección cortada y nadie la reconocía como botón. */}
          <a href={direccion} target="_blank" rel="noopener" data-ver-web className="grid min-h-12 min-w-0 gap-0.5 rounded-lg bg-tinta px-3 py-2 text-white hover:opacity-90">
            <span className="flex items-center justify-between gap-2 text-[14px] font-medium">Ver mi web<span aria-hidden>↗</span></span>
            <span className="min-w-0 truncate text-[11.5px] text-white/65">{corta}</span>
          </a>
          <Ayuda id={id} t={t} {...ayuda} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-white px-3 text-left text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.08)] hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]">
            <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-tinta text-[11px] font-medium text-white">?</span>Ayuda
          </Ayuda>
          {/* Lo que no quiere hacer él (sistema/245): cada cosa con su precio. */}
          <Link href={href("pedir")} data-ver-pedir aria-current={vista === "pedir" ? "page" : undefined} className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-white px-3 text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.08)] hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]"><span>Lo hacemos por ti</span><span aria-hidden>→</span></Link>
          <div className="text-[12px] leading-relaxed text-suave">
            <Link href={href("plan")} data-ver-plan aria-current={vista === "plan" ? "page" : undefined} className="mb-1.5 flex min-h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-[12.5px] text-tinta shadow-[0_0_0_1px_rgba(26,24,22,.08)] hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]"><span>Plan {plan.nombre} · USD {plan.precio} al mes</span><span aria-hidden>→</span></Link>
            <Link href={`/portal/${id}?t=${encodeURIComponent(t)}`} className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 text-[12.5px] text-medio hover:bg-white hover:text-tinta"><span>Tu proyecto con Unmake</span><span aria-hidden>→</span></Link>
          </div>
        </div>
      </aside>

      {/* Celular: arriba su negocio y su web; abajo las partes. */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-borde bg-[#fbfaf7]/95 px-4 backdrop-blur md:hidden">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-tinta text-[11px] font-medium text-white">{iniciales}</span>
        <p className="min-w-0 flex-1 truncate text-[15px] font-medium">{negocio}</p>
        <Ayuda id={id} t={t} {...ayuda} className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-3.5 text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.1)]" />
        <a href={direccion} target="_blank" rel="noopener" className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-3.5 text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.1)]">Ver mi web ↗</a>
      </header>

      <main className="min-w-0 pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0">{children}</main>

      <nav aria-label="Partes de tu panel (celular)" style={{ gridTemplateColumns: `repeat(${partes.length}, minmax(0, 1fr))` }} className="fixed inset-x-0 bottom-0 z-30 grid border-t border-borde bg-[#fbfaf7]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {partes.map((p) => (
          <Link key={p.id} href={href(p.id)} aria-current={vista === p.id ? "page" : undefined}
            className={`relative grid min-h-[60px] place-items-center content-center gap-1 text-[11px] ${vista === p.id ? "font-medium text-tinta" : "text-suave"}`}>
            <Icono v={p.id} />{p.nombre}
            {!!p.n && <span className="absolute right-[calc(50%-20px)] top-2 h-2 w-2 rounded-full bg-[#c2410c]" aria-label={`${p.n} pendientes`} />}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** El encabezado de cada vista: qué es y, si hace falta, una línea de ayuda. */
export function TituloVista({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[clamp(26px,3.2vw,34px)] font-medium leading-tight tracking-[-0.01em]">{titulo}</h1>
        {ayuda && <p className="mt-1.5 max-w-2xl text-[14.5px] text-medio">{ayuda}</p>}
      </div>
      {children}
    </div>
  );
}
