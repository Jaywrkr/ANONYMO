"use client";

// Cada cuánto publica el cliente (sistema/258): se elige de 1 a 7 veces por semana y se ve qué días caen y cuántas
// piezas pide el mes. Se guarda en su ficha; los meses ya armados no se mueven.
import { useState } from "react";
import { useRouter } from "next/navigation";

const DIA = ["L", "M", "X", "J", "V", "S", "D"];

export function Frecuencia({ cliente, veces, diasPor, piezasPor, mes }: { cliente: string; veces: number; diasPor: Record<number, number[]>; piezasPor: Record<number, number>; mes: string }) {
  const router = useRouter();
  const [v, setV] = useState(veces);
  const [trabajo, setTrabajo] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const cambio = v !== veces;

  async function guardar() {
    setTrabajo(true); setAviso(null);
    try {
      const r = await fetch(`/estudio/contenido/cuenta/${cliente}/frecuencia`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ veces: v }) });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) { setAviso({ ok: false, texto: j.error ?? "No se pudo guardar. Vuelve a intentar." }); return; }
      setAviso({ ok: true, texto: "Guardado. Vale desde el próximo mes que se arme." });
      router.refresh();
    } catch { setAviso({ ok: false, texto: "Se cortó la conexión. Vuelve a intentar." }); }
    finally { setTrabajo(false); }
  }

  return (
    <div data-frecuencia>
      <div role="radiogroup" aria-label="Veces por semana" className="grid grid-cols-7 gap-1">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={v === n} data-veces={n} disabled={trabajo} onClick={() => { setV(n); setAviso(null); }}
            className={`min-h-11 text-[15px] tabular-nums transition disabled:opacity-50 ${v === n ? "bg-tinta font-medium text-white" : "bg-hueso text-medio hover:text-tinta"}`}>{n}</button>
        ))}
      </div>
      <p className="mt-3 text-[15px]"><span className="font-medium" data-frecuencia-texto>{v >= 7 ? "Todos los días" : `${v} ${v === 1 ? "vez" : "veces"} por semana`}</span><span className="text-medio"> · {piezasPor[v]} piezas en {mes}</span></p>
      <p aria-label="Días en que publica" className="mt-3 flex gap-1.5">
        {DIA.map((d, i) => { const on = diasPor[v]?.includes(i); return <span key={i} className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] ${on ? "bg-tinta text-white" : "text-suave shadow-[inset_0_0_0_1px_var(--color-borde)]"}`}>{d}<span className="sr-only">{on ? " publica" : " no publica"}</span></span>; })}
      </p>
      {cambio && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" data-guardar-frecuencia onClick={() => void guardar()} disabled={trabajo} className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white disabled:opacity-50">{trabajo ? "Guardando…" : "Guardar frecuencia"}</button>
          <button type="button" onClick={() => setV(veces)} disabled={trabajo} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)] disabled:opacity-50">Dejar como estaba</button>
        </div>
      )}
      {aviso && <p role={aviso.ok ? "status" : "alert"} className={`mt-3 text-[13.5px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
    </div>
  );
}
