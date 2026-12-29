// El dinero (sistema/239): cuánto entró este mes, cuánto falta cobrar, lo fijo de cada mes y lo que cuesta la IA.
// Una sola pantalla para todo Unmake: webs y servicios.
import Link from "next/link";
import { hoyEcuador } from "@anonymo/pipeline";
import { boton, exigirEstudio, titulo } from "@/lib/estudio";
import { COLOR_LINEA, leerDinero, moverMes, NOMBRE_LINEA, type Linea } from "@/lib/dinero";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dinero — Estudio", robots: { index: false } };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nombreMes = (k: string) => { const [a, m] = k.split("-").map(Number); return `${MESES[m! - 1]} ${a}`; };
const usd = (n: number) => `$${n.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (f: string) => { const [, m, d] = f.split("-").map(Number); return `${d} ${MESES[m! - 1]!.slice(0, 3)}`; };
const tarjeta = "bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]";
const LINEAS: Linea[] = ["web", "servicio", "mensualidad"];

export default async function Dinero({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const yo = await exigirEstudio();
  const ahora = hoyEcuador().slice(0, 7);
  const pedido = (await searchParams).mes;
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
  const cambio = anterior > 0 ? Math.round(((entro - anterior) / anterior) * 100) : undefined;
  return (
    <>
      <Seccion de="empresa" actual="dinero" />
    <div data-dinero-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h1 className={titulo}>Dinero.</h1><p className="mt-1 text-[15px] text-medio">Todo Unmake: webs y servicios. Con IVA, por transferencia.</p></div>
          <nav aria-label="Mes" className="flex items-center gap-1 text-[14px]">
            <Link href={`?mes=${moverMes(mes, -1)}`} aria-label="Mes anterior" className={`inline-flex h-11 w-11 items-center justify-center ${tarjeta}`}>‹</Link>
            <span className="min-w-[150px] text-center capitalize" data-mes>{nombreMes(mes)}</span>
            {mes < ahora ? <Link href={`?mes=${moverMes(mes, 1)}`} aria-label="Mes siguiente" className={`inline-flex h-11 w-11 items-center justify-center ${tarjeta}`}>›</Link> : <span aria-hidden className="inline-block h-11 w-11" />}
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
                <Link key={k} href={`?mes=${k}`} title={`${nombreMes(k)}: ${usd(t)}`} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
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
      </div>
    </div>
    </>
  );
}
