"use client";

// Cuidar (sistema/152): los clientes con su web en vivo y lo que les toca hoy — su informe del mes, el aviso de la próxima
// fecha fuerte y lo pendiente en su web. Cada acción es un toque: abre WhatsApp con el mensaje escrito, pone el aviso en su
// web o anota «ya está» para que no vuelva a salir.
import { useState } from "react";
import Link from "next/link";
import { RegistrarPago } from "./RegistrarPago";
import type { ClienteCuidado, ResumenCobros, TareaCuidado } from "@/lib/cuidar";

const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const boton = `inline-flex min-h-11 items-center justify-center px-4 text-[14px] ${linea} bg-white disabled:opacity-50`;
// El color de la mensualidad dice en qué punto del acuerdo está (sistema/159).
const ETAPA: Record<NonNullable<TareaCuidado["etapa"]>, string> = { pronto: "#17714a", recordar: "#C7811B", pausar: "#d9600b", volvemos: "#b3261e", termina: "#5c0f0a" };
const usd = (n: number) => `USD ${n.toFixed(2).replace(".", ",")}`;
const MARCA: Record<TareaCuidado["tipo"], string> = { mensualidad: "#17714a", google: "#1a73e8", informe: "#378ADD", temporada: "#C7811B", preguntas: "#7A5BD1", turnos: "#17714a" };

