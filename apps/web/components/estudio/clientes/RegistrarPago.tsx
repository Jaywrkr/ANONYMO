"use client";

// Confirmar un pago recibido (sistema/159): el monto que llegó a la cuenta (ya escrito con lo esperado), el día y una
// referencia. Si llegó menos, lo dice antes de confirmar: se anota como abono. Lo usan Cobrar, Cuidar y Cobros.
import { useState } from "react";
import { montoComa as usd } from "@anonymo/pipeline/src/formato.ts";

const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const leer = (x: string) => { const n = Number(x.replace(/\s/g, "").replace(",", ".")); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };

export function RegistrarPago({ esperado, que, ocupado, alConfirmar, alCancelar, boton = "Confirmar pago recibido", abono = "se anota como abono y sigue pendiente", botonAbono = "Anotar abono" }: {
  esperado: number; que: string; ocupado: boolean;
  alConfirmar: (r: { monto: number; fecha: string; nota?: string; ref: string }) => void; alCancelar: () => void; boton?: string; abono?: string; botonAbono?: string;
}) {
  const [monto, setMonto] = useState(usd(esperado));
  const [fecha, setFecha] = useState(hoy());
  const [nota, setNota] = useState("");
  // Una marca por formulario (sistema/169): si el pedido se repite, el servidor no anota el pago dos veces.
  const [ref] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`));
  const n = leer(monto);
  const valido = n > 0 && n <= 20000;
  const falta = valido ? Math.round((esperado - n) * 100) / 100 : 0;
  const campo = "min-h-11 w-full bg-white px-3 text-[15px] shadow-[inset_0_0_0_1px_var(--color-borde)] focus:outline-none focus:shadow-[inset_0_0_0_2px_var(--color-tinta)]";
  return (
    <form data-registrar-pago className="grid gap-2" onSubmit={(e) => { e.preventDefault(); if (valido && !ocupado) alConfirmar({ monto: n, fecha, nota: nota.trim() || undefined, ref }); }}>
      <p className="text-[13px]">¿Llegó a la cuenta? {que}: <span className="font-medium tabular-nums">USD {usd(esperado)}</span> con IVA.</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-[12px] text-medio">Monto que llegó
          <input data-monto inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} className={`${campo} tabular-nums`} aria-invalid={!valido} />
        </label>
        <label className="grid gap-1 text-[12px] text-medio">Día de la transferencia
          <input data-fecha type="date" value={fecha} max={hoy()} onChange={(e) => setFecha(e.target.value)} className={campo} />
        </label>
      </div>
      <label className="grid gap-1 text-[12px] text-medio">Referencia o banco (opcional)
        <input data-nota value={nota} maxLength={140} onChange={(e) => setNota(e.target.value)} placeholder="Pichincha, ref. 123456" className={campo} />
      </label>
      {valido && falta > 0.009 && <p data-falta className="bg-[#fff6e6] px-3 py-2 text-[13px] text-[#8a5a00]">Faltan USD {usd(falta)}: {abono}.</p>}
      {valido && falta < -0.009 && <p className="bg-[#e7f1fb] px-3 py-2 text-[13px] text-[#1f4f82]">Llegaron USD {usd(-falta)} de más. Revisa el monto.</p>}
      {!valido && <p role="alert" className="text-[13px] text-[#a33a0b]">Escribe el monto en dólares, por ejemplo 230 o 230,50.</p>}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button type="submit" data-confirmar-pago disabled={!valido || ocupado} className="min-h-12 bg-tinta px-4 text-[14px] font-medium text-white disabled:opacity-60">{ocupado ? "Anotando…" : falta > 0.009 ? botonAbono : boton}</button>
        <button type="button" disabled={ocupado} onClick={alCancelar} className="min-h-12 bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Todavía no</button>
      </div>
    </form>
  );
}
