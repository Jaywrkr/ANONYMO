"use client";

// Las próximas horas libres, en la portada (sistema/189). Salen del mismo cálculo que el módulo Turnos: tocar una baja
// a «Turnos» con ese día y esa hora ya elegidos. Sin módulo de turnos no se muestra nada.
import { useEffect, useState } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { diasConTurnos } from "@anonymo/pipeline/src/prospectos/modulos.ts";
import { EVENTO_ELEGIR_TURNO, EVENTO_OCUPADOS } from "./Modulos";

type Hora = { clave: string; etiqueta: string; hora: string };
type Ocupados = Record<string, [number, number, string?][]>;

export function proximasHoras(c: Pick<ContenidoMuestra, "horario" | "modulos">, cuantas = 3, ahora = new Date(), ocupados: Ocupados = {}): Hora[] {
  const t = c.modulos?.turnos;
  const s = t?.servicios[0];
  if (!t || !s) return [];
  const out: Hora[] = [];
  for (const d of diasConTurnos(c.horario, t, s.minutos, ahora, ocupados, s)) {
    // Una por día y otra más tarde el mismo día si hace falta: así se ven opciones distintas, no 9:00, 9:30 y 10:00.
    const paso = Math.max(1, Math.floor(d.horas.length / 2));
    for (let i = 0; i < d.horas.length && out.length < cuantas; i += paso) {
      out.push({ clave: d.clave, etiqueta: d.etiqueta, hora: d.horas[i]! });
      if (out.filter((x) => x.clave === d.clave).length >= 2) break;
    }
    if (out.length >= cuantas) break;
  }
  return out;
}

export function elegirTurno(h: { clave: string; hora: string }) {
  dispatchEvent(new CustomEvent(EVENTO_ELEGIR_TURNO, { detail: h }));
  document.getElementById("turnos")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

export function HorasLibres({ c, forma, className = "", claro = false }: { c: ContenidoMuestra; forma: "tarjeta" | "fila"; className?: string; claro?: boolean }) {
  const [horas, setHoras] = useState<Hora[]>([]);
  useEffect(() => {
    const poner = (o: Ocupados = {}) => setHoras(proximasHoras(c, 3, new Date(), o));
    poner((window as unknown as { __ocupados?: Ocupados }).__ocupados);
    const f = (e: Event) => poner((e as CustomEvent<Ocupados>).detail ?? {});
    addEventListener(EVENTO_OCUPADOS, f);
    return () => removeEventListener(EVENTO_OCUPADOS, f);
  }, [c]);
  if (!horas.length) return null;
  const chip = (h: Hora) => (
    <button key={h.clave + h.hora} type="button" data-hora-libre={`${h.clave} ${h.hora}`} onClick={() => elegirTurno(h)}
      className="group flex min-h-12 items-center justify-between gap-4 rounded-full px-5 text-left text-[15px] font-semibold text-white transition-[background,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={claro ? { color: "inherit", background: "color-mix(in srgb, var(--m-tinta) 4%, transparent)", boxShadow: "inset 0 0 0 1px var(--m-linea)" } : { background: "rgba(255,255,255,.16)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.3)" }}>
      <span><span className="font-medium opacity-80">{h.etiqueta}</span> {h.hora}</span>
      <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[15px] transition-transform duration-300 group-hover:translate-x-0.5" style={{ background: "var(--m-acento)", color: "var(--m-sobreAcento)" }}>+</span>
    </button>
  );
  if (forma === "fila") return (
    <div className={className} data-horas-libres>
      <p className="text-[13px] font-medium text-white/80">Próximas horas libres</p>
      <div className="-mx-6 mt-2 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&>button]:shrink-0">{horas.map(chip)}</div>
    </div>
  );
  return (
    <div className={className} data-horas-libres>
      <p className="text-[13px] font-medium opacity-80">Próximas horas libres</p>
      <div className="mt-3 grid gap-2">{horas.map(chip)}</div>
      <p className="mt-3 text-[13px] opacity-70">Toca una y la pides en dos pasos.</p>
    </div>
  );
}
