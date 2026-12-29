"use client";

// Los turnos pedidos desde su web (sistema/151), cuando están bloqueados: quién pidió qué y cuándo. «Liberar» devuelve la
// hora a su web (lo canceló, no vino). Desde sistema/247 también se ve quién canceló por su cuenta y quién espera un lugar
// en una clase llena, con el mensaje de WhatsApp listo para avisarle. Lo usan el panel del cliente y el estudio.
import { useState } from "react";
import type { ReservasPanel, TurnoPedido } from "@anonymo/pipeline";

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const diaBonito = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); const f = new Date(a!, m! - 1, d!); return `${DIAS[f.getDay()]} ${d} ${MESES[m! - 1]}`; };
const masDias = (clave: string, n: number) => { const [a, m, d] = clave.split("-").map(Number); const f = new Date(a!, m! - 1, d! + n); return `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`; };
type Turno = Omit<TurnoPedido, "llave"> & { wa?: string };
const boton = "inline-flex min-h-11 items-center rounded-full px-4 text-[14px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)] transition hover:bg-white disabled:opacity-50";

export function TurnosPedidos({ id, t, inicial, mas, tu = true, titulo = "Turnos pedidos" }: { id: string; t?: string; inicial: Turno[]; /** Cancelados por ellos y lista de espera (sistema/247). */ mas?: Pick<ReservasPanel, "cancelados" | "espera">; tu?: boolean; /** «Mesas reservadas», «Cupos reservados» (sistema/246). */ titulo?: string }) {
  const [lista, setLista] = useState(inicial);
  const [cancelados, setCancelados] = useState(mas?.cancelados ?? []);
  const [espera, setEspera] = useState(mas?.espera ?? []);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  async function pedir(clave: string, cuerpo: Record<string, string>, listo: string) {
    if (ocupado) return;
    setOcupado(clave); setAviso(null);
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(t ? { t } : {}), ...cuerpo }) });
      const j = (await r.json().catch(() => ({}))) as Partial<ReservasPanel> & { error?: string };
      if (!r.ok || !j.turnos) throw new Error(j.error ?? "No se pudo. Vuelve a intentarlo.");
      setLista(j.turnos); setCancelados(j.cancelados ?? []); setEspera(j.espera ?? []);
      setAviso({ ok: true, texto: listo });
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }
  const liberar = (x: Turno) => pedir(x.id, { accion: "liberar-turno", turno: x.id }, `Listo: ${x.noches ? `del ${diaBonito(x.dia)} al ${diaBonito(masDias(x.dia, x.noches))}` : `${diaBonito(x.dia)} a las ${x.hora}`} vuelve a estar libre en ${tu ? "tu" : "su"} web.`);
  return (
    <section aria-label={titulo} data-turnos-pedidos className="rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[20px] font-medium leading-tight">{titulo}</h2>
        {lista.length > 0 && <p data-cuantas-reservas className="text-[14px] font-medium text-[#17714a]">{lista.length === 1 ? "1 por venir" : `${lista.length} por venir`}</p>}
      </div>
      <p className="mt-1 text-[14px] text-medio">Lo que separaron desde {tu ? "tu" : "su"} web. Si alguien no viene, libera su lugar.</p>
      {aviso && <p role="status" className={`mt-3 text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
      {lista.length ? (
        <ul className="mt-4 grid gap-2">
          {lista.map((x) => (
            <li key={x.id} data-turno-pedido={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-[#f6f3ee] px-4 py-3">
              <span className="text-[15px] font-medium tabular-nums">{x.noches ? `${diaBonito(x.dia)} → ${diaBonito(masDias(x.dia, x.noches))} · ${x.noches === 1 ? "1 noche" : `${x.noches} noches`}` : `${diaBonito(x.dia)} · ${x.hora}`}</span>
              <span className="text-[15px]" data-quien-reservo>{x.nombre || "Sin nombre"}</span>
              <span className="text-[14px] text-medio">{x.servicio}{x.personas ? ` para ${x.personas}` : ""}{x.con ? ` con ${x.con}` : ""}</span>
              <span className="ml-auto flex flex-wrap gap-2">
                {x.wa && <a href={x.wa} target="_blank" rel="noopener" data-escribirle className={`${boton} bg-tinta text-white shadow-none hover:bg-tinta`}>Escribirle</a>}
                <button type="button" onClick={() => void liberar(x)} disabled={!!ocupado} className={boton}>{ocupado === x.id ? "Liberando…" : "Liberar"}</button>
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-[14px] text-medio">Cuando alguien reserve desde {tu ? "tu" : "su"} web, aparece aquí con su nombre.</p>}
      {espera.length > 0 && (
        <div data-en-espera className="mt-6">
          <h3 className="text-[15px] font-medium">Lista de espera</h3>
          <p className="mt-1 text-[14px] text-medio">Pidieron que les avisen si se libera un lugar. El mensaje sale armado: lo mandas tú.</p>
          <ul className="mt-3 grid gap-2">
            {espera.map((x) => (
              <li key={x.id} data-espera={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-[#f6f3ee] px-4 py-3">
                <span className="text-[15px] font-medium tabular-nums">{diaBonito(x.dia)} · {x.hora}</span>
                <span className="text-[14px] text-medio">{x.servicio} · {x.nombre} · {x.telefono}</span>
                {x.hayLugar && <span data-hay-lugar className="rounded-full bg-[#e3f3ea] px-3 py-1 text-[13px] font-medium text-[#17714a]">Hay lugar</span>}
                <span className="ml-auto flex flex-wrap gap-2">
                  <a href={x.wa} target="_blank" rel="noopener" data-avisarle className={`${boton} ${x.hayLugar ? "bg-tinta text-white shadow-none hover:bg-tinta" : ""}`}>Avisarle por WhatsApp</a>
                  <button type="button" data-quitar-espera disabled={!!ocupado} onClick={() => void pedir(x.id, { accion: "quitar-espera", quien: x.id }, `Listo: ${x.nombre} ya no está en la lista de espera.`)} className={boton}>{ocupado === x.id ? "Quitando…" : "Quitar"}</button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {cancelados.length > 0 && (
        <div data-cancelaron className="mt-6">
          <h3 className="text-[15px] font-medium">Cancelaron desde la web</h3>
          <ul className="mt-2 grid gap-1 text-[14px] text-medio">
            {cancelados.map((x) => <li key={x.id}>{diaBonito(x.dia)} · {x.hora} · {x.servicio}{x.personas ? ` para ${x.personas}` : ""}{x.nombre ? ` · ${x.nombre}` : ""}. Ese lugar ya volvió a ofrecerse.</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
