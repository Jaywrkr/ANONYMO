"use client";

// El primer pago por transferencia (sistema/159): cuánto, a qué cuenta y el botón para subir el comprobante.
// Al subirlo suena el celular de Jay y Luna, llega un correo a hola@unmake.studio y lo aprueban en el estudio.
import { useRef, useState } from "react";

export function Pagar({ id, anticipo, conIva, datos, enviado, pagado, solo = false }: { id: string; anticipo: number; conIva: number; datos?: string; enviado?: string; pagado: boolean; solo?: boolean }) {
  const [estado, setEstado] = useState<"" | "subiendo" | "listo">(enviado ? "listo" : "");
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);
  const mono = "font-mono text-[12px] tracking-[.02em] text-[#A39A92]";

  async function subir(f: File) {
    setEstado("subiendo"); setError("");
    try {
      const r = await fetch(`/p/${id}/comprobante`, { method: "POST", headers: { "content-type": f.type || "application/octet-stream" }, body: f });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo subir. Vuelve a intentarlo.");
      setEstado("listo");
    } catch (e) { setError((e as Error).message); setEstado(""); }
    finally { if (archivo.current) archivo.current.value = ""; }
  }

  return (
    <section id="pagar" aria-labelledby="pagar-t" data-pagar className={solo ? "" : "mt-24 scroll-mt-10 border-t border-[#F4EFE9]/15 pt-8"}>
      {!solo && <h2 id="pagar-t" className={mono}>Primer pago, por transferencia</h2>}
      {pagado ? (
        <p role="status" className="mt-5 text-[24px] font-medium leading-snug">Pago recibido. Ya estamos con tu web.</p>
      ) : (
        <div className="mt-5 grid gap-10 md:grid-cols-2">
          <div>
            <p className="text-[40px] font-medium leading-none tabular-nums">USD {conIva.toFixed(2).replace(".", ",")}</p>
            <p className="mt-3 text-[15px] text-[#F4EFE9]/70">El 50 % para empezar (USD {anticipo} + IVA). El otro 50 %, al publicar tu web.</p>
            {datos ? (
              <>
                <pre data-datos-cuenta className="mt-6 whitespace-pre-wrap bg-[#F4EFE9]/[.06] p-4 font-mono text-[14px] leading-relaxed text-[#F4EFE9]">{datos}</pre>
                <button type="button" data-copiar-cuenta onClick={() => void navigator.clipboard.writeText(datos).then(() => setCopiado(true), () => {})} className="mt-2 inline-flex min-h-11 items-center px-1 text-[14px] text-[#F4EFE9]/80 underline underline-offset-4">{copiado ? "Copiado" : "Copiar los datos"}</button>
              </>
            ) : (
              <p className="mt-6 text-[15px] text-[#F4EFE9]/70">Te mandamos los datos de la cuenta por WhatsApp.</p>
            )}
          </div>
          <div className="content-start">
            {estado === "listo" ? (
              <p role="status" data-comprobante-enviado className="text-[17px] leading-relaxed"><span className="font-medium">Recibimos tu comprobante.</span> <span className="text-[#F4EFE9]/70">Lo revisamos y te confirmamos hoy por WhatsApp.</span></p>
            ) : (
              <>
                <p className="text-[17px] leading-relaxed">¿Ya transferiste? Sube la foto o el PDF del comprobante y empezamos.</p>
                <input ref={archivo} type="file" accept="image/*,application/pdf" className="sr-only" id="comprobante" data-subir-comprobante onChange={(e) => { const f = e.target.files?.[0]; if (f) void subir(f); }} />
                <label htmlFor="comprobante" aria-disabled={estado === "subiendo"} className={`mt-5 inline-flex min-h-12 cursor-pointer items-center bg-[#F4EFE9] px-6 text-[15px] font-medium text-[#0E0C0C] ${estado === "subiendo" ? "pointer-events-none opacity-60" : ""}`}>
                  {estado === "subiendo" ? "Subiendo…" : "Subir el comprobante"}
                </label>
              </>
            )}
            {error && <p role="alert" className="mt-3 text-[14px] text-[#F0602A]">{error}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
