"use client";

// La ayuda del panel del cliente (sistema/244). Un botón «Ayuda» siempre a la mano: escribe qué quiere hacer y le sale
// la respuesta en dos o tres pasos, con «Llévame ahí» que abre la parte exacta. Los temas se buscan aquí mismo, sin
// esperar; lo que no calza con ninguno se pregunta al servidor (responde con IA si hay) y, si tampoco, se le ofrece
// escribirnos por WhatsApp con el mensaje listo. En el celular es una hoja desde abajo; en la computadora, un panel a la derecha.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AYUDA_SEGURA, buscarAyuda, temasDe, type PideAyuda, type TemaAyuda } from "@anonymo/pipeline/src/ayuda-panel.ts";

interface Respuesta { respuesta?: string; tema?: string; sin?: boolean; wa?: string; ia?: boolean; error?: string }

/** Lo que más se pide, primero: con la web en línea y mientras la arma. */
const PRIMEROS = { enlinea: ["horario", "servicios", "fotos", "aviso", "plan", "pago"], guia: ["publicar", "fotos", "color", "plan", "hagan", "enlace"] };
const lleno = "inline-flex min-h-12 items-center justify-center rounded-full bg-tinta px-5 text-[15px] font-medium text-white transition disabled:opacity-50";
const borde = "inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-[15px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.2)] transition hover:shadow-[inset_0_0_0_1px_#1a1816] disabled:opacity-50";

