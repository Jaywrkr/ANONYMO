"use client";

// «Tu próximo corte» (sistema/193), la idea propia de Navaja: se elige el estilo y cada cuánto se corta, y sale un ticket de
// barbería con su número y la fecha del próximo corte. La reserva va por WhatsApp.
import { useMemo, useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

const DIA = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fecha = (d: Date) => `${DIA[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]}`;

export function TicketCorte({ negocio, estilos, bloque, titulo, mono, boton }: { negocio: string; estilos: string[]; bloque: Bloque; titulo: CSSProperties; mono: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const lista = estilos.length ? estilos.slice(0, 6) : ["Corte"];
  const [estilo, setEstilo] = useState(lista[0]!);
  // Cada cuántas semanas: lo elige la barbería (sistema/194).
  const SEMANAS = bloque.filas.map((f) => Number.parseInt(f[0] ?? "", 10)).filter((n) => n > 0 && n < 53);
  const [cada, setCada] = useState(SEMANAS[1] ?? SEMANAS[0] ?? 3);
  const [proximo, setProximo] = useState("");
  // El número del ticket sale del nombre del negocio: siempre el mismo para la misma barbería, como un talonario.
  const numero = useMemo(() => String([...negocio].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 997, 7)).padStart(3, "0"), [negocio]);
  // La fecha se calcula en el navegador al elegir (el servidor no sabe qué día es para quien mira).
  const poner = (n: number) => { setCada(n); setProximo(fecha(new Date(Date.now() + n * 7 * 86_400_000))); };
  const prox = proximo || "";
  const mensaje = `Hola ${negocio}, quiero reservar: ${estilo}. Me corto cada ${cada} semanas${prox ? `: ¿me recuerdan el próximo para el ${prox}?` : "."}`;
  const op = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)" } : { boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-tinta) 35%, transparent)" });
  const chip = "min-h-11 px-4 text-[12px] uppercase tracking-[.16em] transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  return (
    <section id="proximo" data-ticket-corte className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-14 px-5 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-20 md:px-10 md:py-28">
      <div>
        <p style={mono} className="text-[11px] uppercase tracking-[.24em] opacity-60">La silla te espera</p>
        <h2 data-rev style={titulo} className="mt-4 text-[clamp(48px,7vw,104px)] leading-[.9]">{bloque.titulo}</h2>
        <p style={mono} className="mt-10 text-[11px] uppercase tracking-[.24em] opacity-60">Qué te haces</p>
        <div className="mt-3 flex flex-wrap gap-2">{lista.map((x) => <button key={x} type="button" data-estilo={x} aria-pressed={x === estilo} onClick={() => setEstilo(x)} style={{ ...mono, ...op(x === estilo) }} className={chip}>{x}</button>)}</div>
        <p style={mono} className="mt-8 text-[11px] uppercase tracking-[.24em] opacity-60">Cada cuánto te cortas</p>
        <div className="mt-3 flex flex-wrap gap-2">{SEMANAS.map((n) => <button key={n} type="button" data-cada={n} aria-pressed={n === cada} onClick={() => poner(n)} style={{ ...mono, ...op(n === cada) }} className={chip}>{n} semanas</button>)}</div>
      </div>
      {/* El ticket: papel de talonario con el borde troquelado. */}
      <div className="mx-auto w-full max-w-[380px]">
        <div data-ticket className="relative rotate-[-2deg] px-8 pb-8 pt-7 transition-transform duration-500 hover:rotate-0" style={{ ...mono, background: "#F1E7D2", color: "#1B1712", boxShadow: "0 30px 60px -24px rgba(0,0,0,.7)" }}>
          <span aria-hidden className="absolute inset-x-0 -top-[7px] h-[14px]" style={{ background: "radial-gradient(circle at 7px 0, transparent 6px, #F1E7D2 6.5px) 0 0 / 14px 14px repeat-x" }} />
          <div className="flex items-baseline justify-between border-b border-dashed border-[#1B1712]/40 pb-4">
            <span className="text-[11px] uppercase tracking-[.2em]">{negocio}</span>
            <span style={titulo} className="text-[30px] leading-none">N.º {numero}</span>
          </div>
          <dl className="mt-5 grid gap-4 text-[13px]">
            <div className="flex justify-between gap-4"><dt className="uppercase tracking-[.16em] opacity-60">Servicio</dt><dd key={estilo} className="tc-entra text-right font-bold uppercase">{estilo}</dd></div>
            <div className="flex justify-between gap-4"><dt className="uppercase tracking-[.16em] opacity-60">Cada</dt><dd className="text-right font-bold uppercase">{cada} semanas</dd></div>
            <div className="flex justify-between gap-4"><dt className="uppercase tracking-[.16em] opacity-60">Próximo</dt><dd key={prox} data-proximo className="tc-entra text-right font-bold uppercase">{prox || "Elige cada cuánto"}</dd></div>
          </dl>
          <div aria-hidden className="mt-6 flex h-10 items-end gap-[3px]">{Array.from({ length: 34 }, (_, i) => <span key={i} className="w-[3px] bg-[#1B1712]" style={{ height: `${40 + ((i * 37 + Number(numero)) % 60)}%` }} />)}</div>
        </div>
        <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-10 w-full`} style={boton.style}>Reservar mi silla</button>
      </div>
      <style>{`@keyframes tc-entra { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } } .tc-entra { animation: tc-entra .45s ease-out both; } @media (prefers-reduced-motion: reduce) { .tc-entra { animation: none; } }`}</style>
    </section>
  );
}
