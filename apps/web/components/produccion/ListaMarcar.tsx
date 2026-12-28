"use client";
// Una lista para marcar en plena sesión (sistema/237): casillas grandes, responde al toque y guarda detrás.
// Si no se pudo guardar, lo dice y vuelve a como estaba.
import { useState, useTransition } from "react";

interface Item { id: string; texto: string; listo?: boolean }
type Cambio = { accion: "agregar"; texto: string } | { accion: "marcar"; id: string; listo: boolean } | { accion: "quitar"; id: string };

export function ListaMarcar({ titulo, ayuda, inicial, guardar, agregar = "Agregar a la lista", nombre }: { titulo: string; ayuda?: string; inicial: Item[]; guardar: (c: Cambio) => Promise<{ items?: Item[]; error?: string }>; agregar?: string; nombre: string }) {
  const [items, setItems] = useState(inicial);
  const [nuevo, setNuevo] = useState("");
  const [error, setError] = useState("");
  const [guardando, empezar] = useTransition();
  const hechos = items.filter((x) => x.listo).length;
  function cambiar(c: Cambio, optimista: Item[]) {
    const antes = items;
    setItems(optimista); setError("");
    empezar(async () => {
      const r = await guardar(c).catch(() => ({ error: "No se pudo guardar. Revisa la señal." } as { items?: Item[]; error?: string }));
      if (r.items) setItems(r.items); else { setItems(antes); setError(r.error ?? "No se pudo guardar."); }
    });
  }
  return (
    <section data-lista-produccion={nombre} className="bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] font-medium">{titulo}</h2>
        <p className="text-[13px] tabular-nums text-medio" data-cuenta>{hechos} de {items.length}{guardando ? " · guardando…" : ""}</p>
      </div>
      {ayuda && <p className="mt-0.5 text-[13.5px] text-medio">{ayuda}</p>}
      <div aria-hidden className="mt-3 h-1.5 bg-[#efeae2]"><div className="h-full bg-tinta transition-[width] duration-300" style={{ width: `${items.length ? (hechos / items.length) * 100 : 0}%` }} /></div>
      <ul className="mt-2 divide-y divide-borde">
        {items.map((it) => (
          <li key={it.id} data-item={it.id} data-listo={it.listo ? "si" : "no"} className="flex items-center gap-1">
            <button type="button" onClick={() => cambiar({ accion: "marcar", id: it.id, listo: !it.listo }, items.map((x) => (x.id === it.id ? { ...x, listo: !it.listo } : x)))} aria-pressed={!!it.listo} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 py-2 text-left">
              <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center ${it.listo ? "bg-[#17714a] text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#b9b1a4]"}`}>{it.listo && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3L13 4.5" /></svg>}</span>
              <span className={`text-[15.5px] leading-snug ${it.listo ? "text-suave line-through" : ""}`}>{it.texto}</span>
            </button>
            <button type="button" onClick={() => cambiar({ accion: "quitar", id: it.id }, items.filter((x) => x.id !== it.id))} aria-label={`Quitar «${it.texto}»`} className="-mr-2 grid h-11 w-10 shrink-0 place-items-center text-[18px] leading-none text-suave hover:text-[#8a1c0c]">×</button>
          </li>
        ))}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = nuevo.replace(/\s+/g, " ").trim(); if (t.length < 2) return; setNuevo(""); cambiar({ accion: "agregar", texto: t }, [...items, { id: `tmp-${Date.now()}`, texto: t }]); }}>
        <input value={nuevo} onChange={(e) => setNuevo(e.target.value)} maxLength={140} placeholder={agregar} aria-label={agregar} className="min-h-11 min-w-0 flex-1 bg-[#f6f3ee] px-3 text-[15px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
        <button className="inline-flex min-h-11 shrink-0 items-center bg-white px-4 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]">Agregar</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[13.5px] text-[#a33a0b]">{error}</p>}
    </section>
  );
}
