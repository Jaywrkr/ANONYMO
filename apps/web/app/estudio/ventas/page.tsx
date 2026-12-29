// Ventas (sistema/234): todo lo que Unmake está vendiendo o produciendo que no es una web de la tanda.
// Tres montones que se leen de un vistazo: propuestas que esperan respuesta, trabajos en marcha y lo entregado.
import Link from "next/link";
import { avanceVenta, hoyEcuador, leerVentas, NOMBRE_ESTADO_VENTA, totalesVenta, type EstadoVenta, type Venta } from "@anonymo/pipeline";
import { botonLleno, exigirEstudio, titulo } from "@/lib/estudio";
import { atrasada, diaCorto, NOMBRE_SOCIO, usd } from "@/lib/ventas";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ventas — Estudio", robots: { index: false } };
const ORDEN: EstadoVenta[] = ["aceptada", "propuesta", "entregada", "perdida"];
const QUE: Record<EstadoVenta, string> = { aceptada: "En trabajo", propuesta: "Esperan respuesta", entregada: "Entregadas", perdida: "No se dieron" };

function Fila({ v, hoy }: { v: Venta; hoy: string }) {
  const t = totalesVenta(v), a = avanceVenta(v);
  const total = t.unaVezConIva + t.alMesConIva;
  return (
    <li>
      <Link href={`/estudio/ventas/${v.id}`} data-fila-venta={v.id} className="grid gap-x-5 gap-y-2 bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_170px] md:items-center md:p-5">
        <span className="min-w-0"><span className="block truncate text-[16.5px] font-medium">{v.cliente}</span><span className="block truncate text-[13px] text-medio">{v.lineas.map((x) => x.nombre).join(" · ")} · {NOMBRE_SOCIO[v.responsable]}</span></span>
        <span className="min-w-0 text-[13.5px]">
          {v.estado === "aceptada" && a.sigue ? (<><span className="block truncate">Sigue: {a.sigue.texto}</span><span className={`text-[12.5px] ${atrasada(a.sigue.fecha, hoy) ? "text-[#a33a0b]" : "text-medio"}`}>{NOMBRE_SOCIO[a.sigue.quien]}{a.sigue.fecha ? ` · ${diaCorto(a.sigue.fecha, hoy)}` : ""} · {a.hechos} de {a.total}</span></>)
            : v.estado === "aceptada" ? <span className="text-[#17714a]">Todos los pasos hechos: falta entregarla</span>
            : v.estado === "propuesta" && v.pedido && !v.pedido.respondido ? <span data-pedido-fila className="font-medium text-[#a33a0b]">Lo pidió desde su panel {diaCorto(hoyEcuador(new Date(v.pedido.cuando)), hoy)}: {v.pedido.cotizar ? "ponle precio" : "respóndele"}</span>
            : v.estado === "propuesta" ? <span className="text-medio">Enviada {diaCorto(hoyEcuador(new Date(v.pedido?.respondido ?? v.creada)), hoy)}</span>
            : v.estado === "perdida" ? <span className="text-medio">{v.perdida?.motivo || "Sin motivo anotado"}</span>
            : <span className="text-medio">Entregada {v.entregada ? diaCorto(hoyEcuador(new Date(v.entregada)), hoy) : ""}</span>}
        </span>
        <span className="md:text-right">
          <span className="block text-[15px] font-medium tabular-nums">{usd(total)}</span>
          <span className="mt-1 block h-1.5 bg-[#efeae2]" aria-hidden><span className={`block h-full ${t.pagada ? "bg-[#17714a]" : "bg-tinta"}`} style={{ width: `${total ? Math.min(100, (t.cobrado / total) * 100) : 0}%` }} /></span>
          <span className="mt-1 block text-[12px] text-medio">{t.pagada ? "Pagada" : t.cobrado ? `Falta ${usd(t.falta)}` : "Sin cobrar"}</span>
        </span>
      </Link>
    </li>
  );
}

export default async function Ventas({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  await exigirEstudio();
  const { ver } = await searchParams;
  const todas = Object.values((await leerVentas()).ventas).sort((a, b) => b.creada.localeCompare(a.creada));
  const hoy = hoyEcuador();
  const cuenta = (e: EstadoVenta) => todas.filter((v) => v.estado === e).length;
  const activo: EstadoVenta | "" = ORDEN.includes(ver as EstadoVenta) ? (ver as EstadoVenta) : "";
  const grupos = (activo ? [activo] : (["aceptada", "propuesta"] as EstadoVenta[])).map((e) => ({ e, lista: todas.filter((v) => v.estado === e) })).filter((g) => activo || g.lista.length);
  const porCobrar = todas.filter((v) => v.estado === "aceptada" || v.estado === "entregada").reduce((n, v) => n + totalesVenta(v).falta, 0);
  return (
    <div data-ventas-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="flex max-w-[1180px] flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={titulo}>Ventas.</h1>
          <p className="mt-1 text-[15px] text-medio">{todas.length ? `${cuenta("aceptada")} en trabajo · ${cuenta("propuesta")} esperan respuesta${porCobrar ? ` · ${usd(porCobrar)} por cobrar` : ""}` : "Todo lo que Unmake vende, con sus pasos y su cobro."}</p>
        </div>
        <Link href="/estudio/ventas/nueva" data-nueva-venta-ir className={`${botonLleno} min-h-12 px-6 text-[14px]`}>Vender un servicio</Link>
      </div>
      <PestanasClientes actual="ventas" />
      {todas.length > 0 && (
        <nav aria-label="Ver" className="mt-5 flex max-w-[1180px] gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {(["", ...ORDEN] as const).map((e) => <Link key={e || "hoy"} href={e ? `/estudio/ventas?ver=${e}` : "/estudio/ventas"} aria-current={activo === e ? "page" : undefined} className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 px-4 text-[13.5px] ${activo === e ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_var(--color-borde)]"}`}>{e ? QUE[e] : "Lo activo"}{e && <span className="tabular-nums opacity-60">{cuenta(e)}</span>}</Link>)}
        </nav>
      )}
      {todas.length === 0 ? (
        <div className="mt-8 max-w-xl bg-white p-6 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <p className="text-[17px] font-medium">Todavía no hay ventas</p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-medio">Elige un cliente y los servicios de la oferta. Sale una propuesta con su enlace; cuando la acepta, el estudio arma los pasos de cada uno y su cobro.</p>
          <Link href="/estudio/ventas/nueva" className={`${botonLleno} mt-5`}>Vender el primero</Link>
        </div>
      ) : grupos.map((g) => (
        <section key={g.e} aria-label={QUE[g.e]} className="mt-6 max-w-[1180px]">
          {!activo && <h2 className="mb-2 text-[13px] text-suave">{QUE[g.e]} · {g.lista.length}</h2>}
          {g.lista.length ? <ul className="grid gap-2">{g.lista.map((v) => <Fila key={v.id} v={v} hoy={hoy} />)}</ul> : <p className="text-[14.5px] text-medio">Nada aquí: {NOMBRE_ESTADO_VENTA[g.e].toLowerCase()}.</p>}
        </section>
      ))}
      {!activo && todas.length > 0 && grupos.length === 0 && <p className="mt-6 text-[14.5px] text-medio">No hay nada activo. Mira «Entregadas» o vende algo nuevo.</p>}
    </div>
  );
}
