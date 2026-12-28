"use client";
// Elegir qué se vende (sistema/234): cada servicio de la oferta es una tarjeta que se prende; el precio se puede ajustar
// y el total se ve mientras se elige, con IVA y con lo que hay que cobrar para empezar.
import { useState } from "react";

export interface ServicioElegible { id: string; nombre: string; para: string; precio?: number; cobro: string; dias?: number; lleva: string }
const usd = (n: number) => `$${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export function ElegirServicios({ servicios, inicial = [] }: { servicios: ServicioElegible[]; inicial?: string[] }) {
  const [sel, setSel] = useState<Record<string, { precio: string; cantidad: string }>>(() => Object.fromEntries(servicios.filter((s) => inicial.includes(s.id)).map((s) => [s.id, { precio: s.precio === undefined ? "" : String(s.precio), cantidad: "1" }])));
  const num = (x: string) => { const n = Number(x.replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : 0; };
  const elegidos = servicios.filter((s) => sel[s.id]);
  const unaVez = elegidos.filter((s) => s.cobro !== "al mes").reduce((n, s) => n + num(sel[s.id]!.precio) * (s.cobro === "por pieza" ? Math.max(1, Math.round(num(sel[s.id]!.cantidad))) : 1), 0);
  const alMes = elegidos.filter((s) => s.cobro === "al mes").reduce((n, s) => n + num(sel[s.id]!.precio), 0);
  const faltaPrecio = elegidos.some((s) => !num(sel[s.id]!.precio));
  const cambiar = (id: string, k: "precio" | "cantidad", v: string) => setSel((x) => ({ ...x, [id]: { ...x[id]!, [k]: v } }));
  return (
    <div data-elegir-servicios>
      <span className="text-[13px] font-medium">Qué le vendes</span>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {servicios.map((s) => {
          const on = !!sel[s.id];
          return (
            <li key={s.id} data-servicio={s.id} className={`bg-white p-4 transition ${on ? "shadow-[inset_0_0_0_2px_var(--color-tinta)]" : "shadow-[inset_0_0_0_1px_var(--color-borde)]"}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" name={`s-${s.id}`} value="si" checked={on} onChange={(e) => setSel((x) => { const y = { ...x }; if (e.target.checked) y[s.id] = { precio: s.precio === undefined ? "" : String(s.precio), cantidad: "1" }; else delete y[s.id]; return y; })} className="mt-1 h-5 w-5 shrink-0 accent-[#1a1816]" />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2"><span className="text-[15.5px] font-medium">{s.nombre}</span><span className="text-[13px] tabular-nums text-medio">{s.precio === undefined ? "se cotiza" : `${usd(s.precio)}${s.cobro === "al mes" ? " al mes" : s.cobro === "por pieza" ? " c/u" : ""}`}</span></span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-medio">{s.para}</span>
                  <span className="mt-1 block text-[12px] text-suave">{s.dias ? `${s.dias} días · ` : ""}lo lleva {s.lleva}</span>
                </span>
              </label>
              {on && (
                <div className="mt-3 flex flex-wrap items-end gap-3 pl-8">
                  <label className="block"><span className="text-[12px] text-medio">Precio acordado, sin IVA</span><input name={`precio-${s.id}`} value={sel[s.id]!.precio} onChange={(e) => cambiar(s.id, "precio", e.target.value)} inputMode="decimal" placeholder={s.precio === undefined ? "Ponle precio" : ""} data-precio-servicio className="mt-1 block w-32 bg-[#f6f3ee] px-3 py-2.5 text-[15px] tabular-nums outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" /></label>
                  {s.cobro === "por pieza" && <label className="block"><span className="text-[12px] text-medio">Cuántos</span><input name={`cantidad-${s.id}`} value={sel[s.id]!.cantidad} onChange={(e) => cambiar(s.id, "cantidad", e.target.value)} inputMode="numeric" className="mt-1 block w-20 bg-[#f6f3ee] px-3 py-2.5 text-[15px] tabular-nums outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" /></label>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {/* El total, siempre a la vista mientras se elige. */}
      <div data-total-venta aria-live="polite" className="sticky bottom-3 z-10 mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-tinta px-5 py-4 text-white shadow-[0_14px_30px_-16px_rgba(0,0,0,.6)]">
        {elegidos.length === 0 ? <p className="text-[14px] text-white/70">Elige al menos un servicio.</p> : (<>
          <p className="text-[14px] text-white/70">{elegidos.length} {elegidos.length === 1 ? "servicio" : "servicios"}{faltaPrecio ? " · falta un precio" : ""}</p>
          <p className="flex flex-wrap items-baseline gap-x-5 tabular-nums">
            {unaVez > 0 && <span><span className="text-[22px] font-medium">{usd(unaVez)}</span> <span className="text-[13px] text-white/60">+ IVA</span></span>}
            {alMes > 0 && <span><span className="text-[22px] font-medium">{usd(alMes)}</span> <span className="text-[13px] text-white/60">+ IVA al mes</span></span>}
            <span className="text-[13px] text-white/70">Para empezar: {usd(Math.round((unaVez * 1.15) / 2 * 100 + alMes * 115) / 100)}</span>
          </p>
        </>)}
      </div>
    </div>
  );
}
