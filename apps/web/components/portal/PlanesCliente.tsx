"use client";
// Los cuatro planes, para el cliente (sistema/242). Ve qué trae cada uno, cuál tiene y lo cambia él mismo: un toque para
// elegir, otro para confirmar. Sin escribirle a nadie. El precio nuevo corre desde su próxima mensualidad.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface PlanVista { id: string; nombre: string; hace: string; precio: string; incluye: string[]; disponible: boolean; paraTi?: string }

export function PlanesCliente({ id, t, actual, planes, negocio }: { id: string; t: string; actual: string; planes: PlanVista[]; negocio?: string }) {
  const [elegido, setElegido] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string }>();
  const [trabajando, empezar] = useTransition();
  const router = useRouter();
  const pos = planes.findIndex((p) => p.id === actual);
  function cambiar(plan: string) {
    setAviso(undefined);
    empezar(async () => {
      try {
        const r = await fetch(`/portal/${id}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, accion: "plan", plan }) });
        const j = (await r.json().catch(() => ({}))) as { error?: string; ultimo?: string };
        if (!r.ok || j.error) { setAviso({ ok: false, texto: j.error ?? "No se pudo cambiar. Intenta de nuevo." }); return; }
        setElegido("");
        setAviso({ ok: true, texto: `Listo: ahora tienes el plan ${planes.find((p) => p.id === plan)?.nombre}.` });
        router.refresh();
      } catch { setAviso({ ok: false, texto: "No se pudo cambiar. Revisa tu conexión." }); }
    });
  }
  return (
    <section aria-label="Planes" data-planes-cliente>
      {aviso && <p role={aviso.ok ? "status" : "alert"} className={`mb-4 rounded-lg p-3 text-[14px] ${aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>{aviso.texto}</p>}
      <ol className="grid gap-3 md:grid-cols-2">
        {planes.map((p, i) => {
          const mio = p.id === actual, abierto = elegido === p.id;
          return (
            <li key={p.id} data-plan={p.id} data-mio={mio ? "si" : "no"} className={`flex flex-col rounded-[18px] bg-white p-5 ${mio ? "shadow-[0_0_0_2px_#1a1816]" : "shadow-[0_0_0_1px_rgba(26,24,22,.08)]"} ${p.disponible ? "" : "opacity-70"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12.5px] text-suave">Tu web {p.hace}</p>
                  <h3 className="text-[22px] font-medium leading-tight">{p.nombre}</h3>
                </div>
                <p className="shrink-0 text-right"><span className="block text-[20px] font-medium tabular-nums">USD {p.precio}</span><span className="block text-[12px] text-suave">al mes, con IVA</span></p>
              </div>
              {/* La escalera: cuántos de los cuatro escalones trae este plan. */}
              <div aria-hidden className="mt-3 grid grid-cols-4 gap-1">{planes.map((_, k) => <i key={k} className={`h-1.5 rounded-full ${k <= i ? "bg-tinta" : "bg-[#ebe6de]"}`} />)}</div>
              {/* Lo que hace en su negocio (sistema/253): la frase de su rubro, destacada; debajo, el resto del plan. */}
              {p.paraTi && <p data-para-ti className="mt-4 rounded-[12px] bg-[#f6f3ee] p-3 text-[14.5px] leading-snug"><span className="block text-[12px] text-suave">En {negocio ?? "tu negocio"}</span>{p.paraTi}</p>}
              <ul className="mt-4 grid gap-1.5 text-[14px] leading-snug text-medio">{p.incluye.filter((x) => x !== p.paraTi).map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-tinta" />{x}</li>)}</ul>
              <div className="mt-auto pt-5">
                {mio ? <p data-plan-mio className="inline-flex min-h-11 items-center rounded-full bg-[#f1ede6] px-4 text-[13.5px] font-medium">Es tu plan</p>
                  : !p.disponible ? <p className="inline-flex min-h-11 items-center rounded-full bg-[#f1ede6] px-4 text-[13.5px] text-medio">Disponible pronto</p>
                  : abierto ? (
                    <div className="grid gap-2">
                      <p className="text-[13.5px] text-medio">{i > pos ? `Se enciende ahora. Desde tu próxima mensualidad pagas USD ${p.precio}.` : `Desde tu próxima mensualidad pagas USD ${p.precio}. Lo que este plan no trae se apaga, pero no se borra: vuelve si subes otra vez.`}</p>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={trabajando} onClick={() => cambiar(p.id)} data-confirmar-plan className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50">{trabajando ? "Cambiando…" : `Sí, pasar a ${p.nombre}`}</button>
                        <button type="button" disabled={trabajando} onClick={() => setElegido("")} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.15)]">No</button>
                      </div>
                    </div>
                  ) : <button type="button" onClick={() => { setElegido(p.id); setAviso(undefined); }} data-elegir-plan className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] font-medium shadow-[inset_0_0_0_1px_rgba(26,24,22,.25)] hover:shadow-[inset_0_0_0_1px_#1a1816]">{i > pos ? `Subir a ${p.nombre}` : `Bajar a ${p.nombre}`}</button>}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.08)]">
        <p className="min-w-0 flex-1 basis-60 text-[14px] text-medio"><span className="block text-[15px] font-medium text-tinta">¿Prefieres que lo hagamos nosotros?</span>Cargar tu menú, fotos, video o tu dominio van aparte, cada cosa con su precio.</p>
        <a href={`/portal/${id}/mi-web?t=${encodeURIComponent(t)}&ver=pedir`} data-ir-pedir className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] font-medium shadow-[inset_0_0_0_1px_rgba(26,24,22,.25)] hover:shadow-[inset_0_0_0_1px_#1a1816]">Ver lo que hacemos por ti</a>
      </div>
    </section>
  );
}
