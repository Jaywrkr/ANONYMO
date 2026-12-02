"use client";

// Lo que va debajo del editor en «Mi web» (sistema/139 → 148): pedir reseñas en Google y su asistente.
// Los textos, fotos, precios, horario y aviso ahora se cambian en el editor con su web en vivo (EditorWeb, nivel cliente).
import { useState, type ReactNode } from "react";
import type { WebPlantilla } from "@anonymo/pipeline";
import { PanelAsistente } from "./EditorMiWeb";
import type { PreguntaAsistente } from "@anonymo/pipeline/src/miweb-html.ts";

type Asist = { activo: boolean; preguntas: PreguntaAsistente[]; whatsapp?: string };

type Estado = { trabajando: string; aviso: { ok: boolean; texto: string } | null };

const boton = "inline-flex min-h-12 items-center justify-center rounded-full px-5 text-[15px] font-medium disabled:opacity-50";

// Desde sistema/155 cada parte vive en su propia vista del panel (`solo`): reseñas o asistente.
export function ExtrasPlantilla({ id, t, inicial, asistente, sinRespuesta = [], resena, solo, pro = false }: { pro?: boolean; id: string; t: string; inicial: WebPlantilla; asistente?: Asist; sinRespuesta?: { q: string; dia: string; ia?: boolean }[]; resena?: { url: string; qr: string }; solo?: "resenas" | "asistente" }) {
  const [e, setE] = useState<Estado>({ trabajando: "", aviso: null });
  const c = inicial.contenido;

  async function enviar(cuerpo: Record<string, unknown>, haciendo: string, hecho?: string): Promise<boolean> {
    if (e.trabajando) return false;
    setE({ trabajando: haciendo, aviso: null });
    try {
      const r = await fetch(`/portal/${id}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, ...cuerpo }) });
      const j = (await r.json().catch(() => ({}))) as { plantilla?: WebPlantilla; puedeDeshacer?: boolean; ultimo?: string; error?: string };
      if (!r.ok || !j.plantilla) throw new Error(j.error ?? "No se pudo guardar. Vuelve a intentarlo.");
      setE({ trabajando: "", aviso: { ok: true, texto: hecho ?? (cuerpo.accion === "deshacer" ? "Listo: volvió como estaba." : `Listo: ya está en tu web. ${j.ultimo ?? ""}.`) } });
      return true;
    } catch (x) {
      setE({ trabajando: "", aviso: { ok: false, texto: (x as Error).message } });
      return false;
    }
  }
  const ocupado = !!e.trabajando;

  return (
    <div className="grid gap-4" aria-busy={ocupado} data-extras-plantilla>
      {/* El resultado, siempre a la vista. */}
      <div className="sticky top-2 z-20 grid gap-2">
        {e.trabajando && <p role="status" className="rounded-2xl bg-[#1a1816] px-4 py-3 text-[14px] text-white">{e.trabajando}…</p>}
        {e.aviso && !e.trabajando && (
          <p role="status" className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl px-4 py-3 text-[14px] ${e.aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>
            {e.aviso.texto}
          </p>
        )}
      </div>

      {/* Más reseñas en Google (sistema/141): es lo que más pesa para Google y para la IA al recomendar. */}
      {resena && solo !== "asistente" && (
        <Parte abierta={solo === "resenas"} titulo="Pide reseñas en Google" ayuda="Las reseñas son lo que más pesa para que Google y la IA te recomienden. Manda este enlace a tus clientes contentos o imprime el código y ponlo en el mostrador.">
          <div data-resenas className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
            <div className="w-[180px] overflow-hidden rounded-2xl bg-white p-2 shadow-[0_0_0_1px_rgba(26,24,22,.08)]" aria-label="Código QR para dejar una reseña" role="img" dangerouslySetInnerHTML={{ __html: resena.qr }} />
            <div className="grid max-w-sm gap-2">
              <p className="text-[14px] text-medio">Imprime el código y ponlo en el mostrador, o manda el enlace a quien ya te compró.</p>
              <a href={`https://wa.me/?text=${encodeURIComponent(`¡Gracias por venir! Si te gustó, nos ayudas mucho dejándonos una reseña en Google: ${resena.url}`)}`} target="_blank" rel="noopener" className={`${boton} bg-[#25d366] text-black`}>Mandarlo por WhatsApp</a>
              <a href={resena.url} target="_blank" rel="noopener" className={`${boton} bg-[#f6f3ee]`}>Ver el enlace</a>
            </div>
          </div>
        </Parte>
      )}

      {/* El asistente de su web (sistema/140): responde con sus datos y sus respuestas; lo que no sabe lo manda a su WhatsApp. */}
      {asistente && solo !== "resenas" && <PanelAsistente id={id} t={t} inicial={{ ...asistente, whatsapp: asistente.whatsapp ?? c.telefono }} conIA={false} trabajo={e.trabajando} enviar={enviar} sinRespuesta={sinRespuesta} usoIA={0} topeIA={0} conDatos proponer={{ pro }} />}

    </div>
  );
}

function Parte({ titulo, ayuda, children, abierta = false }: { titulo: string; ayuda: string; children: ReactNode; abierta?: boolean }) {
  // En su propia vista el título y la ayuda ya están arriba: solo el contenido.
  if (abierta) return <section aria-label={titulo} data-parte={titulo} className="rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">{children}</section>;
  return (
    <details open={abierta} className="group rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]" data-parte={titulo}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 [&::-webkit-details-marker]:hidden">
        <span className="text-[17px] font-medium">{titulo}</span>
        <span aria-hidden className="text-[22px] leading-none text-medio transition group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-4 px-5 pb-5">
        <p className="-mt-1 text-[14px] text-medio">{ayuda}</p>
        {children}
      </div>
    </details>
  );
}
