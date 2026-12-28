"use client";

// Los turnos pedidos desde su web (sistema/151), cuando están bloqueados: quién pidió qué y cuándo. «Liberar» devuelve la
// hora a su web (lo canceló, no vino). Lo usan el panel del cliente y el estudio.
import { useState } from "react";
import type { TurnoPedido } from "@anonymo/pipeline";

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const diaBonito = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); const f = new Date(a!, m! - 1, d!); return `${DIAS[f.getDay()]} ${d} ${MESES[m! - 1]}`; };

export function TurnosPedidos({ id, t, inicial, tu = true, titulo = "Turnos pedidos" }: { id: string; t?: string; inicial: TurnoPedido[]; tu?: boolean; /** «Mesas reservadas», «Cupos reservados» (sistema/246). */ titulo?: string }) {
  const [lista, setLista] = useState(inicial);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  async function liberar(x: TurnoPedido) {
    if (ocupado) return;
    setOcupado(x.id); setAviso(null);
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(t ? { t } : {}), accion: "liberar-turno", turno: x.id }) });
      const j = (await r.json().catch(() => ({}))) as { turnos?: TurnoPedido[]; error?: string };
      if (!r.ok || !j.turnos) throw new Error(j.error ?? "No se pudo liberar. Vuelve a intentarlo.");
      setLista(j.turnos);
      setAviso({ ok: true, texto: `Listo: ${diaBonito(x.dia)} a las ${x.hora} vuelve a estar libre en ${tu ? "tu" : "su"} web.` });
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }
  return (
    <section aria-label={titulo} data-turnos-pedidos className="rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <h2 className="text-[17px] font-medium">{titulo}</h2>
      <p className="mt-1 text-[14px] text-medio">Las horas que separaron desde {tu ? "tu" : "su"} web. Si alguien cancela o no viene, libera su hora.</p>
      {aviso && <p role="status" className={`mt-3 text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
      {lista.length ? (
        <ul className="mt-4 grid gap-2">
          {lista.map((x) => (
            <li key={x.id} data-turno-pedido={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-[#f6f3ee] px-4 py-3">
              <span className="text-[15px] font-medium tabular-nums">{diaBonito(x.dia)} · {x.hora}</span>
              <span className="text-[14px] text-medio">{x.servicio}{x.personas ? ` para ${x.personas}` : ""}{x.nombre ? ` · ${x.nombre}` : ""}</span>
              <button type="button" onClick={() => void liberar(x)} disabled={!!ocupado} className="ml-auto min-h-11 text-[14px] underline underline-offset-4 disabled:opacity-50">{ocupado === x.id ? "Liberando…" : "Liberar"}</button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-[14px] text-medio">Cuando alguien reserve desde tu web, aparece aquí y te escribe por WhatsApp.</p>}
    </section>
  );
}
