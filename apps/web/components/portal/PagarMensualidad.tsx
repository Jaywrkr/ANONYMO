"use client";

// La mensualidad en el panel del cliente (sistema/159): cuánto, hasta cuándo, a qué cuenta y el botón para subir el comprobante.
// Sale unos días antes de su fecha y mientras esté pendiente. Al subirlo, el equipo lo revisa y lo aprueba.
import { useRef, useState } from "react";

export function PagarMensualidad({ id, t, monto, titulo, detalle, datos, enviado }: { id: string; t: string; monto: string; titulo: string; detalle: string; datos?: string; enviado: boolean }) {
  const [estado, setEstado] = useState<"" | "subiendo" | "listo">(enviado ? "listo" : "");
  const [error, setError] = useState("");
  const archivo = useRef<HTMLInputElement>(null);

  async function subir(f: File) {
    setEstado("subiendo"); setError("");
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/comprobante?t=${encodeURIComponent(t)}`, { method: "POST", headers: { "content-type": f.type || "application/octet-stream" }, body: f });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo subir. Vuelve a intentarlo.");
      setEstado("listo");
    } catch (e) { setError((e as Error).message); setEstado(""); }
    finally { if (archivo.current) archivo.current.value = ""; }
  }

  return (
    <section aria-label="Tu mensualidad" data-pagar-mensualidad className="grid gap-5 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:p-6">
      <div>
        <h2 className="text-[17px] font-medium">{titulo}</h2>
        <p className="mt-1 text-[14px] text-medio">{detalle}</p>
        <p className="mt-3 text-[30px] font-medium leading-none tabular-nums">USD {monto}</p>
        <p className="mt-1 text-[12px] text-suave">con IVA, por transferencia</p>
      </div>
      <div className="content-start">
        {datos ? <pre className="whitespace-pre-wrap rounded-xl bg-[#f7f4ef] p-3.5 font-mono text-[13px] leading-relaxed">{datos}</pre> : <p className="text-[14px] text-medio">Te mandamos los datos de la cuenta por WhatsApp.</p>}
        {estado === "listo" ? (
          <p role="status" data-comprobante-enviado className="mt-3 rounded-xl bg-[#e5f4e4] p-3.5 text-[14px] text-[#17714a]">Recibimos tu comprobante. Lo revisamos y te confirmamos.</p>
        ) : (
          <>
            <input ref={archivo} type="file" accept="image/*,application/pdf" className="sr-only" id="comprobante-mes" data-subir-comprobante onChange={(e) => { const f = e.target.files?.[0]; if (f) void subir(f); }} />
            <label htmlFor="comprobante-mes" aria-disabled={estado === "subiendo"} className={`mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white ${estado === "subiendo" ? "pointer-events-none opacity-60" : ""}`}>
              {estado === "subiendo" ? "Subiendo…" : "Ya transferí: subir comprobante"}
            </label>
          </>
        )}
        {error && <p role="alert" className="mt-2 text-[13px] text-[#a33a0b]">{error}</p>}
      </div>
    </section>
  );
}
