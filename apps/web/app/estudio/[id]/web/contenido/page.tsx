// El contenido del cliente en el estudio (sistema/228): su banco de piezas sale de su estrategia y se dibuja con sus
// colores y su letra. Jay o Luna lo arman, corrigen o quitan piezas y deciden cuándo lo ve el cliente en su panel.
import Link from "next/link";
import { notFound } from "next/navigation";
import { claveAnthropic, contenidoCompleto, fotosReales, estrategiaCompleta, existe, FORMATOS_PIEZA, leerContenido, leerEstrategia, leerMiWeb, leerProyecto, MINIMO_PIEZAS, NOMBRE_FORMATO } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { baseUrl } from "@/lib/base";
import { urlWeb } from "@/lib/web-unmake";
import { marcaBanco } from "@/lib/marca-contenido";
import { BancoContenido } from "@/components/contenido/BancoContenido";
import { PiezaSuelta } from "@/components/contenido/PiezaSuelta";
import { accionContenido } from "../acciones";

export const dynamic = "force-dynamic";
export const maxDuration = 180;
export const metadata = { title: "Contenido — Estudio", robots: { index: false } };

const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const btn = "inline-flex min-h-11 items-center justify-center px-5 text-[14px]";
const borde = "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]";
const caja = "mt-1.5 w-full rounded-[12px] bg-[#f6f3ee] px-3.5 py-3 text-[14.5px] leading-relaxed outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]";
const PIELES = ["Papel", "Su color", "Su acento"];

