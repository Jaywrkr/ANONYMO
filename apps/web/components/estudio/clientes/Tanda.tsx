"use client";

// La tanda de celular (sistema/72): un negocio por pantalla, con su muestra y el mensaje listo.
// Enviar abre WhatsApp y lo marca como contactado; Saltar lo deja para el final; Descartar lo saca de la lista.
// Primero van los recordatorios (sistema/80): a quienes se les escribió hace 3 días y no respondieron, con su propuesta.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { VistaProspecto } from "@/lib/clientes";
import { armarTanda } from "@/lib/tanda";
import { AhoraMismo } from "./AhoraMismo";
import { AvisosCelular } from "./AvisosCelular";
import { colorOportunidad } from "./ClientesNuevos";

async function patch(id: string, cuerpo: Record<string, unknown>) {
  const r = await fetch(`/estudio/clientes/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
  const j = (await r.json().catch(() => ({}))) as { prospecto?: VistaProspecto; error?: string };
  if (!r.ok || !j.prospecto) throw new Error(j.error ?? `No se pudo (${r.status}). Vuelve a intentarlo.`);
  return j.prospecto;
}

/** `enHoy` (sistema/144): dentro de la pantalla Hoy, lo que falta revisar se revisa en su paso y solo cuenta lo de hoy. */
export function Tanda({ inicial, tope, clavePublica, enHoy }: { inicial: VistaProspecto[]; tope: number; clavePublica?: string; enHoy?: { porRevisar: number; alCambiar?: (p: VistaProspecto) => void } }) {
  const [lista, setLista] = useState(inicial);
  const [seguir] = useState(() => new Set(armarTanda(inicial, tope).seguimientos.map((p) => p.id)));
  const [cola, setCola] = useState(() => { const t = armarTanda(inicial, tope); // La prueba va primero (sistema/143): si Jay creó una, es lo que quiere ver ahora, antes que los recordatorios.
    const pruebas = t.propuestos.filter((p) => p.prueba);
    return [...pruebas, ...t.seguimientos, ...t.propuestos.filter((p) => !p.prueba)].map((p) => p.id); });
  const [guardando, setGuardando] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [verTodo, setVerTodo] = useState(false);
  const t0 = useMemo(() => armarTanda(lista, tope), [lista, tope]);
  const { enviadosHoy, quedan } = t0;
  const porAprobar = enHoy ? t0.porAprobar.slice(0, enHoy.porRevisar) : t0.porAprobar;
  const revisarHref = enHoy ? "?paso=revisar" : "/estudio/clientes/muestras";
  const actual = lista.find((p) => p.id === cola[0]);
  const ocupado = !!guardando;
  const esSeguir = !!actual && seguir.has(actual.id);
  const enlace = esSeguir ? actual?.whatsappSeguimiento : actual?.whatsapp;
  const diasDesde = actual?.contactado ? Math.max(1, Math.round((Date.now() - Date.parse(actual.contactado)) / 86_400_000)) : 0;

  const reemplazar = (p: VistaProspecto) => { setLista((l) => l.map((x) => (x.id === p.id ? p : x))); enHoy?.alCambiar?.(p); };
  const siguiente = () => { setCola((c) => c.slice(1)); setVerTodo(false); };

  async function marcar(estado: "contactado" | "descartado" | "respondio", hecho: string) {
    if (!actual || ocupado) return;
    setGuardando(estado === "contactado" ? "Marcando como enviado" : estado === "respondio" ? "Anotando que respondió" : "Descartando");
    setAviso(null);
    try {
      // Un recordatorio no cambia el estado: solo anota que se mandó.
      reemplazar(await patch(actual.id, estado === "contactado" && seguir.has(actual.id) ? { seguimiento: true } : { estado }));
      setAviso({ ok: true, texto: hecho });
      siguiente();
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setGuardando("");
    }
  }

  function saltar() {
    if (!actual || ocupado) return;
    setCola((c) => [...c.slice(1), c[0]!]);
    setVerTodo(false);
    setAviso({ ok: true, texto: `${actual.nombre} queda para el final.` });
  }

  // El tope es para mensajes nuevos: los recordatorios siguen aunque se haya llegado.
  const lleno = quedan === 0 && !esSeguir;

  // Atajos en computadora (sistema/77): E envía, S salta, D descarta. Lo repetido se hace con el teclado.
  const acciones = useRef({ enviar: () => {}, saltar, descartar: () => {} });
  acciones.current = {
    enviar: () => { if (!actual || !enlace || ocupado || lleno) return; window.open(enlace, "_blank", "noopener"); void marcar("contactado", esSeguir ? `Recordatorio enviado a ${actual.nombre}.` : `Enviado a ${actual.nombre}. Sigue el próximo.`); },
    saltar,
    descartar: () => { if (actual && !lleno) void marcar("descartado", `${actual.nombre} quedó descartado.`); },
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName) || t?.isContentEditable) return;
      const k = e.key.toLowerCase();
      if (k === "e") { e.preventDefault(); acciones.current.enviar(); }
      else if (k === "s") { e.preventDefault(); acciones.current.saltar(); }
      else if (k === "d") { e.preventDefault(); acciones.current.descartar(); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);
  const tecla = (k: string) => <kbd className="ml-2 hidden rounded border border-black/15 px-1.5 font-mono text-[11px] opacity-60 lg:inline">{k}</kbd>;
  return (
    <div className={`mx-auto grid max-w-xl gap-4 ${enHoy ? "pb-10" : "pb-40"}`}>
      {!enHoy && <AhoraMismo inicial={inicial} />}
      <div className="grid gap-2">
        <p className="text-[14px]"><span className="font-medium">{enviadosHoy} de {tope}</span> <span className="text-medio">enviados hoy{actual ? ` · quedan ${cola.length} en la tanda` : ""}</span></p>
        <div className="h-2.5 overflow-hidden rounded-full bg-[#d9d4cb]" aria-hidden><div className="h-full rounded-full bg-[#25d366] transition-all" style={{ width: `${Math.min(100, (enviadosHoy / tope) * 100)}%` }} /></div>
      </div>
      {!enHoy && <AvisosCelular clavePublica={clavePublica} compacto />}

      {/* Solo se mandan las muestras aprobadas (sistema/136): si faltan, se ve cuántas y a dónde ir. */}
      {porAprobar.length > 0 && !lleno && (
        <Link href={revisarHref} data-por-revisar className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-[#fff1d6] px-4 py-3 text-[14px] text-[#8a5a00]">
          <span><span className="font-medium">{porAprobar.length} {porAprobar.length === 1 ? "muestra" : "muestras"} por revisar.</span> Solo se mandan las aprobadas.</span><span aria-hidden>→</span>
        </Link>
      )}

      {aviso && <p role="status" className={`rounded-2xl px-4 py-3 text-[14px] ${aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>{aviso.texto}</p>}

      {!actual || lleno ? (
        <section aria-label="Tanda terminada" className="rounded-3xl bg-white p-8 text-center shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <p className="text-[22px] font-medium">{lleno ? `Llegaste a los ${tope} de hoy.` : porAprobar.length ? "Falta revisar las muestras." : enviadosHoy ? "Tanda lista por hoy." : "No hay a quién escribir."}</p>
          <p className="mt-2 text-[14px] text-medio">{lleno ? "Mañana sigue: así WhatsApp no bloquea el número." : porAprobar.length ? "Revísenlas y apruébenlas: las aprobadas aparecen aquí para mandarlas." : enviadosHoy ? "Cuando alguien abra su muestra, aparece arriba y te suena el celular." : "Dile a Imán que busque más negocios."}</p>
          {!lleno && porAprobar.length
            ? <Link href={revisarHref} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-tinta px-6 text-[14px] font-medium text-white">Revisar muestras</Link>
            : !enHoy && <Link href="/estudio/clientes/nuevos" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-tinta px-6 text-[14px] font-medium text-white">Volver a Clientes nuevos</Link>}
        </section>
      ) : (
        <article aria-label={`Negocio: ${actual.nombre}`} aria-busy={ocupado} className="grid gap-4 rounded-3xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          {esSeguir && <p className="-mb-1 text-[13px] font-medium text-[#8a5a00]">Recordatorio · le escribiste hace {diasDesde} {diasDesde === 1 ? "día" : "días"}{actual.vistas ? ` y vio su muestra ${actual.vistas === 1 ? "1 vez" : `${actual.vistas} veces`}` : " y no abrió su muestra"}</p>}
          <div className="flex gap-4">
            <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[20px] font-medium ${colorOportunidad(actual.puntaje)}`} aria-label={`Oportunidad ${actual.puntaje} de 100`}><span className="grid place-items-center leading-none">{actual.puntaje}<span className="mt-1 text-[9px] font-normal opacity-75">oportunidad</span></span></div>
            <div className="min-w-0">
              <h2 className="text-[20px] font-medium leading-tight">{actual.nombre}</h2>
              {actual.prueba && <p className="mt-1 w-fit rounded-md bg-[#1a1816] px-2 py-0.5 text-[11px] font-medium text-white">Prueba: el WhatsApp es tuyo y no cuenta en el tope</p>}
              <p className="text-[13px] text-suave">{actual.rubro} · {actual.ciudad}{actual.estrellas ? ` · ★ ${actual.estrellas} (${actual.resenas})` : ""}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {actual.motivos.map((m) => <span key={m} className="rounded-md bg-hueso px-2 py-0.5 text-[12px] text-medio">{m}</span>)}
            {actual.buenaFama && <span className="rounded-md bg-[#fff1d6] px-2 py-0.5 text-[12px] text-[#8a5a00]">Muy buena fama</span>}
          </div>
          {/* En el recordatorio van los dos enlaces (sistema/129): su muestra y su propuesta. */}
          <div className={`grid gap-2 ${esSeguir ? "grid-cols-2" : ""}`}>
            <a href={actual.muestra} target="_blank" rel="noreferrer" data-ver-muestra className="flex min-h-12 items-center justify-between rounded-2xl bg-hueso/70 px-4 py-3 text-[14px]">
              <span><span className="font-medium">Su muestra</span>{!esSeguir && <span className="text-medio"> · va en el mensaje</span>}</span><span aria-hidden>↗</span>
            </a>
            {esSeguir && <a href={actual.propuesta} target="_blank" rel="noreferrer" data-ver-propuesta className="flex min-h-12 items-center justify-between rounded-2xl bg-hueso/70 px-4 py-3 text-[14px]">
              <span className="font-medium">Su propuesta</span><span aria-hidden>↗</span>
            </a>}
          </div>
          <div className="rounded-2xl bg-hueso/40 p-4">
            <p className="text-[12px] text-suave">El mensaje</p>
            <p data-mensaje className={`mt-1 whitespace-pre-line break-words text-[14px] leading-relaxed ${verTodo ? "" : "line-clamp-4"}`}>{conEnlaces(esSeguir ? actual.mensajeSeguimiento : actual.mensaje)}</p>
            <button type="button" onClick={() => setVerTodo(!verTodo)} className="mt-1 text-[13px] text-medio underline underline-offset-4">{verTodo ? "Ver menos" : "Ver todo"}</button>
          </div>
        </article>
      )}

      {actual && !lleno && (
        // En Hoy (sistema/146) los botones van debajo del negocio, a la vista: flotando abajo podían quedar tapados.
        <div className={enHoy ? "sticky bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 lg:static" : "fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 px-4 lg:bottom-6"}>
          <div className={`mx-auto grid max-w-xl gap-2 ${enHoy ? "bg-hueso/95 py-2 backdrop-blur lg:bg-transparent lg:py-0" : "rounded-3xl bg-white/95 p-3 shadow-[0_12px_40px_rgba(26,24,22,.18)] backdrop-blur"}`}>
            {guardando && <p role="status" className="text-center text-[13px] text-medio">{guardando}…</p>}
            <a href={enlace} target="_blank" rel="noreferrer" aria-disabled={ocupado}
              onClick={(e) => { if (ocupado) { e.preventDefault(); return; } void marcar("contactado", esSeguir ? `Recordatorio enviado a ${actual.nombre}.` : `Enviado a ${actual.nombre}. Sigue el próximo.`); }}
              className={`inline-flex min-h-14 items-center justify-center rounded-2xl bg-[#25d366] text-[16px] font-medium text-black ${ocupado ? "pointer-events-none opacity-60" : ""}`}>
              {esSeguir ? "Enviar recordatorio" : "Enviar por WhatsApp"}{tecla("E")}
            </a>
            <div className={`grid gap-2 ${esSeguir ? "grid-cols-3" : "grid-cols-2"}`}>
              {/* Si ya contestó por WhatsApp, no se le recuerda (sistema/81). */}
              {esSeguir && <button type="button" onClick={() => void marcar("respondio", `${actual.nombre} queda como «Respondió». No se le recuerda.`)} disabled={ocupado} className="min-h-11 rounded-2xl bg-[#e6f6ee] text-[14px] text-[#17714a] disabled:opacity-50">Ya respondió</button>}
              <button type="button" onClick={saltar} disabled={ocupado} className="min-h-11 rounded-2xl bg-hueso text-[14px] disabled:opacity-50">Saltar{tecla("S")}</button>
              <button type="button" onClick={() => void marcar("descartado", `${actual.nombre} quedó descartado.`)} disabled={ocupado} className="min-h-11 rounded-2xl bg-hueso text-[14px] text-[#a33a0b] disabled:opacity-50">Descartar{tecla("D")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Los enlaces del mensaje se pueden tocar (sistema/129): así se revisa la muestra o la propuesta antes de mandarlo. */
function conEnlaces(t: string) {
  return t.split(/(https?:\/\/[^\s]+)/g).map((x, i) => (/^https?:\/\//.test(x)
    ? <a key={i} href={x} target="_blank" rel="noreferrer" className="underline underline-offset-2">{x}</a>
    : x));
}
