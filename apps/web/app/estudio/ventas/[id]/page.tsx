// Una venta (sistema/234): su propuesta, sus pasos (quién hace qué y para cuándo) y su cobro, en una pantalla.
import Link from "next/link";
import { notFound } from "next/navigation";
import { debeVenta, faltaProduccion, produccionDe, tieneProduccion, avanceVenta, enlaceWhatsapp, hoyEcuador, leerProspectos, leerVentas, mensajeVenta, NOMBRE_ESTADO_VENTA, servicioOferta, textoVenta, totalesVenta } from "@anonymo/pipeline";
import { boton, botonLleno, campo, exigirEstudio, titulo } from "@/lib/estudio";
import { baseUrl } from "@/lib/base";
import { atrasada, diaCorto, NOMBRE_SOCIO, usd } from "@/lib/ventas";
import { CopiarTexto } from "@/components/estudio/CopiarTexto";
import { FilaPaso } from "@/components/ventas/FilaPaso";
import { accionVenta } from "../acciones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Venta — Estudio", robots: { index: false } };
const tarjeta = "bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const COLOR = { propuesta: "bg-[#fff1d6] text-[#8a5a00]", aceptada: "bg-[#e3ecff] text-[#1f3fae]", entregada: "bg-[#e6f6ee] text-[#17714a]", perdida: "bg-[#eee9e1] text-medio" } as const;

export default async function VentaEstudio({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  await exigirEstudio();
  const { id } = await params;
  const { ok, error } = await searchParams;
  const v = (await leerVentas()).ventas[id];
  if (!v) notFound();
  const t = totalesVenta(v);
  const a = avanceVenta(v);
  const debe = debeVenta(v, hoyEcuador());
  const hoy = hoyEcuador();
  const base = await baseUrl();
  const enlace = `${base}/v/${v.token}`;
  const firma = (await leerProspectos().catch(() => undefined))?.firma ?? "Unmake";
  const mensaje = mensajeVenta(v, enlace, firma);
  const wa = enlaceWhatsapp(v.celular, mensaje);
  const total = t.unaVezConIva + t.alMesConIva;
  const servicios = [...new Set(v.pasos.map((p) => p.servicio))];
  return (
    <div data-venta={v.id} className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <Link href="/estudio/ventas" className="inline-flex min-h-10 items-center bg-white px-4 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]">← Ventas</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12.5px] text-suave">{v.lineas.map((x) => x.nombre).join(" · ")} · la lleva {NOMBRE_SOCIO[v.responsable]}</p>
          <h1 className={`${titulo} mt-1`}>{v.cliente}</h1>
        </div>
        <p data-estado-venta className={`inline-flex min-h-9 items-center px-3 text-[13px] ${COLOR[v.estado]}`}>{v.estado === "propuesta" && v.pedido && !v.pedido.respondido ? "Pedido por el cliente" : NOMBRE_ESTADO_VENTA[v.estado]}{v.estado === "perdida" && v.perdida?.motivo ? ` · ${v.perdida.motivo}` : ""}</p>
      </div>

      <div className="mt-5 grid max-w-[1180px] gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Izquierda: el trabajo. */}
        <div className="grid min-w-0 content-start gap-4">
          {/* Lo pidió él desde su panel (sistema/245): qué escribió, y lo que falta para responderle. */}
          {v.pedido && v.estado === "propuesta" && !v.pedido.respondido && (
            <section className={`${tarjeta} shadow-[0_0_0_2px_#F0602A]`} aria-label="Su pedido" data-pedido-panel>
              <p className="text-[12.5px] text-[#a33a0b]">Lo pidió desde su panel · {diaCorto(hoyEcuador(new Date(v.pedido.cuando)), hoy)}</p>
              <h2 className="mt-1 text-[17px] font-medium">{v.pedido.cotizar ? "Ponle precio y respóndele" : "Respóndele con la propuesta"}</h2>
              {v.pedido.nota ? <p data-nota-pedido className="mt-3 bg-[#f6f3ee] p-4 text-[14.5px] leading-relaxed">«{v.pedido.nota}»</p> : <p className="mt-2 text-[14px] text-medio">No escribió nada más.</p>}
              <form action={accionVenta} className="mt-4 flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={v.id} />
                <label className="grid gap-1 text-[12.5px] text-suave">Precio, sin IVA
                  <input name="precio" inputMode="decimal" defaultValue={v.pedido.cotizar ? "" : String(v.lineas[0]?.precio ?? "")} placeholder="USD" aria-label="Precio sin IVA" className="min-h-11 w-32 bg-[#f6f3ee] px-3 text-[15px] tabular-nums text-tinta outline-none" />
                </label>
                <button name="accion" value="precio" data-poner-precio data-trabajando="Guardando…" className={v.pedido.cotizar ? botonLleno : boton}>{v.pedido.cotizar ? "Poner precio" : "Cambiar el precio"}</button>
                {!v.pedido.cotizar && <button name="accion" value="respondido" data-ya-le-escribi data-trabajando="Anotando…" className={boton}>Ya le escribí</button>}
              </form>
            </section>
          )}
          {v.estado === "propuesta" && v.pedido?.cotizar ? null : v.estado === "propuesta" ? (
            <section className={tarjeta} aria-label="La propuesta">
              <h2 className="text-[17px] font-medium">Envíale la propuesta</h2>
              <p className="mt-1 text-[14px] text-medio">El cliente ve qué incluye, el tiempo y el precio, y la acepta ahí mismo. El mensaje lo mandas tú.</p>
              <p data-mensaje-venta className="mt-4 whitespace-pre-line bg-[#f6f3ee] p-4 text-[14.5px] leading-relaxed">{mensaje}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {wa && <a href={wa} target="_blank" rel="noreferrer" data-abrir-whatsapp className={botonLleno}>Abrir WhatsApp con el mensaje</a>}
                <CopiarTexto texto={mensaje} etiqueta="Copiar el mensaje" className={wa ? boton : botonLleno} />
                <a href={`/v/${v.token}?previa=1`} target="_blank" rel="noreferrer" data-ver-propuesta className={boton}>Ver la propuesta ↗</a>
              </div>
              <form action={accionVenta} className="mt-5 flex flex-wrap items-center gap-2 border-t border-borde pt-5">
                <input type="hidden" name="id" value={v.id} />
                <button name="accion" value="aceptar" data-aceptar-venta data-trabajando="Armando los pasos…" className={boton}>Ya dijo que sí: empezar</button>
                <input name="motivo" placeholder="Si no se dio, por qué" className="min-h-11 min-w-0 flex-1 basis-44 bg-[#f6f3ee] px-3 text-[14px] outline-none" />
                <button name="accion" value="perdida" data-perder-venta data-trabajando="Guardando…" className={boton}>No se dio</button>
              </form>
            </section>
          ) : (
            <section className={tarjeta} aria-label="Los pasos" data-pasos-venta>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[17px] font-medium">Los pasos</h2>
                <p className="text-[13px] tabular-nums text-medio">{a.hechos} de {a.total}</p>
              </div>
              <div aria-hidden className="mt-2 h-1.5 overflow-hidden bg-[#efeae2]"><div className="h-full bg-tinta transition-[width] duration-500" style={{ width: `${a.total ? (a.hechos / a.total) * 100 : 0}%` }} /></div>
              {servicios.map((s) => (
                <div key={s} className="mt-4">
                  {servicios.length > 1 && <p className="text-[12.5px] text-suave">{servicioOferta(s)?.nombre}</p>}
                  <ul className="divide-y divide-borde">
                    {v.pasos.filter((p) => p.servicio === s).map((p) => <FilaPaso key={p.id} accion={accionVenta} id={v.id} paso={p.id} texto={p.texto} quien={p.quien} fecha={p.fecha} hecho={!!p.hecho} cuando={p.fecha ? diaCorto(p.fecha, hoy) : "sin fecha"} atrasado={!p.hecho && atrasada(p.fecha, hoy)} propio={p.id.startsWith("propio-")} />)}
                  </ul>
                </div>
              ))}
              <form action={accionVenta} className="mt-4 flex flex-wrap items-center gap-2 border-t border-borde pt-4" data-paso-nuevo>
                <input type="hidden" name="id" value={v.id} />
                <input name="texto" placeholder="Agregar un paso propio" className="min-h-11 min-w-0 flex-1 basis-48 bg-[#f6f3ee] px-3 text-[14.5px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
                <span className="inline-flex bg-[#f0ebe3] p-0.5 text-[13px]" role="radiogroup" aria-label="De quién es">
                  {(["jay", "luna"] as const).map((q) => <label key={q} className="cursor-pointer px-3 py-2 text-medio has-[:checked]:bg-white has-[:checked]:font-medium has-[:checked]:text-tinta has-[:checked]:shadow-sm"><input type="radio" name="quien" value={q} defaultChecked={q === v.responsable} className="sr-only" />{NOMBRE_SOCIO[q]}</label>)}
                </span>
                <input type="date" name="fecha" aria-label="Para cuándo" className="min-h-11 bg-[#f6f3ee] px-2 text-[14px]" />
                <button name="accion" value="paso-nuevo" data-trabajando="Agregando…" className={boton}>Agregar</button>
              </form>
            </section>
          )}
          {v.estado !== "propuesta" && v.estado !== "perdida" && v.lineas.filter((x) => tieneProduccion(x.servicio)).map((x) => { const pr = produccionDe(v, x.servicio); const f = faltaProduccion(pr, x.servicio); return (
            <Link key={x.servicio} href={`/estudio/produccion/${v.id}/${x.servicio}`} data-ir-hoja={x.servicio} className={`${tarjeta} flex min-w-0 items-center justify-between gap-4 transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.25)]`}>
              <span className="min-w-0"><span className="block text-[15px] font-medium">Hoja de producción · {x.nombre}</span><span className={`block truncate text-[13.5px] ${f.length ? "text-[#a33a0b]" : "text-medio"}`}>{pr.fecha ? `${diaCorto(pr.fecha, hoy)}${pr.hora ? `, ${pr.hora}` : ""}${pr.lugar ? ` · ${pr.lugar}` : ""}` : "Sin fecha todavía"}{f.length ? ` · falta ${f.join(", ")}` : ""}</span></span>
              <span aria-hidden className="text-[18px]">→</span>
            </Link>); })}
          <details className={`${tarjeta} group`}>
            <summary className="-my-2 flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px] font-medium">Qué se vendió y lo que pasó<span aria-hidden className="text-suave transition group-open:rotate-45">+</span></summary>
            <ul className="mt-4 grid gap-2 text-[14.5px]">
              {v.lineas.map((x) => <li key={x.servicio} className="flex items-baseline justify-between gap-3"><span>{x.nombre}{x.cantidad > 1 ? ` × ${x.cantidad}` : ""}</span><span className="tabular-nums text-medio">{usd(x.precio * x.cantidad)} + IVA{x.cobro === "al mes" ? " al mes" : ""}</span></li>)}
            </ul>
            {v.nota && <p className="mt-3 whitespace-pre-line bg-[#f6f3ee] p-3 text-[14px]">{v.nota}</p>}
            <ol className="mt-4 grid gap-1 text-[13px] text-medio">{[...v.historial].reverse().map((h, i) => <li key={i} className="flex gap-3"><span className="w-20 shrink-0 tabular-nums text-suave">{diaCorto(hoyEcuador(new Date(h.cuando)), hoy)}</span><span>{h.que}{h.por ? ` · ${NOMBRE_SOCIO[h.por as "jay"] ?? h.por}` : ""}</span></li>)}</ol>
            <div className="mt-4"><CopiarTexto texto={textoVenta(v)} etiqueta="Copiar la propuesta en texto" className={boton} /></div>
          </details>
        </div>

        {/* Derecha: el dinero y el cierre. */}
        <aside className="grid min-w-0 content-start gap-4">
          <section className={tarjeta} aria-label="El cobro" data-cobro-venta>
            <div className="flex items-baseline justify-between gap-2"><h2 className="text-[17px] font-medium">El cobro</h2><p className="text-[12.5px] text-suave">con IVA · por transferencia</p></div>
            <p className="mt-3 flex items-baseline gap-2 tabular-nums"><span data-cobrado className="text-[30px] font-medium leading-none">{usd(t.cobrado)}</span><span className="text-[14px] text-medio">de {usd(total)}</span></p>
            <div aria-hidden className="relative mt-3 h-2 bg-[#efeae2]"><div className={`h-full ${t.pagada ? "bg-[#17714a]" : "bg-tinta"}`} style={{ width: `${total ? Math.min(100, (t.cobrado / total) * 100) : 0}%` }} /><i className="absolute top-[-3px] h-[14px] w-px bg-tinta/50" style={{ left: `${total ? (t.anticipo / total) * 100 : 50}%` }} /></div>
            <p data-falta className="mt-2 text-[13.5px] text-medio">{t.pagada && debe.debe > 0.009 ? `Debe la mensualidad: ${usd(debe.debe)}.` : t.pagada ? "Pagada completa." : t.anticipoListo ? `Anticipo listo. Falta ${usd(t.falta)} al entregar.` : `Para empezar hacen falta ${usd(Math.max(0, Math.round((t.anticipo - t.cobrado) * 100) / 100))}.`}{t.alMes ? (debe.proximo ? ` La próxima mensualidad (${usd(t.alMesConIva)}) toca el ${diaCorto(debe.proximo, hoy)}.` : ` Después, ${usd(t.alMesConIva)} cada mes.`) : ""}</p>
            {v.cobros.length > 0 && <ul className="mt-3 divide-y divide-borde text-[13.5px]">{v.cobros.map((c) => <li key={c.cuando} className="flex items-center justify-between gap-2 py-2"><span><span className="tabular-nums font-medium">{usd(c.monto)}</span> <span className="text-medio">· {diaCorto(c.fecha, hoy)}{c.nota ? ` · ${c.nota}` : ""}</span></span><form action={accionVenta}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="cuando" value={c.cuando} /><button name="accion" value="cobro-quitar" aria-label="Quitar este pago" className="-mr-2 grid h-10 w-10 place-items-center text-[17px] leading-none text-suave hover:text-[#8a1c0c]">×</button></form></li>)}</ul>}
            {v.estado !== "perdida" && (!t.pagada || debe.debe > 0.009) && (
              <form action={accionVenta} className="mt-4 grid gap-2 border-t border-borde pt-4" data-form-cobro>
                <input type="hidden" name="id" value={v.id} />
                <div className="grid grid-cols-[1fr_150px] gap-2">
                  <input name="monto" inputMode="decimal" required placeholder="Monto que llegó" defaultValue={!t.anticipoListo ? String(Math.round((t.anticipo - t.cobrado) * 100) / 100) : String(t.pagada ? debe.debe : t.falta)} className={campo} />
                  <input type="date" name="fecha" defaultValue={hoy} aria-label="Fecha del pago" className={campo} />
                </div>
                <input name="nota" placeholder="Nota: banco o número de comprobante" className={campo} />
                <button name="accion" value="cobro" data-anotar-cobro data-trabajando="Anotando…" className={botonLleno}>Anotar el pago</button>
              </form>
            )}
          </section>
          <section className={tarjeta} aria-label="Cerrar">
            <form action={accionVenta} className="grid gap-2">
              <input type="hidden" name="id" value={v.id} />
              {v.estado === "aceptada" && <button name="accion" value="entregada" data-entregar-venta data-trabajando="Guardando…" className={a.total > 0 && a.hechos === a.total ? botonLleno : boton}>Marcar como entregada</button>}
              {(v.estado === "perdida" || v.estado === "entregada") && <button name="accion" value="reabrir" data-reabrir-venta data-trabajando="Abriendo…" className={boton}>Volver a abrirla</button>}
              {v.estado === "aceptada" && <div className="flex gap-2"><input name="motivo" placeholder="Si se cayó, por qué" className="min-h-11 min-w-0 flex-1 bg-[#f6f3ee] px-3 text-[14px] outline-none" /><button name="accion" value="perdida" data-trabajando="Guardando…" className={boton}>No se dio</button></div>}
              {v.ficha && <Link href={`/estudio/cliente/${v.ficha}`} className={boton}>Ficha de {v.cliente}</Link>}
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
