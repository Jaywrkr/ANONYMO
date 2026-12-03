// La página para pagar (sistema/167): solo eso, sin la propuesta completa. Cuánto, a qué cuenta y el botón del comprobante.
// Llega en el mensaje de cobro por WhatsApp. Pública (por el enlace), no se indexa.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarPorMuestra, cuentaWeb, datosTransferencia, idMuestraValido, leerProspectos, nombreDe } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { Pagar } from "../../p/[id]/Pagar";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

async function cargar(id: string) {
  if (!portalActivo() || !idMuestraValido(id)) return undefined;
  const l = await leerProspectos();
  const p = buscarPorMuestra(l.prospectos, id);
  if (!p || p.estado === "descartado") return undefined;
  return { nombre: nombreDe(p), cuenta: cuentaWeb(p), comprobante: p.comprobante?.cuando, pagado: !!p.pago };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await cargar((await params).id).catch(() => undefined);
  const title = d ? `Pago de la web de ${d.nombre}` : "Pago";
  return { title, description: "Por transferencia. Subes el comprobante y listo.", robots: { index: false, follow: false }, openGraph: { title, description: "Por transferencia. Subes el comprobante y listo.", siteName: "Unmake" } };
}

export default async function PaginaPagar({ params }: Props) {
  const { id } = await params;
  const d = await cargar(id);
  if (!d) notFound();
  const mono = "font-mono text-[12px] tracking-[.02em] text-[#A39A92]";
  const falta = d.cuenta.faltaAnticipo || d.cuenta.anticipo;
  return (
    <div className="min-h-screen bg-[#0E0C0C] pb-24 text-[#F4EFE9]" style={{ fontFamily: "var(--font-sans)" }}>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 pt-7 md:px-10">
        <span className="text-[22px] lowercase leading-none" style={{ fontFamily: "'Unmake Line', var(--font-mono)" }}>unmake.</span>
        <a href={`/p/${id}`} className={`${mono} inline-flex min-h-11 items-center text-[#F4EFE9]`}>Ver la propuesta completa</a>
      </header>
      <main className="mx-auto max-w-3xl px-6 md:px-10">
        <p className={`${mono} mt-16`}>Primer pago, por transferencia</p>
        <h1 className="mt-3 text-[32px] font-medium leading-[1.1] md:text-[44px]">La web de {d.nombre}</h1>
        {d.cuenta.pagadoAnticipo > 0 && !d.pagado && <p className="mt-4 text-[15px] text-[#F4EFE9]/70">Ya recibimos USD {d.cuenta.pagadoAnticipo.toFixed(2).replace(".", ",")}. Falta lo de abajo para empezar.</p>}
        <div className="mt-10"><Pagar id={id} anticipo={Math.round(d.cuenta.precio / 2)} conIva={falta} datos={datosTransferencia()} enviado={d.comprobante} pagado={d.pagado} solo /></div>
      </main>
    </div>
  );
}
