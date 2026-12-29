// Producción (sistema/237): las sesiones y grabaciones de las ventas en trabajo, por día. Lo primero que mira Luna.
import Link from "next/link";
import { agendaProduccion, hoyEcuador, leerVentas } from "@anonymo/pipeline";
import { botonLleno, exigirEstudio, titulo } from "@/lib/estudio";
import { diaCorto } from "@/lib/ventas";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const metadata = { title: "Producción — Estudio", robots: { index: false } };

export default async function Produccion() {
  await exigirEstudio();
  const hoy = hoyEcuador();
  const filas = agendaProduccion(await leerVentas(), hoy);
  const sinFecha = filas.filter((f) => !f.fecha), conFecha = filas.filter((f) => f.fecha);
  const grupos: [string, string, typeof filas][] = [["sin-fecha", "Falta ponerles fecha", sinFecha], ["vienen", "Lo que viene", conFecha.filter((f) => !f.pasada)], ["hechas", "Ya pasaron: falta editar o entregar", conFecha.filter((f) => f.pasada && !f.entregada)], ["entregadas", "Con entrega lista", conFecha.filter((f) => f.pasada && f.entregada)]];
  return (
    <>
      <Seccion de="proyectos" actual="produccion" />
    <div data-produccion-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="max-w-[980px]">
        <h1 className={titulo}>Producción.</h1>
        <p className="mt-1 text-[15px] text-medio">{filas.length ? `${conFecha.filter((f) => !f.pasada).length} con fecha por venir${sinFecha.length ? ` · ${sinFecha.length} sin fecha` : ""}.` : "Las sesiones de fotos, los videos y los eventos vendidos aparecen aquí, con su hoja."}</p>
        {filas.length === 0 && (
          <div className="mt-8 max-w-xl bg-white p-6 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
            <p className="text-[17px] font-medium">No hay nada por producir</p>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-medio">Cuando un cliente acepta una sesión de fotos, un video o un evento, aquí sale su hoja: fecha, lugar, listas y entrega.</p>
            <Link href="/estudio/ventas/nueva?servicio=fotos" className={`${botonLleno} mt-5`}>Vender una sesión</Link>
          </div>
        )}
        {grupos.filter(([, , l]) => l.length).map(([id, nombre, lista]) => (
          <section key={id} data-grupo-produccion={id} className="mt-6">
            <h2 className={`mb-2 text-[13px] ${id === "sin-fecha" ? "text-[#a33a0b]" : "text-suave"}`}>{nombre} · {lista.length}</h2>
            <ul className="grid gap-2">
              {lista.map((f) => (
                <li key={f.venta + f.servicio}>
                  <Link href={`/estudio/produccion/${f.venta}/${f.servicio}`} data-fila-produccion={f.servicio} className="grid gap-x-5 gap-y-1.5 bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)] md:grid-cols-[130px_minmax(0,1fr)_minmax(0,1fr)] md:items-center md:p-5">
                    <span className="tabular-nums"><span className="block text-[16px] font-medium">{f.fecha ? diaCorto(f.fecha, hoy) : "Sin fecha"}</span><span className="block text-[13px] text-medio">{f.hora ?? (f.fecha ? "sin hora" : "")}</span></span>
                    <span className="min-w-0"><span className="block truncate text-[16.5px] font-medium">{f.cliente}</span><span className="block truncate text-[13px] text-medio">{f.nombre}{f.lugar ? ` · ${f.lugar}` : ""}</span></span>
                    <span className="min-w-0 text-[13.5px]">
                      {f.falta.length ? <span className="text-[#a33a0b]">Falta {f.falta.join(", ")}</span> : <span className="text-[#17714a]">Todo listo</span>}
                      {f.tomas > 0 && <span className="mt-1 flex items-center gap-2 text-[12px] text-medio"><span aria-hidden className="h-1.5 flex-1 bg-[#efeae2]"><span className="block h-full bg-tinta" style={{ width: `${f.tomas ? (f.tomasHechas / f.tomas) * 100 : 0}%` }} /></span><span className="tabular-nums">{f.tomasHechas} de {f.tomas} tomas</span></span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
    </>
  );
}