export function Cuidar({ inicial, cobros }: { inicial: ClienteCuidado[]; cobros?: ResumenCobros }) {
  const [clientes, setClientes] = useState(inicial);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pagando, setPagando] = useState("");

  const quitar = (id: string, clave: string) => setClientes((cs) => cs.map((c) => c.id === id ? { ...c, tareas: c.tareas.filter((t) => t.clave !== clave) } : c).filter((c) => c.tareas.length));

  async function hacer(id: string, que: string, f: () => Promise<Response>, hecho: string, clave?: string) {
    if (ocupado) return false;
    setOcupado(`${id}:${que}`); setAviso(null);
    try {
      const r = await f();
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo. Vuelve a intentarlo.");
      if (clave) quitar(id, clave);
      setAviso({ ok: true, texto: hecho });
      return true;
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); return false; }
    finally { setOcupado(""); }
  }
  const marcar = (id: string, clave: string, hecho: string, extra: Record<string, unknown> = {}) => hacer(id, clave, () => fetch(`/estudio/${encodeURIComponent(id)}/cuidado`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clave, ...extra }) }), hecho, clave);
  const ponerAviso = (c: ClienteCuidado, t: TareaCuidado) => hacer(c.id, `aviso:${t.clave}`, async () => {
    const r = await fetch(`/portal/${encodeURIComponent(c.id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion: "plantilla", cambios: { aviso: t.aviso } }) });
    if (r.ok && t.clave) await fetch(`/estudio/${encodeURIComponent(c.id)}/cuidado`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clave: t.clave }) });
    return r;
  }, `Listo: el aviso ya está arriba de la web de ${c.nombre}.`, t.clave);

  return (
    <section aria-label="Cuidar clientes" data-cuidar>
      {/* Quinto paso de Hoy (sistema/154): el título ya está en la barra de pasos; aquí, una línea. */}
      <p className="max-w-2xl text-[14px] text-medio">Lo que hace que su mensualidad se sienta. Cada cosa es un toque.</p>
      {/* Mensualidades (sistema/159): cuánto entra al mes y cuánto falta cobrar, de un vistazo. */}
      {!!cobros?.clientes && (
        <dl data-cobros aria-label="Mensualidades" className={`mt-4 grid max-w-2xl grid-cols-3 bg-white ${linea}`}>
          <div className="p-3 md:p-4"><dt className="text-[12px] text-suave">Al mes, con IVA</dt><dd className="mt-1 whitespace-nowrap text-[17px] tabular-nums md:text-[22px]">{usd(cobros.mensual)}</dd><dd className="text-[12px] text-medio">{cobros.clientes === 1 ? "1 cliente" : `${cobros.clientes} clientes`}</dd></div>
          <div className="border-l border-borde p-3 md:p-4"><dt className="text-[12px] text-suave">Por cobrar ahora</dt><dd data-por-cobrar className="mt-1 whitespace-nowrap text-[17px] tabular-nums md:text-[22px]">{cobros.porCobrar}</dd><dd className="text-[12px] text-medio">{cobros.porCobrar ? "toca «Ya pagó» al recibir" : "todos al día"}</dd></div>
          <div className="border-l border-borde p-3 md:p-4"><dt className="text-[12px] text-suave">Atrasado</dt><dd className={`mt-1 whitespace-nowrap text-[17px] tabular-nums md:text-[22px] ${cobros.deuda ? "text-[#b3261e]" : ""}`}>{usd(cobros.deuda)}</dd><dd className="text-[12px] text-medio">{cobros.atrasados === 1 ? "1 cliente" : `${cobros.atrasados} clientes`}</dd></div>
        </dl>
      )}
      {aviso && <p role="status" className={`mt-3 text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
      {!clientes.length ? (
        <p data-cuidar-vacio className={`mt-4 bg-white p-5 text-[14px] text-medio ${linea}`}>Todo al día con tus clientes.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {clientes.map((c) => (
            <li key={c.id} data-cliente-cuidado={c.id} className={`bg-white p-5 ${linea}`}>
              {/* Un cliente por fila y sus tareas lado a lado (sistema/153): se ve todo lo del cliente de una vez. */}
              <p className="flex items-baseline gap-2 text-[17px] font-medium">{c.nombre}<span className="text-[13px] font-normal text-suave">{c.tareas.length === 1 ? "1 cosa" : `${c.tareas.length} cosas`}</span></p>
              <ul className="mt-3 grid gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
                {c.tareas.map((t) => (
                  <li key={t.clave ?? t.tipo} data-tarea={t.tipo} className="flex flex-col border-l-[3px] pl-3" style={{ borderColor: t.etapa ? ETAPA[t.etapa] : MARCA[t.tipo] }} {...(t.etapa ? { "data-etapa": t.etapa } : {})}>
                    <p className="text-[15px]">{t.titulo}</p>
                    {t.texto && <p className="text-[13px] text-medio">{t.texto}</p>}
                    {t.comprobante && (
                      <p data-comprobante className="mt-2 flex flex-wrap items-center gap-x-3 bg-[#e5f4e4] px-3 py-2 text-[13px] text-[#17714a]">
                        <span className="font-medium">Subió su comprobante</span>
                        <a href={t.comprobante.url} target="_blank" rel="noopener" data-ver-comprobante className="min-h-9 content-center underline underline-offset-4">Verlo</a>
                      </p>
                    )}
                    {t.mensaje && (
                      <details className="mt-1">
                        <summary className="min-h-9 cursor-pointer content-center text-[13px] text-medio">Ver el mensaje</summary>
                        <p className="whitespace-pre-line bg-[#f6f3ee] p-3 text-[13px]">{t.mensaje}</p>
                      </details>
                    )}
                    {/* Se confirma con el monto que llegó (sistema/159). */}
                    {t.tipo === "mensualidad" && t.clave && pagando === `${c.id}:${t.clave}` && (
                      <div className="mt-2"><RegistrarPago esperado={t.monto ?? 0} que="Mensualidad" ocupado={!!ocupado} abono="se anota igual como pagada; avísale lo que falta" botonAbono="Anotar pago" boton="Confirmar pago recibido" alCancelar={() => setPagando("")}
                        alConfirmar={(x) => void marcar(c.id, t.clave!, `Anotado: ${c.nombre} pagó USD ${x.monto.toFixed(2).replace(".", ",")}. Su próximo pago sale aquí 3 días antes.`, x).then(() => setPagando(""))} /></div>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      {t.mensaje && c.whatsapp && <a href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(t.mensaje)}`} target="_blank" rel="noopener" data-mandar className="inline-flex min-h-11 items-center bg-[#25d366] px-4 text-[14px] font-medium text-black">Mandar por WhatsApp</a>}
                      {t.mensaje && !c.whatsapp && <button type="button" className={boton} onClick={() => void navigator.clipboard.writeText(t.mensaje!).then(() => setAviso({ ok: true, texto: "Mensaje copiado: no tenemos su WhatsApp." }))}>Copiar el mensaje</button>}
                      {t.enlace && t.externo && <a href={t.enlace} target="_blank" rel="noopener" data-enlace-externo className={t.mensaje ? boton : `${boton} font-medium`}>{t.enlace.includes("search-console") ? "Abrir Search Console" : "Ver su perfil"} ↗</a>}
                      {t.aviso && <button type="button" data-poner-aviso disabled={!!ocupado} className={boton} onClick={() => void ponerAviso(c, t)}>{ocupado === `${c.id}:aviso:${t.clave}` ? "Poniendo…" : "Ponerle el aviso en su web"}</button>}
                      {t.clave && t.tipo === "mensualidad" && pagando !== `${c.id}:${t.clave}` && <button type="button" data-ya-pago disabled={!!ocupado} className={t.comprobante ? "inline-flex min-h-11 items-center justify-center bg-tinta px-4 text-[14px] font-medium text-white disabled:opacity-50" : `${boton} font-medium`} onClick={() => setPagando(`${c.id}:${t.clave}`)}>{ocupado === `${c.id}:${t.clave}` ? "Anotando…" : t.comprobante ? "Aprobar pago" : "Ya pagó"}</button>}
                      {t.comprobante && <button type="button" data-no-llego disabled={!!ocupado} className={`${boton} text-medio`} onClick={() => void hacer(c.id, "sin-comprobante", () => fetch(`/estudio/${encodeURIComponent(c.id)}/cuidado`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clave: "sin-comprobante" }) }), "Quitado. Escríbele: su mensualidad sigue pendiente.").then((ok) => ok && setClientes((cs) => cs.map((x) => x.id === c.id ? { ...x, tareas: x.tareas.map((y) => y === t ? { ...y, comprobante: undefined } : y) } : x)))}>{ocupado === `${c.id}:sin-comprobante` ? "Quitando…" : "No llegó"}</button>}
                      {t.clave && t.tipo !== "mensualidad" && <button type="button" data-ya-esta disabled={!!ocupado} className={`${boton} text-medio`} onClick={() => void marcar(c.id, t.clave!, t.tipo === "informe" ? `Anotado: el informe de ${c.nombre} ya se mandó.` : "Anotado.")}>{ocupado === `${c.id}:${t.clave}` ? "Anotando…" : t.tipo === "informe" ? "Ya lo mandé" : "Ya está"}</button>}
                      {t.enlace && !t.externo && <Link href={t.enlace} className={boton}>Ver</Link>}
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
