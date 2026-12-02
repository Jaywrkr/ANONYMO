"use client";
// Un toque para poner (o quitar) el aviso que le proponemos para la próxima fecha fuerte (sistema/158).
// Muestra que está trabajando, bloquea mientras tanto y dice qué pasó.
import { useState } from "react";
import { useRouter } from "next/navigation";

export function PonerAviso({ id, t, aviso, actual }: { id: string; t: string; aviso: string; actual?: string }) {
  const router = useRouter();
  const [estado, setEstado] = useState<"" | "trabajando" | "listo" | "error">("");
  const puesto = actual === aviso;
  async function poner(texto: string) {
    setEstado("trabajando");
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, accion: "plantilla", cambios: { aviso: texto } }) });
      if (!r.ok) throw new Error();
      setEstado("listo");
      router.refresh();
    } catch { setEstado("error"); }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      {puesto ? (
        <button type="button" onClick={() => void poner("")} disabled={estado === "trabajando"} className="inline-flex min-h-11 items-center rounded-full px-4 text-[14px] text-medio underline underline-offset-4 disabled:opacity-50">{estado === "trabajando" ? "Quitando…" : "Quitar el aviso"}</button>
      ) : (
        <button type="button" data-poner-aviso onClick={() => void poner(aviso)} disabled={estado === "trabajando"} className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50">{estado === "trabajando" ? "Poniéndolo…" : "Ponerlo en mi web"}</button>
      )}
      <span role="status" className="text-[13px]">
        {estado === "listo" && <span className="text-[#17714a]">{puesto ? "Listo: ya está en tu web." : "Listo."}</span>}
        {estado === "error" && <span className="text-[#a33a0b]">No se pudo. Vuelve a intentarlo.</span>}
      </span>
    </div>
  );
}
