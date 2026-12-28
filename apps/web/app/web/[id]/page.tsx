// La web Unmake de un cliente, en vivo (sistema/138): la misma plantilla de la muestra que vio, con sus datos.
// Pública cuando Jay o Luna la ponen en vivo; antes, solo ellos la ven como borrador. Lleva lo que leen Google y la IA.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hoySegun, PLANES, contenidoSegunPlan } from "@anonymo/pipeline";
import { MuestraVariante } from "@/components/muestra/MuestraVariante";
import { quienEsta } from "@/lib/estudio";
import { baseUrl } from "@/lib/base";
import { datosNegocio, datosPreguntas, estadoWeb, preguntasFrecuentes, urlWeb, whatsappDe } from "@/lib/web-unmake";
import { EnVivo } from "./EnVivo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function cargar(id: string) {
  const e = await estadoWeb(id).catch(() => undefined);
  if (!e?.plantilla) return;
  // Un borrador solo lo ven Jay y Luna.
  if (!e.activa && !(await quienEsta().catch(() => undefined))) return;
  // El módulo de su negocio sale si su plan lo trae (sistema/242).
  return { ...e, plantilla: { ...e.plantilla, contenido: contenidoSegunPlan(e.plantilla.contenido, e.plan) } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const e = await cargar(id);
  if (!e?.plantilla) return { title: "No encontrado", robots: { index: false } };
  const c = e.plantilla.contenido;
  const titulo = `${c.nombre} · ${c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)} en ${c.ciudad}`;
  return {
    title: titulo,
    description: c.bajada,
    robots: e.activa ? { index: true, follow: true } : { index: false, follow: false },
    // Una sola dirección oficial (sistema/161): su dominio propio o su subdominio. La misma web también se abre en
    // unmake.studio/web/<id>; sin esto, Google la ve duplicada. Su ícono sale de icon.tsx, no el de Unmake.
    alternates: { canonical: urlWeb(e, id, await baseUrl()) },
    // La etiqueta de Search Console para su dominio propio, si Google la pide (sistema/161).
    ...(e.googleVerificacion ? { verification: { google: e.googleVerificacion } } : {}),
    openGraph: { title: titulo, description: c.bajada, siteName: c.nombre, type: "website" }, // su imagen sale de opengraph-image.tsx (sistema/172)
  };
}

export default async function WebEnVivo({ params }: Props) {
  const { id } = await params;
  const e = await cargar(id);
  if (!e?.plantilla) notFound();
  const { contenido: c, fotos, creditos } = e.plantilla;
  const url = urlWeb(e, id, await baseUrl());
  const preguntas = preguntasFrecuentes(c);
  return (
    <>
      {/* En su dirección propia (<id>.unmake.studio o su dominio) la ruta que ve el navegador es «/», así que el marco de
          Unmake no sabe que es la web de un cliente: aquí se esconde desde el primer pintado (sistema/156). Su web es suya. */}
      <style>{"[data-marco-unmake]{display:none!important}"}</style>
      {/* Lo que leen Google y la IA (sistema/137): los datos del negocio y sus preguntas frecuentes. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datosNegocio(c, url) }} />
      {preguntas.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datosPreguntas(preguntas) }} />}
      {/* El aviso que pone el cliente desde su panel (sistema/139): «Cerrado por feriado», «Promo de la semana». */}
      {e.plantilla.aviso && <p data-aviso-web className="relative z-[65] px-5 py-2.5 text-center text-[14px] font-medium" style={{ background: c.paleta.bloque, color: c.paleta.sobreBloque }}>{e.plantilla.aviso}</p>}
      {!e.activa && <p data-borrador className="sticky top-0 z-[70] bg-[#F0602A] px-4 py-2 text-center text-[13px] font-medium text-white">Borrador: solo lo ven Jay y Luna. Ponla en vivo desde el estudio.</p>}
      {/* «Hoy» se calcula cada vez: la web vive meses, no un día como la muestra. */}
      {/* Sus preguntas frecuentes van dentro de la plantilla, con su estilo (las mismas que leen Google y la IA). */}
      <MuestraVariante c={{ ...c, hoy: hoySegun(c.horario), preguntas }} fotos={fotos} creditos={creditos ?? []} portada enVivo />
      <EnVivo id={id} nombre={c.nombre} whatsapp={whatsappDe(c)} telefono={c.telefono} activa={e.activa} c={c}
        asistente={e.asistente.activo && PLANES[e.plan].asistente ? { preguntas: e.asistente.preguntas, whatsapp: e.asistente.whatsapp } : undefined} />
    </>
  );
}
