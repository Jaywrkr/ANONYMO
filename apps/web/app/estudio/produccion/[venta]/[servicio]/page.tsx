// La hoja de producción de una sesión o una grabación (sistema/237). Pensada para abrirla en el celular ese día:
// arriba cuándo, dónde y con quién; después las listas para ir marcando; al final, el enlace de entrega.
import Link from "next/link";
import { notFound } from "next/navigation";
import { enlaceWhatsapp, faltaProduccion, hoyEcuador, leerVentas, NOMBRE_DIA, NOMBRE_LISTA, nombreLista, produccionDe, servicioOferta, tieneProduccion, type IdServicioOferta } from "@anonymo/pipeline";
import { boton, botonLleno, campo, exigirEstudio, titulo } from "@/lib/estudio";
import { diaCorto } from "@/lib/ventas";
import { ListaMarcar } from "@/components/produccion/ListaMarcar";
import { Enviar } from "../../../nuevo/Enviar";
import { Proveedores } from "@/components/produccion/Proveedores";
import { GuionDia } from "@/components/produccion/GuionDia";
import { accionDatosProduccion, accionGuion, accionItemProduccion, accionProveedor } from "../../acciones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hoja de producción — Estudio", robots: { index: false } };
const tarjeta = "bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const etiqueta = "grid gap-1.5 text-[13px] text-medio";

