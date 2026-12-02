"use client";

// Hoy (sistema/144): todo lo que el negocio necesita de Jay o Luna, en orden y de a uno.
// Cuatro pasos: Revisar la muestra → Enviarla → Cobrar a quien la quiere → Publicar su web.
// Lo demás lo hace el sistema o el propio negocio con sus enlaces. El paso abierto vive en la dirección (?paso=): Atrás vuelve.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { VistaProspecto } from "@/lib/clientes";
import { colas, type Paso, type WebDe } from "@/lib/hoy";
import { Tanda } from "./Tanda";
import { AhoraMismo } from "./AhoraMismo";
import { AvisosCelular } from "./AvisosCelular";
import { RegistrarPago } from "./RegistrarPago";


type PasoHoy = Paso | "cuidar";
const PASOS: { id: Paso; nombre: string; que: string }[] = [
  { id: "revisar", nombre: "Revisar", que: "Las muestras que salen hoy" },
  { id: "enviar", nombre: "Enviar", que: "Los WhatsApp de hoy" },
  { id: "cobrar", nombre: "Cobrar", que: "Los que quieren su web" },
  { id: "publicar", nombre: "Publicar", que: "Las webs ya pagadas" },
];

const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const hace = (iso?: string) => {
  if (!iso) return "";
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 60 ? `hace ${Math.max(1, m)} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`;
};
const quien = (s?: string) => (s === "luna" ? "Luna" : s === "jay" ? "Jay" : "");

