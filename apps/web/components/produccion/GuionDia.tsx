"use client";
// El guion del día de un evento (sistema/238): hora por hora, siempre en orden.
import { useState, useTransition } from "react";

interface Momento { id: string; hora: string; que: string }
type Cambio = { accion: "agregar"; hora: string; que: string } | { accion: "quitar"; id: string };

export function GuionDia({ inicial, guardar }: { inicial: Momento[]; guardar: (c: Cambio) => Promise<{ guion?: Momento[]; error?: string }> }) {
  const [guion, setGuion] = useState(inicial);
  const [hora, setHora] = useState("");
  const [que, setQue] = useState("");
  const [error, setError] = useState("");
  const [guardando, empezar] = useTransition();
  const mandar = (c: Cambio) => { setError(""); empezar(async () => { const r = await guardar(c).catch(() => ({ error: "No se pudo guardar. Revisa la señal." } as { guion?: Momento[]; error?: string })); if (r.guion) setGuion(r.guion); else setError(r.error ?? "No se pudo guardar."); }); };
  return (
    <section data-guion className="bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-[17px] font-medium">Guion del día</h2><p className="text-[13px] text-medio">{guion.length} momentos{guardando ? " · guardando…" : ""}</p></div>
      <ol className="mt-2 divide-y divide-borde">
        {guion.map((m) => (
          <li key={m.id} data-momento={m.hora} className="flex items-center gap-4 py-2.5">
            <span className="w-14 shrink-0 text-[15px] font-medium tabular-nums">{m.hora}</span>
            <span className="min-w-0 flex-1 text-[15px]">{m.que}</span>
            <button type="button" aria-label={`Quitar ${m.que}`} onClick={() => { setGuion(guion.filter((x) => x.id !== m.id)); mandar({ accion: "quitar", id: m.id }); }} className="-mr-2 grid h-11 w-10 shrink-0 place-items-center text-[18px] leading-none text-suave hover:text-[#8a1c0c]">×</button>
          </li>
        ))}
      </ol>
      <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!hora || que.trim().length < 2) { setError("Pon la hora y qué pasa."); return; } mandar({ accion: "agregar", hora, que: que.trim() }); setQue(""); }}>
        <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} aria-label="Hora" className="min-h-11 bg-[#f6f3ee] px-2 text-[14.5px]" />
        <input value={que} onChange={(e) => setQue(e.target.value)} maxLength={140} placeholder="Qué pasa a esa hora" aria-label="Qué pasa" className="min-h-11 min-w-0 flex-1 basis-40 bg-[#f6f3ee] px-3 text-[15px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
        <button className="inline-flex min-h-11 shrink-0 items-center bg-white px-4 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--color-borde)]">Agregar</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[13.5px] text-[#a33a0b]">{error}</p>}
    </section>
  );
}