export default async function ContenidoEstudio({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string; pieza?: string }> }) {
  await exigirEstudio();
  const { id } = await params;
  if (!/^[a-z0-9_-]+$/.test(id)) notFound();
  await traer(id);
  if (!existe(id)) notFound();
  const vivo = leerMiWeb(id);
  if (!vivo?.plantilla) notFound();
  const w = vivo.plantilla.contenido;
  const p = leerProyecto(id);
  const { ok, error, pieza } = await searchParams;
  const est = leerEstrategia(id);
  const conEstrategia = estrategiaCompleta(est);
  const b = leerContenido(id);
  const marca = marcaBanco(w, urlWeb({ dominio: vivo.dominio }, id, await baseUrl()));
  const completo = contenidoCompleto(b);
  const una = pieza ? b?.piezas.find((x) => x.id === pieza) : undefined;
  const publicadas = b?.piezas.filter((x) => x.publicada).length ?? 0;
  const vieja = !!b && !!est && b.estrategia !== est.version;
  return (
    <div data-contenido-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <Link href={una ? `/estudio/${id}/web/contenido` : `/estudio/${id}/web`} className={`${btn} min-h-10 ${borde} px-4 text-[13px]`}>← {una ? "Su contenido" : `La web de ${p.pedido.cliente}`}</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-suave">Contenido{b ? ` · versión ${b.version} · ${b.piezas.length} piezas · ${b.origen === "ia" ? "sus temas escritos a su medida" : "con las piezas de su rubro"}` : ""}</p>
          <h1 className={`${titulo} mt-1`}>{w.nombre}</h1>
        </div>
        {b && (
          <p data-estado-contenido className={`inline-flex min-h-9 items-center gap-2 px-3 text-[13px] ${b.visible ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fff1d6] text-[#8a5a00]"}`}>
            <i className={`h-2 w-2 rounded-full ${b.visible ? "bg-[#17714a]" : "bg-[#c7811b]"}`} />{b.visible ? `El cliente lo ve en su panel${publicadas ? ` · publicó ${publicadas}` : ""}` : "Solo lo ven ustedes"}
          </p>
        )}
      </div>
      {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-4 text-[14px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}

      {!b ? (
        <section className={`${tarjeta} mt-5 max-w-2xl`}>
          <p className="text-[16px] font-medium">Todavía no tiene banco de contenido</p>
          {conEstrategia ? (<>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-medio">Sale de su estrategia: tres piezas por cada tema, sus tres mensajes, lo que hace, sus reseñas reales y una invitación. Cada pieza es una imagen con sus colores y su letra, más el texto para acompañarla. {claveAnthropic() ? "Tarda cerca de un minuto." : "Sale al instante."} Después las revisan y deciden cuándo las ve el cliente.</p>
            <form action={accionContenido} className="mt-5">
              <input type="hidden" name="id" value={id} />
              <button name="accion" value="armar" data-armar-contenido data-trabajando="Armando su banco…" className={`${btn} bg-tinta font-medium text-white`}>Armar su banco de contenido</button>
            </form>
          </>) : (<>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-medio">El contenido sale de su estrategia, y {est ? "a la suya le faltan partes" : "todavía no tiene"}. Primero hay que {est ? "completarla" : "armarla"}.</p>
            <Link href={`/estudio/${id}/web/estrategia`} data-falta-estrategia className={`${btn} mt-5 bg-tinta font-medium text-white`}>{est ? "Completar su estrategia" : "Armar su estrategia"}</Link>
          </>)}
        </section>
      ) : una ? (
        // Corregir una pieza: el formulario a la izquierda y cómo queda a la derecha.
        <div className="mt-5 grid max-w-[1080px] gap-5 md:grid-cols-[minmax(0,1fr)_340px]">
          <form action={accionContenido} className={`${tarjeta} grid gap-5`} data-form-pieza>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="pieza" value={una.id} />
            <div className="grid gap-5 md:grid-cols-3">
              <label className="block"><span className="text-[14px] font-medium">Tema</span><input name="tema" defaultValue={una.tema} className={caja} /></label>
              <label className="block"><span className="text-[14px] font-medium">Forma</span>
                <select name="formato" defaultValue={una.formato} className={caja}>{FORMATOS_PIEZA.map((f) => <option key={f} value={f}>{NOMBRE_FORMATO[f]}</option>)}</select>
              </label>
              <label className="block"><span className="text-[14px] font-medium">Colores</span>
                <select name="piel" defaultValue={String(una.piel)} className={caja}>{PIELES.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>
              </label>
            </div>
            <label className="block"><span className="text-[14px] font-medium">Lo grande de la imagen</span><textarea name="titular" defaultValue={una.titular} rows={2} className={caja} /></label>
            <label className="block"><span className="text-[14px] font-medium">Lo que va debajo</span><span className="ml-2 text-[12.5px] text-suave">Una línea por punto. En una pregunta, la respuesta; en una reseña, quién la firma.</span><textarea name="lineas" defaultValue={una.lineas.join("\n")} rows={5} className={caja} /></label>
            <label className="block"><span className="text-[14px] font-medium">Texto para acompañarla</span><textarea name="texto" defaultValue={una.texto} rows={6} className={caja} /></label>
            {fotosReales(id, b).length > 0 && (
              <fieldset data-elegir-foto>
                <legend className="text-[14px] font-medium">Foto <span className="ml-2 text-[12.5px] font-normal text-suave">En portadas y frases va arriba, enmarcada.</span></legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-[10px] bg-[#f6f3ee] text-[12.5px] text-medio has-[:checked]:shadow-[inset_0_0_0_2px_var(--color-tinta)]"><input type="radio" name="foto" value="" defaultChecked={!una.foto} className="sr-only" />Sin foto</label>
                  {fotosReales(id, b).map((f) => (
                    <label key={f} className="relative block h-20 w-20 cursor-pointer overflow-hidden rounded-[10px] has-[:checked]:shadow-[0_0_0_3px_var(--color-tinta)]">
                      <input type="radio" name="foto" value={f} defaultChecked={una.foto === f} className="sr-only" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f} alt="" className="h-full w-full object-cover" />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <label className="block"><span className="text-[14px] font-medium">Nota para el cliente</span><span className="ml-2 text-[12.5px] text-suave">Con qué foto va o qué tiene que completar. No sale en la imagen.</span><input name="guia" defaultValue={una.guia} className={caja} /></label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button name="accion" value="guardar" data-guardar-pieza data-trabajando="Guardando…" className={`${btn} bg-tinta font-medium text-white`}>Guardar la pieza</button>
              <button name="accion" value="quitar" data-quitar-pieza data-trabajando="Quitando…" className={`${btn} ${borde} text-[#a33a0b]`}>Quitarla del banco</button>
            </div>
          </form>
          <div><div className="sticky top-6 overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgba(26,24,22,.08)]"><PiezaSuelta pieza={una} marca={marca} /></div></div>
        </div>
      ) : (<>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <form action={accionContenido}>
            <input type="hidden" name="id" value={id} />
            {b.visible
              ? <button name="accion" value="ocultar" data-ocultar-contenido data-trabajando="Ocultando…" className={`${btn} ${borde}`}>Dejar de mostrarlo al cliente</button>
              : <button name="accion" value="mostrar" data-mostrar-contenido data-trabajando="Mostrando…" disabled={!completo} className={`${btn} bg-tinta font-medium text-white disabled:opacity-40`}>Mostrarlo al cliente</button>}
          </form>
          <form action={accionContenido}>
            <input type="hidden" name="id" value={id} />
            <button name="accion" value="armar" data-rearmar-contenido data-trabajando="Armándolo de nuevo…" disabled={!conEstrategia} className={`${btn} ${borde} disabled:opacity-40`}>Volver a armarlo</button>
          </form>
          <Link href={`/estudio/${id}/web/estrategia`} className={`${btn} ${borde}`}>Ver su estrategia</Link>
        </div>
        {!completo && <p className="mt-3 max-w-2xl rounded-[14px] bg-[#fdf0dc] px-4 py-3 text-[13.5px] text-[#8a4a06]">Tiene menos de {MINIMO_PIEZAS} piezas: vuelve a armarlo para poder mostrárselo.</p>}
        {vieja && <p data-banco-viejo className="mt-3 max-w-2xl rounded-[14px] bg-[#fdf0dc] px-4 py-3 text-[13.5px] text-[#8a4a06]">Su estrategia cambió después de armar este banco. «Volver a armarlo» lo pone al día.</p>}
        <p className="mt-3 max-w-2xl text-[13px] text-medio">«Volver a armarlo» reemplaza las piezas y lo que hayan corregido a mano. Las que el cliente ya publicó se conservan. Toca una pieza para corregirla o quitarla.</p>
        <div className="mt-5 max-w-[1080px]"><BancoContenido id={id} inicial={b.piezas} fotos={b.fotos} marca={marca} estudio /></div>
      </>)}
    </div>
  );
}
