"use client";

// «Orden de trabajo» (sistema/193), la idea propia de Taller: qué, dónde, para cuándo y el sector. Se llena una orden en papel
// de plano y, cuando tiene lo necesario, le cae el sello «LISTA». Se manda por WhatsApp para pedir el presupuesto.
import { useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

const CUANDO = ["Hoy mismo", "Esta semana", "Sin apuro"];

export function OrdenTrabajo({ negocio, trabajos, bloque, titulo, mono, boton }: { negocio: string; trabajos: string[]; bloque: Bloque; titulo: CSSProperties; mono: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const [que, setQue] = useState("");
  const LUGARES = bloque.filas.map((f) => f[0] ?? "").filter(Boolean);
  const [donde, setDonde] = useState(LUGARES[0] ?? "");
  const [cuando, setCuando] = useState("");
  const [sector, setSector] = useState("");
  const lista = que && cuando;
  const mensaje = lista ? `Hola ${negocio}, quiero pedir: ${que.toLowerCase()}${donde ? ` en ${donde.toLowerCase()}` : ""}${sector.trim() ? `, sector ${sector.trim()}` : ""}. Para ${cuando.toLowerCase()}. ¿Me pasan presupuesto?` : "";
  const op = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-tinta)", color: "var(--m-fondo)" } : { boxShadow: "inset 0 0 0 1.5px var(--m-tinta)" });
  const chip = "min-h-11 px-4 text-[14px] font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const fila = (n: string, etiqueta: string, valor: string) => (
    <div className="grid grid-cols-[56px_120px_minmax(0,1fr)] items-baseline gap-3 border-b py-3 text-[14px]" style={{ borderColor: "color-mix(in srgb, var(--m-tinta) 25%, transparent)" }}>
      <span style={mono} className="text-[11px] opacity-50">{n}</span><span style={mono} className="text-[11px] uppercase tracking-[.14em] opacity-60">{etiqueta}</span>
      <span className="truncate font-bold">{valor || "—"}</span>
    </div>
  );
  return (
    <section id="orden" data-orden-trabajo className="mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)] items-start gap-12 px-5 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16 md:px-8 md:py-28">
      <div>
        <p style={mono} className="text-[12px] uppercase tracking-[.16em]" ><span style={{ color: "var(--m-acento)" }}>■</span> Pide tu presupuesto</p>
        <h2 data-rev style={titulo} className="mt-4 text-[clamp(40px,5.6vw,84px)] font-bold leading-[.95] tracking-[-0.04em]">{bloque.titulo}</h2>
        <p style={mono} className="mt-10 text-[11px] uppercase tracking-[.16em] opacity-60">01 · Qué necesitas</p>
        <div className="mt-3 flex flex-wrap gap-2">{trabajos.slice(0, 6).map((x) => <button key={x} type="button" data-trabajo={x} aria-pressed={x === que} onClick={() => setQue(x)} style={op(x === que)} className={chip}>{x}</button>)}</div>
        <p style={mono} className="mt-7 text-[11px] uppercase tracking-[.16em] opacity-60">02 · Dónde</p>
        <div className="mt-3 flex flex-wrap gap-2">{LUGARES.map((x) => <button key={x} type="button" data-lugar={x} aria-pressed={x === donde} onClick={() => setDonde(x)} style={op(x === donde)} className={chip}>{x}</button>)}</div>
        <p style={mono} className="mt-7 text-[11px] uppercase tracking-[.16em] opacity-60">03 · Para cuándo</p>
        <div className="mt-3 flex flex-wrap gap-2">{CUANDO.map((x) => <button key={x} type="button" data-cuando={x} aria-pressed={x === cuando} onClick={() => setCuando(x)} style={op(x === cuando)} className={chip}>{x}</button>)}</div>
        <label className="mt-7 block max-w-sm">
          <span style={mono} className="text-[11px] uppercase tracking-[.16em] opacity-60">04 · Sector (opcional)</span>
          <input value={sector} maxLength={40} onChange={(e) => setSector(e.target.value)} placeholder="Ej.: El Vergel" className="mt-3 min-h-12 w-full bg-transparent px-4 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]" style={{ boxShadow: "inset 0 0 0 1.5px var(--m-tinta)" }} />
        </label>
      </div>
      {/* La orden, en papel de plano. */}
      <div>
        <div data-orden className="relative overflow-hidden p-6 md:p-9" style={{ background: "var(--m-fondo)", backgroundImage: "linear-gradient(color-mix(in srgb, var(--m-tinta) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--m-tinta) 7%, transparent) 1px, transparent 1px)", backgroundSize: "24px 24px", boxShadow: "inset 0 0 0 2px var(--m-tinta), 10px 10px 0 var(--m-acento)" }}>
          <div className="flex items-start justify-between gap-4 border-b-2 pb-4" style={{ borderColor: "var(--m-tinta)" }}>
            <div><p style={mono} className="text-[11px] uppercase tracking-[.16em] opacity-60">Orden de trabajo</p><p style={titulo} className="mt-1 text-[24px] font-bold leading-tight">{negocio}</p></div>
            <p style={mono} className="text-[12px]">N.º {String([...negocio].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 997, 11)).padStart(3, "0")}</p>
          </div>
          <div className="mt-2">
            {fila("01", "Trabajo", que)}
            {fila("02", "Lugar", donde)}
            {fila("03", "Para", cuando)}
            {fila("04", "Sector", sector.trim())}
          </div>
          <p style={mono} className="mt-5 text-[11px] opacity-60">Presupuesto por escrito antes de empezar.</p>
          {lista && <span key={que + cuando} data-sello aria-hidden className="ot-sello pointer-events-none absolute bottom-16 right-6 rotate-[-12deg] px-4 py-2 text-[26px] font-bold tracking-[.12em] md:text-[32px]" style={{ ...mono, color: "var(--m-acento)", boxShadow: "inset 0 0 0 3px var(--m-acento)", opacity: .85 }}>LISTA</span>}
        </div>
        <button type="button" data-demo data-mensaje={mensaje} disabled={!lista} className={`${boton.className} mt-8 w-full disabled:cursor-not-allowed disabled:opacity-50`} style={boton.style}>{lista ? "Enviar la orden por WhatsApp" : "Elige qué y para cuándo"}</button>
      </div>
      <style>{`@keyframes ot-sello { 0% { opacity: 0; transform: rotate(-12deg) scale(2.2); } 60% { opacity: .9; transform: rotate(-12deg) scale(.94); } 100% { opacity: .85; transform: rotate(-12deg) scale(1); } } .ot-sello { animation: ot-sello .45s cubic-bezier(.2,.8,.3,1) both; } @media (prefers-reduced-motion: reduce) { .ot-sello { animation: none; } }`}</style>
    </section>
  );
}
