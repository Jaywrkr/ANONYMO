"use client";

// Borrar todos los negocios de prueba (sistema/168), con confirmación. Solo aparece si hay alguno.
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LimpiarPruebas({ nombres }: { nombres: string[] }) {
  const router = useRouter();
  const [paso, setPaso] = useState<"" | "confirmar" | "borrando">("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  if (!nombres.length && !aviso) return null;
  async function borrar() {
    setPaso("borrando"); setAviso(null);
    try {
      const r = await fetch("/estudio/clientes/limpiar-pruebas", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { borrados?: number; error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo borrar.");
      setAviso({ ok: true, texto: `Listo: se borraron ${j.borrados} ${j.borrados === 1 ? "negocio de prueba" : "negocios de prueba"}. Sus webs salieron de línea y sus proyectos están en la papelera por 30 días.` });
      router.refresh();
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setPaso(""); }
  }
  const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
  return (
    <section aria-label="Negocios de prueba" data-limpiar-pruebas className={`mt-8 grid gap-3 bg-white p-4 md:p-5 ${linea}`}>
      {nombres.length > 0 && (
        <>
          <p className="text-[14px]"><span className="font-medium">{nombres.length} {nombres.length === 1 ? "negocio de prueba" : "negocios de prueba"}:</span> <span className="text-medio">{nombres.join(", ")}</span></p>
          {paso === "" && <button type="button" data-borrar-pruebas onClick={() => setPaso("confirmar")} className={`min-h-11 w-fit bg-white px-4 text-[14px] text-[#a33a0b] ${linea}`}>Borrar todos los de prueba</button>}
          {paso !== "" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px]">Salen de las listas, sus webs se sacan de línea y sus proyectos van a la papelera. ¿Seguro?</span>
              <button type="button" data-confirmar-borrar disabled={paso === "borrando"} onClick={() => void borrar()} className="min-h-11 bg-[#a33a0b] px-4 text-[14px] font-medium text-white disabled:opacity-60">{paso === "borrando" ? "Borrando…" : `Sí, borrar los ${nombres.length}`}</button>
              <button type="button" disabled={paso === "borrando"} onClick={() => setPaso("")} className={`min-h-11 bg-white px-4 text-[14px] ${linea}`}>No</button>
            </div>
          )}
        </>
      )}
      {aviso && <p role="status" className={`text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
    </section>
  );
}
