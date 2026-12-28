"use client";

// El formulario de «Empieza tu web» (sistema/248): nombre, a qué se dedica, ciudad y WhatsApp. Al enviarlo se crea su web
// en borrador y entra directo a su guía.
import { useState } from "react";

const campo = "min-h-12 w-full bg-white px-4 text-[16px] outline-none shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)] focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]";

export function EmpezarSolo({ codigo, sectores }: { codigo: string; sectores: { rubro: string; nombre: string; negocio?: string; planes?: { id: string; nombre: string; paraTi: string; precio: string }[] }[] }) {
  const [nombre, setNombre] = useState("");
  const [rubro, setRubro] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [telefono, setTelefono] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState("");
  async function empezar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    if (!rubro) { setFallo("Elige a qué te dedicas."); return; }
    setEnviando(true); setFallo("");
    try {
      const r = await fetch(`/empezar/${encodeURIComponent(codigo)}/crear`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ nombre, rubro, ciudad, telefono }) });
      const j = (await r.json().catch(() => ({}))) as { panel?: string; error?: string };
      if (!r.ok || !j.panel) throw new Error(j.error ?? "No se pudo empezar. Vuelve a intentarlo.");
      location.assign(j.panel);
    } catch (x) { setFallo((x as Error).message); setEnviando(false); }
  }
  return (
    <form onSubmit={empezar} className="mt-8 grid gap-5" data-empezar-solo>
      <label className="grid gap-1.5"><span className="text-[13px] text-medio">Nombre de tu negocio</span>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} required autoComplete="organization" data-campo-empezar="nombre" className={campo} /></label>
      <fieldset className="grid gap-2">
        <legend className="text-[13px] text-medio">A qué te dedicas</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {sectores.map((s) => (
            <button key={s.rubro} type="button" aria-pressed={rubro === s.rubro} data-rubro={s.rubro} onClick={() => { setRubro(s.rubro); setFallo(""); }}
              className={`inline-flex min-h-11 items-center px-4 text-[14.5px] transition ${rubro === s.rubro ? "bg-tinta text-white" : "bg-white shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)]"}`}>{s.nombre}</button>
          ))}
        </div>
        <p className="text-[13px] text-suave">¿No está el tuyo? Elige el más parecido: después cambias todo.</p>
      </fieldset>
      {/* Lo que hará su web según el plan (sistema/253): aparece al elegir el rubro, con sus palabras. Elige el plan al final. */}
      {(() => { const s = sectores.find((x) => x.rubro === rubro); return s?.planes?.length ? (
        <section aria-label="Lo que hace tu web" data-planes-empezar={s.rubro} className="bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,24,22,.1)]">
          <p className="text-[13px] text-medio">Lo que hace la web de {s.negocio ?? "tu negocio"}. Eliges el plan al final, y lo cambias cuando quieras.</p>
          <ol className="mt-3 grid gap-3">
            {s.planes.map((p, i) => (
              <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
                <div><div aria-hidden className="mb-1.5 flex gap-1">{s.planes!.map((_, k) => <i key={k} className={`h-1 w-5 ${k <= i ? "bg-tinta" : "bg-[#e6e1d8]"}`} />)}</div><p className="text-[15px] font-medium leading-tight">{p.nombre}</p><p className="mt-0.5 text-[13.5px] leading-snug text-medio">{p.paraTi}</p></div>
                <p className="text-right text-[14px] tabular-nums">USD {p.precio}<span className="block text-[11.5px] text-suave">al mes, con IVA</span></p>
              </li>
            ))}
          </ol>
        </section>
      ) : null; })()}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5"><span className="text-[13px] text-medio">Ciudad</span>
          <input value={ciudad} onChange={(e) => setCiudad(e.target.value)} maxLength={40} required autoComplete="address-level2" data-campo-empezar="ciudad" className={campo} /></label>
        <label className="grid gap-1.5"><span className="text-[13px] text-medio">WhatsApp del negocio</span>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} maxLength={20} required inputMode="tel" autoComplete="tel" placeholder="099 123 4567" data-campo-empezar="telefono" className={campo} /></label>
      </div>
      {fallo && <p role="alert" data-fallo-empezar className="text-[14px] text-[#a33a0b]">{fallo}</p>}
      <button type="submit" disabled={enviando} data-empezar className="inline-flex min-h-14 items-center justify-center bg-tinta px-8 text-[16px] font-medium text-white disabled:opacity-60">{enviando ? "Armando tu web…" : "Ver mi web armada"}</button>
      <p className="text-[13px] leading-relaxed text-suave">Nada se publica todavía: primero la ves y la completas. Tu WhatsApp es para que tus clientes te escriban desde tu web.</p>
    </form>
  );
}
