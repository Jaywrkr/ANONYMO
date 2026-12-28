"use client";

// El formulario de /mi-panel (sistema/248): un solo campo. La respuesta es siempre la misma, coincida o no el número.
import { useState } from "react";

export function PedirEnlace() {
  const [telefono, setTelefono] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("");
  const [fallo, setFallo] = useState("");
  async function pedir(e: React.FormEvent) {
    e.preventDefault();
    if (estado) return;
    setEstado("enviando"); setFallo("");
    try {
      const r = await fetch("/mi-panel/pedir", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ telefono }) });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo. Vuelve a intentarlo.");
      setEstado("listo");
    } catch (x) { setFallo((x as Error).message); setEstado(""); }
  }
  if (estado === "listo") return <p role="status" data-pedido-enlace className="mt-6 bg-white p-4 text-[15px] leading-relaxed shadow-[0_0_0_1px_rgba(26,24,22,.08)]">Listo. Si ese es el WhatsApp de un negocio con web, te escribimos ahí con tu enlace, normalmente el mismo día.</p>;
  return (
    <form onSubmit={pedir} className="mt-6 grid gap-3">
      <label className="grid gap-1.5">
        <span className="text-[13px] text-medio">WhatsApp de tu negocio</span>
        <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" autoComplete="tel" maxLength={20} required placeholder="099 123 4567" data-telefono-panel
          className="min-h-12 w-full bg-white px-4 text-[16px] outline-none shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)] focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
      </label>
      {fallo && <p role="alert" className="text-[14px] text-[#a33a0b]">{fallo}</p>}
      <button type="submit" disabled={!!estado} data-pedir-enlace className="inline-flex min-h-12 items-center justify-center bg-tinta px-6 text-[15px] font-medium text-white disabled:opacity-60">{estado ? "Enviando…" : "Mándenme mi enlace"}</button>
    </form>
  );
}
