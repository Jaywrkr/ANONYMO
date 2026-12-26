"use client";
// Los proveedores de un evento (sistema/238): qué pone cada uno, quién es, cuánto cobra, si confirmó y si ya se le
// pagó. Arriba, la cuenta contra el presupuesto del cliente. Cada cambio se guarda solo al salir del campo.
import { useState, useTransition } from "react";

interface Proveedor { id: string; que: string; nombre?: string; celular?: string; costo?: number; confirmado?: boolean; pagado?: boolean }
type Cambio = { accion: "agregar"; que: string } | { accion: "editar"; id: string; que?: string; nombre?: string; celular?: string; costo?: string; confirmado?: boolean; pagado?: boolean } | { accion: "quitar"; id: string };
const usd = (n: number) => `$${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const campo = "min-h-10 w-full min-w-0 bg-[#f6f3ee] px-2.5 text-[14px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]";

export function Proveedores({ inicial, presupuesto, guardar }: { inicial: Proveedor[]; presupuesto?: number; guardar: (c: Cambio) => Promise<{ proveedores?: Proveedor[]; error?: string }> }) {
  const [lista, setLista] = useState(inicial);
  const [nuevo, setNuevo] = useState("");
  const [error, setError] = useState("");
  const [guardando, empezar] = useTransition();
  const mandar = (c: Cambio) => { setError(""); empezar(async () => { const r = await guardar(c).catch(() => ({ error: "No se pudo guardar. Revisa la señal." } as { proveedores?: Proveedor[]; error?: string })); if (r.proveedores) setLista(r.proveedores); else setError(r.error ?? "No se pudo guardar."); }); };
  const costo = lista.reduce((s, x) => s + (x.costo ?? 0), 0), pagado = lista.filter((x) => x.pagado).reduce((s, x) => s + (x.costo ?? 0), 0);
  const confirmados = lista.filter((x) => x.confirmado).length;
  const sobra = presupuesto !== undefined ? Math.round((presupuesto - costo) * 100) / 100 : undefined;
  const cambia = (x: Proveedor, k: "nombre" | "celular" | "costo" | "que") => (e: React.FocusEvent<HTMLInputElement>) => { const v = e.target.value.trim(); if (v !== String(x[k] ?? "")) mandar({ accion: "editar", id: x.id, [k]: v }); };
  const pastilla = (activo: boolean, verde = true) => `inline-flex min-h-9 items-center px-2.5 text-[12.5px] ${activo ? (verde ? "bg-[#17714a] text-white" : "bg-tinta text-white") : "bg-white text-medio shadow-[inset_0_0_0_1px_var(--color-borde)]"}`;
  return (
    <section data-proveedores className="bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-[17px] font-medium">Proveedores</h2><p className="text-[13px] tabular-nums text-medio" data-confirmados>{confirmados} de {lista.length} confirmados{guardando ? " · guardando…" : ""}</p></div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[13px]" data-cuenta-evento>
        <p className="bg-[#f6f3ee] p-3"><span className="block text-medio">Suman</span><span className="text-[19px] font-medium tabular-nums" data-suman>{usd(costo)}</span></p>
        <p className="bg-[#f6f3ee] p-3"><span className="block text-medio">Por pagar</span><span className="text-[19px] font-medium tabular-nums">{usd(Math.round((costo - pagado) * 100) / 100)}</span></p>
        <p className={`p-3 ${sobra !== undefined && sobra < 0 ? "bg-[#fde8e4] text-[#8a1c0c]" : "bg-[#f6f3ee]"}`}><span className="block opacity-80">{sobra === undefined ? "Presupuesto" : sobra < 0 ? "Se pasa por" : "Sobran"}</span><span className="text-[19px] font-medium tabular-nums" data-sobra>{sobra === undefined ? "sin poner" : usd(Math.abs(sobra))}</span></p>
      </div>
      <ul className="mt-3 divide-y divide-borde">
        {lista.map((x) => (
          <li key={x.id} data-proveedor={x.id} className="grid grid-cols-2 gap-2 py-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_112px_84px_auto] md:items-center">
            <input defaultValue={x.que} onBlur={cambia(x, "que")} aria-label="Qué pone" className={`${campo} col-span-2 font-medium md:col-span-1`} />
            <input defaultValue={x.nombre ?? ""} onBlur={cambia(x, "nombre")} placeholder="Quién" aria-label="Quién es" className={campo} />
            <input defaultValue={x.celular ?? ""} onBlur={cambia(x, "celular")} placeholder="Celular" inputMode="tel" aria-label="Celular" className={campo} />
            <input defaultValue={x.costo ?? ""} onBlur={cambia(x, "costo")} placeholder="USD" inputMode="decimal" aria-label="Cuánto cobra" data-costo className={`${campo} tabular-nums`} />
            <span className="flex items-center justify-end gap-1.5">
              <button type="button" aria-pressed={!!x.confirmado} data-confirmar onClick={() => { setLista(lista.map((y) => (y.id === x.id ? { ...y, confirmado: !x.confirmado } : y))); mandar({ accion: "editar", id: x.id, confirmado: !x.confirmado }); }} className={pastilla(!!x.confirmado)}>{x.confirmado ? "Confirmó" : "Confirmar"}</button>
              <button type="button" aria-pressed={!!x.pagado} data-pagar onClick={() => { setLista(lista.map((y) => (y.id === x.id ? { ...y, pagado: !x.pagado } : y))); mandar({ accion: "editar", id: x.id, pagado: !x.pagado }); }} className={pastilla(!!x.pagado, false)}>{x.pagado ? "Pagado" : "Pagar"}</button>
              <button type="button" aria-label={`Quitar ${x.que}`} onClick={() => { setLista(lista.filter((y) => y.id !== x.id)); mandar({ accion: "quitar", id: x.id }); }} className="grid h-10 w-10 place-items-center text-[18px] leading-none text-suave hover:text-[#8a1c0c]">×</button>
            </span>
          </li>
        ))}
      </ul>
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = nuevo.trim(); if (t.length < 2) return; setNuevo(""); mandar({ accion: "agregar", que: t }); }}>
        <input value={nuevo} onChange={(e) => setNuevo(e.target.value)} maxLength={80} placeholder="Otro proveedor: qué pone" aria-label="Otro proveedor" className="min-h-11 min-w-0 flex-1 bg-[#f6f3ee] px-3 text-[15px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
        <button className="inline-flex min-h-11 shrink-0 items-center bg-white px-4 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--color-borde)]">Agregar</button>
      </form>
      {error && <p role="alert" className="mt-2 text-[13.5px] text-[#a33a0b]">{error}</p>}
    </section>
  );
}