export function Ayuda({ id, t, trae, viene, guia = false, alPaso, className, children }: {
  id: string; t: string;
  /** Lo que trae su plan, y el nombre del plan desde el que viene cada cosa. */
  trae: Record<PideAyuda, boolean>; viene: Record<PideAyuda, string>;
  /** Todavía arma su web con la guía: `alPaso` lo lleva al paso que toca. */
  guia?: boolean; alPaso?: (paso: string) => void;
  /** Cómo se ve el botón que la abre. */
  className: string; children?: React.ReactNode;
}) {
  const [abierta, setAbierta] = useState(false);
  const [q, setQ] = useState("");
  const [tema, setTema] = useState<TemaAyuda | null>(null);
  const [resp, setResp] = useState<Respuesta | null>(null);
  const [ocupado, setOcupado] = useState("");
  const boton = useRef<HTMLButtonElement>(null);
  const entrada = useRef<HTMLInputElement>(null);

  const temas = useMemo(() => temasDe(guia), [guia]);
  const primeros = useMemo(() => PRIMEROS[guia ? "guia" : "enlinea"].map((x) => temas.find((y) => y.id === x)).filter((x): x is TemaAyuda => !!x), [temas, guia]);
  const hallados = useMemo(() => buscarAyuda(q, guia), [q, guia]);
  const escribio = q.trim().length >= 3;
  const lista = escribio ? hallados.slice(0, 5).map((x) => x.tema) : primeros;
  // Si lo que escribió no calza claro con ningún tema, se le ofrece preguntarlo.
  const flojo = escribio && (hallados[0]?.puntos ?? 0) < AYUDA_SEGURA;

  const cerrar = () => { setAbierta(false); boton.current?.focus({ preventScroll: true }); };
  const limpiar = () => { setTema(null); setResp(null); };
  useEffect(() => {
    if (!abierta) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", tecla);
    // En la computadora se escribe de una; en el celular no se abre el teclado solo (taparía los temas).
    if (matchMedia("(min-width: 768px)").matches) entrada.current?.focus();
    return () => { removeEventListener("keydown", tecla); document.documentElement.style.overflow = antes; };
  }, [abierta]);

  const pedir = async (cuerpo: Record<string, unknown>): Promise<Respuesta> => {
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/ayuda`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, ...cuerpo }) });
      const j = (await r.json().catch(() => ({}))) as Respuesta;
      return r.ok ? j : { error: j.error ?? "No se pudo. Vuelve a intentarlo." };
    } catch { return { error: "No se pudo. Revisa tu conexión." }; }
  };

  async function preguntar() {
    if (ocupado || !escribio) return;
    // Con un tema claro no hace falta ir al servidor.
    if (!flojo && hallados[0]) { setTema(hallados[0].tema); setResp(null); return; }
    setOcupado("preguntar"); setResp(null);
    const r = await pedir({ q });
    setOcupado("");
    setResp(r);
    setTema(r.tema ? temas.find((x) => x.id === r.tema) ?? null : null);
  }

  async function escribirnos(texto?: string) {
    if (ocupado) return;
    if (resp?.wa && !texto) { window.location.href = resp.wa; return; }
    setOcupado("wa");
    const r = await pedir({ contacto: true, q: texto ?? q });
    setOcupado("");
    if (r.wa) window.location.href = r.wa;
    else setResp({ error: r.error ?? "Respóndenos al WhatsApp en el que te llegó tu enlace." });
  }

  const href = (v: string, abrir?: string[]) => `/portal/${id}/mi-web?t=${encodeURIComponent(t)}${v === "inicio" ? "" : `&ver=${v}`}${abrir?.length ? `&abrir=${abrir.join(",")}` : ""}`;
  /** El botón que lo lleva: al paso de su guía, a la vista de su panel o, si su plan no lo trae, a los planes. */
  const llevar = (x: TemaAyuda) => {
    if (x.pide && !trae[x.pide]) {
      return guia && alPaso
        ? <button type="button" onClick={() => { alPaso("plan"); cerrar(); }} data-ir-ayuda="plan" className={lleno}>Ver los planes</button>
        : <a href={href("plan")} data-ir-ayuda="plan" className={lleno}>Ver los planes</a>;
    }
    if (x.nosotros) return <button type="button" disabled={!!ocupado} onClick={() => void escribirnos(x.titulo)} data-escribirnos className={lleno}>{ocupado === "wa" ? "Abriendo WhatsApp…" : "Escribirnos por WhatsApp"}</button>;
    if (!x.ir) return null;
    if (guia && alPaso && x.ir.paso) return <button type="button" onClick={() => { alPaso(x.ir!.paso!); cerrar(); }} data-ir-ayuda={x.ir.paso} className={lleno}>{x.ir.texto}</button>;
    // Mientras arma su web no tiene Inicio, Asistente ni Reseñas: solo el editor.
    if (guia && x.ir.vista !== "editar" && x.ir.vista !== "pedir") return null;
    return <a href={href(x.ir.vista, x.ir.abrir)} data-ir-ayuda={x.ir.vista} className={lleno}>{x.ir.texto}</a>;
  };

  return (
    <>
      <button ref={boton} type="button" onClick={() => { setAbierta(true); limpiar(); }} aria-haspopup="dialog" data-abrir-ayuda className={className}>
        {children ?? "Ayuda"}
      </button>
      {/* Va colgada del cuerpo de la página: dentro del menú (que es fijo) quedaba por debajo del editor. */}
      {abierta && createPortal(
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/35 md:items-stretch md:justify-end" onClick={cerrar}>
          <section role="dialog" aria-modal="true" aria-label="Ayuda" data-ayuda onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-[#fbfaf7] text-tinta shadow-[0_-12px_50px_rgba(0,0,0,.25)] motion-safe:animate-[ayuda_.24s_cubic-bezier(.2,.8,.2,1)] md:max-h-none md:w-[420px] md:rounded-none">
            <style>{`@keyframes ayuda { from { transform: translateY(28px); opacity: .5; } }`}</style>
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
              <h2 className="text-[20px] font-medium leading-tight">¿Qué quieres hacer?</h2>
              <button type="button" onClick={cerrar} aria-label="Cerrar la ayuda" className="grid h-11 w-11 place-items-center rounded-full text-[22px] leading-none text-medio hover:bg-white">×</button>
            </div>
            <form className="flex gap-2 px-5 pb-3" onSubmit={(e) => { e.preventDefault(); void preguntar(); }}>
              <input ref={entrada} value={q} onChange={(e) => { setQ(e.target.value); limpiar(); }} maxLength={160} enterKeyHint="search" placeholder="Por ejemplo: cambiar mi horario" aria-label="Qué quieres hacer" data-buscar-ayuda
                className="min-h-12 min-w-0 flex-1 rounded-full bg-white px-4 text-[16px] outline-none shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)] focus:shadow-[inset_0_0_0_2px_#1a1816]" />
            </form>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {tema ? (
                /* Un tema: la respuesta en pasos y el botón que lo lleva. Reemplaza a la lista. */
                <article data-tema-ayuda={tema.id} className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.07)]">
                  <h3 className="text-[18px] font-medium leading-tight">{tema.titulo}</h3>
                  {tema.pide && !trae[tema.pide] ? (
                    <p data-viene-con className="mt-3 text-[15px] leading-relaxed text-medio">Eso viene desde el plan <b className="font-medium text-tinta">{viene[tema.pide]}</b>. Lo cambias tú mismo, cuando quieras.</p>
                  ) : (<>
                    {resp?.respuesta && <p data-respuesta-ayuda className="mt-3 text-[15px] leading-relaxed">{resp.respuesta}</p>}
                    <ol className="mt-3 grid gap-2.5">
                      {tema.pasos.map((p, k) => (
                        <li key={k} className="grid grid-cols-[26px_minmax(0,1fr)] gap-2.5 text-[15px] leading-snug">
                          <span aria-hidden className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#f1ede6] text-[12.5px] font-medium tabular-nums">{k + 1}</span>
                          <span className="pt-[3px]">{p}</span>
                        </li>
                      ))}
                    </ol>
                  </>)}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {llevar(tema)}
                    <button type="button" onClick={limpiar} data-otra-cosa className={borde}>Otra cosa</button>
                  </div>
                </article>
              ) : resp ? (
                /* No hubo tema: lo que respondió la ayuda, o que no lo sabe. */
                <article data-sin-tema className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.07)]">
                  {resp.error ? <p role="alert" className="text-[15px] text-[#8a1c0c]">{resp.error}</p>
                    : resp.respuesta ? <p data-respuesta-ayuda className="text-[15px] leading-relaxed">{resp.respuesta}</p>
                    : <p className="text-[15px] leading-relaxed">Eso no lo tengo a la mano. Escríbenos y te lo resolvemos.</p>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" disabled={!!ocupado} onClick={() => void escribirnos()} data-escribirnos className={lleno}>{ocupado === "wa" ? "Abriendo WhatsApp…" : "Escribirnos por WhatsApp"}</button>
                    <button type="button" onClick={limpiar} data-otra-cosa className={borde}>Otra cosa</button>
                  </div>
                </article>
              ) : (<>
                {!escribio && <p className="mb-2 text-[13px] text-suave">Lo que más se pide</p>}
                <ul className="grid gap-1.5" data-temas-ayuda>
                  {lista.map((x) => (
                    <li key={x.id}>
                      <button type="button" onClick={() => { setTema(x); setResp(null); }} data-tema={x.id}
                        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-white px-4 text-left text-[15px] shadow-[0_0_0_1px_rgba(26,24,22,.07)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.3)]">
                        <span className="min-w-0">{x.titulo}</span><span aria-hidden className="shrink-0 text-suave">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {flojo && (
                  <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.07)]" data-preguntar-ayuda>
                    <p className="text-[14px] text-medio">{lista.length ? "¿No es ninguna de esas?" : "No encontré un tema con eso."}</p>
                    <button type="button" disabled={!!ocupado} onClick={() => void preguntar()} data-preguntar className={`${lleno} mt-3`}>{ocupado === "preguntar" ? "Buscando…" : "Preguntar esto"}</button>
                  </div>
                )}
                <button type="button" disabled={!!ocupado} onClick={() => void escribirnos()} data-escribirnos className={`${borde} mt-4 w-full`}>{ocupado === "wa" ? "Abriendo WhatsApp…" : "Escribirnos por WhatsApp"}</button>
              </>)}
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