async function pedir(url: string, cuerpo: Record<string, unknown>, metodo = "POST") {
  const r = await fetch(url, { method: metodo, headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
  const j = (await r.json().catch(() => ({}))) as { prospecto?: VistaProspecto; error?: string; direccion?: string; panel?: string; mensaje?: string; abono?: boolean; falta?: number };
  if (!r.ok || !j.prospecto) throw new Error(j.error ?? `No se pudo (${r.status}). Vuelve a intentarlo.`);
  return j as typeof j & { prospecto: VistaProspecto };
}
const patch = (id: string, cuerpo: Record<string, unknown>) => pedir(`/estudio/clientes/${encodeURIComponent(id)}`, cuerpo, "PATCH");
const venta = (id: string, accion: "pago" | "publicar" | "saldo", extra: Record<string, unknown> = {}) => pedir(`/estudio/clientes/${encodeURIComponent(id)}/venta`, { accion, ...extra });
const usd = (n: number) => n.toFixed(2).replace(".", ",");

export function Hoy({ inicial, tope, webs, paso, clavePublica, nombres, cuidados = 0, children }: { inicial: VistaProspecto[]; tope: number; webs: Record<string, WebDe>; paso: PasoHoy; clavePublica?: string; nombres: Record<string, string>; cuidados?: number; children?: React.ReactNode }) {
  const [lista, setLista] = useState(inicial);
  const [publicados, setPublicados] = useState<Set<string>>(new Set());
  const [vivas, setVivas] = useState<Record<string, { direccion: string; mensaje: string }>>({});
  // Lo que acaba de pasar y cambió de paso (por ejemplo, pagó): queda a la vista con a dónde ir.
  const [nota, setNota] = useState<{ texto: string; ir: Paso; boton: string } | null>(null);
  const reemplazar = (p: VistaProspecto) => setLista((l) => l.map((x) => (x.id === p.id ? p : x)));
  const c = useMemo(() => colas(lista, tope, webs, publicados), [lista, tope, webs, publicados]);
  const cuenta: Record<Paso, number> = { revisar: c.revisar.length, enviar: c.enviar.length, cobrar: c.cobrar.length, publicar: c.publicar.length + Object.keys(vivas).filter((id) => publicados.has(id)).length };

  return (
    <div className="grid gap-5">
      {/* Los cuatro pasos: el abierto en tinta; los vacíos con ✓. Cada uno es un enlace: Atrás vuelve al anterior. */}
      {/* Cinco pasos (sistema/154): los cuatro de vender y, aparte, cuidar a los que ya son clientes. El abierto en tinta; los vacíos con ✓.
          Cada uno es un enlace: Atrás vuelve al anterior. En el celular se desliza de lado. */}
      <nav aria-label="Pasos de hoy">
        <div className="grid grid-cols-5">
        {[...PASOS.map((x) => ({ ...x, n: x.id === "publicar" ? c.publicar.length : cuenta[x.id] })), { id: "cuidar" as const, nombre: "Cuidar", que: "Los que ya tienen su web", n: cuidados }].map((x, i) => {
          const on = x.id === paso;
          return (
            <Link key={x.id} href={`?paso=${x.id}`} scroll={false} aria-current={on ? "step" : undefined} data-paso={x.id}
              className={`grid min-h-[60px] min-w-0 content-center gap-0.5 px-2 py-2 transition md:min-h-[68px] md:px-3 ${linea} ${i === 4 ? "ml-1.5 md:ml-4" : i ? "-ml-px" : ""} ${on ? "bg-tinta text-white" : "bg-white hover:bg-hueso"}`}>
              <span className={`flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-[13px] font-medium sm:text-[15px] ${!on && !x.n ? "text-suave" : ""}`}>
                {i < 4 && <span className={`hidden text-[12px] font-normal md:inline ${on ? "text-white/50" : "text-suave"}`}>{i + 1}</span>}
                {x.nombre}<span data-cuenta className={`text-[13px] font-normal ${on ? "text-white/70" : x.n ? "text-[#c2410c]" : "text-suave"}`}>{x.n ? x.n : "✓"}</span>
              </span>
              <span className={`hidden text-[12px] md:block ${on ? "text-white/60" : "text-suave"}`}>{x.que}</span>
            </Link>
          );
        })}
        </div>
      </nav>

      <AhoraMismo inicial={inicial} soloViendo />

      {nota && (
        <p role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-[#e6f6ee] px-4 py-3 text-[14px] text-[#17714a]">
          {nota.texto}
          <Link href={`?paso=${nota.ir}`} scroll={false} className="font-medium underline underline-offset-4">{nota.boton}</Link>
        </p>
      )}

      {paso === "revisar" && <Revisar cola={c.revisar} nombres={nombres} alCambiar={reemplazar} />}
      {paso === "enviar" && (
        <>
          <AvisosCelular clavePublica={clavePublica} compacto />
          <Tanda key="tanda" inicial={lista} tope={tope} enHoy={{ porRevisar: c.revisar.length, alCambiar: reemplazar }} />
        </>
      )}
      {paso === "cobrar" && <Cobrar cola={c.cobrar} alCambiar={reemplazar} alPagar={(p) => setNota({ texto: `${p.nombreMuestra} pagó. Su web ya está creada desde su muestra.`, ir: "publicar", boton: "Revisarla y publicarla" })} />}
      {paso === "cuidar" && children}
      {paso === "publicar" && (
        <Publicar cola={[...c.publicar, ...lista.filter((p) => publicados.has(p.id))]} webs={webs} vivas={vivas}
          alPublicar={(p, r) => { reemplazar(p); setVivas((v) => ({ ...v, [p.id]: r })); setPublicados((s) => new Set(s).add(p.id)); }} />
      )}
    </div>
  );
}

/** Cuando un paso queda vacío: qué sigue, con un solo botón. */
function Listo({ texto, sigue }: { texto: string; sigue?: { paso: Paso; texto: string } }) {
  return (
    <section aria-label="Paso terminado" className={`grid justify-items-center gap-3 bg-white px-6 py-12 text-center ${linea}`}>
      <p className="text-[20px] font-medium">{texto}</p>
      {sigue && <Link href={`?paso=${sigue.paso}`} scroll={false} className="inline-flex min-h-11 items-center bg-tinta px-5 text-[14px] font-medium text-white">{sigue.texto}</Link>}
    </section>
  );
}

function Estado({ ocupado, aviso }: { ocupado: string; aviso: { ok: boolean; texto: string; deshacer?: () => void } | null }) {
  if (!ocupado && !aviso) return null;
  return (
    <p role="status" className={`flex flex-wrap items-center gap-x-3 px-4 py-3 text-[14px] ${ocupado ? "bg-hueso text-medio" : aviso?.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>
      {ocupado ? `${ocupado}…` : aviso?.texto}
      {!ocupado && aviso?.deshacer && <button type="button" onClick={aviso.deshacer} className="underline underline-offset-4">Deshacer</button>}
    </p>
  );
}

/* ——— 1. Revisar: una muestra a la vez, grande, como la verá en su celular. A aprueba, D descarta, S salta. ——— */
function Revisar({ cola, nombres, alCambiar }: { cola: VistaProspecto[]; nombres: Record<string, string>; alCambiar: (p: VistaProspecto) => void }) {
  const [saltados, setSaltados] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; deshacer?: () => void } | null>(null);
  const orden = [...cola.filter((p) => !saltados.includes(p.id)), ...saltados.map((id) => cola.find((p) => p.id === id)).filter(Boolean) as VistaProspecto[]];
  const p = orden[0];
  const total = cola.length;

  async function hacer(cuerpo: Record<string, unknown>, texto: string, hecho: string, deshacer?: Record<string, unknown>) {
    if (!p || ocupado) return;
    const yo = p;
    setOcupado(texto); setAviso(null);
    try {
      alCambiar((await patch(yo.id, cuerpo)).prospecto);
      setSaltados((s) => s.filter((x) => x !== yo.id));
      setAviso({ ok: true, texto: hecho, deshacer: deshacer ? () => void patch(yo.id, deshacer).then((r) => { alCambiar(r.prospecto); setAviso({ ok: true, texto: `${yo.nombreMuestra} volvió a revisión.` }); }).catch((e) => setAviso({ ok: false, texto: (e as Error).message })) : undefined });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally { setOcupado(""); }
  }
  const acciones = useRef({ aprobar: () => {}, descartar: () => {}, saltar: () => {} });
  acciones.current = {
    aprobar: () => void hacer({ aprobar: true }, "Aprobando", `${p?.nombreMuestra} queda lista para enviar.`, { aprobar: false }),
    descartar: () => void hacer({ estado: "descartado" }, "Descartando", `${p?.nombreMuestra} quedó descartado.`, { estado: "nuevo" }),
    saltar: () => { if (p && orden.length > 1) setSaltados((s) => [...s.filter((x) => x !== p.id), p.id]); },
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "a") { e.preventDefault(); acciones.current.aprobar(); }
      else if (k === "d") { e.preventDefault(); acciones.current.descartar(); }
      else if (k === "s") { e.preventDefault(); acciones.current.saltar(); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);
  const tecla = (k: string) => <kbd className="ml-2 hidden border border-current/30 px-1 font-mono text-[11px] opacity-60 lg:inline">{k}</kbd>;

  if (!p) return <><Estado ocupado={ocupado} aviso={aviso} /><Listo texto="No hay muestras por revisar para hoy." sigue={{ paso: "enviar", texto: "Seguir: enviar los WhatsApp" }} /></>;
  return (
    <section aria-label={`Revisar: ${p.nombreMuestra}`} data-revisar={p.id} className="grid gap-4 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
      <a href={p.muestra} target="_blank" rel="noreferrer" aria-label="Abrir su muestra completa" className={`relative mx-auto block h-[min(68vh,700px)] w-full max-w-[400px] overflow-hidden bg-white ${linea}`}>
        <iframe key={`${p.id}-${p.plantilla}`} src={`${p.muestra}?previa=1`} title={`Muestra de ${p.nombreMuestra}`} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
      </a>
      <div className="grid content-start gap-4">
        <p className="text-[13px] text-suave">{total - orden.length + 1} de {total} para hoy</p>
        <div>
          <h2 className="text-[22px] font-medium leading-tight">{p.nombreMuestra}</h2>
          <p className="mt-1 text-[14px] text-medio">{p.rubro} · {p.ciudad}{p.estrellas ? ` · ★ ${p.estrellas} (${p.resenas})` : ""}</p>
          {p.prueba && <p className="mt-2 w-fit bg-tinta px-2 py-0.5 text-[11px] font-medium text-white">Prueba</p>}
        </div>
        <div className="grid gap-2">
          <p className="text-[12px] text-suave">¿Otra plantilla? Cambia al instante.</p>
          <div className="flex flex-wrap gap-1.5">
            {p.opciones.map((v) => (
              <button key={v} type="button" disabled={!!ocupado || p.plantilla === v} aria-pressed={p.plantilla === v}
                onClick={() => void hacer({ plantilla: v }, "Cambiando la plantilla", `Su muestra ahora es «${nombres[v] ?? v}».`)}
                className={`min-h-11 px-4 text-[14px] ${p.plantilla === v ? "bg-tinta text-white" : `bg-white ${linea}`}`}>{nombres[v] ?? v}</button>
            ))}
          </div>
        </div>
        <Estado ocupado={ocupado} aviso={aviso} />
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2">
          <button type="button" data-aprobar onClick={acciones.current.aprobar} disabled={!!ocupado} className="min-h-14 bg-tinta px-4 text-[16px] font-medium text-white disabled:opacity-60">Aprobar{tecla("A")}</button>
          <button type="button" onClick={acciones.current.saltar} disabled={!!ocupado || orden.length < 2} className={`min-h-14 bg-white text-[14px] disabled:opacity-40 ${linea}`}>Saltar{tecla("S")}</button>
          <button type="button" onClick={acciones.current.descartar} disabled={!!ocupado} className={`min-h-14 bg-white text-[14px] text-[#a33a0b] disabled:opacity-60 ${linea}`}>Descartar{tecla("D")}</button>
        </div>
        <p className="text-[12px] text-suave">Para cambiar el nombre, el color o las fotos: <Link href={`/estudio/clientes/nuevos?q=${encodeURIComponent(p.nombre)}`} className="underline underline-offset-4">ábrelo en la lista</Link>.</p>
      </div>
    </section>
  );
}

/* ——— 3. Cobrar: quien tocó «La quiero» o aceptó. Se le escribe para la transferencia y se confirma el pago. ——— */
function Cobrar({ cola, alCambiar, alPagar }: { cola: VistaProspecto[]; alCambiar: (p: VistaProspecto) => void; alPagar: (p: VistaProspecto) => void }) {
  if (!cola.length) return <Listo texto="Nadie esperando para pagar." sigue={{ paso: "publicar", texto: "Seguir: publicar las pagadas" }} />;
  return (
    <section aria-label="Cobrar" className="grid gap-3">
      <ul className="grid gap-3">{cola.map((p) => <ACobrar key={p.id} p={p} alCambiar={alCambiar} alPagar={alPagar} />)}</ul>
    </section>
  );
}

function ACobrar({ p, alCambiar, alPagar }: { p: VistaProspecto; alCambiar: (p: VistaProspecto) => void; alPagar: (p: VistaProspecto) => void }) {
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; deshacer?: () => void } | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const mitad = Math.round(p.precio / 2);
  const k = p.cuenta;
  async function correr(texto: string, f: () => Promise<{ prospecto: VistaProspecto }>, hecho: string, deshacer?: () => void) {
    setOcupado(texto); setAviso(null);
    try { alCambiar((await f()).prospecto); setAviso({ ok: true, texto: hecho, deshacer }); }
    catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); setConfirmar(false); }
  }
  return (
    <li data-cobrar={p.id} aria-busy={!!ocupado} className={`grid gap-4 bg-white p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-5 ${linea}`}>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-[18px] font-medium leading-tight">{p.nombreMuestra}{p.prueba && <span className="bg-tinta px-2 py-0.5 text-[11px] font-medium text-white">Prueba</span>}</p>
        <p suppressHydrationWarning className="mt-1 text-[14px] text-medio">
          {p.acepto ? `Aceptó la propuesta ${hace(p.acepto)}` : `Tocó «La quiero» ${hace(p.quiere)}`} · USD {p.precio} + IVA · anticipo USD {usd(k.anticipo)} con IVA
        </p>
        {/* Dónde está el cobro (sistema/154): tres pasos a la vista en vez de un párrafo. Pago por transferencia: la mitad para empezar. */}
        <ol aria-label="Cómo va el cobro" className="mt-3 grid max-w-xl grid-cols-3 gap-1.5 text-[12px]">
          {[["Escribirle", "con el precio y la cuenta"], ["Llega el 50 %", k.pagadoAnticipo ? `Abonó USD ${usd(k.pagadoAnticipo)}, faltan ${usd(k.faltaAnticipo)}` : p.comprobante ? "Subió su comprobante" : `USD ${usd(k.anticipo)} por transferencia`], ["Su web se crea", "sola, desde su muestra"]].map(([t, d], i) => {
            const hecho = (i === 0 && (!!p.cobro || !!p.comprobante)) || (i === 1 && !!p.comprobante), ahora = i === (p.comprobante ? 2 : p.cobro ? 1 : 0);
            return (
              <li key={t} aria-current={ahora ? "step" : undefined} className={`border-t-2 pt-1.5 ${hecho ? "border-[#25d366]" : ahora ? "border-tinta" : "border-borde"}`}>
                <span className={`block font-medium ${ahora ? "text-tinta" : hecho ? "text-[#17714a]" : "text-suave"}`}>{hecho ? "✓ " : ""}{t}</span>
                <span suppressHydrationWarning className="block text-suave">{i === 0 && p.cobro ? `${quien(p.cobroPor) || "Se"} le escribió ${hace(p.cobro)}` : d}</span>
              </li>
            );
          })}
        </ol>
        {/* Pago por transferencia (sistema/159): el negocio sube su comprobante desde su propuesta y aquí se aprueba. */}
        {p.comprobante && p.comprobanteUrl && (
          <p data-comprobante className="mt-3 flex max-w-xl flex-wrap items-center gap-x-3 bg-[#e5f4e4] px-3 py-2 text-[13px] text-[#17714a]">
            <span suppressHydrationWarning className="font-medium">Subió su comprobante {hace(p.comprobante)}</span>
            <a href={p.comprobanteUrl} target="_blank" rel="noopener" data-ver-comprobante className="min-h-9 content-center underline underline-offset-4">Verlo</a>
            <span className="text-[#17714a]/80">Revisa que llegó a la cuenta antes de aprobar.</span>
          </p>
        )}
        <div className="mt-2"><Estado ocupado={ocupado} aviso={aviso} /></div>
      </div>
      <div className="grid gap-2 md:w-[250px]">
        {!p.cobro && !p.comprobante ? (
          <a href={p.whatsappPago} target="_blank" rel="noreferrer" data-escribir-pago aria-disabled={!!ocupado || !p.whatsappPago}
            onClick={(e) => { if (ocupado || !p.whatsappPago) { e.preventDefault(); return; } void correr("Anotando", () => patch(p.id, { cobro: true }), `Le escribiste a ${p.nombreMuestra}. Cuando pague, toca «Ya pagó».`, () => void correr("Deshaciendo", () => patch(p.id, { cobro: false }), "Listo, como antes.")); }}
            className="inline-flex min-h-12 items-center justify-center bg-[#25d366] px-4 text-[15px] font-medium text-black">Escribirle para el pago</a>
        ) : confirmar ? (
          <div role="group" aria-label="Confirmar el pago">
            {/* Se confirma con el monto que llegó (sistema/159): completo, arranca el trabajo; menos, queda como abono. */}
            <RegistrarPago esperado={k.faltaAnticipo || k.anticipo} que={k.pagadoAnticipo ? "Falta del anticipo" : "Anticipo (50 %)"} ocupado={!!ocupado} abono="se anota como abono y el trabajo empieza cuando complete el anticipo"
              boton="Confirmar y empezar" alCancelar={() => setConfirmar(false)}
              alConfirmar={(x) => void (async () => {
                setOcupado("Anotando el pago"); setAviso(null);
                try {
                  const r = await venta(p.id, "pago", x);
                  alCambiar(r.prospecto);
                  if (r.abono) setAviso({ ok: true, texto: `Abono anotado. Faltan USD ${usd(Number(r.falta))} del anticipo.` });
                  else { alPagar(r.prospecto); setAviso({ ok: true, texto: `${p.nombreMuestra} pagó USD ${usd(x.monto)}. Su web ya está creada.` }); }
                } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
                finally { setOcupado(""); setConfirmar(false); }
              })()} />
          </div>
        ) : (
          <>
            <button type="button" data-ya-pago disabled={!!ocupado} onClick={() => setConfirmar(true)} className="min-h-12 bg-tinta px-4 text-[15px] font-medium text-white disabled:opacity-60">{p.comprobante ? "Aprobar pago" : "Ya pagó"}</button>
            {p.comprobante && <button type="button" data-no-llego disabled={!!ocupado} onClick={() => void correr("Quitando", () => patch(p.id, { quitarComprobante: true }), "Quitado. Escríbele: la transferencia todavía no llega.")} className={`min-h-11 bg-white text-[14px] text-medio ${linea}`}>No llegó</button>}
            {p.whatsappPago && <a href={p.whatsappPago} target="_blank" rel="noreferrer" className="text-center text-[13px] text-medio underline underline-offset-4">Volver a escribirle</a>}
          </>
        )}
        <div className="flex justify-center gap-5 text-[13px] text-medio">
          {p.telefono && <a href={`tel:${p.telefono.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">Llamar</a>}
          <Link href={`/estudio/clientes/guia?id=${encodeURIComponent(p.id)}`} className="underline underline-offset-4">Paso a paso</Link>
        </div>
      </div>
    </li>
  );
}

/* ——— 4. Publicar: su web ya pagada. Se revisa, se publica y se le manda su web con su panel. ——— */
function Publicar({ cola, webs, vivas, alPublicar }: { cola: VistaProspecto[]; webs: Record<string, WebDe>; vivas: Record<string, { direccion: string; mensaje: string }>; alPublicar: (p: VistaProspecto, r: { direccion: string; mensaje: string }) => void }) {
  if (!cola.length) return <Listo texto="No hay webs pagadas por publicar." sigue={{ paso: "revisar", texto: "Seguir: revisar muestras" }} />;
  return (
    <section aria-label="Publicar" className="grid gap-3">
      <ul className="grid gap-3">{cola.map((p) => <APublicar key={p.id} p={p} web={p.proyectoId ? webs[p.proyectoId] : undefined} viva={vivas[p.id]} alPublicar={alPublicar} />)}</ul>
    </section>
  );
}

function APublicar({ p, web, viva, alPublicar }: { p: VistaProspecto; web?: WebDe; viva?: { direccion: string; mensaje: string }; alPublicar: (p: VistaProspecto, r: { direccion: string; mensaje: string }) => void }) {
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [mandado, setMandado] = useState(false);
  const [falta, setFalta] = useState(p.cuenta.faltaSaldo);
  const [saldo, setSaldo] = useState(false);
  const [igual, setIgual] = useState(false);
  const q = web?.calidad;
  const editar = p.proyectoId ? `/estudio/${p.proyectoId}/web/editar` : "#";
  async function publicar() {
    setOcupado("Publicando su web"); setAviso(null);
    try {
      const r = await venta(p.id, "publicar");
      alPublicar(r.prospecto, { direccion: r.direccion!, mensaje: r.mensaje! });
      setAviso({ ok: true, texto: "Está en vivo. Ahora mándale su web y su panel." });
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }
  return (
    <li data-publicar={p.id} aria-busy={!!ocupado} className={`grid gap-4 bg-white p-4 md:grid-cols-[200px_minmax(0,1fr)] md:p-5 ${linea}`}>
      {web && (
        <a href={web.vista} target="_blank" rel="noreferrer" aria-label="Ver su web" className={`relative hidden h-[390px] w-[200px] overflow-hidden bg-white md:block ${linea}`}>
          <iframe src={web.vista} title={`Web de ${p.nombreMuestra}`} loading="lazy" tabIndex={-1} className="pointer-events-none absolute left-0 top-0 h-[760px] w-[390px] origin-top-left scale-[.513] border-0" />
        </a>
      )}
      <div className="grid content-start gap-3">
        <div>
          <p className="flex flex-wrap items-center gap-2 text-[18px] font-medium leading-tight">{p.nombreMuestra}{p.prueba && <span className="bg-tinta px-2 py-0.5 text-[11px] font-medium text-white">Prueba</span>}</p>
          <p suppressHydrationWarning className="mt-1 text-[14px] text-medio">Pagó {hace(p.pago)}. Su web es su muestra con sus datos: revisa que esté bien antes de publicarla.</p>
        </div>
        {/* El saldo (sistema/159): el otro 50 %, que por el acuerdo se paga antes de publicar. Se confirma con el monto. */}
        <div data-saldo className={`grid gap-2 p-3 ${falta > 0.009 ? "bg-[#fff6e6]" : "bg-[#e5f4e4]"}`}>
          {falta > 0.009 ? (saldo ? (
            <RegistrarPago esperado={falta} que="Saldo (50 %)" ocupado={!!ocupado} abono="se anota como abono" alCancelar={() => setSaldo(false)}
              alConfirmar={(x) => void (async () => {
                setOcupado("Anotando el saldo"); setAviso(null);
                try { const r = await venta(p.id, "saldo", x); setFalta(r.prospecto.cuenta.faltaSaldo); setAviso({ ok: true, texto: r.prospecto.cuenta.faltaSaldo > 0.009 ? `Abono anotado. Faltan USD ${usd(r.prospecto.cuenta.faltaSaldo)} del saldo.` : "Saldo pagado. La web está pagada completa." }); }
                catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
                finally { setOcupado(""); setSaldo(false); }
              })()} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[14px] text-[#8a5a00]">Saldo por cobrar: <span className="font-medium tabular-nums">USD {usd(falta)}</span> con IVA. Se cobra antes de publicar.</p>
              <button type="button" data-registrar-saldo disabled={!!ocupado} onClick={() => setSaldo(true)} className={`min-h-11 bg-white px-4 text-[14px] ${linea}`}>Llegó el saldo</button>
            </div>
          )) : <p className="text-[14px] text-[#17714a]">✓ Web pagada completa (USD {usd(p.cuenta.total)} con IVA).</p>}
        </div>
        <Estado ocupado={ocupado} aviso={aviso} />
        {/* La nota de calidad (sistema/165): se mide al publicar, con lo guardado. Lo grave frena hasta arreglarlo o decidir publicar igual. */}
        {!viva && q && (
          <div data-calidad={q.nota} className={`p-3 ${q.graves ? "bg-[#fbebeb]" : q.faltan.length ? "bg-[#fff6e6]" : "bg-[#e5f4e4]"}`}>
            <p className="flex items-baseline gap-2 text-[14px]"><span className="text-[22px] font-medium tabular-nums">{q.nota}/10</span><span className="text-medio">{q.faltan.length ? (q.graves ? "Hay que arreglar algo antes de publicar" : "Se puede publicar; esto la haría mejor") : "Lista para publicar"}</span></p>
            {q.faltan.length > 0 && <ul className="mt-1.5 grid gap-1 text-[13px]">{q.faltan.map((f) => <li key={f.texto} data-falta-calidad={f.grave ? "grave" : "leve"} className={f.grave ? "text-[#a33a0b]" : "text-[#8a5a00]"}>{f.grave ? "● " : "○ "}{f.texto}</li>)}</ul>}
          </div>
        )}
        {!viva ? (
          <div className="flex flex-wrap items-center gap-3">
            {q?.graves && !igual ? <button type="button" data-publicar-igual onClick={() => setIgual(true)} className={`min-h-12 bg-white px-5 text-[14px] ${linea}`}>Publicar igual</button> : null}
            <button type="button" data-publicar-web disabled={!!ocupado || (!!q?.graves && !igual)} onClick={() => void publicar()} className="min-h-12 bg-tinta px-5 text-[15px] font-medium text-white disabled:opacity-60">Publicar su web</button>
            <Link href={editar} className="text-[14px] text-medio underline underline-offset-4">Revisar o editar antes</Link>
            <Link href={`/estudio/clientes/guia?id=${encodeURIComponent(p.id)}`} className="text-[14px] text-medio underline underline-offset-4">Paso a paso</Link>
          </div>
        ) : (
          <div className="grid gap-2">
            <p className="text-[14px]">En vivo en <a href={viva.direccion} target="_blank" rel="noreferrer" className="underline underline-offset-4">{viva.direccion.replace(/^https?:\/\//, "")}</a></p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={`${p.chat ?? ""}?text=${encodeURIComponent(viva.mensaje)}`} target="_blank" rel="noreferrer" data-mandar-panel onClick={() => setMandado(true)}
                className="inline-flex min-h-12 items-center bg-[#25d366] px-5 text-[15px] font-medium text-black">Mandarle su web y su panel</a>
              {mandado && <span className="text-[14px] text-[#17714a]">Listo. {falta > 0.009 ? `Recuerda cobrar el saldo (USD ${usd(falta)}).` : "Pagada completa."} <Link href="/estudio/clientes/hoy?paso=cuidar" data-ir-google className="underline underline-offset-4">Siguiente: avisar a Google</Link></span>}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
