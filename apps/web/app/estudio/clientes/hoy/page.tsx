// Hoy (sistema/144): lo que te toca con los clientes, en cuatro pasos y de a uno. Es la entrada de Clientes.
// Debajo, «Cuidar» (sistema/152): los clientes con su web en vivo y lo que les toca hoy.
import Link from "next/link";
import { leerProspectos, TANDA_DIARIA } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { listaVacia, vistaLista, type VistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { clavePublicaAvisos } from "@/lib/avisos-celular";
import { estadoWeb, notaDeCalidad, urlWeb } from "@/lib/web-unmake";
import { EncabezadoClientes } from "@/components/estudio/clientes/Encabezado";
import { PestanasClientes } from "@/components/estudio/clientes/PestanasClientes";
import { Hoy } from "@/components/estudio/clientes/Hoy";
import { Cuidar } from "@/components/estudio/clientes/Cuidar";
import { cuidadoYCobros } from "@/lib/cuidar";
import { colas, pasoInicial, type Paso, type WebDe } from "@/lib/hoy";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hoy — Clientes", robots: { index: false } };

const PASOS: Paso[] = ["revisar", "enviar", "cobrar", "publicar"];

export default async function Pagina({ searchParams }: { searchParams: Promise<{ paso?: string }> }) {
  const yo = await exigirEstudio();
  const base = await baseUrl();
  let lista: VistaLista = listaVacia();
  let falla = "";
  try { lista = vistaLista(await leerProspectos(), base, yo); } catch (e) { falla = (e as Error).message; }
  // El estado de las webs ya pagadas: si ya está en vivo, sale de «Publicar».
  const webs: Record<string, WebDe> = {};
  await Promise.all(lista.prospectos.filter((p) => p.pago && p.proyectoId).map(async (p) => {
    const id = p.proyectoId!;
    const e = await estadoWeb(id).catch(() => undefined);
    webs[id] = { activa: !!e?.activa, url: e ? urlWeb(e, id, base) : `${base}/web/${id}`, editar: `/estudio/${id}/web`, vista: `/web/${id}`, ...(e?.plantilla && !e.activa ? { calidad: notaDeCalidad(e.plantilla) } : {}) };
  }));
  const nombres = Object.fromEntries(lista.plantillas);
  // Cuidar (sistema/152): los que ya tienen su web en vivo y lo que les toca hoy. Desde sistema/154 es el quinto paso.
  // Desde sistema/159 también las mensualidades: quién tiene que pagar y cuánto entra al mes.
  const { clientes: cuidar, cobros } = await cuidadoYCobros(lista.prospectos).catch(() => ({ clientes: [], cobros: undefined }));
  const cuidados = cuidar.reduce((n, c) => n + c.tareas.length, 0);
  const pedido = (await searchParams).paso;
  const c = colas(lista.prospectos, TANDA_DIARIA, webs);
  // Sin nada de vender pendiente, abre en Cuidar si hay algo ahí.
  const nadaQueVender = !c.cobrar.length && !c.publicar.length && !c.revisar.length && !c.enviar.length;
  const paso: Paso | "cuidar" = pedido === "cuidar" ? "cuidar" : PASOS.includes(pedido as Paso) ? (pedido as Paso) : nadaQueVender && cuidados ? "cuidar" : pasoInicial(c);
  return (
    <div className="px-4 pb-40 pt-6 md:px-10 md:pt-7">
      <EncabezadoClientes donde="Clientes · lo que te toca, en orden" titulo="Hoy.">
        {/* Para recorrer todo como cliente (sistema/146): el paso a paso con un negocio de prueba. Secundario: un enlace. */}
        <Link href="/estudio/clientes/guia" data-probar-guia className="inline-flex min-h-11 items-center text-[13px] text-medio underline underline-offset-4 hover:text-tinta">Probar con un negocio de prueba</Link>
      </EncabezadoClientes>
      <PestanasClientes actual="hoy" nuevos={lista.prospectos.length} />
      {falla && <p role="alert" className="mt-4 bg-[#fde8e4] p-4 text-[14px] text-[#8a1c0c]">No se pudo leer la lista: {falla}</p>}
      <div className="mt-6"><Hoy key={paso} inicial={lista.prospectos} tope={TANDA_DIARIA} webs={webs} paso={paso} clavePublica={clavePublicaAvisos()} nombres={nombres} cuidados={cuidados}><Cuidar inicial={cuidar} cobros={cobros} /></Hoy></div>
    </div>
  );
}
