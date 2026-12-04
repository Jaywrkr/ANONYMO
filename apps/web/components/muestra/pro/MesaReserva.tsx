"use client";

// «Reserva tu mesa» (sistema/192), la idea propia de Mantel: la mesa se pone sola, vista desde arriba, con un plato por
// persona (y una vela si es aniversario). Días y horas salen de su horario real; la reserva llega armada por WhatsApp.
import { useEffect, useState, type CSSProperties } from "react";
import { diasConTurnos } from "@anonymo/pipeline/src/prospectos/modulos.ts";
import type { Bloque } from "@anonymo/pipeline";

type Dia = { clave: string; etiqueta: string; horas: string[] };

function Mesa({ n, vela }: { n: number; vela: boolean }) {
  // Mesa redonda hasta 4; desde 5, alargada. Los platos se reparten alrededor.
  const larga = n > 4;
  const platos = Array.from({ length: n }, (_, i) => {
    if (!larga) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [150 + Math.cos(a) * 82, 110 + Math.sin(a) * 74]; }
    const arriba = Math.ceil(n / 2), lado = i < arriba ? 0 : 1, j = lado ? i - arriba : i, cuantos = lado ? n - arriba : arriba;
    return [150 + (j - (cuantos - 1) / 2) * 52, lado ? 172 : 48];
  });
  return (
    <svg viewBox="0 0 300 220" className="h-auto w-full" aria-label={`Mesa para ${n}`} role="img">
      {larga ? <rect x={150 - Math.max(2, Math.ceil(n / 2)) * 28} y="78" width={Math.max(2, Math.ceil(n / 2)) * 56} height="64" rx="10" fill="none" stroke="var(--m-acento)" strokeWidth="1.5" />
        : <ellipse cx="150" cy="110" rx="62" ry="54" fill="none" stroke="var(--m-acento)" strokeWidth="1.5" />}
      {platos.map(([x, y], i) => (
        <g key={`${n}-${i}`} className="mr-plato" style={{ animationDelay: `${i * 0.07}s`, transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r="17" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx={x} cy={y} r="10" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".6" />
          <line x1={x! - 23} y1={y! - 9} x2={x! - 23} y2={y! + 9} stroke="currentColor" strokeWidth="1" opacity=".7" />
          <line x1={x! + 23} y1={y! - 9} x2={x! + 23} y2={y! + 9} stroke="currentColor" strokeWidth="1" opacity=".7" />
        </g>
      ))}
      {vela && <g className="mr-vela"><circle cx="150" cy="110" r="4" fill="var(--m-acento)" /><circle cx="150" cy="110" r="14" fill="var(--m-acento)" opacity=".18" /></g>}
    </svg>
  );
}

export function MesaReserva({ negocio, horario, bloque, titulo, cursiva, etiqueta, boton }: { negocio: string; horario: [string, string][]; bloque: Bloque; titulo: CSSProperties; cursiva: CSSProperties; etiqueta: string; boton: { className: string; style: CSSProperties } }) {
  const [n, setN] = useState(2);
  const [dias, setDias] = useState<Dia[]>([]);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState("");
  // Las ocasiones son del restaurante (sistema/194); la primera es la de siempre y no se menciona en el mensaje.
  const OCASIONES = bloque.filas.map((f) => f[0] ?? "").filter(Boolean);
  const [ocasion, setOcasion] = useState(OCASIONES[0] ?? "");
  // Con la hora de Cuenca del navegador: hoy no ofrece horas que ya pasaron; una mesa necesita su hora y media.
  useEffect(() => { setDias(diasConTurnos(horario, { cada: 30, dias: 7 }, 90)); }, [horario]);
  const d = dias[Math.min(dia, Math.max(0, dias.length - 1))];
  const mensaje = d && hora ? `Hola ${negocio}, quisiera reservar una mesa para ${n} ${n === 1 ? "persona" : "personas"}, ${d.etiqueta.toLowerCase()} a las ${hora}.${ocasion && ocasion !== OCASIONES[0] ? ` Es por ${ocasion.toLowerCase()}.` : ""} ¿Tienen disponibilidad?` : "";
  const op = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" });
  const chip = "min-h-11 shrink-0 px-5 text-[15px] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  return (
    <section id="reservar" data-mesa className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-20 md:px-10 md:py-28">
      <div className="order-2 md:order-1">
        <p className={etiqueta} style={{ color: "var(--m-acento)" }}>Reservas</p>
        <h2 data-rev style={cursiva} className="mt-5 text-[clamp(50px,6.4vw,92px)] leading-none">{bloque.titulo}</h2>
        <p className={`mt-10 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿Cuántos?</p>
        <div className="mt-4 flex items-center gap-5">
          <button type="button" aria-label="Uno menos" data-menos disabled={n <= 1} onClick={() => setN((x) => Math.max(1, x - 1))} className="grid h-12 w-12 place-items-center text-[22px] disabled:opacity-30" style={op(false)}>−</button>
          <span data-personas style={titulo} className="min-w-[2ch] text-center text-[44px] leading-none">{n}</span>
          <button type="button" aria-label="Uno más" data-mas disabled={n >= 10} onClick={() => setN((x) => Math.min(10, x + 1))} className="grid h-12 w-12 place-items-center text-[22px] disabled:opacity-30" style={op(false)}>+</button>
        </div>
        <p className={`mt-8 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿Qué día?</p>
        {dias.length ? <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{dias.map((x, i) => <button key={x.clave} type="button" data-dia-mesa={x.clave} aria-pressed={i === dia} onClick={() => { setDia(i); setHora(""); }} className={chip} style={op(i === dia)}>{x.etiqueta}</button>)}</div>
          : <p className="mt-4 text-[15px]" style={{ color: "var(--m-texto)" }}>Escríbenos y te buscamos una mesa.</p>}
        {d && <>
          <p className={`mt-8 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿A qué hora?</p>
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{d.horas.map((h) => <button key={h} type="button" data-hora-mesa={h} aria-pressed={h === hora} onClick={() => setHora(h)} className={chip} style={op(h === hora)}>{h}</button>)}</div>
        </>}
        <p className={`mt-8 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿Qué celebran?</p>
        <div className="mt-4 flex flex-wrap gap-2">{OCASIONES.map((o) => <button key={o} type="button" data-ocasion={o} aria-pressed={o === ocasion} onClick={() => setOcasion(o)} className={chip} style={op(o === ocasion)}>{o}</button>)}</div>
        <button type="button" data-demo data-mensaje={mensaje} disabled={!mensaje} className={`${boton.className} mt-10 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto`} style={boton.style}>{mensaje ? `Reservar ${d!.etiqueta.toLowerCase()} a las ${hora}` : "Elige día y hora"}</button>
        <p className="mt-3 text-[13px]" style={{ color: "var(--m-texto)" }}>Te confirmamos la mesa por WhatsApp.</p>
      </div>
      {/* La mesa, servida para los que vienen. */}
      <div className="order-1 md:order-2">
        <div className="relative p-6 md:p-10" style={{ boxShadow: "inset 0 0 0 1px var(--m-acento)" }}>
          <span aria-hidden className="absolute inset-2" style={{ boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-acento) 35%, transparent)" }} />
          <Mesa n={n} vela={!!ocasion && ocasion !== OCASIONES[0]} />
          <p style={cursiva} className="mt-4 text-center text-[24px]">{`Mesa para ${n}`}{d && hora ? ` · ${d.etiqueta.toLowerCase()}, ${hora}` : ""}</p>
        </div>
      </div>
      <style>{`@keyframes mr-plato { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } } .mr-plato { animation: mr-plato .6s cubic-bezier(.34,1.56,.64,1) both; }
        @keyframes mr-vela { 0%,100% { opacity: 1; } 50% { opacity: .7; } } .mr-vela { animation: mr-vela 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .mr-plato, .mr-vela { animation: none; } }`}</style>
    </section>
  );
}
