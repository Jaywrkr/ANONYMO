// Vender un servicio (sistema/234): para quién, qué servicios de la oferta y a qué precio. Sale una propuesta con su
// enlace para el cliente; cuando la acepta, se arman sus pasos y su cobro.
import Link from "next/link";
import { SERVICIOS_OFERTA, saberDe } from "@anonymo/pipeline";
import { botonLleno, botonSuave, campo, exigirEstudio, titulo } from "@/lib/estudio";
import { ElegirCliente, type OpcionCliente } from "@/components/estudio/ElegirCliente";
import { clientesCaja, proyectoDe } from "@/lib/caja-ejecutar";
import { ElegirServicios } from "@/components/ventas/ElegirServicios";
import { Enviar } from "../../nuevo/Enviar";
import { accionCrearVenta } from "../acciones";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vender un servicio — Estudio", robots: { index: false } };

export default async function NuevaVenta({ searchParams }: { searchParams: Promise<{ error?: string; cliente?: string; ficha?: string; servicio?: string }> }) {
  await exigirEstudio();
  const { error, cliente, ficha, servicio } = await searchParams;
  const clientes: OpcionCliente[] = (await clientesCaja().catch(() => []))
    .map((f) => ({ id: f.id, nombre: f.nombre, alias: f.guardada?.alias, prospecto: f.prospecto?.id, sabe: Object.keys(saberDe(f)), detalle: f.prospecto && !f.proyectos.length ? "Cliente nuevo de Imán" : proyectoDe(f) ? "Con proyecto" : "Con ficha" }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  return (
    <div data-nueva-venta className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <div className="mx-auto max-w-[820px]">
        <Link href="/estudio/ventas" className="inline-flex min-h-10 items-center bg-white px-4 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]">← Ventas</Link>
        <h1 className={`${titulo} mt-4`}>Vender un servicio.</h1>
        <p className="mt-2 max-w-xl text-[15px] text-medio">Sale una propuesta con su enlace. Cuando el cliente la acepta, el estudio arma los pasos y el cobro.</p>
        <form action={accionCrearVenta} className="mt-7 grid gap-7">
          <ElegirCliente clientes={clientes} inicial={{ ficha, cliente }} />
          <ElegirServicios inicial={servicio ? [servicio] : []} servicios={SERVICIOS_OFERTA.map((s) => ({ id: s.id, nombre: s.nombre, para: s.para, precio: s.precio, cobro: s.cobro, dias: s.dias, lleva: s.responsable === "jay" ? "Jay" : "Luna" }))} />
          <div className="grid gap-5 md:grid-cols-[1fr_220px]">
            <label className="block"><span className="text-[13px] font-medium">Lo que acordaron <span className="font-normal text-suave">· opcional, sale en la propuesta</span></span><textarea name="nota" rows={3} placeholder="Ej.: la sesión de fotos se hace un sábado; la marca incluye el rótulo." className={`${campo} mt-2`} /></label>
            <label className="block"><span className="text-[13px] font-medium">Su WhatsApp <span className="font-normal text-suave">· opcional</span></span><input name="celular" inputMode="tel" placeholder="099 123 4567" className={`${campo} mt-2`} /></label>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-borde pt-6">
            <Enviar className={`${botonLleno} min-h-12 px-7 text-[14px]`} texto="Armar la propuesta →" trabajando="Armando la propuesta…" />
            <Link href="/estudio/ventas" className={botonSuave}>Cancelar</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
