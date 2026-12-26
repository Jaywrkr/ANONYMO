// La estrategia del cliente en el estudio (sistema/227): se arma sola con lo que se sabe del negocio,
// Jay o Luna la corrigen y deciden cuándo la ve el cliente en su panel.
import Link from "next/link";
import { notFound } from "next/navigation";
import { camposEstrategia, claveAnthropic, estrategiaCompleta, existe, leerEstrategia, leerMiWeb, leerProyecto, textoEstrategia, tokenPortal } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { baseUrl } from "@/lib/base";
import { CopiarTexto } from "@/components/estudio/CopiarTexto";
import { EstrategiaCliente } from "@/components/portal/EstrategiaCliente";
import { accionEstrategia } from "../acciones";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
export const metadata = { title: "Estrategia — Estudio", robots: { index: false } };

const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const btn = "inline-flex min-h-11 items-center justify-center px-5 text-[14px]";
const area = "mt-1.5 w-full rounded-[12px] bg-[#f6f3ee] px-3.5 py-3 text-[14.5px] leading-relaxed outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]";

function Campo({ nombre, etiqueta, ayuda, valor, filas }: { nombre: string; etiqueta: string; ayuda?: string; valor: string; filas: number }) {
  return (
    <label className="block">
      <span className="text-[14px] font-medium">{etiqueta}</span>
      {ayuda && <span className="ml-2 text-[12.5px] text-suave">{ayuda}</span>}
      <textarea name={nombre} defaultValue={valor} rows={filas} className={area} />
    </label>
  );
}

