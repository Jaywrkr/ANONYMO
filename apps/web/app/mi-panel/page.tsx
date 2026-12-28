// «Perdí el enlace de mi panel» (sistema/248): una página sin enlazar desde la web pública. La dirección la dan Jay o Luna,
// o el mensaje que recibe el negocio cuando su web sale en línea.
import { notFound } from "next/navigation";
import { portalActivo } from "@/lib/estudio";
import { PedirEnlace } from "@/components/portal/PedirEnlace";

export const dynamic = "force-dynamic";
export const metadata = { title: "El enlace de tu panel — Unmake", robots: { index: false, follow: false } };

export default function MiPanel() {
  if (!portalActivo()) notFound();
  return (
    <main className="grid min-h-dvh place-items-center bg-[#fbfaf7] px-5 py-12 text-tinta">
      <div className="w-full max-w-[440px]">
        <p className="text-[13px] text-medio">Unmake</p>
        <h1 className="mt-2 text-[30px] font-medium leading-[1.05] tracking-[-0.02em]">¿Perdiste el enlace de tu panel?</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-medio">Pon el WhatsApp de tu negocio, el mismo que sale en tu web. Te lo mandamos a ese número.</p>
        <PedirEnlace />
      </div>
    </main>
  );
}
