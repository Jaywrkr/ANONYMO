"use client";

// Quién está viendo su muestra ahora, quién tocó «Quiero esta web» (sistema/72) y quién aceptó su propuesta (sistema/80). Se actualiza solo cada medio minuto.
import { useEffect, useState } from "react";
import type { VistaProspecto } from "@/lib/clientes";
import { calientes, viendoAhora } from "@/lib/tanda";

const hace = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 1 ? "ahora mismo" : `hace ${m} min`;
};
const sinTexto = (wa?: string) => wa?.split("?")[0];

/** `soloViendo`: en Hoy, quien la quiere ya está en «Cobrar»; aquí solo quién la está viendo ahora. */
export function AhoraMismo({ inicial, soloViendo = false }: { inicial: VistaProspecto[]; soloViendo?: boolean }) {
  const [ahora, setAhora] = useState(() => viendoAhora(inicial));
  const [quieren, setQuieren] = useState(() => calientes(inicial));
  useEffect(() => {
    let vivo = true;
    const traer = () => {
      if (document.hidden) return;
      fetch("/estudio/clientes/ahora", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
        if (vivo && j) { setAhora(j.ahora); setQuieren(j.quieren); }
      }).catch(() => {});
    };
    const t = window.setInterval(traer, 30_000);
    document.addEventListener("visibilitychange", traer);
    return () => { vivo = false; window.clearInterval(t); document.removeEventListener("visibilitychange", traer); };
  }, []);
  const lista = soloViendo ? [] : quieren;
  const viendo = ahora.filter((p) => !quieren.some((q) => q.id === p.id) || soloViendo);
  if (!viendo.length && !lista.length) return null;
  const fila = (p: VistaProspecto, texto: string) => (
    <li key={p.id} className="flex flex-wrap items-center gap-2">
      <p className="min-w-0 basis-full text-[14px] sm:flex-1 sm:basis-0"><span className="font-medium">{p.nombre}</span> <span className="text-white/70">{texto}</span></p>
      {p.telefono && <a href={`tel:${p.telefono.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 md:min-h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-tinta">Llamar</a>}
      {/* Quien la quiere se cobra en Hoy (sistema/144): un solo lugar para escribirle, confirmar el pago y crear su web. */}
      {/* Quien arma su web por su cuenta (sistema/243) no se cobra: se ve cómo va en Cuidar. */}
      {p.sola && !p.pago
        ? <a href="/estudio/clientes/hoy?paso=cuidar" data-ver-guia className="inline-flex min-h-11 md:min-h-9 items-center rounded-full bg-[#25d366] px-4 text-[13px] font-medium text-black">Ver cómo va</a>
        : (p.quiere || p.acepto) && !p.pago && p.estado !== "cliente"
        ? <a href="/estudio/clientes/hoy?paso=cobrar" className="inline-flex min-h-11 md:min-h-9 items-center rounded-full bg-[#25d366] px-4 text-[13px] font-medium text-black">Cobrarle</a>
        : sinTexto(p.whatsapp) && <a href={sinTexto(p.whatsapp)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 md:min-h-9 items-center rounded-full bg-[#25d366] px-4 text-[13px] font-medium text-black">WhatsApp</a>}
    </li>
  );
  return (
    <section aria-label="Ahora mismo" className="grid gap-3 rounded-2xl bg-[#ff4d2e] p-4 text-white">
      <p className="text-[12px] uppercase tracking-[.12em] text-white/80">Ahora mismo</p>
      <ul className="grid gap-2">
        {lista.map((p) => fila(p, p.sola && !p.pago ? "está armando su web por su cuenta" : p.acepto ? "aceptó la propuesta: escríbele para el pago" : "quiere su web: tocó «Quiero esta web»"))}
        {viendo.map((p) => fila(p, `está viendo su muestra (${hace(p.ultimaVista!)})`))}
      </ul>
    </section>
  );
}
