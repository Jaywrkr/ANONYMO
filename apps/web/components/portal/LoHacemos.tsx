"use client";

// «Lo hacemos por ti» (sistema/245): lo que el cliente puede pedirnos cuando prefiere no hacerlo él, cada cosa con su
// precio a la vista. Un toque abre la tarjeta, puede contar qué necesita y lo pide; ahí mismo le dice que quedó pedido.
// Ningún plan incluye esto: cada pedido es una propuesta aparte, que le mandamos nosotros.
import { useState } from "react";

interface Item { id: string; nombre: string; para: string; texto: string; cotiza: boolean }
const lleno = "inline-flex min-h-12 items-center justify-center rounded-full bg-tinta px-5 text-[15px] font-medium text-white transition disabled:opacity-50";
const borde = "inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-[15px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.2)] transition hover:shadow-[inset_0_0_0_1px_#1a1816] disabled:opacity-50";
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const dia = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()]}`; };

export function LoHacemos({ id, t, items, pedidos: iniciales, abrir }: {
  id: string; t: string; items: Item[];
  /** Lo que ya pidió y sigue abierto: item → cuándo. */
  pedidos: Record<string, string>;
  /** La tarjeta que llega abierta (desde la ayuda). */
  abrir?: string;
}) {
  const [pedidos, setPedidos] = useState(iniciales);
  const [abierto, setAbierto] = useState(abrir && items.some((x) => x.id === abrir) && !iniciales[abrir] ? abrir : "");
  const [nota, setNota] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string }>();

  async function pedir(x: Item) {
    if (ocupado) return;
    setOcupado(true); setAviso(undefined);
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/pedir`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, item: x.id, nota }) });
      const j = (await r.json().catch(() => ({}))) as { error?: string; pedido?: { item: string; cuando: string } };
      if (!r.ok || !j.pedido) throw new Error(j.error ?? "No se pudo pedir. Vuelve a intentarlo.");
      setPedidos((p) => ({ ...p, [x.id]: j.pedido!.cuando }));
      // La tarjeta se cierra sola y dice qué pasó.
      setAbierto(""); setNota("");
      setAviso({ ok: true, texto: `Pedido: ${x.nombre}. Te escribimos por WhatsApp con ${x.cotiza ? "el precio" : "la propuesta"}.` });
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(false); }
  }

  return (
    <section aria-label="Lo hacemos por ti" data-lo-hacemos>
      {aviso && <p role={aviso.ok ? "status" : "alert"} className={`mb-4 rounded-lg p-3 text-[14px] ${aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>{aviso.texto}</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((x) => {
          const ya = pedidos[x.id], abre = abierto === x.id;
          return (
            <li key={x.id} data-pedible={x.id} data-pedido={ya ? "si" : "no"} className={`flex flex-col rounded-[18px] bg-white p-5 ${abre ? "shadow-[0_0_0_2px_#1a1816]" : "shadow-[0_0_0_1px_rgba(26,24,22,.08)]"}`}>
              <div className="flex items-start justify-between gap-4">
                <h3 className="min-w-0 text-[18px] font-medium leading-tight">{x.nombre}</h3>
                <p className={`shrink-0 text-right text-[15px] tabular-nums ${x.cotiza ? "text-medio" : "font-medium"}`}>{x.texto}</p>
              </div>
              <p className="mt-2 text-[14px] leading-snug text-medio">{x.para}</p>
              <div className="mt-auto pt-4">
                {ya ? <p data-ya-pedido className="inline-flex min-h-11 items-center rounded-full bg-[#e6f6ee] px-4 text-[13.5px] font-medium text-[#17714a]">Pedido el {dia(ya)} · te escribimos</p>
                  : abre ? (
                    <div className="grid gap-2">
                      <textarea value={nota} onChange={(e) => setNota(e.target.value)} maxLength={500} rows={3} placeholder="Cuéntanos qué necesitas (opcional)" aria-label={`Qué necesitas de ${x.nombre}`} data-nota-pedido
                        className="w-full resize-none rounded-xl bg-[#f7f4ef] px-3.5 py-3 text-[16px] leading-snug outline-none focus:shadow-[inset_0_0_0_2px_#1a1816]" />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={ocupado} onClick={() => void pedir(x)} data-confirmar-pedido className={lleno}>{ocupado ? "Pidiendo…" : "Pedir"}</button>
                        <button type="button" disabled={ocupado} onClick={() => { setAbierto(""); setNota(""); }} className={borde}>No</button>
                      </div>
                      <p className="text-[12.5px] text-suave">No pagas nada todavía: primero te mandamos la propuesta y tú decides.</p>
                    </div>
                  ) : <button type="button" onClick={() => { setAbierto(x.id); setNota(""); setAviso(undefined); }} data-pedir className={borde}>Pedirlo</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
