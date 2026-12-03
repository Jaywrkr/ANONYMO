"use client";
// «Hacer una copia ahora» (sistema/78): bloquea mientras copia y dice qué pasó.
import { useState } from "react";
import { useRouter } from "next/navigation";

export function CopiaAhora() {
  const router = useRouter();
  const [trabajando, setTrabajando] = useState(false);
  const [nota, setNota] = useState<{ ok: boolean; texto: string } | null>(null);
  const [probando, setProbando] = useState(false);
  const [prueba, setPrueba] = useState<{ nombre: string; ok: boolean; registros: number; motivo?: string }[] | null>(null);
  // Probar que la copia sirve (sistema/170): se restaura en una carpeta aparte; lo real no se toca.
  async function probar() {
    setProbando(true);
    setNota(null);
    setPrueba(null);
    try {
      const r = await fetch("/estudio/estado/probar-copia", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { archivos?: { nombre: string; ok: boolean; registros: number; motivo?: string }[]; error?: string };
      if (!r.ok || !j.archivos) throw new Error(j.error ?? "No se pudo probar la copia.");
      setPrueba(j.archivos);
      const malos = j.archivos.filter((a) => !a.ok).length;
      setNota({ ok: !malos, texto: malos ? `${malos} ${malos === 1 ? "archivo no sirve" : "archivos no sirven"}. Haz una copia nueva y vuelve a probar.` : "La copia sirve: se restauró completa en una carpeta aparte." });
    } catch (e) {
      setNota({ ok: false, texto: (e as Error).message });
    } finally {
      setProbando(false);
    }
  }
  async function copiar() {
    setTrabajando(true);
    setNota(null);
    // La prueba anterior era de la copia vieja (sistema/174): al hacer una nueva, se borra para no confundir.
    setPrueba(null);
    try {
      const r = await fetch("/estudio/estado/respaldar", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { archivos?: number; faltaron?: string[]; error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo hacer la copia.");
      setNota({ ok: true, texto: `Copia hecha: ${j.archivos} ${j.archivos === 1 ? "archivo" : "archivos"}${j.faltaron?.length ? ` (todavía no existen: ${j.faltaron.join(", ")})` : ""}.` });
      router.refresh();
    } catch (e) {
      setNota({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajando(false);
    }
  }
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copiar} disabled={trabajando || probando} className="inline-flex min-h-11 w-fit items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white disabled:opacity-50">
          {trabajando ? "Copiando…" : "Hacer una copia ahora"}
        </button>
        <button type="button" data-probar-copia onClick={probar} disabled={trabajando || probando} className="inline-flex min-h-11 w-fit items-center rounded-full px-5 text-[13px] font-medium shadow-[inset_0_0_0_1px_var(--color-tinta)] disabled:opacity-50">
          {probando ? "Probando…" : "Probar que la copia sirve"}
        </button>
      </div>
      {prueba && (
        <ul data-prueba-copia className="grid gap-1 text-[13px]">
          {prueba.map((a) => (
            <li key={a.nombre} className="flex items-center gap-2">
              <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${a.ok ? "bg-[#2bb673]" : "bg-urgente"}`} />
              <span className="tabular-nums">{a.nombre.replace(".json", "")}: {a.motivo ?? `${a.registros} ${a.registros === 1 ? "registro" : "registros"}`}</span>
            </li>
          ))}
        </ul>
      )}
      {nota && <p role="status" className={`text-[13px] ${nota.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{nota.texto}</p>}
    </div>
  );
}