export default async function Hoja({ params }: { params: Promise<{ venta: string; servicio: string }> }) {
  await exigirEstudio();
  const { venta, servicio } = await params;
  const s = servicio as IdServicioOferta;
  const v = (await leerVentas()).ventas[venta];
  if (!v || !tieneProduccion(s) || !v.lineas.some((x) => x.servicio === s)) notFound();
  const p = produccionDe(v, s);
  const hoy = hoyEcuador();
  const falta = faltaProduccion(p, s);
  const dia = NOMBRE_DIA[s] ?? "el día";
  const mapa = p.lugar ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.lugar)}` : "";
  const wa = enlaceWhatsapp(v.celular, "");
  const lista = (l: "tomas" | "cliente" | "equipo") => accionItemProduccion.bind(null, v.id, s, l);
  return (
    <div data-hoja-produccion={s} className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <Link href="/estudio/produccion" className="inline-flex min-h-10 items-center bg-white px-4 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]">← Producción</Link>
      <div className="mt-4 max-w-[1080px]">
        <p className="text-[12.5px] text-suave">{servicioOferta(s)?.nombre} · hoja de producción</p>
        <h1 className={`${titulo} mt-1`}>{v.cliente}</h1>
        <p data-estado-hoja className={`mt-2 text-[14.5px] ${falta.length ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{falta.length ? `Falta ${falta.join(", ")}.` : `Todo listo para ${dia}${p.fecha ? `: ${diaCorto(p.fecha, hoy)}${p.hora ? `, ${p.hora}` : ""}` : ""}.`}</p>
      </div>

      <div className="mt-5 grid max-w-[1080px] gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
        {/* Con día y lugar ya puestos, en el celular van primero las listas: es lo que se usa en la sesión. */}
        <div className={`grid gap-4 ${p.fecha && p.lugar ? "order-2 lg:order-none" : ""}`}>
          <form action={accionDatosProduccion} className={`${tarjeta} grid gap-3`} data-datos-produccion>
            <input type="hidden" name="venta" value={v.id} /><input type="hidden" name="servicio" value={s} />
            <h2 className="text-[17px] font-medium">Cuándo y dónde</h2>
            <div className="grid grid-cols-[1fr_120px] gap-2">
              <label className={etiqueta}>Día<input type="date" name="fecha" defaultValue={p.fecha ?? ""} className={campo} /></label>
              <label className={etiqueta}>Hora<input type="time" name="hora" defaultValue={p.hora ?? ""} className={campo} /></label>
            </div>
            <label className={etiqueta}>Lugar<input name="lugar" defaultValue={p.lugar ?? ""} placeholder="Dirección o nombre del local" className={campo} /></label>
            {s === "evento" && <div className="grid grid-cols-2 gap-2">
              <label className={etiqueta}>Invitados<input name="invitados" inputMode="numeric" defaultValue={p.invitados ?? ""} placeholder="80" className={campo} /></label>
              <label className={etiqueta}>Presupuesto para proveedores<input name="presupuesto" inputMode="decimal" defaultValue={p.presupuesto ?? ""} placeholder="USD" className={campo} /></label>
            </div>}
            <label className={etiqueta}>Con quién se coordina<input name="contacto" defaultValue={p.contacto ?? ""} placeholder="Nombre y celular" className={campo} /></label>
            <label className={etiqueta}>Notas<textarea name="notas" rows={3} defaultValue={p.notas ?? ""} placeholder="Estilo, referencias, lo que no puede faltar" className={`${campo} min-h-[88px] py-3`} /></label>
            <Enviar className={botonLleno} texto="Guardar" trabajando="Guardando…" />
            <p className="text-[12.5px] text-suave">Al cambiar el día se mueven solos el paso de ese día y los que vienen después.</p>
            {(mapa || wa) && <div className="flex flex-wrap gap-2 border-t border-borde pt-3">{mapa && <a href={mapa} target="_blank" rel="noreferrer" className={boton}>Cómo llegar ↗</a>}{wa && <a href={wa} target="_blank" rel="noreferrer" className={boton}>Escribirle al cliente ↗</a>}</div>}
          </form>
          <form action={accionDatosProduccion} className={`${tarjeta} grid gap-3`} data-entrega-produccion>
            <input type="hidden" name="venta" value={v.id} /><input type="hidden" name="servicio" value={s} />
            <h2 className="text-[17px] font-medium">{s === "evento" ? "Las fotos del evento" : "La entrega"}</h2>
            <label className={etiqueta}>Enlace a los archivos<input name="entrega" type="url" inputMode="url" defaultValue={p.entrega ?? ""} placeholder="https://drive.google.com/…" className={campo} /></label>
            <Enviar className={boton} texto="Guardar el enlace" trabajando="Guardando…" />
            <p className="text-[12.5px] text-suave">El cliente lo ve en su propuesta, debajo de lo que compró.</p>
          </form>
          <Link href={`/estudio/ventas/${v.id}`} className={boton}>Los pasos y el cobro de esta venta</Link>
        </div>
        <div className="grid gap-4">
          {s === "evento" ? (<>
            <Proveedores inicial={p.proveedores ?? []} presupuesto={p.presupuesto} guardar={accionProveedor.bind(null, v.id)} />
            <ListaMarcar nombre="equipo" titulo={nombreLista(s, "equipo")} ayuda="Lo que tiene que estar resuelto antes del día." inicial={p.equipo} guardar={lista("equipo")} agregar="Algo más por resolver" />
            <GuionDia inicial={p.guion ?? []} guardar={accionGuion.bind(null, v.id)} />
            <ListaMarcar nombre="cliente" titulo={nombreLista(s, "cliente")} ayuda="Sin esto no se puede cotizar ni armar el guion." inicial={p.cliente} guardar={lista("cliente")} agregar="Otra decisión del cliente" />
          </>) : (<>
            <ListaMarcar nombre="tomas" titulo={NOMBRE_LISTA.tomas} ayuda="Márcalas mientras las vas haciendo." inicial={p.tomas} guardar={lista("tomas")} agregar="Otra toma" />
            <ListaMarcar nombre="cliente" titulo={NOMBRE_LISTA.cliente} ayuda="Confírmalo con el cliente antes del día." inicial={p.cliente} guardar={lista("cliente")} agregar="Otra cosa que debe tener lista" />
            <ListaMarcar nombre="equipo" titulo={NOMBRE_LISTA.equipo} inicial={p.equipo} guardar={lista("equipo")} agregar="Algo más que llevar" />
          </>)}
        </div>
      </div>
    </div>
  );
}