export default async function EstrategiaEstudio({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string; ver?: string }> }) {
  await exigirEstudio();
  const { id } = await params;
  if (!/^[a-z0-9_-]+$/.test(id)) notFound();
  await traer(id);
  if (!existe(id)) notFound();
  const vivo = leerMiWeb(id);
  if (!vivo?.plantilla) notFound();
  const p = leerProyecto(id);
  const { ok, error, ver } = await searchParams;
  const base = await baseUrl();
  const e = leerEstrategia(id);
  const completa = estrategiaCompleta(e);
  const c = e ? camposEstrategia(e) : undefined;
  const editando = ver === "editar";
  return (
    <div data-estrategia-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <Link href={`/estudio/${id}/web`} className={`${btn} min-h-10 bg-white px-4 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]`}>← La web de {p.pedido.cliente}</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-suave">Estrategia{e ? ` · versión ${e.version} · ${e.origen === "ia" ? "escrita a su medida" : "base de su rubro"}` : ""}</p>
          <h1 className={`${titulo} mt-1`}>{vivo.plantilla.contenido.nombre}</h1>
        </div>
        {e && (
          <p data-estado-estrategia className={`inline-flex min-h-9 items-center gap-2 px-3 text-[13px] ${e.visible ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fff1d6] text-[#8a5a00]"}`}>
            <i className={`h-2 w-2 rounded-full ${e.visible ? "bg-[#17714a]" : "bg-[#c7811b]"}`} />{e.visible ? "El cliente la ve en su panel" : "Solo la ven ustedes"}
          </p>
        )}
      </div>
      {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-4 text-[14px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}

      {!e ? (
        <section className={`${tarjeta} mt-5 max-w-2xl`}>
          <p className="text-[16px] font-medium">Todavía no tiene estrategia</p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-medio">Se arma sola con lo que ya sabemos de su negocio: su rubro, sus servicios y sus reseñas. Dice qué vende de verdad, a quién le habla, sus tres mensajes, dónde estar, de qué publicar y qué hacer los primeros 30 días. {claveAnthropic() ? "Tarda cerca de un minuto." : "Sale al instante."} Después la corrigen y deciden cuándo la ve el cliente.</p>
          <form action={accionEstrategia} className="mt-5">
            <input type="hidden" name="id" value={id} />
            <button name="accion" value="armar" data-armar-estrategia data-trabajando="Armando su estrategia…" className={`${btn} bg-tinta font-medium text-white`}>Armar su estrategia</button>
          </form>
        </section>
      ) : (<>
        {/* Los botones de siempre: mostrarla u ocultarla, corregirla, volver a armarla y copiarla. */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <form action={accionEstrategia}>
            <input type="hidden" name="id" value={id} />
            {e.visible
              ? <button name="accion" value="ocultar" data-ocultar-estrategia data-trabajando="Ocultando…" className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`}>Dejar de mostrarla al cliente</button>
              : <button name="accion" value="mostrar" data-mostrar-estrategia data-trabajando="Mostrando…" disabled={!completa} className={`${btn} bg-tinta font-medium text-white disabled:opacity-40`}>Mostrarla al cliente</button>}
          </form>
          <Link href={editando ? "?" : "?ver=editar"} data-editar-estrategia className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`}>{editando ? "Ver como el cliente" : "Corregirla"}</Link>
          <form action={accionEstrategia}>
            <input type="hidden" name="id" value={id} />
            <button name="accion" value="armar" data-trabajando="Armándola de nuevo…" className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`}>Volver a armarla</button>
          </form>
          <CopiarTexto texto={textoEstrategia(e)} etiqueta="Copiar en texto" className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`} />
          {completa && <a href={`/portal/${id}/estrategia`} target="_blank" rel="noreferrer" data-ver-documento className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`}>Ver el documento ↗</a>}
          {completa && e.visible && <CopiarTexto texto={`${base}/portal/${id}/estrategia?t=${tokenPortal(id)}`} etiqueta="Copiar enlace para el cliente" className={`${btn} bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]`} />}
        </div>
        {!completa && <p className="mt-3 max-w-2xl rounded-[14px] bg-[#fdf0dc] px-4 py-3 text-[13.5px] text-[#8a4a06]">Le faltan partes (mínimo: dos públicos, tres mensajes, dos canales, tres temas y tres primeros pasos). Complétala para poder mostrársela.</p>}
        {e.visible && <p className="mt-3 text-[13px] text-medio">«Volver a armarla» reemplaza lo que hayan corregido a mano. El cliente seguirá viéndola.</p>}

        {editando && c ? (
          <form action={accionEstrategia} className={`${tarjeta} mt-5 grid max-w-4xl gap-5`}>
            <input type="hidden" name="id" value={id} />
            <Campo nombre="esencia" etiqueta="Qué vende de verdad" ayuda="Una frase" valor={c.esencia} filas={2} />
            <Campo nombre="promesa" etiqueta="Por qué elegirlo" valor={c.promesa} filas={2} />
            <Campo nombre="publico" etiqueta="A quién le habla" ayuda="Uno por línea: quién | qué busca | cómo decide" valor={c.publico} filas={5} />
            <Campo nombre="mensajes" etiqueta="Sus tres mensajes" ayuda="Uno por línea" valor={c.mensajes} filas={3} />
            <div className="grid gap-5 md:grid-cols-2">
              <Campo nombre="si" etiqueta="Así habla" ayuda="Uno por línea" valor={c.si} filas={4} />
              <Campo nombre="no" etiqueta="Así no" ayuda="Uno por línea" valor={c.no} filas={4} />
            </div>
            <Campo nombre="canales" etiqueta="Dónde estar" ayuda="Uno por línea: lugar | para qué | cada cuánto" valor={c.canales} filas={6} />
            <Campo nombre="temas" etiqueta="De qué publicar" ayuda="Uno por línea: tema | idea | ejemplo" valor={c.temas} filas={6} />
            <Campo nombre="primeros" etiqueta="Primeros 30 días" ayuda="Un paso por línea, en orden" valor={c.primeros} filas={6} />
            <Campo nombre="medir" etiqueta="Cómo saber si funciona" ayuda="Uno por línea" valor={c.medir} filas={3} />
            <div><button name="accion" value="guardar" data-guardar-estrategia data-trabajando="Guardando…" className={`${btn} bg-tinta font-medium text-white`}>Guardar cambios</button></div>
          </form>
        ) : (
          <div className="mt-5 max-w-[1080px]"><EstrategiaCliente e={e} /></div>
        )}
      </>)}
    </div>
  );
}
