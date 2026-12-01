"use client";

// Revisar las muestras antes de mandarlas (sistema/136). Cada negocio se ve como lo verá en su celular,
// con las dos plantillas de su rubro a un toque, su mensaje y «Aprobar». Solo lo aprobado entra a la tanda.
// Abrir la muestra desde el estudio no cuenta como visita del negocio (sistema/72).
import { useMemo, useState } from "react";
import Link from "next/link";
import type { VistaProspecto } from "@/lib/clientes";

async function patch(id: string, cuerpo: Record<string, unknown>) {
  const r = await fetch(`/estudio/clientes/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
  const j = (await r.json().catch(() => ({}))) as { prospecto?: VistaProspecto; error?: string };
  if (!r.ok || !j.prospecto) throw new Error(j.error ?? `No se pudo (${r.status}). Vuelve a intentarlo.`);
  return j.prospecto;
}

const quien = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
const hace = (iso?: string) => {
  if (!iso) return "";
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 60 ? `hace ${Math.max(1, m)} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`;
};

/** Cuántas se muestran a la vez: cada una es una web viva, así el celular no se ahoga. */
const DE_A = 12;

type Aviso = { ok: boolean; texto: string; deshacer?: () => void } | null;

export function RevisarMuestras({ porRevisar, aprobadas, quedanHoy, nombres, ver }: { porRevisar: VistaProspecto[]; aprobadas: VistaProspecto[]; quedanHoy: number; nombres: Record<string, string>; ver: "revisar" | "aprobadas" }) {
  const [lista, setLista] = useState(() => [...porRevisar, ...aprobadas]);
  const [cuantas, setCuantas] = useState(DE_A);
  const [aviso, setAviso] = useState<Aviso>(null);

  const pendientes = useMemo(() => lista.filter((p) => p.estado === "nuevo" && !p.aprobada), [lista]);
  const listas = useMemo(() => lista.filter((p) => p.estado === "nuevo" && p.aprobada), [lista]);
  const vista = (ver === "revisar" ? pendientes : listas).slice(0, cuantas);
  const total = ver === "revisar" ? pendientes.length : listas.length;

  const cambiar = (p: VistaProspecto) => setLista((l) => l.map((x) => (x.id === p.id ? p : x)));
  const chip = (on: boolean) => `inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[14px] transition md:min-h-10 ${on ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_var(--color-borde)] hover:text-tinta"}`;

  return (
    <div className="mt-6 grid gap-5">
      <section aria-label="Cómo va la revisión" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-tinta p-4 text-white md:p-5">
        <p className="text-[15px] font-medium">
          {pendientes.length ? `${pendientes.length} ${pendientes.length === 1 ? "muestra" : "muestras"} por revisar` : "Todo revisado"}
          <span className="font-normal text-white/70"> · {listas.length} {listas.length === 1 ? "aprobada" : "aprobadas"} para la tanda{quedanHoy ? ` · hoy se pueden mandar ${quedanHoy}` : ""}</span>
        </p>
        {listas.length > 0 && <Link href="/estudio/clientes/hoy?paso=enviar" className="inline-flex min-h-11 items-center rounded-full bg-[#25d366] px-5 text-[14px] font-medium text-black">Mandar las aprobadas</Link>}
        <span className="w-full text-[12px] text-white/60">Van en el orden en que se mandarían: las mejores oportunidades primero. Abrirlas aquí no cuenta como visita del negocio.</span>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Qué ver">
        {/* La vista vive en la dirección (regla 2): Atrás vuelve a la anterior. */}
        <Link href="?ver=revisar" scroll={false} replace={false} role="tab" aria-selected={ver === "revisar"} onClick={() => setCuantas(DE_A)} className={chip(ver === "revisar")}>Por revisar <span className="opacity-70">{pendientes.length}</span></Link>
        <Link href="?ver=aprobadas" scroll={false} role="tab" aria-selected={ver === "aprobadas"} onClick={() => setCuantas(DE_A)} className={chip(ver === "aprobadas")}>Aprobadas <span className="opacity-70">{listas.length}</span></Link>
      </div>

      {aviso && (
        <p role="status" className={`flex flex-wrap items-center gap-x-3 rounded-2xl px-4 py-3 text-[14px] ${aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>
          {aviso.texto}
          {/* Deshacer antes que confirmar (regla 8). */}
          {aviso.deshacer && <button type="button" onClick={aviso.deshacer} className="min-h-9 font-medium underline underline-offset-4">Deshacer</button>}
        </p>
      )}

      {!vista.length ? (
        <section className="rounded-3xl bg-white p-8 text-center shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <p className="text-[20px] font-medium">{ver === "revisar" ? "No hay muestras por revisar." : "Todavía no aprobaron ninguna."}</p>
          <p className="mt-2 text-[14px] text-medio">{ver === "revisar" ? (listas.length ? "Las aprobadas ya esperan en la tanda." : "Cuando Imán encuentre negocios nuevos, sus muestras aparecen aquí.") : "Revisen las de «Por revisar» y apruébenlas para que entren a la tanda."}</p>
          <Link href={ver === "revisar" && listas.length ? "/estudio/clientes/hoy?paso=enviar" : "/estudio/clientes/nuevos"} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-tinta px-6 text-[14px] font-medium text-white">
            {ver === "revisar" && listas.length ? "Ir a la tanda" : "Ver los negocios nuevos"}
          </Link>
        </section>
      ) : (
        <ul data-revisar className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
          {vista.map((p) => <Tarjeta key={p.id} p={p} nombres={nombres} alCambiar={cambiar} avisar={setAviso} />)}
        </ul>
      )}
      {total > vista.length && (
        <button type="button" onClick={() => setCuantas((n) => n + DE_A)} className="mx-auto inline-flex min-h-11 items-center rounded-full bg-white px-6 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Ver {Math.min(DE_A, total - vista.length)} más</button>
      )}
    </div>
  );
}

function Tarjeta({ p, nombres, alCambiar, avisar }: { p: VistaProspecto; nombres: Record<string, string>; alCambiar: (p: VistaProspecto) => void; avisar: (a: Aviso) => void }) {
  const [guardando, setGuardando] = useState("");
  const [editar, setEditar] = useState(false);
  const [mensaje, setMensaje] = useState(p.mensaje);
  const [otra, setOtra] = useState(false);
  const ocupado = !!guardando;

  async function hacer(cuerpo: Record<string, unknown>, haciendo: string, hecho: string, revertir?: Record<string, unknown>) {
    if (ocupado) return;
    setGuardando(haciendo);
    avisar(null);
    try {
      const nuevo = await patch(p.id, cuerpo);
      alCambiar(nuevo);
      setMensaje(nuevo.mensaje);
      avisar({ ok: true, texto: hecho, deshacer: revertir && (async () => {
        avisar({ ok: true, texto: "Deshaciendo…" });
        try { alCambiar(await patch(p.id, revertir)); avisar({ ok: true, texto: "Listo, quedó como estaba." }); }
        catch (e) { avisar({ ok: false, texto: (e as Error).message }); }
      }) });
      return true;
    } catch (e) {
      avisar({ ok: false, texto: (e as Error).message });
    } finally {
      setGuardando("");
    }
  }

  const plantillas = [...p.opciones, ...(p.opciones.includes(p.plantilla) ? [] : [p.plantilla])];
  const boton = "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-[14px] transition disabled:opacity-50 md:min-h-10";

  return (
    <li data-muestra-revisar={p.id} aria-busy={ocupado} className="flex flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
      {/* Como la verá en su celular: la muestra real, achicada. Tocarla la abre en grande. */}
      <a href={p.muestra} target="_blank" rel="noreferrer" aria-label={`Abrir en grande la muestra de ${p.nombreMuestra}`} className="group relative block bg-[#ece8e1] px-6 pt-5">
        <div className="relative mx-auto aspect-[390/700] w-full max-w-[250px] overflow-hidden rounded-t-[26px] bg-white shadow-[0_0_0_6px_#1a1816]">
          <iframe key={`${p.plantilla}-${p.color}-${p.nombreMuestra}`} src={`${p.muestra}?previa=1`} title={`Muestra de ${p.nombreMuestra}`} loading="lazy" tabIndex={-1}
            className="pointer-events-none absolute left-0 top-0 h-[700px] w-[390px] origin-top-left border-0" style={{ transform: "scale(var(--k))", ["--k" as string]: "calc(250 / 390)" }}
            ref={(f) => { if (!f?.parentElement) return; const k = f.parentElement.clientWidth / 390; f.style.setProperty("--k", String(k)); }} />
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[12px] text-medio opacity-0 transition group-hover:opacity-100">Abrir ↗</span>
      </a>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-[16px] font-medium leading-snug">{p.nombreMuestra}{p.prueba && <span className="ml-2 rounded-md bg-[#1a1816] px-2 py-0.5 align-middle text-[11px] font-medium text-white">Prueba</span>}</p>
          <p className="text-[13px] text-suave">{p.rubro} · {p.ciudad}{p.estrellas ? ` · ★ ${p.estrellas} (${p.resenas})` : ""} · {p.puntaje}/100</p>
          {p.aprobada && <p className="mt-1 text-[13px] text-[#17714a]">Aprobada por {quien(p.aprobadaPor)} · {hace(p.aprobada)}</p>}
        </div>

        {/* Las dos plantillas de su rubro (sistema/136): se cambia y la muestra se ve distinta al instante. */}
        <div>
          <p className="text-[12px] text-suave">Plantilla</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {plantillas.map((x) => (
              <button key={x} type="button" disabled={ocupado} aria-pressed={p.plantilla === x}
                onClick={() => p.plantilla !== x && void hacer({ plantilla: x }, "Cambiando la plantilla", `${p.nombreMuestra} ahora va en «${nombres[x]}».`)}
                className={`${boton} ${p.plantilla === x ? "bg-tinta text-white" : "bg-hueso text-tinta"}`}>{nombres[x] ?? x}</button>
            ))}
            {!otra ? <button type="button" onClick={() => setOtra(true)} className={`${boton} text-medio underline underline-offset-4`}>Otra</button> : (
              <select autoFocus disabled={ocupado} value="" aria-label="Otra plantilla" onChange={(e) => { setOtra(false); if (e.target.value) void hacer({ plantilla: e.target.value }, "Cambiando la plantilla", `${p.nombreMuestra} ahora va en «${nombres[e.target.value]}».`); }}
                className="min-h-11 rounded-full bg-white px-3 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] md:min-h-10">
                <option value="">Elegir…</option>
                {Object.entries(nombres).filter(([k]) => !(plantillas as string[]).includes(k)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-hueso/50 p-3">
          <p className="text-[12px] text-suave">El mensaje{p.mensajePropio ? " · escrito a mano" : ""}</p>
          {editar ? (
            <>
              <textarea rows={7} value={mensaje} disabled={ocupado} onChange={(e) => setMensaje(e.target.value)} aria-label="Mensaje"
                className="mt-1 w-full rounded-xl bg-white p-3 text-[14px] outline-none focus:shadow-[inset_0_0_0_1px_var(--color-borde)]" />
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" disabled={ocupado || mensaje === p.mensaje} onClick={async () => { if (await hacer({ mensaje }, "Guardando el mensaje", "Mensaje guardado.")) setEditar(false); }} className={`${boton} bg-tinta text-white`}>Guardar mensaje</button>
                {p.mensajePropio && <button type="button" disabled={ocupado} onClick={async () => { if (await hacer({ mensaje: null }, "Volviendo al mensaje que sale solo", "Vuelve el mensaje que sale solo.")) setEditar(false); }} className={`${boton} text-medio underline underline-offset-4`}>Usar el que sale solo</button>}
                <button type="button" disabled={ocupado} onClick={() => { setMensaje(p.mensaje); setEditar(false); }} className={`${boton} text-medio`}>Cancelar</button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-1 line-clamp-4 whitespace-pre-line break-words text-[14px] leading-relaxed">{p.mensaje}</p>
              <button type="button" onClick={() => setEditar(true)} className="mt-1 min-h-9 text-[13px] text-medio underline underline-offset-4">Ver y editar</button>
            </>
          )}
        </div>

        {guardando && <p role="status" className="text-[13px] text-medio">{guardando}…</p>}
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2">
          {p.aprobada
            ? <button type="button" disabled={ocupado} onClick={() => void hacer({ aprobar: false }, "Devolviendo a revisión", `${p.nombreMuestra} volvió a «Por revisar».`)} className={`${boton} min-h-12 bg-hueso`}>Volver a revisar</button>
            : <button type="button" disabled={ocupado} onClick={() => void hacer({ aprobar: true }, "Aprobando", `${p.nombreMuestra} quedó aprobada: entra a la tanda.`, { aprobar: false })} className={`${boton} min-h-12 bg-[#17714a] font-medium text-white`}>Aprobar</button>}
          <button type="button" disabled={ocupado} onClick={() => void hacer({ estado: "descartado" }, "Descartando", `${p.nombreMuestra} quedó descartado.`, { estado: "nuevo" })} className={`${boton} min-h-12 bg-hueso text-[#a33a0b]`}>Descartar</button>
        </div>
      </div>
    </li>
  );
}
