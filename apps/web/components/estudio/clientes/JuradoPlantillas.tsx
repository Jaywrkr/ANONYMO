"use client";
// El Jurado de las plantillas (sistema/195): la nota de cada plantilla activa, con qué arreglar. Cada calificación cuesta
// unos centavos de IA, así que solo corre cuando se toca el botón; «Calificar todas» las pide de a una.
import { useState } from "react";

// La fecha igual en el servidor y en el navegador (sistema/213): con toLocaleDateString salía distinta y React se quejaba.
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
function diaCorto(iso: string) {
  const d = new Date(new Date(iso).getTime() - 5 * 3600_000); // hora de Ecuador
  return Number.isNaN(d.getTime()) ? "" : `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
}

export interface FilaJurado { id: string; nombre: string; nota?: number; notas?: number[]; resumen?: string; arreglos?: string[]; fecha?: string }

const color = (n: number) => (n >= 8 ? "#1f7a4d" : n >= 7 ? "#8a6a06" : "#a03a2a");

export function JuradoPlantillas({ filas: inicio }: { filas: FilaJurado[] }) {
  const [filas, setFilas] = useState(inicio);
  const [corriendo, setCorriendo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  // Todo en un texto para pegarlo en el chat con Claude (sistema/201).
  async function copiar() {
    const t = filas.filter((f) => f.nota !== undefined).map((f) => [`## ${f.nombre} · ${f.nota!.toFixed(1)}${f.notas?.length ? ` (${f.notas.map((x) => x.toFixed(1)).join(" · ")})` : ""}`, f.resumen ?? "", ...(f.arreglos ?? []).map((a) => `- ${a}`)].join("\n")).join("\n\n");
    try { await navigator.clipboard.writeText(`Jurado de plantillas\n\n${t}`); setCopiado(true); setTimeout(() => setCopiado(false), 2500); }
    catch { setError("No se pudo copiar. Abre cada fila y cópiala a mano."); }
  }

  async function una(id: string) {
    setCorriendo(id);
    setError(null);
    try {
      const r = await fetch("/trabajo/plantillas", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plantilla: id }) });
      const d = await r.json().catch(() => ({ error: "El servidor no respondió bien." }));
      if (!r.ok) throw new Error(d.error ?? "No se pudo calificar.");
      setFilas((f) => f.map((x) => (x.id === id ? { ...x, nota: d.nota, notas: d.notas, resumen: d.resumen, arreglos: d.arreglos, fecha: d.fecha } : x)));
      return true;
    } catch (e) {
      setError(`${filas.find((x) => x.id === id)?.nombre}: ${(e as Error).message}`);
      return false;
    } finally {
      setCorriendo(null);
    }
  }
  async function todas() {
    for (const f of filas) if (!(await una(f.id))) break;
  }

  const notas = filas.filter((f) => f.nota !== undefined);
  const prom = notas.length ? notas.reduce((s, f) => s + f.nota!, 0) / notas.length : undefined;
  const ocupado = corriendo !== null;

  return (
    <section aria-label="Jurado de plantillas" data-jurado className="mt-8 max-w-3xl rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium">Nota del Jurado</h2>
          <p className="text-[12px] text-suave">La misma revisión que las entregas, sobre la página de ejemplo en escritorio y celular. Unos centavos por plantilla.</p>
        </div>
        <div className="flex gap-2">
        {notas.length > 0 && <button type="button" onClick={copiar} className="min-h-11 rounded-full px-5 text-[14px] shadow-[0_0_0_1px_rgba(26,24,22,.15)]">{copiado ? "Copiado ✓" : "Copiar todo"}</button>}
        <button type="button" onClick={todas} disabled={ocupado} className="min-h-11 rounded-full bg-[#1a1816] px-5 text-[14px] text-white disabled:opacity-50">
          {ocupado ? "Calificando…" : "Calificar todas"}
        </button>
        </div>
      </div>
      {prom !== undefined && <p className="mt-3 text-[13px] text-medio">Promedio: <b style={{ color: color(prom) }}>{prom.toFixed(1)}</b> · {notas.length} de {filas.length} calificadas</p>}
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fbe9e5] px-3 py-2 text-[13px] text-[#a03a2a]">{error}</p>}
      <ul className="mt-3 divide-y divide-[rgba(26,24,22,.07)]">
        {filas.map((f) => (
          <li key={f.id} data-fila-jurado={f.id} className="py-2">
            <div className="flex items-center gap-3">
              <span className="w-12 text-[20px] tabular-nums" style={{ color: f.nota !== undefined ? color(f.nota) : "#b5afa8" }}>{f.nota !== undefined ? f.nota.toFixed(1) : "—"}</span>
              <button type="button" onClick={() => setAbierta(abierta === f.id ? null : f.id)} disabled={!f.resumen} aria-expanded={abierta === f.id} className="min-h-11 flex-1 text-left text-[14px] disabled:cursor-default">
                {f.nombre}
                {f.fecha && <span className="ml-2 text-[12px] text-suave">{diaCorto(f.fecha)}</span>}
              </button>
              <button type="button" onClick={() => una(f.id)} disabled={ocupado} className="min-h-11 rounded-full px-4 text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.15)] disabled:opacity-50">
                {corriendo === f.id ? "Calificando…" : f.nota !== undefined ? "Otra vez" : "Calificar"}
              </button>
            </div>
            {abierta === f.id && f.resumen && (
              <div className="pb-2 pl-15 text-[13px] text-medio">
                <p>{f.resumen}</p>
                {!!f.arreglos?.length && <ul className="mt-2 list-disc pl-5">{f.arreglos.map((a, i) => <li key={i}>{a}</li>)}</ul>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
