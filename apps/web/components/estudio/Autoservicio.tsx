"use client";
// El interruptor de autoservicio (sistema/255). Apagado: en la muestra, «La quiero» abre el WhatsApp de Unmake; se conversa,
// se cobra y después el cliente recibe su panel. Encendido: el negocio puede armar y pagar su web solo («Armarla yo»).
import { useState } from "react";

export function Autoservicio({ inicial }: { inicial: boolean }) {
  const [on, setOn] = useState(inicial);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  async function cambiar() {
    if (ocupado) return;
    setOcupado(true); setAviso("");
    try {
      const r = await fetch("/estudio/clientes/empezar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ autoservicio: !on }) });
      const j = (await r.json().catch(() => ({}))) as { autoservicio?: boolean; error?: string };
      if (!r.ok || typeof j.autoservicio !== "boolean") throw new Error(j.error ?? "No se pudo. Vuelve a intentarlo.");
      setOn(j.autoservicio);
      setAviso(j.autoservicio ? "Encendido: en la muestra aparece «Armarla yo»." : "Apagado: «La quiero» abre nuestro WhatsApp.");
    } catch (x) { setAviso((x as Error).message); }
    finally { setOcupado(false); }
  }
  return (
    <div data-autoservicio={on ? "si" : "no"}>
      <div className="grid gap-3 md:grid-cols-2">
        {[{ k: false, t: "Primero conversamos", d: "«La quiero» abre nuestro WhatsApp. Cobramos, dejamos su web lista y le damos su panel." }, { k: true, t: "Lo hace solo", d: "En su muestra aparece «Armarla yo»: arma su web con la guía y paga con comprobante." }].map((o) => (
          <button key={String(o.k)} type="button" role="radio" aria-checked={on === o.k} disabled={ocupado || on === o.k} onClick={() => void cambiar()} data-modo-venta={o.k ? "solo" : "conversar"}
            className={`rounded-[14px] p-4 text-left transition ${on === o.k ? "bg-tinta text-white" : "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]"}`}>
            <span className="block text-[15px] font-medium">{o.t}{on === o.k ? " · así está" : ""}</span>
            <span className={`mt-1 block text-[13.5px] leading-snug ${on === o.k ? "text-white/75" : "text-medio"}`}>{o.d}</span>
          </button>
        ))}
      </div>
      {aviso && <p role="status" className="mt-3 text-[14px] text-medio">{aviso}</p>}
    </div>
  );
}
