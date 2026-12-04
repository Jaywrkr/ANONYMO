"use client";

// «Arma tu visita» (sistema/191), la idea propia de Atelier: se eligen los servicios y el momento del día, y se va
// componiendo una tarjeta como una invitación de revista. La reserva llega armada por WhatsApp; el negocio confirma la hora.
import { useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

const ROMANOS = ["I", "II", "III", "IV"];
const lista = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} y ${x.at(-1)}`);

export function ArmaTuVisita({ negocio, servicios, bloque, titulo, cursiva, boton }: { negocio: string; servicios: string[]; bloque: Bloque; titulo: CSSProperties; cursiva: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const MOMENTOS = bloque.filas.map((f) => f[0] ?? "").filter(Boolean);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [momento, setMomento] = useState("");
  const poner = (s: string) => setElegidos((x) => (x.includes(s) ? x.filter((y) => y !== s) : x.length >= 4 ? x : [...x, s]));
  const mensaje = elegidos.length ? `Hola ${negocio}, quisiera reservar: ${lista(elegidos)}.${momento ? ` De preferencia ${momento.toLowerCase()}.` : ""} ¿Qué horarios tienen?` : "";
  const chip = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-tinta)", color: "var(--m-fondo)" } : { boxShadow: "inset 0 0 0 1px var(--m-tinta)" });
  return (
    <section id="arma" data-arma-visita className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-[1fr_auto] lg:gap-24">
      <div>
        <p className="text-[12px] uppercase tracking-[.24em]" style={{ color: "var(--m-texto)" }}>Reserva a tu medida</p>
        <h2 data-rev style={cursiva} className="mt-5 text-[clamp(52px,7vw,112px)] leading-[.9]">{bloque.titulo}</h2>
        <p className="mt-8 text-[13px] uppercase tracking-[.2em]" style={{ color: "var(--m-texto)" }}>Qué quieres · hasta cuatro</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {servicios.map((s) => (
            <button key={s} type="button" data-servicio-visita={s} aria-pressed={elegidos.includes(s)} onClick={() => poner(s)} style={{ ...titulo, ...chip(elegidos.includes(s)) }}
              className="min-h-12 rounded-full px-5 text-[clamp(18px,1.8vw,22px)] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4">{s}</button>
          ))}
        </div>
        <p className="mt-8 text-[13px] uppercase tracking-[.2em]" style={{ color: "var(--m-texto)" }}>Cuándo te queda mejor</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {MOMENTOS.map((m) => (
            <button key={m} type="button" data-momento={m} aria-pressed={momento === m} onClick={() => setMomento(momento === m ? "" : m)} style={chip(momento === m)}
              className="min-h-11 rounded-full px-5 text-[14px] tracking-[.04em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4">{m}</button>
          ))}
        </div>
      </div>

      {/* La tarjeta: crece con lo que eliges, como una invitación impresa. */}
      <div className="mx-auto w-full max-w-[400px] lg:w-[400px]">
        <div data-tarjeta-visita className="relative -rotate-[1.5deg] p-3 transition-transform duration-700 hover:rotate-0" style={{ background: "var(--m-suave)", boxShadow: "0 30px 60px -20px rgba(60,30,20,.28)" }}>
          <div className="flex min-h-[380px] flex-col px-7 py-9 md:min-h-[460px] text-center" style={{ boxShadow: "inset 0 0 0 1px var(--m-tinta)" }}>
            <p style={cursiva} className="text-[18px]">{negocio}</p>
            <div className="mx-auto mt-4 h-px w-12" style={{ background: "var(--m-tinta)" }} />
            <p style={cursiva} className="mt-6 text-[52px] leading-none">Tu visita</p>
            <ol className="mt-8 grid flex-1 content-start gap-4">
              {elegidos.length ? elegidos.map((s, j) => (
                <li key={s} className="av-entra">
                  <span className="block text-[11px] tracking-[.3em]" style={{ color: "var(--m-acento)" }}>{ROMANOS[j]}</span>
                  <span style={titulo} className="mt-1 block text-[26px] leading-tight">{s}</span>
                </li>
              )) : <li style={cursiva} className="pt-6 text-[22px] opacity-45">Elige lo que quieres y aparece aquí.</li>}
            </ol>
            <p className="mt-6 border-t pt-5 text-[11px] uppercase tracking-[.28em]" style={{ borderColor: "var(--m-linea)", color: "var(--m-texto)" }}>{momento || "Tú eliges el momento"}</p>
          </div>
        </div>
        <button type="button" data-demo data-mensaje={mensaje} disabled={!mensaje} className={`${boton.className} mt-8 w-full disabled:cursor-not-allowed disabled:opacity-50`} style={boton.style}>{mensaje ? "Reservar esta visita" : "Elige al menos un servicio"}</button>
        <p className="mt-3 text-center text-[13px]" style={{ color: "var(--m-texto)" }}>Te confirmamos el día y la hora por WhatsApp.</p>
      </div>
      <style>{`@keyframes av-entra { from { opacity: 0; transform: translateY(10px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } } .av-entra { animation: av-entra .7s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .av-entra { animation: none; } }`}</style>
    </section>
  );
}
