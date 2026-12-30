// El dinero (sistema/239): cuánto entró este mes, cuánto falta cobrar, lo fijo de cada mes y lo que cuesta la IA.
// Una sola pantalla para todo Unmake: webs y servicios.
import Link from "next/link";
import { hoyEcuador } from "@anonymo/pipeline";
import { boton, exigirEstudio, titulo } from "@/lib/estudio";
import { COLOR_LINEA, leerDinero, moverMes, NOMBRE_LINEA, NOMBRE_TIPO_DINERO, type Linea, type TipoDinero } from "@/lib/dinero";
import { porProyecto } from "@/lib/dinero-proyecto";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dinero — Estudio", robots: { index: false } };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nombreMes = (k: string) => { const [a, m] = k.split("-").map(Number); return `${MESES[m! - 1]} ${a}`; };
const usd = (n: number) => `$${n.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (f: string) => { const [, m, d] = f.split("-").map(Number); return `${d} ${MESES[m! - 1]!.slice(0, 3)}`; };
const tarjeta = "bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]";
const LINEAS: Linea[] = ["web", "servicio", "mensualidad"];
const TIPOS: TipoDinero[] = ["web", "contenido", "otro"];
const COLOR_TIPO: Record<TipoDinero, string> = { web: "#1a1816", contenido: "#2f4bd8", otro: "#8a7f72" };

export default async function Dinero({ searchParams }: { searchParams: Promise<{ mes?: string; ver?: string; tipo?: string }> }) {
  const yo = await exigirEstudio();
  const ahora = hoyEcuador().slice(0, 7);
  const sp = await searchParams;
  const pedido = sp.mes;
  // Dos maneras de ver lo mismo (sistema/260): por proyecto, que es como se trabaja, o movimiento por movimiento.
  const ver = sp.ver === "movimientos" ? "movimientos" : "proyectos";
  const tipo = TIPOS.includes(sp.tipo as TipoDinero) ? (sp.tipo as TipoDinero) : undefined;
  const mes = pedido && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) && pedido <= ahora ? pedido : ahora;
  const seis = Array.from({ length: 6 }, (_, i) => moverMes(mes, i - 5));
  const d = await leerDinero(yo, seis);
  const delMes = d.entro.filter((r) => r.fecha.startsWith(mes));
  const suma = (k: string, l?: Linea) => d.entro.filter((r) => r.fecha.startsWith(k) && (!l || r.linea === l)).reduce((s, r) => s + r.monto, 0);
  const entro = suma(mes), anterior = suma(moverMes(mes, -1));
  const falta = d.falta.reduce((s, r) => s + r.monto, 0);
  const fijo = d.fijoWebs + d.fijoServicios;
  const ia = d.ia[mes] ?? 0;
  const tope = Math.max(1, ...seis.map((k) => suma(k)));
  const proyectos = porProyecto(d, mes);
  const visibles = proyectos.filter((x) => !tipo || x.tipo === tipo);
  const mayor = Math.max(1, ...proyectos.map((x) => x.cobrado + x.falta));
  const q = (o: Record<string, string | undefined>) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ mes: mes === ahora ? undefined : mes, ver: ver === "proyectos" ? undefined : ver, tipo, ...o })) if (v) u.set(k, v); const t = u.toString(); return t ? `?${t}` : "/estudio/dinero"; };
  const chip = (on: boolean, href: string, nombre: string, id: string, n?: number) => (
    <Link key={id} href={href} aria-current={on ? "page" : undefined} className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap px-4 text-[13.5px] transition ${on ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_rgba(26,24,22,.12)] hover:text-tinta"}`}>
      {nombre}{n !== undefined && <span className={`tabular-nums text-[12px] ${on ? "text-white/70" : "text-suave"}`}>{n}</span>}
    </Link>
  );
  const cambio = anterior > 0 ? Math.round(((entro - anterior) / anterior) * 100) : undefined;
  return (
    <>
      <Seccion de="empresa" actual="dinero" />
    <div data-dinero-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h1 className={titulo}>Dinero.</h1><p className="mt-1 text-[15px] text-medio">Todo Unmake: webs y servicios. Con IVA, por transferencia.</p></div>
          <nav aria-label="Mes" className="flex items-center gap-1 text-[14px]">
            <Link href={q({ mes: moverMes(mes, -1) })} aria-label="Mes anterior" className={`inline-flex h-11 w-11 items-center justify-center ${tarjeta}`}>‹</Link>
            <span className="min-w-[150px] text-center capitalize" data-mes>{nombreMes(mes)}</span>
            {mes < ahora ? <Link href={q({ mes: moverMes(mes, 1) === ahora ? undefined : moverMes(mes, 1) })} aria-label="Mes siguiente" className={`inline-flex h-11 w-11 items-center justify-center ${tarjeta}`}>›</Link> : <span aria-hidden className="inline-block h-11 w-11" />}
          </nav>
        </div>
        {d.avisos.map((a) => <p key={a} role="alert" className="mt-4 bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">{a}</p>)}

        <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Lo que entró: la cifra del mes y seis meses para comparar. */}
          <section aria-label="Lo que entró" className={`${tarjeta} p-5 md:p-6`}>
            <p className="text-[13px] text-medio">Entró en {nombreMes(mes)}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3"><span data-entro className="text-[40px] font-medium leading-none tabular-nums md:text-[52px]">{usd(entro)}</span>{cambio !== undefined && <span className={`text-[14px] ${cambio >= 0 ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{cambio >= 0 ? "+" : ""}{cambio} % contra {MESES[Number(moverMes(mes, -1).slice(5)) - 1]}</span>}</p>
            <div className="mt-5 flex h-32 items-end gap-2 md:gap-3" role="img" aria-label="Lo que entró en los últimos seis meses">
              {seis.map((k) => { const t = suma(k); return (
                <Link key={k} href={q({ mes: k === ahora ? undefined : k })} title={`${nombreMes(k)}: ${usd(t)}`} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
                  <span className="mb-1 truncate text-center text-[12px] tabular-nums text-medio opacity-0 transition group-hover:opacity-100">{t ? usd(t) : ""}</span>
                  <span className="flex flex-col-reverse" style={{ height: `${(t / tope) * 78}%`, minHeight: t ? 3 : 1, background: t ? undefined : "var(--color-borde)" }}>{LINEAS.map((l) => { const v = suma(k, l); return v > 0 && <span key={l} style={{ flex: v, background: COLOR_LINEA[l] }} />; })}</span>
                  <span className={`mt-1.5 text-center text-[12px] ${k === mes ? "font-medium text-tinta" : "text-suave"}`}>{MESES[Number(k.slice(5)) - 1]!.slice(0, 3)}</span>
                </Link>); })}
            </div>
            <ul className="mt-4 grid gap-1.5 border-t border-borde pt-4 text-[14px]">
              {LINEAS.map((l) => <li key={l} data-linea-dinero={l} className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2"><i aria-hidden className="block h-2.5 w-2.5" style={{ background: COLOR_LINEA[l] }} />{NOMBRE_LINEA[l]}</span><span className="tabular-nums">{usd(suma(mes, l))}</span></li>)}
            </ul>
          </section>
          {/* Lo que falta, lo fijo y lo que cuesta. */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <section className={`${tarjeta} p-5`}><p className="text-[13px] text-medio">Por cobrar ahora</p><p data-por-cobrar className={`mt-1 text-[30px] font-medium leading-none tabular-nums ${falta ? "" : "text-suave"}`}>{usd(falta)}</p><p className="mt-1.5 text-[13px] text-medio">{d.falta.length ? `${d.falta.length} ${d.falta.length === 1 ? "cobro pendiente" : "cobros pendientes"}` : "Nadie debe nada"}</p></section>
            <section className={`${tarjeta} p-5`}><p className="text-[13px] text-medio">Fijo cada mes</p><p data-fijo className="mt-1 text-[30px] font-medium leading-none tabular-nums">{usd(fijo)}</p><p className="mt-1.5 text-[13px] text-medio">{d.clientesFijos ? `${d.clientesFijos} ${d.clientesFijos === 1 ? "cliente paga" : "clientes pagan"} mes a mes: ${usd(d.fijoWebs)} de webs y ${usd(d.fijoServicios)} de servicios` : "Todavía nadie paga mes a mes"}</p></section>
            <section className={`${tarjeta} p-5 sm:col-span-2 lg:col-span-1`}><div className="flex items-baseline justify-between gap-3"><p className="text-[13px] text-medio">Gasto en IA de {MESES[Number(mes.slice(5)) - 1]}</p><Link href="/estudio/gasto" className="inline-flex min-h-9 items-center bg-[#f0ebe3] px-3 text-[12.5px] text-tinta hover:bg-[#e8e1d6]">Ver el detalle</Link></div><p data-ia className="mt-1 text-[30px] font-medium leading-none tabular-nums">{usd(ia)}</p><p className="mt-1.5 text-[13px] text-medio">{entro > 0 ? `${((ia / entro) * 100).toLocaleString("es-EC", { maximumFractionDigits: 1 })} % de lo que entró. Quedan ${usd(entro - ia)}.` : "Sin ingresos este mes para comparar."}</p></section>
          </div>
        </div>

        <nav aria-label="Cómo ver el dinero" data-ver-dinero className="mt-8 flex flex-wrap items-center gap-1.5">
          <span data-ver="proyectos">{chip(ver === "proyectos", q({ ver: undefined, tipo: undefined }), "Por proyecto", "proyectos", proyectos.length)}</span>
          <span data-ver="movimientos">{chip(ver === "movimientos", q({ ver: "movimientos", tipo: undefined }), "Por movimiento", "movimientos")}</span>
        </nav>

        {ver === "proyectos" && (
          <section aria-label="El dinero por proyecto" data-dinero-proyectos className="mt-4">
            {proyectos.length > 0 && (
              <div className="flex flex-wrap gap-1.5" data-tipos-dinero>
                <span data-tipo-dinero="todos">{chip(!tipo, q({ tipo: undefined }), "Todos", "todos", proyectos.length)}</span>
                {TIPOS.map((t) => <span key={t} data-tipo-dinero={t}>{chip(tipo === t, q({ tipo: t }), NOMBRE_TIPO_DINERO[t], t, proyectos.filter((x) => x.tipo === t).length)}</span>)}
              </div>
            )}
            {!visibles.length ? <p className={`mt-3 p-5 text-[14.5px] text-medio ${tarjeta}`}>{proyectos.length ? `Ningún proyecto de ${NOMBRE_TIPO_DINERO[tipo!].toLowerCase()} tiene dinero anotado.` : "Todavía no hay dinero anotado en ningún proyecto."}</p> : (
              <ul className={`mt-3 divide-y divide-borde ${tarjeta}`}>
                {visibles.map((x) => (
                  <li key={x.clave} data-proyecto-dinero={x.tipo} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2.5 p-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_112px_112px]">
                    <p className="flex min-w-0 items-center gap-2.5"><i aria-hidden className="block h-9 w-1 shrink-0" style={{ background: COLOR_TIPO[x.tipo] }} /><span className="min-w-0"><span className="block truncate text-[15.5px] font-medium">{x.cliente}</span><span className="block text-[12.5px] text-suave">{NOMBRE_TIPO_DINERO[x.tipo]}{x.alMes ? ` · ${usd(x.alMes)} al mes` : ""}</span></span></p>
                    <div className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1">
                      <p aria-hidden className="flex h-2 bg-[#efeae2]"><span className="bg-tinta" style={{ width: `${(x.cobrado / mayor) * 100}%` }} /><span className="bg-urgente" style={{ width: `${(x.falta / mayor) * 100}%` }} /></p>
                      <p className="mt-1.5 text-[13.5px] text-medio">Pagó {usd(x.cobrado)}{x.cobradoMes ? ` · ${usd(x.cobradoMes)} en ${MESES[Number(mes.slice(5)) - 1]}` : ""}{x.atraso > 0 && <span className="text-[#a33a0b]"> · {x.atraso} días de atraso</span>}</p>
                    </div>
                    <p className="text-right md:text-left"><span className={`block text-[16px] font-medium tabular-nums ${x.falta ? "text-[#b8420f]" : "text-suave"}`} data-debe>{x.falta ? usd(x.falta) : "Al día"}</span>{x.falta > 0 && <span className="block text-[12px] text-suave">por cobrar</span>}</p>
                    {x.falta > 0 && x.ir ? <Link href={x.ir} className={`${boton} order-4 col-span-2 md:order-none md:col-span-1`}>Cobrar</Link> : <span aria-hidden className="hidden md:block" />}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {ver === "movimientos" && (<>
        <section aria-label="Por cobrar" data-falta-lista className="mt-8">
          <h2 className="text-[17px] font-medium">Por cobrar</h2>
          {!d.falta.length ? <p className={`mt-3 p-5 text-[14.5px] text-medio ${tarjeta}`}>Nada pendiente. Todos al día.</p> : (
            <ul className={`mt-3 divide-y divide-borde ${tarjeta}`}>
              {d.falta.map((r, i) => (
                <li key={i} data-fila-falta={r.linea} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_120px_auto]">
                  <p className="flex min-w-0 items-center gap-2.5"><i aria-hidden className="block h-8 w-1 shrink-0" style={{ background: COLOR_LINEA[r.linea] }} /><span className="truncate text-[15.5px] font-medium">{r.cliente}</span></p>
                  <p className="order-3 col-span-2 text-[13.5px] text-medio md:order-none md:col-span-1">{r.concepto}{(r.atraso ?? 0) > 0 && <span className="text-[#a33a0b]"> · {r.atraso} días de atraso</span>}</p>
                  <p className="text-right text-[16px] font-medium tabular-nums">{usd(r.monto)}</p>
                  <Link href={r.ir} className={`${boton} order-4 col-span-2 md:order-none md:col-span-1`}>Cobrar</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Lo que entró en el mes" className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-[17px] font-medium">Lo que entró en {nombreMes(mes)}</h2>{delMes.length > 0 && <a href={`/estudio/dinero/csv?mes=${mes}`} data-csv-dinero className={boton}>Descargar para el contador</a>}</div>
          {!delMes.length ? <p className={`mt-3 p-5 text-[14.5px] text-medio ${tarjeta}`}>No entró nada en {nombreMes(mes)}.</p> : (
            <ul className={`mt-3 divide-y divide-borde ${tarjeta}`} data-entro-lista>
              {delMes.map((r, i) => (
                <li key={i} data-fila-entro={r.linea} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 p-4 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.3fr)_120px]">
                  <p className="text-[13.5px] tabular-nums text-medio">{dia(r.fecha)}</p>
                  <p className="flex min-w-0 items-center gap-2"><i aria-hidden className="block h-2.5 w-2.5 shrink-0" style={{ background: COLOR_LINEA[r.linea] }} /><span className="truncate text-[15px] font-medium">{r.cliente}</span></p>
                  <p className="col-start-2 truncate text-[13.5px] text-medio md:col-start-auto">{r.concepto} · confirmó {r.por}{r.nota ? ` · ${r.nota}` : ""}</p>
                  <p className="col-start-3 row-start-1 text-right text-[15px] tabular-nums md:col-start-auto md:row-start-auto">{usd(r.monto)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
        </>)}
      </div>
    </div>
    </>
  );
}
