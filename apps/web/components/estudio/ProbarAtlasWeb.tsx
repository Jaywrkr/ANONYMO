"use client";
// Corre las 40 conversaciones de prueba de Atlas de la web con la IA real (web/197) y muestra cuáles fallan y por qué.
import { useState } from "react";

type Resultado = { id: string; conversacion: { de: "persona" | "atlas"; texto: string }[]; respuesta: { texto: string; whatsapp?: string; origen: "ia" | "reglas" }; problemas: string[] };

export function ProbarAtlasWeb() {
  const [res, setRes] = useState<Resultado[]>([]);
  const [corriendo, setCorriendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<string | null>(null);

  async function probar() {
    setCorriendo(true); setError(null); setRes([]);
    let desde = 0, total = 1;
    try {
      while (desde < total) {
        const r = await fetch("/estudio/atlas-web/probar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ desde }) });
        const d = await r.json().catch(() => ({ error: "El servidor no respondió bien." }));
        if (!r.ok) throw new Error(d.error ?? "No se pudo probar.");
        setRes((x) => [...x, ...d.resultados]);
        total = d.total; desde = d.siguiente;
      }
    } catch (e) { setError((e as Error).message); } finally { setCorriendo(false); }
  }

  const bien = res.filter((r) => !r.problemas.length).length;
  const conIA = res.filter((r) => r.respuesta.origen === "ia").length;
  return (
    <section data-probar-atlas className="mt-8 max-w-3xl rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium">Probar con 40 conversaciones</h2>
          <p className="text-[12px] text-suave">Preguntas de precio, muestra gratis, quién está detrás, en inglés, trampas… Con la IA real: unos 5 centavos en total.</p>
        </div>
        <button type="button" onClick={probar} disabled={corriendo} className="min-h-11 rounded-full bg-[#1a1816] px-5 text-[14px] text-white disabled:opacity-50">{corriendo ? `Probando… ${res.length}/40` : res.length ? "Probar otra vez" : "Probar Atlas"}</button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fbe9e5] px-3 py-2 text-[13px] text-[#a03a2a]">{error}</p>}
      {!!res.length && (
        <>
          <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#f1ece6]" aria-hidden="true">
            <div className="bg-[#1f7a4d]" style={{ width: `${(bien / 40) * 100}%` }} />
            <div className="bg-[#a03a2a]" style={{ width: `${((res.length - bien) / 40) * 100}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-medio" data-resumen-atlas>{bien} de {res.length} bien · {conIA} con IA{conIA < res.length ? ` · ${res.length - conIA} con las respuestas fijas (sin IA o se salió de las reglas)` : ""}</p>
          <ul className="mt-3 divide-y divide-[rgba(26,24,22,.07)]">
            {[...res].sort((a, b) => b.problemas.length - a.problemas.length).map((r) => (
              <li key={r.id} className="py-1">
                <button type="button" onClick={() => setAbierto(abierto === r.id ? null : r.id)} aria-expanded={abierto === r.id} className="flex min-h-11 w-full items-center gap-3 text-left text-[14px]">
                  <span className="w-5 text-center" style={{ color: r.problemas.length ? "#a03a2a" : "#1f7a4d" }}>{r.problemas.length ? "✕" : "✓"}</span>
                  <span className="flex-1">{r.conversacion.find((m) => m.de === "persona")?.texto}{!!r.problemas.length && <span className="block text-[12px] text-[#a03a2a]">{r.problemas.join(" · ")}</span>}</span>
                  <span className="text-[12px] text-suave">{r.respuesta.origen === "ia" ? "IA" : "fija"}</span>
                </button>
                {abierto === r.id && (
                  <div className="pb-3 pl-8 text-[13px]">
                    {r.problemas.map((x) => <p key={x} className="text-[#a03a2a]">{x}</p>)}
                    {r.conversacion.map((m, i) => <p key={i} className={m.de === "atlas" ? "mt-1 text-medio" : "mt-2"}><b className="font-medium">{m.de === "atlas" ? "Atlas" : "Persona"}:</b> {m.texto}</p>)}
                    {r.respuesta.whatsapp && <p className="mt-1 text-suave">+ botón de WhatsApp: «{decodeURIComponent(r.respuesta.whatsapp.split("text=")[1] ?? "")}»</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
