// Atlas en la web pública (web/197): qué reglas sigue y la prueba con 40 conversaciones.
import { TOPE_ATLAS_MES, WHATSAPP_UNMAKE } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { ProbarAtlasWeb } from "@/components/estudio/ProbarAtlasWeb";

export const dynamic = "force-dynamic";
export const metadata = { title: "Atlas de la web — Estudio", robots: { index: false } };

const REGLAS = ["Dice que es el asistente de Unmake; nunca que es una persona.", "No da precios ni rangos: lleva al WhatsApp.", "No nombra a nadie del equipo y no dice la ciudad: solo Ecuador.", "Ofrece la muestra gratis de la web y pide el negocio y la ciudad.", "Cierra con un botón a WhatsApp con el mensaje armado."];

export default async function AtlasWeb() {
  await exigirEstudio();
  const n = WHATSAPP_UNMAKE.replace(/^593/, "0");
  return (
    <div className="px-5 pb-20 pt-7 md:px-10">
      <h1 className={titulo}>Atlas de la web</h1>
      <p className="mt-2 max-w-2xl text-[14px] text-medio">El chat de unmake.studio. Usa IA rápida (hasta {TOPE_ATLAS_MES} respuestas al mes); si no hay IA o se sale de una regla, contesta con respuestas fijas. Cierra en el WhatsApp {n.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}.</p>
      <ul className="mt-4 max-w-2xl space-y-1 text-[14px]">{REGLAS.map((r) => <li key={r} className="flex gap-2"><span className="text-[#1f7a4d]">✓</span>{r}</li>)}</ul>
      <ProbarAtlasWeb />
    </div>
  );
}
