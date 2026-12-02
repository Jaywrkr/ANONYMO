// Cobros (sistema/159): lo que entró a la cuenta y lo que falta cobrar, de todos los clientes. Todo por transferencia.
// Los pagos se confirman en Hoy (Cobrar, Publicar y Cuidar) con el monto que llegó; aquí se ven juntos y se bajan para el contador.
import Link from "next/link";
import { leerProspectos } from "@anonymo/pipeline";
import { exigirEstudio } from "@/lib/estudio";
import { listaVacia, vistaLista, type VistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { leerCobros, NOMBRE_CONCEPTO } from "@/lib/cobros";
import { EncabezadoClientes } from "@/components/estudio/clientes/Encabezado";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cobros — Clientes", robots: { index: false } };

const usd = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nombreMes = (k: string) => { const [a, m] = k.split("-").map(Number); return `${MESES[m! - 1]} ${a}`; };
const mover = (k: string, n: number) => { const [a, m] = k.split("-").map(Number); const t = a! * 12 + m! - 1 + n; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`; };
const diaCorto = (f: string) => { const [, m, d] = f.split("-").map(Number); return `${d} ${MESES[m! - 1]!.slice(0, 3)}`; };
const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const COLOR = { anticipo: "#1a1816", saldo: "#7a746c", mensualidad: "#17714a" } as const;

export default async function Pagina({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const yo = await exigirEstudio();
  const base = await baseUrl();
  let lista: VistaLista = listaVacia(), crudos = {} as Awaited<ReturnType<typeof leerProspectos>>["prospectos"], falla = "";
  try { const l = await leerProspectos(); crudos = l.prospectos; lista = vistaLista(l, base, yo); } catch (e) { falla = (e as Error).message; }
  const c = await leerCobros(lista.prospectos, crudos);
  const ahora = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit" }).format(process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());
  const pedido = (await searchParams).mes;
  const mes = pedido && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) ? pedido : ahora;
  const delMes = c.recibidos.filter((r) => r.fecha.startsWith(mes));
  const entro = delMes.reduce((s, r) => s + r.monto, 0);
  const falta = c.porCobrar.reduce((s, r) => s + r.monto, 0);
  const atrasado = c.porCobrar.filter((r) => (r.atraso ?? 0) > 0).reduce((s, r) => s + r.monto, 0);
  // Los últimos 6 meses, por concepto: se ve de un vistazo si entra más o menos.
  const seis = Array.from({ length: 6 }, (_, i) => mover(mes, i - 5));
  const barras = seis.map((k) => ({ k, partes: (["anticipo", "saldo", "mensualidad"] as const).map((t) => ({ t, v: c.recibidos.filter((r) => r.fecha.startsWith(k) && r.concepto === t).reduce((s, r) => s + r.monto, 0) })) }));
  const tope = Math.max(1, ...barras.map((b) => b.partes.reduce((s, p) => s + p.v, 0)));

  return (
    <div className="px-4 pb-40 pt-6 md:px-10 md:pt-7">
      <EncabezadoClientes donde="Clientes · todo por transferencia" titulo="Cobros." ayuda="Lo que entró a la cuenta y lo que falta cobrar. Cada pago se confirma en Hoy con el monto que llegó." />
      <PestanasClientes actual="cobros" nuevos={lista.prospectos.length} />
      {falla && <p role="alert" className="mt-4 bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">No se pudo leer la lista: {falla}</p>}

      <dl data-cobros-resumen className={`mt-6 grid grid-cols-2 bg-white md:grid-cols-4 ${linea}`}>
        {[
          ["Entró en " + nombreMes(mes), usd(entro), `${delMes.length} ${delMes.length === 1 ? "pago" : "pagos"}`, ""],
          ["Por cobrar ahora", usd(falta), `${c.porCobrar.length} ${c.porCobrar.length === 1 ? "cobro" : "cobros"}`, ""],
          ["Atrasado", usd(atrasado), "mensualidades vencidas", atrasado ? "text-[#b3261e]" : ""],
          ["Mensualidades al mes", usd(c.mensual), `${c.clientesConPlan} ${c.clientesConPlan === 1 ? "cliente" : "clientes"} con plan`, ""],
        ].map(([t, v, d, k], i) => (
          <div key={t} className={`p-4 ${i % 2 ? "border-l border-borde" : ""} ${i > 1 ? "border-t border-borde md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
            <dt className="text-[12px] text-suave">{t}</dt>
            <dd className={`mt-1 whitespace-nowrap text-[19px] tabular-nums md:text-[24px] ${k}`}>{v}</dd>
            <dd className="text-[12px] text-medio">{d}</dd>
          </div>
        ))}
      </dl>

      <section aria-label="Por cobrar" data-por-cobrar-lista className="mt-8">
        <h2 className="text-[17px] font-medium">Por cobrar</h2>
        {!c.porCobrar.length ? <p className={`mt-3 bg-white p-5 text-[14px] text-medio ${linea}`}>Nada pendiente. Todos al día.</p> : (
          <ul className={`mt-3 divide-y divide-borde bg-white ${linea}`}>
            {c.porCobrar.map((r, i) => (
              <li key={i} data-fila-cobro={r.concepto} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 p-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto]">
                <p className="min-w-0"><span className="block truncate text-[15px] font-medium">{r.cliente}</span><span className="block text-[13px] text-medio">{NOMBRE_CONCEPTO[r.concepto]}</span></p>
                <p className="order-3 col-span-2 text-[13px] text-medio md:order-none md:col-span-1">{r.detalle}{(r.atraso ?? 0) > 0 && <span className="text-[#b3261e]"> · {r.atraso} días de atraso</span>}</p>
                <p className="text-right text-[15px] tabular-nums">{usd(r.monto)}</p>
                <Link href={r.ir} className={`order-4 col-span-2 inline-flex min-h-11 items-center justify-center bg-white px-4 text-[14px] md:order-none md:col-span-1 ${linea}`}>Confirmar pago</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Lo que entró" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-medium">Lo que entró</h2>
          <nav aria-label="Mes" className="flex items-center gap-1 text-[14px]">
            <Link href={`?mes=${mover(mes, -1)}`} aria-label="Mes anterior" className={`inline-flex h-11 w-11 items-center justify-center bg-white ${linea}`}>‹</Link>
            <span className="min-w-[140px] text-center capitalize">{nombreMes(mes)}</span>
            <Link href={`?mes=${mover(mes, 1)}`} aria-label="Mes siguiente" className={`inline-flex h-11 w-11 items-center justify-center bg-white ${linea}`}>›</Link>
          </nav>
        </div>
        {/* Seis meses de un vistazo, por concepto. */}
        <figure aria-label="Lo que entró en los últimos 6 meses" className={`mt-3 bg-white p-4 ${linea}`}>
          <div className="flex h-28 items-end gap-3">
            {barras.map((b) => {
              const total = b.partes.reduce((s, p) => s + p.v, 0);
              return (
                <Link key={b.k} href={`?mes=${b.k}`} title={`${nombreMes(b.k)}: ${usd(total)}`} className="flex h-full flex-1 flex-col justify-end">
                  <span className="flex flex-col-reverse" style={{ height: `${(total / tope) * 100}%`, minHeight: total ? 3 : 1, background: total ? undefined : "var(--color-borde)" }}>
                    {b.partes.map((p) => p.v > 0 && <span key={p.t} style={{ flex: p.v, background: COLOR[p.t] }} />)}
                  </span>
                  <span className={`mt-1.5 text-center text-[11px] ${b.k === mes ? "font-medium text-tinta" : "text-suave"}`}>{MESES[Number(b.k.slice(5)) - 1]!.slice(0, 3)}</span>
                </Link>
              );
            })}
          </div>
          <figcaption className="mt-3 flex flex-wrap gap-4 text-[12px] text-medio">
            {(["anticipo", "saldo", "mensualidad"] as const).map((t) => <span key={t} className="inline-flex items-center gap-1.5"><i aria-hidden className="block h-2.5 w-2.5" style={{ background: COLOR[t] }} />{NOMBRE_CONCEPTO[t]}</span>)}
          </figcaption>
        </figure>
        {!delMes.length ? <p className={`mt-3 bg-white p-5 text-[14px] text-medio ${linea}`}>No entró nada en {nombreMes(mes)}.</p> : (
          <div className={`mt-3 overflow-x-auto bg-white ${linea}`}>
            <table data-recibidos className="w-full min-w-[640px] text-[14px]">
              <thead><tr className="text-left text-[12px] text-suave">{["Día", "Cliente", "Concepto", "Monto", "Confirmó", "Referencia"].map((h) => <th key={h} className={`px-4 py-3 font-normal ${h === "Monto" ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-borde">
                {delMes.map((r, i) => (
                  <tr key={i}>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums">{diaCorto(r.fecha)}</td>
                    <td className="px-4 py-3 font-medium">{r.cliente}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5"><i aria-hidden className="block h-2 w-2" style={{ background: COLOR[r.concepto] }} />{NOMBRE_CONCEPTO[r.concepto]}</span><span className="block text-[12px] text-suave">{r.detalle}</span></td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{usd(r.monto)}</td>
                    <td className="px-4 py-3 text-medio">{r.por}</td>
                    <td className="px-4 py-3 text-medio">{r.nota ?? ""}{r.comprobante && <a href={r.comprobante} target="_blank" rel="noopener" className="ml-2 underline underline-offset-4">comprobante</a>}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t border-borde"><td colSpan={3} className="px-4 py-3 text-medio">Total de {nombreMes(mes)}, con IVA</td><td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">{usd(entro)}</td><td colSpan={2} /></tr></tfoot>
            </table>
          </div>
        )}
        <a href={`/estudio/clientes/cobros/csv?mes=${mes}`} data-bajar-csv className={`mt-3 inline-flex min-h-11 items-center bg-white px-4 text-[14px] ${linea}`}>Bajar {nombreMes(mes)} para el contador (Excel)</a>
      </section>
    </div>
  );
}
