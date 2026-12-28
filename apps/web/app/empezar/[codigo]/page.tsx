// «Empieza tu web» (sistema/248): un negocio arma su web sin que nadie le mande una muestra. La dirección lleva un código
// que solo tienen Jay y Luna: la comparten donde quieran (un mensaje, su bio) y la apagan desde el estudio. No está
// enlazada desde la web pública ni la ven los buscadores.
import { notFound } from "next/navigation";
import { leerProspectos, PLANES, ORDEN_PLANES, SECTORES, planesDeRubro, negocioDe } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { EmpezarSolo } from "@/components/portal/EmpezarSolo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Empieza tu web — Unmake", robots: { index: false, follow: false } };

export default async function Empezar({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  if (!portalActivo() || !/^[A-Za-z0-9_-]{10,40}$/.test(codigo)) notFound();
  const e = (await leerProspectos()).empezar;
  if (!e?.activo || e.codigo !== codigo) notFound();
  const desde = Math.min(...ORDEN_PLANES.filter((p) => PLANES[p].disponible !== false).map((p) => PLANES[p].precio));
  return (
    <main className="min-h-dvh bg-[#fbfaf7] px-5 py-10 text-tinta md:py-16">
      <div className="mx-auto w-full max-w-[520px]">
        <p className="text-[13px] text-medio">Unmake</p>
        <h1 className="mt-2 text-[34px] font-medium leading-[1.02] tracking-[-0.02em] md:text-[42px]">Arma la web de tu negocio hoy.</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-medio">Cuéntanos tres cosas y te mostramos tu web ya armada, con un diseño hecho para tu rubro. La completas tú, paso a paso, desde el celular. Empezar no cuesta nada: pagas cuando decides publicarla, desde USD {desde} al mes más IVA.</p>
        <EmpezarSolo codigo={codigo} sectores={SECTORES.map((s) => ({ rubro: s.rubro, nombre: s.nombre, negocio: negocioDe(s.rubro), planes: planesDeRubro(s.rubro).filter((p) => p.disponible).map((p) => ({ id: p.id, nombre: p.nombre, paraTi: p.paraTi, precio: p.precio })) }))} />
      </div>
    </main>
  );
}
